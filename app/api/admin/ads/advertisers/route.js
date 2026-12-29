import { readJson } from '../../../../../lib/ads/server/requestPolicy';
import { NextResponse } from 'next/server';
import { requireAdminRequest } from '../../../../../lib/ads/server/adminAuth';
import { appendAuditLog, readAdDb, writeAdDb } from '../../../../../lib/ads/server/adStore';

export async function GET(request) {
  const auth = await requireAdminRequest(request);
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const db = await readAdDb();
  const campaigns = db.campaigns || [];
  const advertisers = (db.advertisers || []).map((adv) => {
    const advCampaigns = campaigns.filter(
      (c) => c.advertiserId === adv.id || c.advertiser.toLowerCase() === adv.name.toLowerCase()
    );
    return {
      ...adv,
      campaignCount: advCampaigns.length,
      contractedTotal: advCampaigns.reduce((s, c) => s + (Number(c.contractedAmount) || 0), 0),
      collectedTotal: advCampaigns.reduce((s, c) => s + (Number(c.collectedAmount) || 0), 0),
    };
  });

  return NextResponse.json({ advertisers });
}

export async function POST(request) {
  const auth = await requireAdminRequest(request);
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  try {
    const body = await readJson(request, 65536);
    const name = String(body.name || '').trim();
    if (name.length < 2) {
      return NextResponse.json({ error: 'Advertiser name must be at least 2 characters.' }, { status: 400 });
    }

    const db = await readAdDb();
    const adv = {
      id: `adv_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      name,
      contactName: String(body.contactName || '').trim(),
      contactEmail: String(body.contactEmail || '').trim(),
      notes: String(body.notes || '').trim(),
      status: 'active',
      createdAt: new Date().toISOString(),
    };

    db.advertisers = [adv, ...(db.advertisers || [])];
    appendAuditLog(db, {
      actor: auth.actor,
      action: 'advertiser.create',
      target: adv.id,
      details: adv.name,
    });
    await writeAdDb(db);
    return NextResponse.json({ advertiser: adv }, { status: 201 });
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
    const body = await readJson(request, 65536);
    if (!body?.id) {
      return NextResponse.json({ error: 'Advertiser id is required.' }, { status: 400 });
    }
    const db = await readAdDb();
    const idx = (db.advertisers || []).findIndex((a) => a.id === body.id);
    if (idx === -1) {
      return NextResponse.json({ error: 'Advertiser not found.' }, { status: 404 });
    }

    db.advertisers[idx] = {
      ...db.advertisers[idx],
      ...(body.name ? { name: String(body.name).trim() } : {}),
      ...(typeof body.contactName === 'string' ? { contactName: body.contactName.trim() } : {}),
      ...(typeof body.contactEmail === 'string' ? { contactEmail: body.contactEmail.trim() } : {}),
      ...(typeof body.notes === 'string' ? { notes: body.notes.trim() } : {}),
      ...(body.status === 'active' || body.status === 'archived' ? { status: body.status } : {}),
    };

    appendAuditLog(db, {
      actor: auth.actor,
      action: 'advertiser.update',
      target: body.id,
      details: db.advertisers[idx].name,
    });
    await writeAdDb(db);
    return NextResponse.json({ advertiser: db.advertisers[idx] });
  } catch {
    return NextResponse.json({ error: 'Invalid request body.' }, { status: 400 });
  }
}
