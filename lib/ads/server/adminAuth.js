import { adminDatabase } from '../../server/databasePools.mjs';
import { validOrigin, withinLimit } from './requestPolicy.js';
import crypto from 'crypto';
import { cookies } from 'next/headers.js';

export const ADMIN_COOKIE_NAME = 'gamiarc_admin_session';
const SESSION_TTL_MS = 1000 * 60 * 60 * 12; // 12 hours

function getSecretAndPassword() {
  const secret = process.env.GAMIARC_ADMIN_SECRET || '';
  const password = process.env.GAMIARC_ADMIN_PASSWORD || '';
  const requireFactor = process.env.GAMIARC_REQUIRE_ADMIN_MFA === '1' ||
    (process.env.NODE_ENV === 'production' && process.env.GAMIARC_REQUIRE_ADMIN_MFA !== '0');
  if (requireFactor && !process.env.GAMIARC_ADMIN_TOTP_SECRET) return { configured: false, secret: '', password: '' };
  if (secret.trim().length < 32 || password.trim().length < 12 || secret === password) {
    return { configured: false, secret: '', password: '' };
  }
  return { configured: true, secret, password };
}

function signPayload(payloadB64, secret) {
  return crypto.createHmac('sha256', secret).update('admin-v2:').update(process.env.GAMIARC_ADMIN_TOTP_SECRET || '').update(process.env.GAMIARC_ADMIN_PASSWORD).update(':').update(payloadB64).digest('base64url');
}

export function createAdminSessionToken() {
  const cfg = getSecretAndPassword();
  if (!cfg.secret) return null;
  const payload = JSON.stringify({
    role: 'admin',
    nonce: crypto.randomUUID(),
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

// Optional six-digit authenticator factor, entered after the existing password.
// Only accept a fresh time step once on this single-process deployment.
let lastAccepted = -1;
function checkFactor(secret, code) {
  if (!/^[A-Z2-7]{32}$/.test(secret) || !/^[0-9]{6}$/.test(code)) return false;
  const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';
  const bits = Array.from(secret, c => alphabet.indexOf(c).toString(2).padStart(5, '0')).join('');
  const key = Buffer.from(bits.match(/.{8}/g).map(byte => parseInt(byte, 2)));
  const step = Math.floor(Date.now() / 30000);
  for (const counter of [step, step - 1, step + 1]) {
    if (counter <= lastAccepted) continue;
    const bytes = Buffer.alloc(8);
    bytes.writeBigUInt64BE(BigInt(counter));
    const mac = crypto.createHmac('sha1', key).update(bytes).digest();
    const value = (mac.readUInt32BE(mac[19] & 15) & 0x7fffffff) % 1000000;
    if (crypto.timingSafeEqual(Buffer.from(String(value).padStart(6, '0')), Buffer.from(code))) {
      lastAccepted = counter;
      return true;
    }
  }
  return false;
}

export function verifyAdminPassword(candidate) {
  const cfg = getSecretAndPassword();
  if (!cfg.password || typeof candidate !== 'string') {
    return { ok: false, configured: cfg.configured };
  }
  const factor = process.env.GAMIARC_ADMIN_TOTP_SECRET;
  const a = Buffer.from(factor ? candidate.slice(0, -7) : candidate);
  const b = Buffer.from(cfg.password);
  const ok = a.length === b.length && crypto.timingSafeEqual(a, b);
  return { ok: ok && (!factor || (candidate.at(-7) === ' ' && checkFactor(factor, candidate.slice(-6)))), configured: cfg.configured };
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
  if (!await authenticatedAdmin(token)) {
    return { ok: false, status: 401, error: 'Unauthorized. Please sign in to AdManager.' };
  }

  if (!withinLimit('admin', 600)) return { ok: false, status: 429, error: 'Too many requests.' };
  return { ok: true, actor: 'admin' };
}

// Keep the existing password + MFA gate. Database authorization is additional:
// the configured principal must still be an enabled owner on every request.
const digest = token => crypto.createHash('sha256').update(token).digest();

export async function registerSession(token) {
  if (!verifyAdminSessionToken(token)) return false;
  if (!process.env.ADMIN_MYSQL_URL) return true;
  if (!process.env.GAMIARC_ADMIN_EMAIL) return false;
  try {
    const pool = adminDatabase();
    await pool.execute('DELETE FROM admin_sessions WHERE expires_at <= UTC_TIMESTAMP() LIMIT 100');
    const [result] = await pool.execute(
      "INSERT INTO admin_sessions (token_hash,admin_id,expires_at) SELECT ?,id,UTC_TIMESTAMP()+INTERVAL 12 HOUR FROM admin_accounts WHERE email=? AND role='owner' AND enabled=1",
      [digest(token), process.env.GAMIARC_ADMIN_EMAIL || '']);
    return result.affectedRows === 1;
  } catch { return false; }
}

export async function authenticatedAdmin(token) {
  if (!verifyAdminSessionToken(token)) return false;
  if (!process.env.ADMIN_MYSQL_URL) return true;
  if (!process.env.GAMIARC_ADMIN_EMAIL) return false;
  try {
    const [rows] = await adminDatabase().execute(
      "SELECT 1 FROM admin_sessions s JOIN admin_accounts a ON s.admin_id=a.id WHERE s.token_hash=? AND s.expires_at>UTC_TIMESTAMP() AND a.email=? AND a.enabled=1 AND a.role='owner'",
      [digest(token), process.env.GAMIARC_ADMIN_EMAIL || '']);
    return rows.length === 1;
  } catch { return false; }
}

export async function revokeSession(token) {
  if (!token || !process.env.ADMIN_MYSQL_URL) return true;
  try {
    await adminDatabase().execute('DELETE FROM admin_sessions WHERE token_hash=?', [digest(token)]);
    return true;
  } catch { return false; }
}
