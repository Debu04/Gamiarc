import { createHash, randomUUID } from 'node:crypto';
import { adminDatabase } from '../../server/databasePools.mjs';
import { getAllGamePlacements } from '../adPlacementRegistry.js';

const slots = new Map(getAllGamePlacements().map(p => [p.placementId, p]));
const originals = new WeakMap();
const revisionKey = 'ads.config.revision';
const targetFields = { game: 'targetGames', placement: 'targetPlacements', position: 'targetPositions', device: 'targetDevices' };
const camel = column => column.replace(/_([a-z])/g, (_, c) => c.toUpperCase());
const different = (a, b) => JSON.stringify(a) !== JSON.stringify(b);

async function transaction(work) {
  const conn = await adminDatabase().getConnection();
  try {
    await conn.beginTransaction();
    const result = await work(conn);
    await conn.commit();
    return result;
  } catch (error) {
    await conn.rollback();
    throw error;
  } finally { conn.release(); }
}

// SQL identifiers below come exclusively from these fixed mappings. Never pass
// a request body directly to a driver that expands objects into SQL fragments.
const columns = {
  ad_advertisers: 'id name contact_name contact_email notes status',
  ad_creatives: 'id filename format advertiser width height image_url destination_url alt_text status',
  direct_campaigns: 'id name advertiser advertiser_contact advertiser_id internal_notes status creative_id mobile_creative_id destination_url alt_text start_date start_time end_date end_time timezone priority daily_impression_cap max_clicks commercial_model contracted_amount invoiced_amount collected_amount invoice_status',
};
const collections = { ad_advertisers: 'advertisers', ad_creatives: 'creatives', direct_campaigns: 'campaigns' };

function decode(row) {
  return Object.fromEntries(Object.entries(row).map(([k, value]) => [camel(k), value ?? '']));
}

function setting(text) {
  try { return JSON.parse(text); } catch { return text; }
}

export function loadSqlAds(db, delivery = false, reports = false) {
  return transaction(async conn => {
    const rows = async sql => (await conn.query({ sql, dateStrings: true, timeout: 4000 }))[0];
    let revision = '';
    for (const { setting_key: key, setting_value: value } of await rows('SELECT setting_key,setting_value FROM admin_settings')) {
      if (key === revisionKey) revision = value;
      else if (Object.hasOwn(db.settings, key)) db.settings[key] = setting(value);
    }
    for (const row of await rows("SELECT id,config_json FROM ad_provider_connections WHERE id IN ('adsense','gam')")) {
      if (!row.config_json || !Object.hasOwn(db.providers, row.id)) continue;
      const config = JSON.parse(row.config_json);
      for (const key of Object.keys(db.providers[row.id])) {
        if (Object.hasOwn(config, key)) db.providers[row.id][key] = config[key];
      }
    }
    for (const row of await rows('SELECT game_id,enabled FROM game_ad_settings')) {
      if (Object.hasOwn(db.games, row.game_id)) db.games[row.game_id].enabled = !!row.enabled;
    }
    for (const r of await rows('SELECT * FROM game_ad_placements')) {
      const cfg = db.placementConfigs[r.placement_id];
      if (!slots.has(r.placement_id) || cfg.gameId !== r.game_id) continue;
      Object.assign(cfg, {
        enabled: !!r.enabled, source: r.source, providerId: r.provider_id,
        providerUnitId: r.provider_unit_id || '', directCampaignId: r.direct_campaign_id || '',
        customBanner: JSON.parse(r.custom_banner_json || 'null'),
        customCode: r.custom_code_html ? { htmlCode: r.custom_code_html, label: r.custom_code_label || '' } : null,
        priorityOrder: r.priority_order_json ? JSON.parse(r.priority_order_json) : cfg.priorityOrder,
        fallback: r.fallback_position || cfg.fallback,
      });
    }
    for (const [table, key] of Object.entries(collections)) {
      if (delivery && key === 'advertisers') continue;
      const fields = columns[table].split(' ').join(',') + ',created_at' +
        (key === 'campaigns' ? ',updated_at,impressions,clicks' : '');
      db[key] = (await rows('SELECT ' + fields + ' FROM ' + table + ' ORDER BY created_at DESC')).map(decode);
    }
    const campaigns = new Map(db.campaigns.map(c => [c.id, c]));
    for (const c of db.campaigns) {
      for (const field of Object.values(targetFields)) c[field] = [];
      for (const field of ['contractedAmount','invoicedAmount','collectedAmount']) c[field] = Number(c[field]);
      c.startTime = c.startTime.slice(0,5);
      c.endTime = c.endTime.slice(0,5);
    }
    for (const t of await rows('SELECT campaign_id,target_type,target_value FROM campaign_targets')) {
      const c = campaigns.get(t.campaign_id);
      if (c && Object.hasOwn(targetFields, t.target_type)) c[targetFields[t.target_type]].push(t.target_value);
    }
    for (const c of db.campaigns) {
      if (!c.targetGames.length) c.targetGames = ['all'];
      if (!c.targetPositions.length) c.targetPositions = ['all'];
      if (!c.targetDevices.length) c.targetDevices = ['desktop','mobile','tablet'];
    }
    if (reports || (delivery && db.campaigns.some(c => c.dailyImpressionCap))) {
      for (const r of await rows('SELECT * FROM ad_daily_stats' + (delivery ? ' WHERE stat_date=UTC_DATE()' : ''))) {
        for (const type of ['impression','click']) {
          const count = Number(r[type + 's']);
          if (count) db.events.push({ date: r.stat_date, gameId: r.game_id, placementId: r.placement_id,
            position: slots.get(r.placement_id)?.position, deviceType: r.device_type, type, count,
            ...(r.source_id.startsWith('house_') ? { bannerId: r.source_id, campaignId: null } : { campaignId: r.source_id }) });
        }
      }
    }
    if (reports) {
      db.providerImports = (await rows('SELECT *,report_date AS date FROM provider_report_imports')).map(decode);
      db.auditLog = (await rows('SELECT *,created_at AS timestamp FROM admin_audit_log ORDER BY created_at DESC LIMIT 200')).map(decode);
    }
    if (!delivery) {
      originals.set(db, { revision, before: structuredClone(db) });
    }
    return db;
  });
}

