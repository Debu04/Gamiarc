import mysql from 'mysql2/promise';

let pool;
function database() {
  const uri = process.env.PLAYER_MYSQL_URL;
  if (!uri) throw new Error('Player database missing');
  return pool ??= mysql.createPool({
    uri, connectionLimit: 4, connectTimeout: 3000, waitForConnections: false,
    ...(process.env.PLAYER_MYSQL_TLS === '1' && { ssl: { rejectUnauthorized: true } })
  });
}

async function query(sql, params, db = database()) {
  const [rows] = await db.execute({ sql, timeout: 4000 }, params);
  return rows;
}

export async function allowAttempt(bucket, limit) {
  await query(
    'INSERT INTO gamiarc_player_attempts VALUES (?, 1, UTC_TIMESTAMP() + INTERVAL 15 MINUTE) ' +
    'ON DUPLICATE KEY UPDATE attempts = attempts + 1', [bucket]);
  const [row] = await query('SELECT attempts FROM gamiarc_player_attempts WHERE bucket = ?', [bucket]);
  return row.attempts <= limit;
}

export async function credentials(email) {
  const [row] = await query('SELECT id, display_name AS name, password_hash FROM gamiarc_players WHERE email = ?', [email]);
  return row;
}

export async function googlePlayer(sub) {
  const [player] = await query('SELECT id, display_name AS name, email FROM gamiarc_players WHERE google_sub = ?', [sub]);
  return player;
}

export async function issueSession({ id, name, email, hash, sub }, token, lifetime) {
  const db = await database().getConnection();
  try {
    await db.beginTransaction();
    if (!id) {
      const result = sub
        ? await query('INSERT INTO gamiarc_players (display_name, email, google_sub) VALUES (?, ?, ?)', [name, email, sub], db)
        : await query('INSERT INTO gamiarc_players (display_name, email, password_hash) VALUES (?, ?, ?)', [name, email, hash], db);
      id = result.insertId;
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
    'ON p.id = s.player_id WHERE token_hash = ? AND expires_at > UTC_TIMESTAMP()', [token]);
  return row ?? null;
}

export function revoke(token) {
  return query('DELETE FROM gamiarc_player_sessions WHERE token_hash = ?', [token]);
}
