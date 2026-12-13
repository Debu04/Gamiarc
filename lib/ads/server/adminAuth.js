import crypto from 'crypto';
import { cookies } from 'next/headers';

export const ADMIN_COOKIE_NAME = 'gamiarc_admin_session';
const SESSION_TTL_MS = 1000 * 60 * 60 * 12; // 12 hours

function getSecretAndPassword() {
  const isProd = process.env.NODE_ENV === 'production';
  const secret = process.env.GAMIARC_ADMIN_SECRET || '';
  const password = process.env.GAMIARC_ADMIN_PASSWORD || process.env.ADMIN_PASSWORD || secret;

  if (!secret || !password) {
    if (isProd) {
      return { configured: false, secret: '', password: '' };
    }
    // Local development fallback only
    return {
      configured: false,
      devFallback: true,
      secret: 'gamiarc-local-dev-secret-do-not-use-in-prod',
      password: 'gamiarc-dev-admin',
    };
  }

  return { configured: true, devFallback: false, secret, password };
}

function signPayload(payloadB64, secret) {
  return crypto.createHmac('sha256', secret).update(payloadB64).digest('base64url');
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

  const [payloadB64, sig] = token.split('.');
  if (!payloadB64 || !sig) return false;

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
    return { ok: false, configured: cfg.configured, devFallback: Boolean(cfg.devFallback) };
  }
  const a = Buffer.from(candidate);
  const b = Buffer.from(cfg.password);
  const ok = a.length === b.length && crypto.timingSafeEqual(a, b);
  return { ok, configured: cfg.configured, devFallback: Boolean(cfg.devFallback) };
}

export function getAuthConfigurationStatus() {
  const cfg = getSecretAndPassword();
  return {
    configured: cfg.configured,
    devFallback: Boolean(cfg.devFallback),
  };
}

export async function requireAdminRequest(request) {
  const cfg = getSecretAndPassword();
  // When GAMIARC_ADMIN_SECRET is not configured (local dev / local testing mode),
  // allow Admin Center API access without login as requested.
  if (!cfg.configured) {
    return { ok: true, actor: 'local-admin' };
  }

  // CSRF check for mutating requests
  const method = request?.method || 'GET';
  if (['POST', 'PATCH', 'PUT', 'DELETE'].includes(method)) {
    const origin = request.headers.get('origin');
    const host = request.headers.get('host');
    if (origin && host) {
      try {
        const originHost = new URL(origin).host;
        if (originHost !== host) {
          return { ok: false, status: 403, error: 'CSRF origin mismatch.' };
        }
      } catch {
        return { ok: false, status: 403, error: 'Invalid origin header.' };
      }
    }
  }

  const cookieStore = await cookies();
  const token = cookieStore.get(ADMIN_COOKIE_NAME)?.value;
  if (!verifyAdminSessionToken(token)) {
    return { ok: false, status: 401, error: 'Unauthorized. Please sign in to AdManager.' };
  }

  return { ok: true, actor: 'admin' };
}