async function upsert(conn, table, fields, values) {
  const keys = fields.split(' ');
  const updates = keys.slice(1).map(k => k + '=VALUES(' + k + ')');
  await conn.execute('INSERT INTO ' + table + ' (' + keys.join(',') + ') VALUES (' +
    keys.map(() => '?').join(',') + ') ON DUPLICATE KEY UPDATE ' + updates.join(','), values);
}

async function insertOnly(conn, table, fields, values) {
  await conn.execute('INSERT INTO ' + table + ' (' + fields.split(' ').join(',') + ') VALUES (' +
    values.map(() => '?').join(',') + ')', values);
}

// Serialize configuration edits only. Traffic counters never participate in
// config updates, even when tracking and an admin edit happen concurrently.
export function saveSqlAds(db, initialImport = null) {
  const { revision, before } = originals.get(db);
  if (initialImport && revision) throw new Error('Database already initialized.');
  return transaction(async conn => {
    // Import mode never updates an existing row, even if the preview is stale.
    const persist = initialImport ? insertOnly : upsert;
    await conn.execute("INSERT IGNORE INTO admin_settings (setting_key,setting_value) VALUES (?, '')", [revisionKey]);
    const [[current]] = await conn.execute('SELECT setting_value FROM admin_settings WHERE setting_key=? FOR UPDATE', [revisionKey]);
    if (revision !== current.setting_value) throw new Error('Settings changed. Reload before saving.');
    await conn.execute('UPDATE admin_settings SET setting_value=? WHERE setting_key=?', [randomUUID(), revisionKey]);
    for (const [key, value] of Object.entries(db.settings)) {
      if (Object.hasOwn(before.settings, key) && (initialImport ? initialImport.settings.has(key) : different(value, before.settings[key]))) await persist(conn, 'admin_settings', 'setting_key setting_value', [key, JSON.stringify(value)]);
    }
    for (const [id, p] of Object.entries(db.providers)) {
      if (initialImport ? initialImport.providers.has(id) : different(p, before.providers[id])) await persist(conn, 'ad_provider_connections',
        'id provider_type account_ref state config_json', [id, id, p.publisherId || p.networkCode || null,
          p.deliveryConfigured ? 'configured' : 'not_configured', JSON.stringify(p)]);
    }
    for (const [id, game] of Object.entries(db.games)) {
      if (initialImport ? initialImport.games.has(id) : different(game, before.games[id])) await persist(conn, 'game_ad_settings', 'game_id enabled', [id, game.enabled]);
    }
    for (const [id, p] of Object.entries(db.placementConfigs)) {
      if (initialImport ? !initialImport.placementConfigs.has(id) : !different(p, before.placementConfigs[id])) continue;
      const slot = slots.get(id);
      await persist(conn, 'game_ad_placements',
        'placement_id game_id slot_key name position devices_json format_id source provider_id provider_unit_id direct_campaign_id custom_banner_json custom_code_html custom_code_label priority_order_json enabled fallback_position',
        [id, slot.gameId, slot.slotKey, slot.name, slot.position, JSON.stringify(slot.devices), slot.formatId,
          p.source, p.providerId, p.providerUnitId, p.directCampaignId, JSON.stringify(p.customBanner),
          p.customCode?.htmlCode ?? null, p.customCode?.label ?? null, JSON.stringify(p.priorityOrder), p.enabled, p.fallback]);
    }
    for (const [table, key] of Object.entries(collections)) {
      const old = new Map(before[key].map(row => [row.id, row]));
      for (const row of db[key]) {
        const previous = old.get(row.id);
        old.delete(row.id);
        if (!different(row, previous)) continue;
        const fields = columns[table];
        const values = fields.split(' ').map(k => {
          const v = row[camel(k)];
          return (k === 'end_date' || k === 'creative_id') && !v ? null : v ?? null;
        });
        if (initialImport && key === 'campaigns') {
          await persist(conn, table, fields + ' impressions clicks', [...values, row.impressions, row.clicks]);
        } else {
          await persist(conn, table, fields, values);
        }
        if (key !== 'campaigns') continue;
        if (!initialImport) await conn.execute('DELETE FROM campaign_targets WHERE campaign_id=?', [row.id]);
        for (const [kind, field] of Object.entries(targetFields)) {
          for (const value of row[field]) {
            await conn.execute('INSERT INTO campaign_targets (id,campaign_id,target_type,target_value) VALUES (?,?,?,?)',
              [randomUUID(), row.id, kind, value]);
          }
        }
      }
      if (initialImport && old.size) throw new Error('Import cannot remove existing records.');
      for (const id of old.keys()) await conn.execute('DELETE FROM ' + table + ' WHERE id=?', [id]);
    }
    const known = new Set(before.auditLog.map(a => a.id));
    for (const a of db.auditLog) {
      if (!known.has(a.id)) await conn.execute('INSERT INTO admin_audit_log (id,actor,action,target,details,created_at) VALUES (?,?,?,?,?,?)',
        [a.id, a.actor, a.action, a.target, a.details, new Date(a.timestamp)]);
    }
    if (initialImport) await initialImport.history(conn);
    return db;
  });
}

