import assert from 'node:assert/strict';
import { matches, passwordHash } from '../lib/accounts/password.mjs';
import { randomBytes } from 'node:crypto';

const password = randomBytes(20).toString('hex');
const hash = await passwordHash(password);
assert.notEqual(hash, await passwordHash(password));
assert(await matches(password, hash));
assert(!await matches('wrong', hash));
assert(!await matches(password, undefined));
console.log('Password checks passed');

const origin = process.env.PLAYER_TEST_ORIGIN;
if (origin) {
  const endpoint = origin + '/api/player';
  const email = 'test-' + randomBytes(10).toString('hex') + '@example.invalid';
  const name = 'Player test';
  let cookie = '';
  async function check(action, status, overrides = {}, source = origin) {
    const response = await fetch(endpoint, {
      headers: { cookie, origin: source, 'Content-Type': 'application/json' },
      ...(action && { method: 'POST', body: JSON.stringify({ action, name, email, password, ...overrides }) })
    });
    assert.equal(response.status, status, action || 'session');
    const data = await response.json();
    if (response.headers.has('set-cookie') && data.player) {
      const header = response.headers.get('set-cookie');
      assert.match(header, /HttpOnly/i);
      cookie = header.split(';')[0];
    }
    return data.player;
  }
  assert.equal(await check(null, 200), null);
  await check('signup', 403, {}, 'https://invalid.example');
  await check('signup', 400, {password: 'short'});
  if (process.env.PLAYER_TEST_CREATE === '1') {
    console.log('Creating disposable player', email);
    assert.deepEqual(await check('signup', 200), {name, email});
    assert.deepEqual(await check(null, 200), {name, email});
    await check('signup', 409, {email: email.toUpperCase()});
    await check('logout', 200);
    assert.equal(await check(null, 200), null);
    await check('login', 401, {password: 'wrong'});
    assert.deepEqual(await check('login', 200), {name, email});
    await check('logout', 200);
    assert.equal(await check(null, 200), null);
  } else {
    await check('login', 503);
  }
  console.log('Player API checks passed');
}
