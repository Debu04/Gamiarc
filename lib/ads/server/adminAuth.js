import { validOrigin, withinLimit } from './requestPolicy.js';
import crypto from 'crypto';
import { cookies } from 'next/headers.js';

export const ADMIN_COOKIE_NAME = 'gamiarc_admin_session';
const SESSION_TTL_MS = 1000 * 60 * 60 * 12; // 12 hours

function getSecretAndPassword() {
  const secret = process.env.GAMIARC_ADMIN_SECRET || '';
  const password = process.env.GAMIARC_ADMIN_PASSWORD || '';
  if (secret.trim().length < 32 || password.trim().length < 12 || secret === password) {
    return { configured: false, secret: '', password: '' };
  }
  return { configured: true, secret, password };
}

function signPayload(payloadB64, secret) {
  return crypto.createHmac('sha256', secret).update('admin-v2:').update(process.env.GAMIARC_ADMIN_PASSWORD).update(':').update(payloadB64).digest('base64url');
}

export function createAdminSessionToken() {
  const cfg = getSecretAndPassword();
  if (!cfg.secret) return null;
  const payload = JSON.stringify({
    role: 'admin',
    iat: Date.now(),
    exp: Date.now() + SESSION_TTL_MS,
  });
  const payloadB64 = Buffer.from(payload, 'utf8').toString('base64url');
  const sig = signPayload(payloadB64, cfg.secret);
  return `${payloadB64}.${sig}`;
}

export function verifyAdminSessionToken(token) {
  if (!token || typeof token !== 'string' || !token.includes('.')) return false;
  const cfg = getSecretAndPassword();
  if (!cfg.secret) return false;

  const [payloadB64, sig, ...extra] = token.split('.');
  if (!payloadB64 || !sig || extra.length) return false;

  const expectedSig = signPayload(payloadB64, cfg.secret);
  const sigBuf = Buffer.from(sig);
  const expBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expBuf.length) return false;
  if (!crypto.timingSafeEqual(sigBuf, expBuf)) return false;

  try {
    const parsed = JSON.parse(Buffer.from(payloadB64, 'base64url').toString('utf8'));
    if (parsed.role !== 'admin' || typeof parsed.exp !== 'number') return false;
    return parsed.exp > Date.now();
  } catch {
    return false;
  }
}

export function verifyAdminPassword(candidate) {
  const cfg = getSecretAndPassword();
  if (!cfg.password || typeof candidate !== 'string') {
    return { ok: false, configured: cfg.configured };
  }
  const a = Buffer.from(candidate);
  const b = Buffer.from(cfg.password);
  const ok = a.length === b.length && crypto.timingSafeEqual(a, b);
  return { ok, configured: cfg.configured };
}

export function getAuthConfigurationStatus() {
  const cfg = getSecretAndPassword();
  return {
    configured: cfg.configured,
  };
}

export async function requireAdminRequest(request) {
  const cfg = getSecretAndPassword();
  if (!cfg.configured) {
    return { ok: false, status: 503, error: 'Admin access is not configured.' };
  }

  if (request.method !== 'GET' && !validOrigin(request)) {
    return { ok: false, status: 403, error: 'Invalid request origin.' };
  }

  const cookieStore = await cookies();
  const token = cookieStore.get(ADMIN_COOKIE_NAME)?.value;
  if (!verifyAdminSessionToken(token)) {
    return { ok: false, status: 401, error: 'Unauthorized. Please sign in to AdManager.' };
  }

  if (!withinLimit('admin', 600)) return { ok: false, status: 429, error: 'Too many requests.' };
  return { ok: true, actor: 'admin' };
}
