import { countSqlEvent } from './sqlAds.mjs';
import { directSlotEnabled, houseBannerId } from './adReceipt.js';
import { appendAuditLog, readAdDb, writeAdDb, servingSnapshot } from './adStore.js';
import { AD_MODES } from '../adConfig.js';

export const CAMPAIGN_STATUSES = [
  'draft',
  'scheduled',
  'active',
  'paused',
  'completed',
  'archived',
];

export const COMMERCIAL_MODELS = ['fixed', 'cpm', 'cpc'];

export function isValidDestinationUrl(url) {
  if (!url || typeof url !== 'string') return false;
  if (url.includes('\\') || /[\x00-\x1f]/.test(url)) return false;
  if (url.startsWith('/')) return !url.startsWith('//');
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export function validateCampaignPayload(payload) {
  const errors = [];
  if (!payload.name || String(payload.name).trim().length < 2) {
    errors.push('Campaign name must be at least 2 characters.');
  }
  if (!payload.advertiser || String(payload.advertiser).trim().length < 2) {
    errors.push('Advertiser name is required.');
  }
  if (payload.destinationUrl && !isValidDestinationUrl(payload.destinationUrl)) {
    errors.push('Destination URL must start with https://, http://, or /.');
  }
  if (payload.startDate && payload.endDate && payload.endDate < payload.startDate) {
    errors.push('End date cannot be earlier than start date.');
  }
  if (payload.status && !CAMPAIGN_STATUSES.includes(payload.status)) {
    errors.push('Invalid campaign status.');
  }
  if (payload.commercialModel && !COMMERCIAL_MODELS.includes(payload.commercialModel)) {
    errors.push('Invalid commercial model.');
  }
  return errors;
}

export function detectCampaignConflicts(db, candidate, excludeId = null) {
  const conflicts = [];
  const candStart = candidate.startDate || '0000-01-01';
  const candEnd = candidate.endDate || '9999-12-31';
  const candPlacements = Array.isArray(candidate.targetPlacements) ? candidate.targetPlacements : [];
  const candGames = Array.isArray(candidate.targetGames) ? candidate.targetGames : ['all'];

  for (const existing of db.campaigns || []) {
    if (excludeId && existing.id === excludeId) continue;
    if (existing.status !== 'active' && existing.status !== 'scheduled') continue;

    const exStart = existing.startDate || '0000-01-01';
    const exEnd = existing.endDate || '9999-12-31';
    const datesOverlap = candStart <= exEnd && exStart <= candEnd;
    if (!datesOverlap) continue;

    const exPlacements = Array.isArray(existing.targetPlacements) ? existing.targetPlacements : [];
    const exGames = Array.isArray(existing.targetGames) ? existing.targetGames : ['all'];

    const placementOverlap =
      candPlacements.length > 0 && exPlacements.length > 0
        ? candPlacements.some((p) => exPlacements.includes(p))
        : candGames.includes('all') ||
          exGames.includes('all') ||
          candGames.some((g) => exGames.includes(g));

    if (placementOverlap) {
      conflicts.push({
        campaignId: existing.id,
        campaignName: existing.name,
        advertiser: existing.advertiser,
        startDate: existing.startDate,
        endDate: existing.endDate,
      });
    }
  }
  return conflicts;
}

export async function createCampaign(payload, actor = 'admin') {
  const errors = validateCampaignPayload(payload);
  if (errors.length > 0) return { ok: false, errors };

  const db = await readAdDb();
  const now = new Date().toISOString();
  const campaign = {
    id: `cmp_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    name: String(payload.name).trim(),
    advertiserId: String(payload.advertiserId || '').trim(),
    advertiser: String(payload.advertiser).trim(),
    advertiserContact: String(payload.advertiserContact || '').trim(),
    internalNotes: String(payload.internalNotes || '').trim(),
    status: payload.status || 'draft',
    creativeId: payload.creativeId || '',
    mobileCreativeId: payload.mobileCreativeId || '',
    destinationUrl: String(payload.destinationUrl || '/games').trim(),
    altText: String(payload.altText || 'Sponsored Advertisement').trim(),
    targetGames: Array.isArray(payload.targetGames) && payload.targetGames.length > 0
      ? payload.targetGames
      : ['all'],
    targetPlacements: Array.isArray(payload.targetPlacements)
      ? payload.targetPlacements
      : [],
    targetPositions: Array.isArray(payload.targetPositions) && payload.targetPositions.length > 0
      ? payload.targetPositions
      : ['all'],
    targetDevices: Array.isArray(payload.targetDevices) && payload.targetDevices.length > 0
      ? payload.targetDevices
      : ['desktop', 'mobile', 'tablet'],
    startDate: payload.startDate || now.slice(0, 10),
    startTime: payload.startTime || '00:00',
    endDate: payload.endDate || '',
    endTime: payload.endTime || '23:59',
    timezone: payload.timezone || db.settings.reportingTimezone || 'Asia/Kolkata',
    priority: Math.max(1, Math.min(100, Number(payload.priority) || 10)),
    dailyImpressionCap: Math.max(0, Number(payload.dailyImpressionCap) || 0),
    maxClicks: Math.max(0, Number(payload.maxClicks) || 0),
    commercialModel: payload.commercialModel || 'fixed',
    contractedAmount: Math.max(0, Number(payload.contractedAmount) || 0),
    invoicedAmount: Math.max(0, Number(payload.invoicedAmount) || 0),
    collectedAmount: Math.max(0, Number(payload.collectedAmount) || 0),
    invoiceStatus: payload.invoiceStatus || 'unbilled',
    impressions: 0,
    clicks: 0,
    createdAt: now,
    updatedAt: now,
  };

  const conflicts = detectCampaignConflicts(db, campaign);
  db.campaigns.unshift(campaign);
  appendAuditLog(db, {
    actor,
    action: 'campaign.create',
    target: campaign.id,
    details: `${campaign.name} (${campaign.advertiser})`,
  });
  await writeAdDb(db);
  return { ok: true, campaign, conflicts };
}

export async function updateCampaign(id, updates, actor = 'admin') {
  const db = await readAdDb();
  const idx = db.campaigns.findIndex((c) => c.id === id);
  if (idx === -1) return { ok: false, errors: ['Campaign not found.'] };

  const current = db.campaigns[idx];
  const merged = {
    ...current,
    ...updates,
    id: current.id,
    impressions: current.impressions,
    clicks: current.clicks,
    updatedAt: new Date().toISOString(),
  };

  const errors = validateCampaignPayload(merged);
  if (errors.length > 0) return { ok: false, errors };

  const conflicts = detectCampaignConflicts(db, merged, id);
  db.campaigns[idx] = merged;
  appendAuditLog(db, {
    actor,
    action: 'campaign.update',
    target: id,
    details: `Status: ${merged.status}`,
  });
  await writeAdDb(db);
  return { ok: true, campaign: merged, conflicts };
}

export async function deleteCampaign(id, actor = 'admin') {
  const db = await readAdDb();
  const existing = db.campaigns.find((c) => c.id === id);
  if (!existing) return { ok: false, errors: ['Campaign not found.'] };
  db.campaigns = db.campaigns.filter((c) => c.id !== id);
  appendAuditLog(db, {
    actor,
    action: 'campaign.delete',
    target: id,
    details: existing.name,
  });
  await writeAdDb(db);
  return { ok: true };
}

/**
 * Select the highest-priority eligible active direct campaign for a placement.
 */
export function selectEligibleCampaign(db, { gameId, placementId, position, deviceType }) {
  if (!db || db.settings?.globalMode !== AD_MODES.ENABLED) return null;
  const today = new Date().toISOString().slice(0, 10);
  const plCfg = placementId ? db.placementConfigs?.[placementId] : null;

  const isEligible = (c) => {
    if (!c || c.status !== 'active') return false;
    if (c.startDate && c.startDate > today) return false;
    if (c.endDate && c.endDate < today) return false;
    if (c.maxClicks > 0 && c.clicks >= c.maxClicks) return false;
    if (c.dailyImpressionCap > 0) {
      const todayImps = (db.events || []).filter(
        (e) => e.campaignId === c.id && e.date === today && e.type === 'impression'
      ).reduce((sum, event) => sum + (event.count ?? 1), 0);
      if (todayImps >= c.dailyImpressionCap) return false;
    }

    const hasSpecificPlacements =
      Array.isArray(c.targetPlacements) && c.targetPlacements.length > 0;
    const placementOk = hasSpecificPlacements
      ? placementId && c.targetPlacements.includes(placementId)
      : true;
    const gameOk = c.targetGames.includes('all') || c.targetGames.includes(gameId);
    const posOk = c.targetPositions.includes('all') || c.targetPositions.includes(position);
    const devOk = c.targetDevices.includes(deviceType);

    return placementOk && gameOk && posOk && devOk;
  };

  // If placement explicitly pins a directCampaignId, prefer it
  let chosen = null;
  if (plCfg?.directCampaignId) {
    const pinned = (db.campaigns || []).find((c) => c.id === plCfg.directCampaignId);
    if (isEligible(pinned)) chosen = pinned;
  }

  if (!chosen) {
    const eligible = (db.campaigns || [])
      .filter(isEligible)
      .sort((a, b) => (b.priority || 10) - (a.priority || 10));
    chosen = eligible[0] || null;
  }

  if (!chosen) return null;

  const isMobile = deviceType === 'mobile' || deviceType === 'tablet';
  const creativeId = isMobile && chosen.mobileCreativeId ? chosen.mobileCreativeId : chosen.creativeId;
  const creative = (db.creatives || []).find((cr) => cr.id === creativeId && cr.status !== 'archived') || null;
  return { campaign: chosen, creative };
}

const recentEventsCache = new Map();

export async function recordAdEvent({ type, campaignId, gameId, placementId, position, deviceType, clientKey, receiptId }) {
  if (type !== 'impression' && type !== 'click') {
    return { ok: false, reason: 'Invalid event type.' };
  }

  const db = process.env.ADMIN_MYSQL_URL ? await servingSnapshot() : await readAdDb();
  if (db.settings?.globalMode !== AD_MODES.ENABLED) {
    return { ok: false, reason: 'Tracking ignored outside enabled mode.' };
  }

  const context = { gameId, placementId, position, deviceType };
  const bannerId = houseBannerId(db, context);
  const house = Boolean(bannerId && bannerId === campaignId);
  if (!receiptId || (!house && !directSlotEnabled(db, context))) return { ok: false, reason: 'Inactive placement.' };
  const receiptKey = receiptId + ':' + type;
  if (db.recentReceipts?.[receiptKey] || db.events.some(event => event.receiptId === receiptId && event.type === type)) {
    return { ok: true, deduplicated: true };
  }
  if (!house && selectEligibleCampaign(db, context)?.campaign.id !== campaignId) {
    return { ok: false, reason: 'Campaign no longer eligible.' };
  }
  const cmpIdx = db.campaigns.findIndex((c) => c.id === campaignId && c.status === 'active');
  if (!house && cmpIdx === -1) {
    return { ok: false, reason: 'Campaign not active.' };
  }

  const dedupKey = `${clientKey}:${campaignId}:${placementId}:${type}`;
  const now = Date.now();
  const lastSeen = recentEventsCache.get(dedupKey);
  if (lastSeen && now - lastSeen < 30000) {
    return { ok: true, deduplicated: true };
  }
  if (process.env.ADMIN_MYSQL_URL) {
    const result = await countSqlEvent({ receiptKey, campaignId, house, type, gameId, placementId, deviceType });
    if (result.ok && !result.deduplicated) {
      recentEventsCache.set(dedupKey, now);
      if (recentEventsCache.size > 5000) recentEventsCache.delete(recentEventsCache.keys().next().value);
    }
    return result;
  }
  recentEventsCache.set(dedupKey, now);
  if (recentEventsCache.size > 5000) {
    const firstKey = recentEventsCache.keys().next().value;
    recentEventsCache.delete(firstKey);
  }

  if (!house) {
    const counter = type === 'impression' ? 'impressions' : 'clicks';
    db.campaigns[cmpIdx][counter] += 1;

  }

  // Keep only a bounded replay window for receipts. Existing single events
  // remain readable as count=1; new traffic updates one daily bucket per slice.
  const receipts = db.recentReceipts ??= {};
  for (const key of Object.keys(receipts)) {
    if (receipts[key] > now) break;
    delete receipts[key];
  }
  if (Object.keys(receipts).length >= 10000) return { ok: false, reason: 'Tracking capacity reached.' };
  receipts[receiptKey] = now + 3600000;
  const date = new Date(now).toISOString().slice(0, 10);
  const bucket = db.events.find(e => e.count && e.date === date && e.type === type &&
    e.gameId === gameId && e.placementId === placementId && e.position === position &&
    e.deviceType === deviceType && (house ? e.bannerId === bannerId : e.campaignId === campaignId));
  if (bucket) bucket.count++;
  else db.events.push({ date, type, count: 1, campaignId: house ? null : campaignId,
    ...(house ? { bannerId } : {}), gameId, placementId, position, deviceType });

  await writeAdDb(db);
  return { ok: true };
}
