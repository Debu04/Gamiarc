import { gamesDatabase } from './databasePools.mjs';
import { GAMES } from '../games.js';

// Only shipped routes are eligible. SQL cannot add scripts, URLs or engines.
// A temporary database outage must not take guest gameplay offline.
let cache;
export function catalogue() {
  if (!process.env.GAMES_MYSQL_URL) return GAMES;
  if (cache?.until > Date.now()) return cache.promise;
  cache = { until: Date.now() + 60000, promise: load().catch(() => GAMES) };
  return cache.promise;
}

async function load() {
  const [rows] = await gamesDatabase().execute({
    sql: 'SELECT g.game_id,g.name,g.status,c.category FROM games g LEFT JOIN game_categories c ON c.category=g.category LIMIT 1000',
    timeout: 2000,
  });
  const index = new Map(rows.map(row => [row.game_id, row]));
  return GAMES.flatMap(game => {
    const row = index.get(game.id);
    if (!row) return [game];
    if (['archived', 'hidden'].includes(row.status)) return [];
    return [{ ...game, name: row.name || game.name, category: row.category || game.category,
      status: game.status === 'published' && row.status === 'published' ? 'published' : 'coming-soon' }];
  });
}
