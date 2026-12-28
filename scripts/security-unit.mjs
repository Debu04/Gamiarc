import assert from 'node:assert/strict';
import { randomBytes } from 'node:crypto';
import { requireAdminRequest, verifyAdminSessionToken, createAdminSessionToken } from '../lib/ads/server/adminAuth.js';
import { validOrigin, readJson } from '../lib/ads/server/requestPolicy.js';
import { cleanAdCode } from '../lib/ads/server/adMarkup.js';

const random = () => randomBytes(32).toString('hex');
for (const mode of ['production','development']) {
  process.env.NODE_ENV = mode;
  for (const [secret,password] of [['',random()],[random(),''],['short',random()],[random(),'short']]) {
    process.env.GAMIARC_ADMIN_SECRET = secret;
    process.env.GAMIARC_ADMIN_PASSWORD = password;
    assert.equal((await requireAdminRequest()).status,503);
    assert.equal(createAdminSessionToken(),null);
  }
  process.env.GAMIARC_ADMIN_SECRET = random();
  process.env.GAMIARC_ADMIN_PASSWORD = process.env.GAMIARC_ADMIN_SECRET;
  assert.equal(createAdminSessionToken(),null);
  process.env.GAMIARC_ADMIN_PASSWORD = random();
  const token = createAdminSessionToken();
  assert(verifyAdminSessionToken(token));
  process.env.GAMIARC_ADMIN_PASSWORD = random();
  assert(!verifyAdminSessionToken(token));
}
const url='https://example.org';
process.env.GAMIARC_ORIGIN = url;
const request = new Request(url,{method:'POST',headers:{host:'example.org','content-type':'application/json'},body:JSON.stringify({value:'a'.repeat(100)})});
assert(!validOrigin(request));
await assert.rejects(readJson(request,32));
assert.equal(cleanAdCode('<script>bad</script>'),'');
assert.match(cleanAdCode('<a href="/games"><img src="/banner.webp"></a>'),/banner.webp/);
console.log('Configuration, session rotation, origin, body limit and markup checks passed.');
