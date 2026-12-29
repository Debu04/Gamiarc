import { createHash, createHmac, randomUUID, randomBytes, timingSafeEqual } from 'node:crypto';
import { clientId } from './requestPolicy.js';

const key = process.env.GAMIARC_AD_SECRET || process.env.GAMIARC_ADMIN_SECRET ||
  (globalThis.gamiarcReceiptKey ??= randomBytes(32));

function signature(data, request) {
  return createHmac('sha256', key).update('ad-v1:' + clientId(request, true) + ':' + data).digest();
}

export function issueReceipt(request, { gameId, placementId, position }, campaignId, deviceType) {
  const data = Buffer.from(JSON.stringify({
    gameId, placementId, position, campaignId, deviceType,
    receiptId: randomUUID(), expires: Date.now() + 3600000,
  })).toString('base64url');
  return data + '.' + signature(data, request).toString('base64url');
}

export function readReceipt(request, token) {
  if (typeof token !== 'string') return null;
  const [data, sig, ...extra] = token.split('.');
  if (!sig || extra.length) return null;
  const bytes = Buffer.from(sig, 'base64url');
  if (bytes.length !== 32 || !timingSafeEqual(bytes, signature(data, request))) return null;
  const receipt = JSON.parse(Buffer.from(data, 'base64url').toString());
  return receipt.expires > Date.now() ? receipt : null;
}

export function directSlotEnabled(db, { gameId, placementId }) {
  const slot = db.placementConfigs?.[placementId];
  return db.games?.[gameId]?.enabled && slot?.enabled && slot.source === 'direct' &&
    !slot.customBanner?.imageUrl && !slot.customBanner?.title;
}

export function houseBannerId(db, { gameId, placementId }) {
  const slot = db.placementConfigs?.[placementId];
  const banner = slot?.customBanner;
  if (!db.games?.[gameId]?.enabled || !slot?.enabled || slot.source !== 'direct' ||
      !(banner?.title || banner?.imageUrl)) return null;
  return 'house_' + createHash('sha256').update(JSON.stringify(banner)).digest('hex').slice(0, 20);
}
