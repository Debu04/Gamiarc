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
  let owner;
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
      owner = response.headers.get('X-Record-Session');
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
    if (owner) {
      const profileUrl = origin + '/api/player/profile';
      const profile = await (await fetch(profileUrl, { headers: { cookie } })).json();
      assert.equal(profile.email, email);
      async function editProfile(changes) {
        return fetch(profileUrl, {
          method: 'PATCH', headers: { cookie, origin, 'Content-Type': 'application/json' },
          body: JSON.stringify({ ...profile, ...changes }),
        });
      }
      assert.equal((await editProfile({ owner: 'stale' })).status, 403);
      assert.equal((await editProfile({ avatar: 'https://example.invalid/test' })).status, 400);
      assert.equal((await editProfile({ name: 'Updated' })).status, 200);
      assert.equal((await (await fetch(profileUrl, { headers: { cookie } })).json()).name, 'Updated');
      assert.equal((await editProfile({ name })).status, 200);
      // This newly created disposable account must remain private by default.
      async function submit(game, key, value, status = 200) {
        const response = await fetch(origin + '/api/records', {
          method: 'POST', headers: { cookie, origin, 'Content-Type': 'application/json' },
          body: JSON.stringify({ game, key, value, owner, version: 1 }),
        });
        assert.equal(response.status, status);
        return (await response.json()).best;
      }
      await submit('ludo', 'unknown', 1, 400);
      await submit('sudoku', 'easy', -1000, 400);
      assert.equal(await submit('sudoku', 'easy', 41000), 41000);
      assert.equal(await submit('sudoku', 'easy', 52000), 41000);
      assert.equal(await submit('sudoku', 'easy', 40000), 40000);
      assert.equal(await submit('prism', 'rush', 50), 50);
      assert.equal(await submit('prism', 'rush', 50), 50);
      assert.equal(await submit('prism', 'rush', 12), 50);
      const url = origin + '/api/records?game=prism&key=rush';
      const mine = await (await fetch(url, { headers: { cookie } })).json();
      assert.equal(mine.best, 50);
      assert.equal(mine.optedIn, false);
      assert.equal((await (await fetch(url)).json()).best, null);
      console.log('Record and default privacy checks passed');
    }
    await check('logout', 200);
    assert.equal(await check(null, 200), null);
    await check('login', 401, {password: 'wrong'});
    assert.deepEqual(await check('login', 200), {name, email});
    if (owner) {
      const replacement = randomBytes(24).toString('hex');
      const change = (current, source = origin) => fetch(origin + '/api/player/access', {
        method: 'POST', headers: { cookie, origin: source, 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'changePassword', current, password: replacement }),
      });
      assert.equal((await change(password, 'https://invalid.example')).status, 403);
      assert.equal((await change('wrong')).status, 403);
      assert.equal((await change(password)).status, 200);
      assert.equal(await check(null, 200), null);
      await check('login', 401);
      assert.deepEqual(await check('login', 200, { password: replacement }), { name, email });
      console.log('Password change and session revocation checks passed');
    }
    await check('logout', 200);
    assert.equal(await check(null, 200), null);
  } else {
    await check('login', 503);
  }
  console.log('Player API checks passed');
}
