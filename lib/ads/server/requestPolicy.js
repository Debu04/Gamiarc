import { createHash } from 'node:crypto';

export function validOrigin(request) {
  const origin = request.headers.get('origin');
  if (!request.headers.get('host') || !origin || origin === 'null') return false;
  try {
    const expected = process.env.GAMIARC_ORIGIN ||
      ((process.env.NODE_ENV === 'production' ? 'https://' : new URL(request.url).protocol + '//') + request.headers.get('host'));
    return !!origin && origin === new URL(expected).origin &&
      request.headers.get('sec-fetch-site') !== 'cross-site';
  } catch {
    return false;
  }
}

// Only enable behind a proxy that overwrites X-Real-IP and blocks direct access.
export function clientId(request, includeAgent = false) {
  const ip = process.env.GAMIARC_TRUST_PROXY === '1' ? request.headers.get('x-real-ip') : null;
  return createHash('sha256').update(JSON.stringify([ip, includeAgent && request.headers.get('user-agent')])).digest('hex');
}

const counters = new Map();
export function withinLimit(key, max, interval = 60000) {
  const now = Date.now();
  let bucket = counters.get(key);
  if (!bucket || bucket.until <= now) {
    if (counters.size >= 10000) {
      for (const [id, item] of counters) if (item.until <= now) counters.delete(id);
      if (counters.size >= 10000) return false;
    }
    bucket = { count: 0, until: now + interval };
    counters.set(key, bucket);
  }
  return ++bucket.count <= max;
}

export async function readJson(request, max = 65536) {
  if (request.headers.get('content-type')?.split(';')[0].trim().toLowerCase() !== 'application/json' ||
      Number(request.headers.get('content-length')) > max) throw new Error('Invalid body');
  const reader = request.body.getReader();
  const chunks = [];
  let size = 0;
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    size += value.byteLength;
    if (size > max) {
      await reader.cancel();
      throw new Error('Body too large');
    }
    chunks.push(value);
  }
  return JSON.parse(Buffer.concat(chunks).toString('utf8'));
}
