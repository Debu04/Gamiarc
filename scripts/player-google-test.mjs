import assert from 'node:assert/strict';
import { generateKeyPair, SignJWT } from 'jose';
import { verifyGoogle } from '../lib/accounts/google.mjs';

const { publicKey, privateKey } = await generateKeyPair('RS256');
const claims = {
  iss: 'https://accounts.google.com', aud: 'test-client', sub: '1234',
  name: 'Test Player', email: 'Player@example.invalid', email_verified: true, nonce: 'challenge'
};
async function check(changes = {}) {
  const token = await new SignJWT({ ...claims, ...changes }).setProtectedHeader({ alg: 'RS256' })
    .setIssuedAt().setExpirationTime(changes.exp ?? '5m').sign(privateKey);
  return verifyGoogle(token, claims.aud, claims.nonce, publicKey);
}
assert.deepEqual(await check(), { sub: '1234', name: 'Test Player', email: 'player@example.invalid' });
assert.equal(await check({ nonce: 'wrong' }), null);
assert.equal(await check({ email_verified: false }), null);
await assert.rejects(check({ aud: 'other-client' }), { code: 'ERR_JWT_CLAIM_VALIDATION_FAILED' });
await assert.rejects(check({ iss: 'other-provider' }), { code: 'ERR_JWT_CLAIM_VALIDATION_FAILED' });
await assert.rejects(check({ exp: 1 }), { code: 'ERR_JWT_EXPIRED' });
console.log('Google identity verification checks passed with local test keys');
