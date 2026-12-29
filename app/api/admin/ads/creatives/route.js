import { readJson } from '../../../../../lib/ads/server/requestPolicy';
import { NextResponse } from 'next/server';
import { requireAdminRequest } from '../../../../../lib/ads/server/adminAuth';
import { appendAuditLog, readAdDb, writeAdDb } from '../../../../../lib/ads/server/adStore';
import { isValidDestinationUrl } from '../../../../../lib/ads/server/directCampaignService';

import { storeArtwork } from '../../../../../lib/ads/server/media';
import { validateAdImage } from '../../../../../lib/ads/server/adImageValidation';

export async function GET(request) {
  const auth = await requireAdminRequest(request);
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const db = await readAdDb();
  const campaigns = db.campaigns || [];
  const creatives = (db.creatives || []).map((cr) => {
    const usedBy = campaigns.filter(
      (c) => (c.creativeId === cr.id || c.mobileCreativeId === cr.id) && c.status !== 'archived'
    );
    return {
      ...cr,
      campaignCount: usedBy.length,
      activeCampaignCount: usedBy.filter((c) => c.status === 'active').length,
    };
  });

  return NextResponse.json({ creatives });
}

export async function POST(request) {
  const auth = await requireAdminRequest(request);
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  try {
    const body = await readJson(request, 2200000);
    const filename = String(body.filename || '').trim();
    const imageUrl = String(body.imageUrl || '').trim();
    const destinationUrl = String(body.destinationUrl || '/games').trim();
    const format = String(body.format || 'webp').toLowerCase().replace('.', '');

    if (!filename) {
      return NextResponse.json({ error: 'Creative name/filename is required.' }, { status: 400 });
    }
    if (format !== 'webp') {
      return NextResponse.json({ error: 'Only WebP (.webp) images are accepted. Convert the image first.' }, { status: 400 });
    }
    const image = await validateAdImage(imageUrl);
    if (image.error) return NextResponse.json({ error: image.error }, { status: 400 });
    if (!isValidDestinationUrl(destinationUrl)) {
      return NextResponse.json({ error: 'Invalid destination URL.' }, { status: 400 });
    }

    const storedUrl = await storeArtwork(image);
    const db = await readAdDb();
    const creative = {
      id: `crt_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      filename,
      advertiser: String(body.advertiser || '').trim(),
      format,
      width: image.width || Math.max(1, Number(body.width) || 160),
      height: image.height || Math.max(1, Number(body.height) || 600),
      imageUrl: storedUrl,
      destinationUrl,
      altText: String(body.altText || filename).trim(),
      status: 'approved',
      createdAt: new Date().toISOString(),
    };

    db.creatives.unshift(creative);
    appendAuditLog(db, {
      actor: auth.actor,
      action: 'creative.create',
      target: creative.id,
      details: `${creative.filename} (${creative.width}x${creative.height})`,
    });
    await writeAdDb(db);

    return NextResponse.json({ creative }, { status: 201 });
  } catch {
    return NextResponse.json({ error: 'Invalid request body.' }, { status: 400 });
  }
}

export async function PATCH(request) {
  const auth = await requireAdminRequest(request);
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  try {
    const body = await readJson(request, 2200000);
    if (!body?.id) {
      return NextResponse.json({ error: 'Creative id is required.' }, { status: 400 });
    }
    const db = await readAdDb();
    const idx = (db.creatives || []).findIndex((c) => c.id === body.id);
    if (idx === -1) {
      return NextResponse.json({ error: 'Creative not found.' }, { status: 404 });
    }

    if (body.status === 'archived' || body.status === 'approved') {
      db.creatives[idx].status = body.status;
    }
    if (typeof body.destinationUrl === 'string' && isValidDestinationUrl(body.destinationUrl)) {
      db.creatives[idx].destinationUrl = body.destinationUrl.trim();
    }
    if (typeof body.altText === 'string') {
      db.creatives[idx].altText = body.altText.trim();
    }

    appendAuditLog(db, {
      actor: auth.actor,
      action: 'creative.update',
      target: body.id,
      details: `status=${db.creatives[idx].status}`,
    });
    await writeAdDb(db);
    return NextResponse.json({ creative: db.creatives[idx] });
  } catch {
    return NextResponse.json({ error: 'Invalid request body.' }, { status: 400 });
  }
}

export async function DELETE(request) {
  const auth = await requireAdminRequest(request);
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const { searchParams } = new URL(request.url);
  const id = searchParams.get('id');
  if (!id) {
    return NextResponse.json({ error: 'Creative id is required.' }, { status: 400 });
  }

  const db = await readAdDb();
  const inUse = (db.campaigns || []).some(
    (c) => (c.creativeId === id || c.mobileCreativeId === id) && c.status !== 'archived'
  );
  if (inUse) {
    return NextResponse.json(
      { error: 'Creative is used by an active or non-archived campaign.' },
      { status: 409 }
    );
  }

  db.creatives = (db.creatives || []).filter((c) => c.id !== id);
  appendAuditLog(db, {
    actor: auth.actor,
    action: 'creative.delete',
    target: id,
  });
  await writeAdDb(db);

  return NextResponse.json({ ok: true });
}
