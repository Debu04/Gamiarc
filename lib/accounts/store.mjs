import { randomBytes } from 'node:crypto';
import { extended } from './session.mjs';
import { usersDatabase as database } from '../server/databasePools.mjs';

function ensureActive(account) {
  if (account?.status !== 'active') {
    throw Object.assign(new Error('Account inactive'), { code: 'ACCOUNT_INACTIVE' });
  }
}

export async function query(sql, params, db = database()) {
  const [rows] = await db.execute({ sql, timeout: 4000 }, params);
  return rows;
}

export async function allowAttempt(bucket, limit) {
  await query(
    'INSERT INTO gamiarc_player_attempts (bucket, attempts, expires_at) VALUES (?, 1, UTC_TIMESTAMP() + INTERVAL 15 MINUTE) ' +
    'ON DUPLICATE KEY UPDATE attempts = attempts + 1', [bucket]);
  const [row] = await query('SELECT attempts FROM gamiarc_player_attempts WHERE bucket = ?', [bucket]);
  return row.attempts <= limit;
}

export async function credentials(email) {
  const fields = extended() ? ', email_verified_at' : '';
  const [row] = await query('SELECT id, display_name AS name, password_hash' + fields + ' FROM gamiarc_players WHERE email = ?', [email]);
  return row;
}

export async function googlePlayer(sub) {
  const [player] = await query('SELECT id, display_name AS name, email FROM gamiarc_players WHERE google_sub = ?', [sub]);
  return player;
}

export async function issueSession({ id, name, email, hash, sub, password_hash }, token, lifetime) {
  const db = await database().getConnection();
  try {
    await db.beginTransaction();
    if (!id) {
      const result = sub
        ? await query('INSERT INTO gamiarc_players (display_name, email, google_sub) VALUES (?, ?, ?)', [name, email, sub], db)
        : await query('INSERT INTO gamiarc_players (display_name, email, password_hash) VALUES (?, ?, ?)', [name, email, hash], db);
      id = result.insertId;
    }
    // A feature rollback must never restore access to suspended accounts.
    if (!extended() && !hash) {
      try {
        const [row] = await query('SELECT status FROM gamiarc_players WHERE id=? FOR UPDATE', [id], db);
        ensureActive(row);
      } catch (error) {
        if (error.code !== 'ER_BAD_FIELD_ERROR') throw error; // original pre-status schema
      }
    }
    if (extended()) {
      // Serialize password reset and login. A stale password cannot create a new session.
      const [account] = await query("SELECT status, password_hash FROM gamiarc_players WHERE id=? FOR UPDATE", [id], db);
      ensureActive(account);
      if (password_hash && account.password_hash !== password_hash) throw new Error('Inactive login');
      await query("UPDATE gamiarc_players SET last_login_at=UTC_TIMESTAMP(), username=COALESCE(username, ?), email_verified_at=IF(google_sub IS NOT NULL AND email=?,COALESCE(email_verified_at,UTC_TIMESTAMP()),email_verified_at) WHERE id=?",
        ['p_' + randomBytes(8).toString('hex'), sub ? email : '', id], db);
    }
    await query('INSERT INTO gamiarc_player_sessions (token_hash, player_id, expires_at) VALUES (?, ?, UTC_TIMESTAMP() + INTERVAL ? SECOND)', [token, id, lifetime], db);
    await db.commit();
  } catch (error) {
    db.destroy();
    throw error;
  }
  db.release();
}

export async function profile(token) {
  const [row] = await query(
    'SELECT display_name AS name, email FROM gamiarc_players p JOIN gamiarc_player_sessions s ' +
    'ON p.id = s.player_id WHERE token_hash = ? AND expires_at > UTC_TIMESTAMP()' + (extended() ? " AND p.status='active'" : ''), [token]);
  return row ?? null;
}

export function revoke(token) {
  return query('DELETE FROM gamiarc_player_sessions WHERE token_hash = ?', [token]);
}
