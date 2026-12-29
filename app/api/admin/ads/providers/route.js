import { readJson } from '../../../../../lib/ads/server/requestPolicy';
import { NextResponse } from 'next/server';
import { requireAdminRequest } from '../../../../../lib/ads/server/adminAuth';
import { appendAuditLog, readAdDb, writeAdDb } from '../../../../../lib/ads/server/adStore';
import { getAllProviderStatuses } from '../../../../../lib/ads/providers/index';

export async function GET(request) {
  const auth = await requireAdminRequest(request);
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const db = await readAdDb();
  const providers = getAllProviderStatuses(process.env, db);
  return NextResponse.json({ providers, providerConfigs: db.providers || {} });
}

export async function PATCH(request) {
  const auth = await requireAdminRequest(request);
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  try {
    const body = await readJson(request, 65536);
    const { providerId, disconnect } = body || {};
    if (!providerId) {
      return NextResponse.json({ error: 'providerId is required.' }, { status: 400 });
    }

    const db = await readAdDb();
    db.providers = db.providers || {};

    if (providerId === 'adsense') {
      if (disconnect) {
        db.providers.adsense = { publisherId: '', responsive: true, deliveryConfigured: false };
        db.settings.adsensePublisherId = '';
      } else {
        const pubId = String(body.publisherId || '').trim();
        if (pubId && !/^ca-pub-\d{10,20}$/.test(pubId)) {
          return NextResponse.json(
            { error: 'AdSense Publisher ID must match format ca-pub-xxxxxxxxxxxxxxxx.' },
            { status: 400 }
          );
        }
        db.providers.adsense = {
          publisherId: pubId,
          responsive: body.responsive !== false,
          deliveryConfigured: Boolean(pubId),
        };
        db.settings.adsensePublisherId = pubId;
        db.settings.adsenseResponsive = body.responsive !== false;
      }
    } else if (providerId === 'gam') {
      if (disconnect) {
        db.providers.gam = { networkCode: '', deliveryConfigured: false };
      } else {
        const code = String(body.networkCode || '').trim();
        db.providers.gam = {
          networkCode: code,
          deliveryConfigured: Boolean(code),
        };
      }
    }

    appendAuditLog(db, {
      actor: auth.actor,
      action: disconnect ? 'provider.disconnect' : 'provider.configure',
      target: providerId,
      details: disconnect ? 'Cleared delivery config' : 'Updated delivery settings',
    });
    await writeAdDb(db);

    return NextResponse.json({
      ok: true,
      providers: getAllProviderStatuses(process.env, db),
    });
  } catch {
    return NextResponse.json({ error: 'Invalid request body.' }, { status: 400 });
  }
}
