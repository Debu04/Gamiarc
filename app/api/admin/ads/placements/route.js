import { readJson } from '../../../../../lib/ads/server/requestPolicy';
import { cleanAdCode } from '../../../../../lib/ads/server/adMarkup';
import { isValidDestinationUrl } from '../../../../../lib/ads/server/directCampaignService';
import { NextResponse } from 'next/server';
import { requireAdminRequest } from '../../../../../lib/ads/server/adminAuth';
import {
  appendAuditLog,
  readAdDb,
  writeAdDb,
} from '../../../../../lib/ads/server/adStore';
import { getAllGamePlacements, getRegisteredGames } from '../../../../../lib/ads/adPlacementRegistry';
import { AD_MODES } from '../../../../../lib/ads/adConfig';
import { GAMES } from '../../../../../lib/games';
import { storeArtwork } from '../../../../../lib/ads/server/media';
import { validateAdImage } from '../../../../../lib/ads/server/adImageValidation';

export async function GET(request) {
  const auth = await requireAdminRequest(request);
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const db = await readAdDb();
  const games = getRegisteredGames();
  const placements = getAllGamePlacements().map((pl) => {
    const dbGame = db.games?.[pl.gameId];
    const plCfg = db.placementConfigs?.[pl.placementId] || {};
    const gameEnabled = dbGame?.enabled ?? pl.gameEnabled;
    const slotEnabled =
      typeof plCfg.enabled === 'boolean' ? plCfg.enabled : pl.slotEnabled;

    return {
      ...pl,
      gameEnabled,
      slotEnabled,
      enabled: Boolean(gameEnabled && slotEnabled),
      source: plCfg.source || 'none',
      providerId: plCfg.providerId || 'none',
      providerUnitId: plCfg.providerUnitId || '',
      directCampaignId: plCfg.directCampaignId || '',
      customBanner: plCfg.customBanner || null,
      customCode: plCfg.customCode || null,
      priorityOrder: Array.isArray(plCfg.priorityOrder)
        ? plCfg.priorityOrder
        : ['direct', 'network', 'secondary', 'none'],
      fallback: plCfg.fallback || pl.fallback || 'none',
    };
  });

  const enrichedGames = games.map((g) => {
    const meta = GAMES.find((m) => m.id === g.gameId);
    const gamePlacements = placements.filter((p) => p.gameId === g.gameId);
    const enabledCount = gamePlacements.filter((p) => p.enabled).length;
    return {
      ...g,
      thumbnail: meta?.thumbnail || null,
      accentColor: meta?.accentColor || '#8b5cf6',
      enabled: db.games?.[g.gameId]?.enabled ?? g.enabled,
      totalPlacements: gamePlacements.length,
      enabledPlacementsCount: enabledCount,
      disabledPlacementsCount: gamePlacements.length - enabledCount,
    };
  });

  return NextResponse.json({
    settings: db.settings,
    games: enrichedGames,
    placements,
  });
}

