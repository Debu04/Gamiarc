import { gamesDatabase } from '../server/databasePools.mjs';
import { query } from '../accounts/store.mjs';

// Both caches have a fixed key space (the shipped rules), coalesce concurrent
// misses, and never cache session data or an individual player's private best.
const rules = new Map();
const boards = new Map();
async function cached(cache, rule, ttl, load) {
  const found = cache.get(rule);
  if (found?.until > Date.now()) return found.value;
  const entry = { until: Date.now() + ttl, value: load() };
  cache.set(rule, entry);
  try {
    return await entry.value;
  } catch (error) {
    if (cache.get(rule) === entry) cache.delete(rule);
    throw error;
  }
}

export function active(rule) {
  return cached(rules, rule, 60000, async () => {
    const rows = await query(
      "SELECT 1 FROM leaderboard_categories c JOIN games g ON g.game_id=c.game_id " +
      "WHERE c.game_id=? AND category_key=? AND metric=? AND direction=? AND rules_version=? " +
      "AND active=1 AND eligibility='unverified' AND g.status='published'",
      [rule.game, rule.key, rule.metric, rule.direction, rule.version], gamesDatabase());
    return rows.length === 1;
  });
}

export async function identity(token) {
  if (!token) return null;
  const [player] = await query(
    "SELECT p.id,p.email_verified_at,p.leaderboard_opt_in FROM gamiarc_players p " +
    "JOIN gamiarc_player_sessions s ON p.id=s.player_id WHERE s.token_hash=? " +
    "AND s.expires_at>UTC_TIMESTAMP() AND p.status='active'", [token]);
  return player;
}

export async function own(id, rule) {
  const [row] = await query(
    'SELECT best_value FROM user_game_records WHERE user_id=? AND game_id=? AND category_id=? AND rules_version=?',
    [id, rule.game, rule.key, rule.version]);
  return row?.best_value ?? null;
}

export async function improve(id, rule, value) {
  // MySQL evaluates assignments left to right. Compare before assigning the
  // normalized ranking key last. Equal submissions preserve the original tie time.
  const rank = rule.direction === 'asc' ? value : -value;
  const level = rule.metric === 'level' ? value : null;
  await query(
    'INSERT INTO user_game_records (user_id,game_id,category_id,best_value,ranking_value,best_achieved_at,highest_level,rules_version) ' +
    'VALUES (?,?,?,?,?,UTC_TIMESTAMP(3),?,?) ON DUPLICATE KEY UPDATE ' +
    'best_achieved_at=IF(rules_version=? AND ranking_value>?,UTC_TIMESTAMP(3),best_achieved_at), ' +
    'best_value=IF(rules_version=? AND ranking_value>?,?,best_value), ' +
    'highest_level=IF(rules_version=? AND ranking_value>?,?,highest_level), ' +
    'ranking_value=IF(rules_version=?,LEAST(ranking_value,?),ranking_value)',
    [id, rule.game, rule.key, value, rank, level, rule.version, rule.version, rank,
      rule.version, rank, value, rule.version, rank, level, rule.version, rank]);
  return own(id, rule);
}

export function top(rule) {
  return cached(boards, rule, 10000, () => query(
    "SELECT p.username, r.best_value AS value FROM user_game_records r " +
    "JOIN gamiarc_players p ON p.id=r.user_id WHERE r.game_id=? AND r.category_id=? AND r.rules_version=? " +
    "AND p.status='active' AND p.leaderboard_opt_in=1 AND p.email_verified_at IS NOT NULL AND p.username IS NOT NULL " +
    "ORDER BY r.ranking_value,r.best_achieved_at,r.user_id LIMIT 100",
    [rule.game, rule.key, rule.version]));
}

export function invalidateBoards() { boards.clear(); }

export async function visibility(player, enabled) {
  if (enabled && !player.email_verified_at) return false;
  await query("UPDATE gamiarc_players SET leaderboard_opt_in=? WHERE id=? AND status='active'", [enabled, player.id]);
  boards.clear();
  return true;
}

