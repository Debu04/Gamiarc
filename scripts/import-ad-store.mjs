// Run offline against a backed-up target. Default mode issues SELECTs only.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { adminDatabase } from '../lib/server/databasePools.mjs';
import { readAdDb } from '../lib/ads/server/adStore.js';
import { saveSqlAds } from '../lib/ads/server/sqlAds.mjs';

async function migrate(pool) {
  const source = JSON.parse(readFileSync(join(process.env.GAMIARC_AD_DATA_DIR || '.gamiarc-data', 'ads-db.json'), 'utf8'));
  if (source.schemaVersion !== 5 || source.isDemoModeData || source.providerImports?.length) {
    console.error('Review older formats, demo data or provider imports separately before switching.');
    return false;
  }
  const db = await readAdDb(true);
  const plan = {};
  let overlap = 0;
  const [[target]] = await pool.query('SELECT DATABASE() AS name');
  console.log('Target database', target.name);
  for (const [key, query] of Object.entries({
    settings: 'SELECT setting_key AS id FROM admin_settings',
    games: 'SELECT game_id AS id FROM game_ad_settings',
    providers: 'SELECT id FROM ad_provider_connections',
    placementConfigs: 'SELECT placement_id AS id FROM game_ad_placements',
  })) {
    const [rows] = await pool.query(query);
    const existing = new Set(rows.map(r => r.id));
    if (existing.has('ads.config.revision')) {
      console.error('Already initialized. No second import allowed.');
      return false;
    }
    plan[key] = new Set();
    const conflicts = [];
    for (const [id, value] of Object.entries(source[key])) {
      if (!Object.hasOwn(db[key], id)) {
        console.error('Unrecognized file key in', key, 'Review the file before migrating.');
        return false;
      }
      if (existing.has(id)) {
        if (JSON.stringify(value) !== JSON.stringify(db[key][id])) conflicts.push(id);
        continue;
      }
      db[key][id] = value;
      plan[key].add(id);
    }
    console.log(key, 'missing:', plan[key].size, 'different SQL keys to keep:', conflicts);
    overlap += conflicts.length;
  }
  for (const key of ['advertisers','creatives','campaigns','events','auditLog']) {
    if (db[key].length && source[key].length) {
      console.error('Both sources have', key, 'Reconcile them before switching.');
      return false;
    }
    console.log(key, 'file rows:', source[key].length);
    if (source[key].length) db[key] = source[key];
  }
  if (!process.argv.includes('--apply')) {
    console.log('Preview only. No writes.');
    return true;
  }
  if (overlap && !process.argv.includes('--keep-sql')) {
    console.error('Review conflicts. Use --keep-sql only if the existing SQL values should win.');
    return false;
  }
  // Aggregate older individual events without transferring any client identifiers.
  plan.history = async conn => {
    const totals = new Map();
    for (const e of source.events) {
      const key = JSON.stringify([e.date, e.gameId, e.placementId, e.campaignId || e.bannerId, e.deviceType]);
      const values = totals.get(key) || [0, 0];
      if (!['click','impression'].includes(e.type)) throw Error('Unknown event');
      values[e.type === 'click' ? 1 : 0] += Number(e.count ?? 1);
      totals.set(key, values);
    }
    for (const [key, values] of totals) {
      await conn.execute('INSERT INTO ad_daily_stats (stat_date,game_id,placement_id,source_id,device_type,impressions,clicks) VALUES (?,?,?,?,?,?,?)',
        [...JSON.parse(key), ...values]);
    }
  };
  await saveSqlAds(db, plan);
  console.log('Committed. Check reports and keep the source file and media backup.');
  return true;
}

let pool;
try {
  pool = adminDatabase();
  if (!await migrate(pool)) process.exitCode = 1;
} catch {
  console.error('Migration failed. Check the private source, database credentials, schema and conflicts.');
  process.exitCode = 1;
} finally { await pool?.end(); }

