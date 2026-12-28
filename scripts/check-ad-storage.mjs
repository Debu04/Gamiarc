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
const schema = read('01_create_tables.sql'), seed = read('03_seed_games_and_placements.sql'), upgrade = read('04_upgrade_existing_tables.sql');
assert.equal((schema.match(/CREATE TABLE IF NOT EXISTS/g) || []).length, 12);
const games = getRegisteredGames(), placements = getAllGamePlacements();
for (const game of games) assert(seed.includes("'" + game.gameId + "'"), game.gameId);
for (const slot of placements) assert(seed.includes("'" + slot.placementId + "'"), slot.placementId);
assert.equal((seed.match(/\('gamiarc-/g) || []).length, placements.length);
for (const statement of [schema, seed, upgrade]) assert(!/^\s*(DROP|TRUNCATE|DELETE|REPLACE)\s/im.test(statement));
console.log('PASS: WebP validation, 12 schema tables, ' + games.length + ' games, ' + placements.length + ' placement IDs; no destructive statements.');
