import mysql from 'mysql2/promise';

// Server-only, lazy and independent. Importing this module opens no connections.
function poolFor(name, legacyName) {
  const key = Symbol.for('gamiarc.mysql.' + name);
  return () => {
    if (globalThis[key]) return globalThis[key];
    const prefix = process.env[name + '_MYSQL_URL'] ? name : legacyName;
    const uri = prefix && process.env[prefix + '_MYSQL_URL'];
    if (!uri) throw new Error(name + '_MYSQL_URL is not configured');
    globalThis[key] = mysql.createPool({
      uri, connectionLimit: 4, connectTimeout: 3000, waitForConnections: false,
      charset: 'utf8mb4_unicode_ci',
      ...(process.env[prefix + '_MYSQL_TLS'] === '1' && { ssl: { rejectUnauthorized: true } }),
    });
    return globalThis[key];
  };
}

export const adminDatabase = poolFor('ADMIN');
export const usersDatabase = poolFor('USERS', 'PLAYER');
export const gamesDatabase = poolFor('GAMES');
