import { readJson } from '../../../../../lib/ads/server/requestPolicy';
import { NextResponse } from 'next/server';
import { requireAdminRequest } from '../../../../../lib/ads/server/adminAuth';
import { readAdDb } from '../../../../../lib/ads/server/adStore';
import {
  createCampaign,
  deleteCampaign,
  updateCampaign,
} from '../../../../../lib/ads/server/directCampaignService';

export async function GET(request) {
  const auth = await requireAdminRequest(request);
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const db = await readAdDb();
  return NextResponse.json({ campaigns: db.campaigns || [] });
}

export async function POST(request) {
  const auth = await requireAdminRequest(request);
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  try {
    const body = await readJson(request, 65536);
    const res = await createCampaign(body, auth.actor);
    if (!res.ok) {
      return NextResponse.json({ error: res.errors.join(' ') }, { status: 400 });
    }
    return NextResponse.json({ campaign: res.campaign }, { status: 201 });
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
      return NextResponse.json({ error: 'Campaign id is required.' }, { status: 400 });
    }
    const res = await updateCampaign(body.id, body, auth.actor);
    if (!res.ok) {
      return NextResponse.json({ error: res.errors.join(' ') }, { status: 400 });
    }
    return NextResponse.json({ campaign: res.campaign });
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
    return NextResponse.json({ error: 'Campaign id is required.' }, { status: 400 });
  }

  const res = await deleteCampaign(id, auth.actor);
  if (!res.ok) {
    return NextResponse.json({ error: res.errors.join(' ') }, { status: 404 });
  }
  return NextResponse.json({ ok: true });
}
