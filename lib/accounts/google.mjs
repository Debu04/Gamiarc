import { createRemoteJWKSet, jwtVerify } from 'jose';

const keys = createRemoteJWKSet(new URL('https://www.googleapis.com/oauth2/v3/certs'));

export async function verifyGoogle(token, audience, nonce, keySet = keys) {
  if (!audience || !nonce || typeof token !== 'string') return null;
  const { payload } = await jwtVerify(token, keySet, {
    algorithms: ['RS256'], audience, issuer: ['accounts.google.com', 'https://accounts.google.com'],
    requiredClaims: ['exp', 'iat', 'sub'], maxTokenAge: '10m', clockTolerance: 5
  });
  if (payload.nonce !== nonce || payload.email_verified !== true ||
      typeof payload.sub !== 'string' || !/^[!-~]{1,255}$/.test(payload.sub) ||
      typeof payload.email !== 'string' || payload.email.length > 254 ||
      !/^[!-~]+@[!-~]+$/.test(payload.email)) return null;
  const name = typeof payload.name === 'string' && payload.name.trim();
  return { sub: payload.sub, email: payload.email.toLowerCase(), name: Array.from(name || 'Player').slice(0, 48).join('') };
}
