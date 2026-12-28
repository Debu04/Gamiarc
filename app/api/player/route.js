import { NextResponse } from 'next/server';
import { verifyGoogle } from '../../../lib/accounts/google.mjs';
import { createHash, randomBytes } from 'node:crypto';
import * as store from '../../../lib/accounts/store.mjs';
import { matches, passwordHash } from '../../../lib/accounts/password.mjs';

const production = process.env.NODE_ENV === 'production';
const cookie = production ? '__Host-gamiarc-player' : 'gamiarc-player';
const lifetime = 7 * 86400;
const challenge = cookie + '-google';
const challengeOptions = { httpOnly: true, secure: production, sameSite: 'strict', path: '/' };
const digest = value => createHash('sha256').update(value).digest();
const reply = (data, status = 200) => NextResponse.json(data, { status, headers: { 'Cache-Control': 'private, no-store' } });
const unavailable = () => reply({ error: 'Accounts are temporarily unavailable. You can still play as a guest.' }, 503);

function session(request) {
  const token = request.cookies.get(cookie)?.value;
  return /^[a-f0-9]{64}$/.test(token || '') ? digest(token) : null;
}

function withCookie(player, token) {
  const response = reply({ player });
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
    return reply({ player: token ? await store.profile(token) : null });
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
  const body = await request.json().catch(() => null);
  if (!body) return invalid();
  try {
    const { action, password } = body;
    if (action === 'google') {
      const nonce = request.cookies.get(challenge)?.value;
      const identity = await verifyGoogle(body.credential, process.env.PLAYER_GOOGLE_CLIENT_ID, nonce).catch(() => null);
      if (!identity) return reply({ error: 'Google sign-in failed. Reopen this window and try again.' }, 401);
      // Never link an existing password account based on an email match.
      const player = await store.googlePlayer(identity.sub) || identity;
      const token = randomBytes(32).toString('hex');
      await store.issueSession(player, digest(token), lifetime);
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
    let id, hash;
    if (action === 'signup') {
      hash = await passwordHash(password);
    } else {
      const player = await store.credentials(email);
      if (!await matches(password, player?.password_hash)) {
        return reply({ error: 'Incorrect email or password.' }, 401);
      }
      ({ id, name } = player);
    }
    const token = randomBytes(32).toString('hex');
    await store.issueSession({ id, name, email, hash }, digest(token), lifetime);
    return withCookie({ name, email }, token);
  } catch (error) {
    if (body.action === 'google' && error.code === 'ER_DUP_ENTRY') {
      return reply({ error: 'This email is already registered. Sign in using your original method.' }, 409);
    }
    if (error.code === 'ER_DUP_ENTRY') return reply({ error: 'Try signing in or use another email.' }, 409);
    return unavailable();
  }
}
