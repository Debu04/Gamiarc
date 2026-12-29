import { NextResponse } from 'next/server';
import { verifyGoogle } from '../../../lib/accounts/google.mjs';
import { cookie, digest, session, marker, extended } from '../../../lib/accounts/session.mjs';
import { readJson, withinLimit, clientId } from '../../../lib/ads/server/requestPolicy';
import { randomBytes } from 'node:crypto';
import * as store from '../../../lib/accounts/store.mjs';
import { matches, passwordHash } from '../../../lib/accounts/password.mjs';

const production = process.env.NODE_ENV === 'production';
const lifetime = 7 * 86400;
const challenge = cookie + '-google';
const challengeOptions = { httpOnly: true, secure: production, sameSite: 'strict', path: '/' };
const reply = (data, status = 200) => NextResponse.json(data, { status, headers: { 'Cache-Control': 'private, no-store' } });
const unavailable = () => reply({ error: 'Accounts are temporarily unavailable. You can still play as a guest.' }, 503);

function withCookie(player, token) {
  const response = reply({ player });
  if (token && extended()) response.headers.set('X-Record-Session', marker(digest(token)));
  response.cookies.set(cookie, token, {
    httpOnly: true, secure: production, sameSite: 'lax', path: '/', maxAge: token ? lifetime : 0
  });
  return response;
}

export async function GET(request) {
  try {
    if (request.nextUrl.searchParams.has('google')) {
      const clientId = process.env.PLAYER_GOOGLE_CLIENT_ID;
      if (!clientId) return reply({ clientId: null });
      const nonce = randomBytes(32).toString('hex');
      const response = reply({ clientId, nonce });
      response.cookies.set(challenge, nonce, { ...challengeOptions, maxAge: 600 });
      return response;
    }
    const token = session(request);
    const player = token ? await store.profile(token) : null;
    const response = reply({ player });
    if (player && extended()) response.headers.set('X-Record-Session', marker(token));
    return response;
  } catch {
    return unavailable();
  }
}

export async function POST(request) {
  const origin = process.env.PLAYER_ORIGIN || (!production && request.nextUrl.origin);
  if (!origin || (production && !origin.startsWith('https://'))) return unavailable();
  if (request.headers.get('origin') !== origin || !/^application\/json(?:;|$)/i.test(request.headers.get('content-type') || '')) {
    return reply({ error: 'Request rejected.' }, 403);
  }
  const invalid = () => reply({ error: 'Check your email and password.' }, 400);
  const size = Number(request.headers.get('content-length'));
  if (!size || size > 8192) return invalid();
  const body = await readJson(request, 8192).catch(() => null);
  if (!body) return invalid();
  try {
    const { action, password } = body;
    if (action === 'google') {
      if (!withinLimit('google:' + clientId(request), 60)) return reply({ error: 'Try later.' }, 429);
      const nonce = request.cookies.get(challenge)?.value;
      const identity = await verifyGoogle(body.credential, process.env.PLAYER_GOOGLE_CLIENT_ID, nonce).catch(() => null);
      if (!identity) return reply({ error: 'Google sign-in failed. Reopen this window and try again.' }, 401);
      // Never link an existing password account based on an email match.
      const player = await store.googlePlayer(identity.sub) || identity;
      const token = randomBytes(32).toString('hex');
      await store.issueSession({ ...player, sub: player.email === identity.email ? identity.sub : undefined }, digest(token), lifetime);
      const response = withCookie({ name: player.name, email: player.email }, token);
      response.cookies.set(challenge, '', { ...challengeOptions, maxAge: 0 });
      return response;
    }
    if (action === 'logout') {
      const token = session(request);
      if (token) await store.revoke(token);
      return withCookie(null, '');
    }
    const email = typeof body.email === 'string' && body.email.trim().toLowerCase();
    let name = typeof body.name === 'string' && body.name.trim();
    if (!['signup', 'login'].includes(action) || !email || email.length > 254 ||
        !/^[a-z0-9.!#$%&'*+/=?^_{}|~-]{1,64}@[a-z0-9-]+(?:\.[a-z0-9-]+)+$/.test(email) ||
        typeof password !== 'string' || !password || password.length > 128) return invalid();
    if (action === 'signup' && (!name || name.length > 48 || /[\x00-\x1f]/.test(name) || password.length < 12)) {
      return reply({ error: 'Enter a display name and a password with 12–128 characters.' }, 400);
    }

    const windowId = Math.floor(Date.now() / 900000);
    if (!await store.allowAttempt(digest(windowId + ':total'), 600) ||
        !await store.allowAttempt(digest(windowId + ':' + action + ':' + email), 10)) {
      return reply({ error: 'Too many attempts. Try again in 15 minutes.' }, 429);
    }
    let id, hash, password_hash, email_verified_at;
    if (action === 'signup') {
      hash = await passwordHash(password);
    } else {
      const player = await store.credentials(email);
      if (!await matches(password, player?.password_hash)) {
        return reply({ error: 'Incorrect email or password.' }, 401);
      }
      ({ id, name, password_hash, email_verified_at } = player);
    }
    const token = randomBytes(32).toString('hex');
    await store.issueSession({ id, name, email, hash, password_hash }, digest(token), lifetime);
    const response = withCookie({ name, email }, token);
    if (extended() && !email_verified_at) response.headers.set('X-Verify-Email', '1');
    return response;
  } catch (error) {
    if (error.code === 'ACCOUNT_INACTIVE') {
      return reply({ error: 'Account access is suspended. Contact GamiArc support.' }, 403);
    }
    if (body.action === 'google' && error.code === 'ER_DUP_ENTRY') {
      return reply({ error: 'This email is already registered. Sign in using your original method.' }, 409);
    }
    if (error.code === 'ER_DUP_ENTRY') return reply({ error: 'Try signing in or use another email.' }, 409);
    return unavailable();
  }
}
