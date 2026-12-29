import { extended, marker, session, playerOrigin } from '../../../../lib/accounts/session.mjs';
import { query } from '../../../../lib/accounts/store.mjs';
import { avatars } from '../../../../lib/accounts/avatars.mjs';
import { readJson, withinLimit, clientId } from '../../../../lib/ads/server/requestPolicy';
import { invalidateBoards } from '../../../../lib/records/server.mjs';

const reply = (data, status = 200) => Response.json(data, { status, headers: { 'Cache-Control': 'private, no-store' } });
const fail = (error, status) => reply({ error }, status);

async function handle(request, editing) {
  if (!extended()) return fail('Profile editing is not enabled yet.', 503);
  const token = session(request);
  if (!token) return fail('Sign in again.', 401);
  if (editing && !playerOrigin(request)) return fail('Request rejected.', 403);
  if (!withinLimit('profile:' + clientId(request), 240)) return fail('Try again later.', 429);
  try {
    const owner = marker(token);
    const from = "gamiarc_players p JOIN gamiarc_player_sessions s ON p.id=s.player_id ";
    const where = " WHERE s.token_hash=? AND s.expires_at>UTC_TIMESTAMP() AND p.status='active'";
    if (editing) {
      const data = await readJson(request, 1024).catch(() => null);
      if (data?.owner !== owner) return fail('Reopen your profile and try again.', 403);
      if (!withinLimit('profile-save:' + owner, 10)) return fail('Please wait a minute.', 429);
      const name = typeof data.name === 'string' && data.name.trim();
      const username = typeof data.username === 'string' && data.username.trim().toLowerCase();
      if (!name || name.length > 48 || /[\x00-\x1f\x7f]/.test(name) ||
          !username || !/^[a-z0-9_]{3,24}$/.test(username) ||
          /^(admin|administrator|support|gamiarc|moderator)$/.test(username) || !avatars.includes(data.avatar)) {
        return fail('Check your name and choose a valid, non-reserved username.', 400);
      }
      await query('UPDATE ' + from + 'SET p.display_name=?,p.username=?,p.avatar_url=?' + where,
        [name, username, data.avatar, token]);
      invalidateBoards();
    }
    const [row] = await query('SELECT p.display_name AS name,p.username,p.email,p.avatar_url,p.email_verified_at,p.created_at,p.google_sub IS NOT NULL AS google FROM ' + from + where, [token]);
    if (!row) return fail('Sign in again.', 401);
    return reply({ owner, name: row.name, username: row.username, email: row.email,
      avatar: avatars.includes(row.avatar_url) ? row.avatar_url : avatars[0],
      verified: !!row.email_verified_at, joined: row.created_at, google: !!row.google });
  } catch (error) {
    return error.code === 'ER_DUP_ENTRY' ? fail('That username is taken.', 409) : fail('Profile unavailable. Try again later.', 503);
  }
}

export const GET = request => handle(request, false);
export const PATCH = request => handle(request, true);

