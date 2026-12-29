import { createHash } from 'node:crypto';

export const extended = () => process.env.PLAYER_FEATURES_ENABLED === '1';
export const cookie = process.env.NODE_ENV === 'production' ? '__Host-gamiarc-player' : 'gamiarc-player';
export const digest = value => createHash('sha256').update(value).digest();

export function session(request) {
  const token = request.cookies.get(cookie)?.value;
  return typeof token === 'string' && /^[a-f0-9]{64}$/.test(token) ? digest(token) : null;
}

// Public, non-authenticating session marker. Prevent delayed game completions
// in another tab from being credited to the next person using the device.
export const marker = token => digest(token).toString('hex').slice(0, 32);

export function playerOrigin(request) {
  const origin = process.env.PLAYER_ORIGIN || (process.env.NODE_ENV !== 'production' && request.nextUrl.origin);
  return !!origin && (process.env.NODE_ENV !== 'production' || origin.startsWith('https://')) &&
    request.headers.get('origin') === origin && request.headers.get('sec-fetch-site') !== 'cross-site';
}

