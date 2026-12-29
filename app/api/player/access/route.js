import { after } from 'next/server';
import { randomBytes } from 'node:crypto';
import { usersDatabase } from '../../../../lib/server/databasePools.mjs';
import { accountMailer } from '../../../../lib/server/accountMail.mjs';
import { matches, passwordHash } from '../../../../lib/accounts/password.mjs';
import { extended, playerOrigin, digest, session } from '../../../../lib/accounts/session.mjs';
import { allowAttempt, query } from '../../../../lib/accounts/store.mjs';
import { readJson, withinLimit, clientId } from '../../../../lib/ads/server/requestPolicy';

const reply = status => Response.json({ ok: status < 300 }, { status, headers: { 'Cache-Control': 'no-store' } });

// Only the configured mail service receives a raw token. Never return it to a
// requesting browser or put it in a URL. The same response covers unknown email.
async function requestCode(request, data) {
  const send = accountMailer();
  const verify = data.action === 'requestVerification';
  const email = typeof data.email === 'string' ? data.email.trim().toLowerCase() : '';
  const token = session(request);
  if (verify && !token) return reply(401);
  if (!verify && (!email || email.length > 254)) return reply(400);
  // Respond before the lookup and delivery so mailbox existence isn't revealed
  // by the latency of the external email service.
  after(async () => {
    try {
      await deliver(verify, token, email, send);
    } catch {
      console.error('Account mail delivery unavailable');
    }
  });
  return reply(202);
}

async function deliver(verify, token, email, send) {
  const [account] = verify
    ? await query("SELECT p.id,p.email FROM gamiarc_players p JOIN gamiarc_player_sessions s ON s.player_id=p.id WHERE s.token_hash=? AND s.expires_at>UTC_TIMESTAMP() AND p.status='active' AND p.email_verified_at IS NULL", [token])
    : await query("SELECT id,email FROM gamiarc_players WHERE email=? AND status='active' AND password_hash IS NOT NULL", [email]);
  if (!account || !withinLimit('mail-user:' + (verify ? 'verify:' : 'reset:') + account.id, 3, 900000)) return;
  const code = randomBytes(16).toString('hex');
  const purpose = verify ? 'verify' : 'reset';
  const hash = digest(code);
  await query('INSERT INTO user_auth_tokens (user_id,purpose,token_hash,expires_at) VALUES (?,?,?,UTC_TIMESTAMP()+INTERVAL 15 MINUTE) ' +
    'ON DUPLICATE KEY UPDATE token_hash=?,expires_at=UTC_TIMESTAMP()+INTERVAL 15 MINUTE', [account.id, purpose, hash, hash]);
  try {
    await send({ email: account.email, purpose, code, expiresMinutes: 15 });
  } catch {
    await query('DELETE FROM user_auth_tokens WHERE token_hash=?', [hash]);
    throw new Error('Delivery failed');
  }
}

async function consume(request, data) {
  const reset = data.action === 'reset';
  if (typeof data.code !== 'string' || !/^(?:[0-9a-f]{32}|[0-9a-f]{64})$/.test(data.code)) return reply(400);
  if (reset && (typeof data.password !== 'string' || data.password.length < 12 || data.password.length > 128)) return reply(400);
  if (!reset && !session(request)) return reply(401);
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
      const changed = await query("UPDATE gamiarc_players SET password_hash=?,email_verified_at=COALESCE(email_verified_at,UTC_TIMESTAMP()) WHERE id=? AND status='active' AND password_hash IS NOT NULL", [hash, id], db);
      if (!changed.affectedRows) throw new Error();
      await revokeAccess(id, db);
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

// Both password flows invalidate all devices and outstanding mail codes in
// the same transaction as the password update. Never authenticate by email alone.
async function revokeAccess(id, db) {
  await query('DELETE FROM gamiarc_player_sessions WHERE player_id=?', [id], db);
  await query('DELETE FROM user_auth_tokens WHERE user_id=?', [id], db);
}

async function changePassword(request, { current, password }) {
  const token = session(request);
  if (!token) return reply(401);
  if (typeof current !== 'string' || !current || current.length > 128 ||
      typeof password !== 'string' || password.length < 12 || password.length > 128 ||
      current === password) return reply(400);

  const [account] = await query(
    "SELECT p.id,p.password_hash FROM gamiarc_players p JOIN gamiarc_player_sessions s ON s.player_id=p.id " +
    "WHERE s.token_hash=? AND s.expires_at>UTC_TIMESTAMP() AND p.status='active' AND p.password_hash IS NOT NULL",
    [token]);
  if (!account) return reply(401);
  const bucket = digest(Math.floor(Date.now() / 900000) + ':password-change:' + account.id);
  if (!await allowAttempt(bucket, 5)) return reply(429);
  if (!await matches(current, account.password_hash)) return reply(403);

  // Derive outside the transaction. Check both session and prior hash again
  // under lock so a concurrent reset, suspension or logout wins safely.
  const hash = await passwordHash(password);
  const db = await usersDatabase().getConnection();
  try {
    await db.beginTransaction();
    const result = await query(
      "UPDATE gamiarc_players p JOIN gamiarc_player_sessions s ON s.player_id=p.id SET p.password_hash=? " +
      "WHERE p.id=? AND p.status='active' AND BINARY p.password_hash=? AND s.token_hash=? AND s.expires_at>UTC_TIMESTAMP()",
      [hash, account.id, account.password_hash, token], db);
    if (!result.affectedRows) {
      await db.rollback();
      return reply(401);
    }
    await revokeAccess(account.id, db);
    await db.commit();
    return reply(200);
  } catch (error) {
    await db.rollback();
    throw error;
  } finally { db.release(); }
}

export async function POST(request) {
  if (!extended()) return reply(404);
  if (!playerOrigin(request)) return reply(403);
  if (!withinLimit('access:' + clientId(request), 30) || !withinLimit('access-total', 120)) return reply(429);
  const data = await readJson(request, 2048).catch(() => null);
  try {
    if (data?.action === 'changePassword') return await changePassword(request, data);
    if (['requestVerification', 'requestReset'].includes(data?.action)) return await requestCode(request, data);
    if (['verify', 'reset'].includes(data?.action)) return await consume(request, data);
    return reply(400);
  } catch { return reply(503); }
}

