import { requireAdminRequest } from '../../../../lib/ads/server/adminAuth';
import { readJson, withinLimit } from '../../../../lib/ads/server/requestPolicy';
import { extended } from '../../../../lib/accounts/session.mjs';
import { query } from '../../../../lib/accounts/store.mjs';
import { usersDatabase } from '../../../../lib/server/databasePools.mjs';
import { invalidateBoards } from '../../../../lib/records/server.mjs';

const reply = (data, status = 200) => Response.json(data, { status, headers: { 'Cache-Control': 'private, no-store' } });
const fail = (error, status) => reply({ error }, status);

async function handle(request, editing) {
  const auth = await requireAdminRequest(request);
  if (!auth.ok) return fail(auth.error, auth.status);
  if (!extended()) return fail('Enable player features after installing the users schema.', 503);
  try {
    if (!editing) {
      const params = request.nextUrl.searchParams;
      const search = (params.get('q') || '').trim().slice(0, 80);
      const before = Number(params.get('before') || 4294967296);
      if (!Number.isSafeInteger(before) || before < 1) return fail('Invalid page.', 400);
      const prefix = search.replace(/[!%_]/g, '!$&') + '%';
      const filter = search ? "AND (username LIKE ? ESCAPE '!' OR email LIKE ? ESCAPE '!' OR display_name LIKE ? ESCAPE '!')" : '';
      const rows = await query('SELECT id,username,display_name AS name,email,status,email_verified_at AS verified,last_login_at AS lastLogin,created_at AS joined,google_sub IS NOT NULL AS google FROM gamiarc_players WHERE id<? ' +
        filter + ' ORDER BY id DESC LIMIT 21', search ? [before, prefix, prefix, prefix] : [before]);
      return reply({ users: rows.slice(0, 20), more: rows.length > 20 });
    }
    if (!withinLimit('admin-users', 40)) return fail('Try again later.', 429);
    const body = await readJson(request, 512).catch(() => null);
    if (!Number.isSafeInteger(body?.id) || body.id < 1 || !['suspend','restore','revoke'].includes(body.action)) return fail('Invalid action.', 400);
    const db = await usersDatabase().getConnection();
    try {
      await db.beginTransaction();
      const [user] = await query('SELECT status FROM gamiarc_players WHERE id=? FOR UPDATE', [body.id], db);
      if (!user || !['active','suspended'].includes(user.status) ||
          (body.action === 'restore' && user.status !== 'suspended')) {
        await db.rollback();
        return fail('Account changed. Refresh the list.', 409);
      }
      if (body.action !== 'revoke') await query('UPDATE gamiarc_players SET status=? WHERE id=?',
        [body.action === 'restore' ? 'active' : 'suspended', body.id], db);
      await query('DELETE FROM gamiarc_player_sessions WHERE player_id=?', [body.id], db);
      await query('DELETE FROM user_auth_tokens WHERE user_id=?', [body.id], db);
      await db.commit();
      invalidateBoards();
      return reply({ ok: true });
    } catch (error) {
      await db.rollback();
      throw error;
    } finally { db.release(); }
  } catch { return fail('User management unavailable. Check the users database.', 503); }
}

export const GET = request => handle(request, false);
export const PATCH = request => handle(request, true);

