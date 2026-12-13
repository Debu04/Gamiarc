import { NextResponse } from 'next/server';
import crypto from 'crypto';
import { recordAdEvent } from '../../../../lib/ads/server/directCampaignService';

export async function POST(request) {
  try {
    const body = await request.json();
    const forwarded = request.headers.get('x-forwarded-for') || '';
    const ip = forwarded.split(',')[0].trim() || 'local';
    const ua = request.headers.get('user-agent') || '';

    // Privacy-conscious ephemeral hash for deduplication (no raw IP/PII stored)
    const clientKey = crypto
      .createHash('sha256')
      .update(`${ip}|${ua}`)
      .digest('hex')
      .slice(0, 16);

    const res = recordAdEvent({
      type: body?.type,
      campaignId: String(body?.campaignId || ''),
      gameId: String(body?.gameId || ''),
      placementId: String(body?.placementId || ''),
      position: String(body?.position || ''),
      deviceType: String(body?.deviceType || 'desktop'),
      clientKey,
    });

    if (!res.ok) {
      return NextResponse.json({ ok: false, reason: res.reason }, { status: 400 });
    }
    return NextResponse.json(res);
  } catch {
    return NextResponse.json({ ok: false }, { status: 400 });
  }
}