// Receipt insertion, campaign counters and daily totals commit together.
export async function countSqlEvent({ receiptKey, campaignId, house, type, gameId, placementId, deviceType }) {
  const counter = type === 'impression' ? 'impressions' : 'clicks';
  const hash = createHash('sha256').update(receiptKey).digest();
  try {
    return await transaction(async conn => {
      if (hash[0] < 8) await conn.execute('DELETE FROM ad_receipts WHERE expires_at < UTC_TIMESTAMP() LIMIT 128');
      await conn.execute('INSERT INTO ad_receipts VALUES (?,UTC_TIMESTAMP()+INTERVAL 1 HOUR)', [hash]);
      if (!house) {
        const [[campaign]] = await conn.execute(
          "SELECT daily_impression_cap,max_clicks,clicks FROM direct_campaigns WHERE id=? AND status='active' FOR UPDATE", [campaignId]);
        if (!campaign || (campaign.max_clicks && campaign.clicks >= campaign.max_clicks)) return { ok: false, reason: 'Campaign unavailable.' };
        if (type === 'impression' && campaign.daily_impression_cap) {
          const [[row]] = await conn.execute('SELECT SUM(impressions) AS n FROM ad_daily_stats WHERE stat_date=UTC_DATE() AND source_id=?', [campaignId]);
          if (Number(row.n) >= campaign.daily_impression_cap) return { ok: false, reason: 'Daily limit reached.' };
        }
        await conn.execute('UPDATE direct_campaigns SET ' + counter + '=' + counter + '+1 WHERE id=?', [campaignId]);
      }
      await conn.execute('INSERT INTO ad_daily_stats (stat_date,game_id,placement_id,source_id,device_type,' + counter +
        ') VALUES (UTC_DATE(),?,?,?,?,1) ON DUPLICATE KEY UPDATE ' + counter + '=' + counter + '+1',
        [gameId, placementId, campaignId, deviceType]);
      return { ok: true };
    });
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') return { ok: true, deduplicated: true };
    throw error;
  }
}

