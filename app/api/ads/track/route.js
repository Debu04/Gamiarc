import { NextResponse } from 'next/server';
import { readReceipt } from '../../../../lib/ads/server/adReceipt';
import { clientId, readJson, validOrigin, withinLimit } from '../../../../lib/ads/server/requestPolicy';
import { recordAdEvent } from '../../../../lib/ads/server/directCampaignService';

export async function POST(request) {
  try {
    if (!validOrigin(request)) return NextResponse.json({ ok: false }, { status: 403 });
    if (!withinLimit('track:' + clientId(request), process.env.GAMIARC_TRUST_PROXY === '1' ? 120 : 3000)) {
      return NextResponse.json({ ok: false }, { status: 429 });
    }
    const body = await readJson(request, 4096);
    const receipt = readReceipt(request, body.receipt);
    if (!receipt) return NextResponse.json({ ok: false }, { status: 400 });
    const res = await recordAdEvent({ ...receipt, type: body.type, clientKey: clientId(request, true) });
    if (!res.ok) {
      return NextResponse.json({ ok: false, reason: res.reason }, { status: 400 });
    }
    return NextResponse.json(res);
  } catch {
    return NextResponse.json({ ok: false }, { status: 400 });
  }
}
