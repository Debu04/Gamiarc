import assert from 'node:assert/strict';
import fs from 'node:fs';
import sharp from 'sharp';
import { validateAdImage } from '../lib/ads/server/adImageValidation.js';
import { getRegisteredGames, getAllGamePlacements } from '../lib/ads/adPlacementRegistry.js';

// Local-only regression checks; never opens a database or modifies user data.
const image = format => sharp({ create: { width: 160, height: 600, channels: 3, background: '#7950e8' } }).toFormat(format).toBuffer();
const webp = await image('webp'), png = await image('png');
const uri = bytes => 'data:image/webp;base64,' + bytes.toString('base64');
const valid = await validateAdImage(uri(webp));
assert.equal(valid.width, 160);
assert.equal(valid.height, 600);
assert((await validateAdImage('data:image/png;base64,' + png.toString('base64'))).error);
assert((await validateAdImage(uri(png))).error);
assert((await validateAdImage(uri(Buffer.from('RIFF0000WEBP')))).error);
assert((await validateAdImage(uri(Buffer.alloc(1500001)))).error);
assert((await validateAdImage('/images/banner.jpg')).error);
assert(!(await validateAdImage('/images/banner.webp')).error);
assert(!(await validateAdImage('', { allowEmpty: true })).error);
assert((await validateAdImage('https://example.invalid/banner.png')).error);
assert(!(await validateAdImage('https://example.invalid/banner.webp')).error);

const read = name => fs.readFileSync(new URL('../docs/mysql/' + name, import.meta.url), 'utf8');
const admin = read('gamiarc_admin.sql');
const users = read('gamiarc_users.sql');
const catalogue = read('gamiarc_games.sql');
for (const [sql, count] of [[admin, 13], [users, 6], [catalogue, 5]]) {
  // Operators paste section 0 into phpMyAdmin before deciding whether to import.
  // Keep it free of writes and ensure every table has a key and column check.
  const [preflight, migration] = sql.split('-- END PREFLIGHT');
  assert(migration, 'Missing preflight boundary');
  assert(!/\b(ALTER|CREATE|INSERT|UPDATE|DELETE|REPLACE|DROP|TRUNCATE)\b/i.test(
    preflight.replace(/^\s*--.*$/gm, '')
  ));
  for (const [, table] of migration.matchAll(/CREATE TABLE IF NOT EXISTS `?(\w+)/g)) {
    assert(preflight.includes("'" + table + "' AS object_name"), table);
    assert(preflight.includes("WHEN '" + table + "' THEN COUNT"), table);
  }
  assert.equal((sql.match(/CREATE TABLE IF NOT EXISTS/g) || []).length, count);
  assert.equal((sql.match(/ENGINE=InnoDB DEFAULT CHARSET=utf8mb4/g) || []).length, count);
  const executable = sql.replace(/^\s*--.*$/gm, '');
  assert(!/\b(DROP|TRUNCATE|DELETE FROM|REPLACE INTO|ON DUPLICATE KEY UPDATE)\b/i.test(executable));
  assert(!/REFERENCES\s+[`\w]+\./i.test(executable));
}
assert(!/INSERT (?:IGNORE )?INTO (?:gamiarc_players|user_game_records)\b/i.test(users));
assert(!/CREATE TABLE IF NOT EXISTS (ad_image_assets|player_game_data|game_levels)\b/i.test(admin + users + catalogue));
const { categories } = await import('../lib/records/categories.mjs');
for (const { game, key, metric, direction } of categories) {
  assert(catalogue.includes([game, key, metric, direction].map(v => "'" + v + "'").join(',')), key);
}
assert.match(users, /UNIQUE KEY uq_player_google_sub/);
assert.match(admin, /UNIQUE INDEX uq_receipt_type/);
// The original eight-table release used mime_type and had no placement slot_key.
for (const field of ['slot_key', 'format', 'alt_text', 'daily_impression_cap']) {
  assert(admin.includes('ADD COLUMN ' + field + ' '), field);
}
const games = getRegisteredGames(), placements = getAllGamePlacements();
for (const game of games) {
  assert(admin.includes("'" + game.gameId + "'"), game.gameId);
  assert(catalogue.includes("('" + game.gameId + "',"), game.gameId);
}
for (const slot of placements) assert(admin.includes("'" + slot.placementId + "'"), slot.placementId);
assert.equal((admin.match(/\('gamiarc-/g) || []).length, placements.length);
console.log('PASS: WebP validation, three schemas, ' + games.length + ' games, ' + placements.length + ' placement IDs.');
