import { after } from 'next/server';
import { randomBytes } from 'node:crypto';
import { usersDatabase } from '../../../../lib/server/databasePools.mjs';
import { passwordHash } from '../../../../lib/accounts/password.mjs';
import { extended, playerOrigin, digest, session } from '../../../../lib/accounts/session.mjs';
import { query } from '../../../../lib/accounts/store.mjs';
import { readJson, withinLimit, clientId } from '../../../../lib/ads/server/requestPolicy';

const reply = status => Response.json({ ok: status < 300 }, { status, headers: { 'Cache-Control': 'no-store' } });

// Only the configured mail service receives a raw token. Never return it to a
// requesting browser or put it in a URL. The same response covers unknown email.
async function requestCode(request, data) {
  const url = new URL(process.env.PLAYER_MAIL_ENDPOINT);
  const secret = process.env.PLAYER_MAIL_SECRET;
  if (url.protocol !== 'https:' || !secret || secret.length < 32) return reply(503);
  const verify = data.action === 'requestVerification';
  const email = typeof data.email === 'string' ? data.email.trim().toLowerCase() : '';
  const token = session(request);
  if (verify && !token) return reply(401);
  if (!verify && (!email || email.length > 254)) return reply(400);
  // Respond before the lookup and delivery so mailbox existence isn't revealed
  // by the latency of the external email service.
  after(async () => {
    try {
      await deliver(verify, token, email, url, secret);
    } catch {
      console.error('Account mail delivery unavailable');
    }
  });
  return reply(202);
}

async function deliver(verify, token, email, url, secret) {
  const [account] = verify
    ? await query("SELECT p.id,p.email FROM gamiarc_players p JOIN gamiarc_player_sessions s ON s.player_id=p.id WHERE s.token_hash=? AND s.expires_at>UTC_TIMESTAMP() AND p.status='active' AND p.email_verified_at IS NULL", [token])
    : await query("SELECT id,email FROM gamiarc_players WHERE email=? AND status='active' AND password_hash IS NOT NULL", [email]);
  if (!account || !withinLimit('mail-user:' + account.id, 3, 900000)) return;
  const code = randomBytes(32).toString('hex');
  const purpose = verify ? 'verify' : 'reset';
  const hash = digest(code);
  await query('INSERT INTO user_auth_tokens (user_id,purpose,token_hash,expires_at) VALUES (?,?,?,UTC_TIMESTAMP()+INTERVAL 15 MINUTE) ' +
    'ON DUPLICATE KEY UPDATE token_hash=?,expires_at=UTC_TIMESTAMP()+INTERVAL 15 MINUTE', [account.id, purpose, hash, hash]);
  try {
    const response = await fetch(url, {
      method: 'POST', redirect: 'error', signal: AbortSignal.timeout(4000),
      headers: { Authorization: 'Bearer ' + secret, 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: account.email, purpose, code, expiresMinutes: 15 }),
    });
    if (!response.ok) throw new Error();
  } catch {
    await query('DELETE FROM user_auth_tokens WHERE token_hash=?', [hash]);
    throw new Error('Delivery failed');
  }
}

async function consume(request, data) {
  const reset = data.action === 'reset';
  if (typeof data.code !== 'string' || !/^[0-9a-f]{64}$/.test(data.code)) return reply(400);
  if (reset && (typeof data.password !== 'string' || data.password.length < 12 || data.password.length > 128)) return reply(400);
  const params = [digest(data.code), data.action];
  const find = 'SELECT user_id FROM user_auth_tokens WHERE token_hash=? AND purpose=? AND expires_at>UTC_TIMESTAMP()';
  if (!(await query(find, params)).length) return reply(400);
  const hash = reset ? await passwordHash(data.password) : null;
  const db = await usersDatabase().getConnection();
  try {
    await db.beginTransaction();
    const [row] = await query(find + ' FOR UPDATE', params, db);
    if (!row) throw new Error();
    const id = row.user_id;
    if (reset) {
      await query("UPDATE gamiarc_players SET password_hash=?,email_verified_at=COALESCE(email_verified_at,UTC_TIMESTAMP()) WHERE id=? AND status='active' AND password_hash IS NOT NULL", [hash, id], db);
      await query('DELETE FROM gamiarc_player_sessions WHERE player_id=?', [id], db);
      await query('DELETE FROM user_auth_tokens WHERE user_id=?', [id], db);
    } else {
      const result = await query("UPDATE gamiarc_players p JOIN gamiarc_player_sessions s ON p.id=s.player_id SET p.email_verified_at=UTC_TIMESTAMP() WHERE p.id=? AND s.token_hash=? AND s.expires_at>UTC_TIMESTAMP() AND p.status='active'", [id, session(request)], db);
      if (!result.affectedRows) throw new Error();
      await query('DELETE FROM user_auth_tokens WHERE token_hash=?', [params[0]], db);
    }
    await db.commit();
    return reply(200);
  } catch {
    await db.rollback();
    return reply(400);
  } finally { db.release(); }
}

export async function POST(request) {
  if (!extended()) return reply(404);
  if (!playerOrigin(request)) return reply(403);
  if (!withinLimit('access:' + clientId(request), 30) || !withinLimit('access-total', 120)) return reply(429);
  const data = await readJson(request, 2048).catch(() => null);
  try {
    if (['requestVerification', 'requestReset'].includes(data?.action)) return await requestCode(request, data);
    if (['verify', 'reset'].includes(data?.action)) return await consume(request, data);
    return reply(400);
  } catch { return reply(503); }
}

