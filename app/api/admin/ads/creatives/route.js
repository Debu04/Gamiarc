import { NextResponse } from 'next/server';
import { requireAdminRequest } from '../../../../../lib/ads/server/adminAuth';
import { appendAuditLog, readAdDb, writeAdDb } from '../../../../../lib/ads/server/adStore';
import { isValidDestinationUrl } from '../../../../../lib/ads/server/directCampaignService';

const ALLOWED_FORMATS = ['png', 'webp', 'jpg', 'jpeg', 'gif'];
const MAX_DATA_URI_LENGTH = 2_100_000; // ~1.5 MB base64 image

export async function GET(request) {
  const auth = await requireAdminRequest(request);
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const db = readAdDb();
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
    const body = await request.json();
    const filename = String(body.filename || '').trim();
    const imageUrl = String(body.imageUrl || '').trim();
    const destinationUrl = String(body.destinationUrl || '/games').trim();
    const format = String(body.format || 'webp').toLowerCase().replace('.', '');

    if (!filename) {
      return NextResponse.json({ error: 'Creative name/filename is required.' }, { status: 400 });
    }
    if (!ALLOWED_FORMATS.includes(format)) {
      return NextResponse.json(
        { error: 'Only safe raster image formats (PNG, WEBP, JPG, JPEG, GIF) are permitted.' },
        { status: 400 }
      );
    }

    const isSafeDataUri = /^data:image\/(png|webp|jpeg|jpg|gif);base64,[A-Za-z0-9+/=]+$/.test(imageUrl);
    const isSafeUrl = imageUrl.startsWith('https://') || (imageUrl.startsWith('/') && !imageUrl.startsWith('//'));

    if (!imageUrl || (!isSafeDataUri && !isSafeUrl)) {
      return NextResponse.json(
        { error: 'Image must be a valid uploaded PNG/WEBP/JPG/GIF or an https:// or / URL.' },
        { status: 400 }
      );
    }
    if (isSafeDataUri && imageUrl.length > MAX_DATA_URI_LENGTH) {
      return NextResponse.json(
        { error: 'Uploaded image exceeds 1.5 MB limit.' },
        { status: 400 }
      );
    }
    if (!isValidDestinationUrl(destinationUrl)) {
      return NextResponse.json({ error: 'Invalid destination URL.' }, { status: 400 });
    }

    const db = readAdDb();
    const creative = {
      id: `crt_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      filename,
      advertiser: String(body.advertiser || '').trim(),
      format,
      width: Math.max(0, Number(body.width) || 160),
      height: Math.max(0, Number(body.height) || 600),
      imageUrl,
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
    writeAdDb(db);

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
    const body = await request.json();
    if (!body?.id) {
      return NextResponse.json({ error: 'Creative id is required.' }, { status: 400 });
    }
    const db = readAdDb();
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
    writeAdDb(db);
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

  const db = readAdDb();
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
  writeAdDb(db);

  return NextResponse.json({ ok: true });
}