export async function PATCH(request) {
  const auth = await requireAdminRequest(request);
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  try {
    const body = await readJson(request, 2200000);

    if (body.customBanner?.destinationUrl && !isValidDestinationUrl(body.customBanner.destinationUrl)) {
      return NextResponse.json({ error: 'Invalid banner destination.' }, { status: 400 });
    }
    if (body.customCode?.htmlCode && !cleanAdCode(body.customCode.htmlCode).trim()) {
      return NextResponse.json({ error: 'Use a safe HTML banner or AdSense ins element.' }, { status: 400 });
    }
    let db = await readAdDb();

    if ((body.gameId && !Object.hasOwn(db.games, body.gameId)) ||
        (body.placementId && !Object.hasOwn(db.placementConfigs, body.placementId))) {
      return NextResponse.json({ error: 'Unknown game or placement.' }, { status: 400 });
    }

    // Validate a newly changed image before mutating settings or placement state.
    // Existing legacy references are not removed when editing unrelated fields.
    if (body.placementId && body.customBanner && typeof body.customBanner === 'object') {
      const oldImageUrl = db.placementConfigs?.[body.placementId]?.customBanner?.imageUrl || '';
      const nextImageUrl = String(body.customBanner.imageUrl || '').trim();
      if (nextImageUrl !== oldImageUrl) {
        const image = await validateAdImage(nextImageUrl, { allowEmpty: true });
        if (image.error) return NextResponse.json({ error: image.error }, { status: 400 });
        body.customBanner.imageUrl = await storeArtwork(image);
        // Never overwrite a concurrent tracking update with a pre-decode snapshot.
        db = await readAdDb();
      }
    }

    if (body.settings) {
      const nextMode = body.settings.globalMode;
      if (
        nextMode &&
        ![AD_MODES.DISABLED, AD_MODES.PREVIEW, AD_MODES.ENABLED].includes(
          nextMode
        )
      ) {
        return NextResponse.json({ error: 'Invalid globalMode.' }, { status: 400 });
      }
      db.settings = {
        ...db.settings,
        ...body.settings,
        consent: {
          ...db.settings.consent,
          ...(body.settings.consent || {}),
        },
      };
      appendAuditLog(db, {
        actor: auth.actor,
        action: 'settings.update',
        target: 'global',
        details: `Mode: ${db.settings.globalMode}, Provider: ${db.settings.activeProvider}`,
      });
    }

    // Master switch per game (never erases individual placement configs)
    if (body.gameId && typeof body.gameEnabled === 'boolean') {
      db.games[body.gameId] = db.games[body.gameId] || {};
      db.games[body.gameId].enabled = body.gameEnabled;
      appendAuditLog(db, {
        actor: auth.actor,
        action: 'game.toggle',
        target: body.gameId,
        details: `enabled=${body.gameEnabled}`,
      });
    }

    // Per-placement configuration update (by placementId)
    if (body.placementId) {
      const current = db.placementConfigs?.[body.placementId] || {
        placementId: body.placementId,
        gameId: body.gameId || '',
        slotKey: body.slotKey || '',
        enabled: true,
        source: 'none',
        providerId: 'none',
        providerUnitId: '',
        directCampaignId: '',
        customBanner: null,
        customCode: null,
        priorityOrder: ['direct', 'network', 'secondary', 'none'],
        fallback: 'none',
      };

      const validSources = ['none', 'network', 'direct', 'code'];
      const nextSource =
        body.source && validSources.includes(body.source) ? body.source : current.source;

      db.placementConfigs[body.placementId] = {
        ...current,
        ...(typeof body.slotEnabled === 'boolean' ? { enabled: body.slotEnabled } : {}),
        source: nextSource,
        ...(typeof body.providerId === 'string' ? { providerId: body.providerId } : {}),
        ...(typeof body.providerUnitId === 'string'
          ? { providerUnitId: body.providerUnitId.trim() }
          : {}),
        ...(typeof body.directCampaignId === 'string'
          ? { directCampaignId: body.directCampaignId.trim() }
          : {}),
        ...(body.customBanner && typeof body.customBanner === 'object'
          ? {
              customBanner: {
                imageUrl: String(body.customBanner.imageUrl || '').trim(),
                destinationUrl: String(body.customBanner.destinationUrl || '/games').trim(),
                altText: String(body.customBanner.altText || 'Sponsored Advertisement').trim(),
                title: String(body.customBanner.title || '').trim(),
                subtitle: String(body.customBanner.subtitle || '').trim(),
                ctaText: String(body.customBanner.ctaText || 'Open').trim(),
                accentColor: String(body.customBanner.accentColor || '#06b6d4').trim(),
              },
            }
          : {}),
        ...(body.customCode && typeof body.customCode === 'object'
          ? {
              customCode: {
                htmlCode: cleanAdCode(body.customCode.htmlCode),
                label: String(body.customCode.label || 'Custom Ad Code').trim(),
              },
            }
          : {}),
        ...(Array.isArray(body.priorityOrder) ? { priorityOrder: body.priorityOrder } : {}),
        ...(typeof body.fallback === 'string' ? { fallback: body.fallback } : {}),
      };

      appendAuditLog(db, {
        actor: auth.actor,
        action: 'placement.update',
        target: body.placementId,
        details: `source=${db.placementConfigs[body.placementId].source}, enabled=${db.placementConfigs[body.placementId].enabled}`,
      });
    }

    await writeAdDb(db);
    return NextResponse.json({ ok: true, settings: db.settings });
  } catch {
    return NextResponse.json({ error: 'Invalid request payload.' }, { status: 400 });
  }
}
