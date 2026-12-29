import { category, eligible } from '../../../lib/records/categories.mjs';
import { active, identity, improve, own, top, visibility } from '../../../lib/records/server.mjs';
import { session, extended, marker, playerOrigin } from '../../../lib/accounts/session.mjs';
import { readJson, withinLimit, clientId } from '../../../lib/ads/server/requestPolicy';

const reply = (data, status = 200) => Response.json(data, { status, headers: { 'Cache-Control': 'private, no-store' } });
const fail = status => reply({ error: 'Records unavailable' }, status);

export async function GET(request) {
  if (!extended()) return fail(404);
  const params = request.nextUrl.searchParams;
  const rule = category(params.get('game'), params.get('key'));
  if (!rule) return fail(400);
  if (!withinLimit('read:' + clientId(request), 600)) return fail(429);
  try {
    if (!await active(rule)) return fail(404);
    const player = await identity(session(request));
    const rows = await top(rule);
    const best = player ? await own(player.id, rule) : null;
    return reply({ rows, best, verified: false, optedIn: player ? !!player.leaderboard_opt_in : null });
  } catch { return fail(503); }
}

export async function POST(request) {
  if (!extended()) return fail(404);
  if (!playerOrigin(request)) return fail(403);
  const token = session(request);
  if (!token) return fail(401);
  if (!withinLimit('submit:' + clientId(request), 300)) return fail(429);
  const data = await readJson(request, 512).catch(() => null);
  if (!data || data.owner !== marker(token)) return fail(403);
  try {
    const player = await identity(token);
    if (!player) return fail(401);
    if (!withinLimit('best:' + player.id, 24)) return fail(429);
    if (typeof data.optIn === 'boolean') {
      return await visibility(player, data.optIn) ? reply({ optedIn: data.optIn }) : fail(403);
    }
    const rule = category(data.game, data.key);
    if (!eligible(rule, data.value) || data.version !== rule.version) return fail(400);
    if (!await active(rule)) return fail(404);
    // The atomic upsert ignores ties and worse results.
    return reply({ best: await improve(player.id, rule, data.value), verified: false });
  } catch { return fail(503); }
}

