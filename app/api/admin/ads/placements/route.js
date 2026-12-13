import { NextResponse } from 'next/server';
import { requireAdminRequest } from '../../../../../lib/ads/server/adminAuth';
import {
  appendAuditLog,
  readAdDb,
  resetToCleanProductionDb,
  resetToDemoDb,
  writeAdDb,
} from '../../../../../lib/ads/server/adStore';
import { getAllGamePlacements, getRegisteredGames } from '../../../../../lib/ads/adPlacementRegistry';
import { AD_MODES } from '../../../../../lib/ads/adConfig';
import { GAMES } from '../../../../../lib/games';

export async function GET(request) {
  const auth = await requireAdminRequest(request);
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const db = readAdDb();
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
      providerUnitId: plCfg.providerUnitId || pl.providerUnitId || '',
      directCampaignId: plCfg.directCampaignId || '',
      customBanner: plCfg.customBanner || null,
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
    const body = await request.json();

    if (body.demoAction === 'clear') {
      const clean = resetToCleanProductionDb();
      return NextResponse.json({ ok: true, settings: clean.settings });
    }
    if (body.demoAction === 'restore') {
      const demo = resetToDemoDb();
      return NextResponse.json({ ok: true, settings: demo.settings });
    }

    const db = readAdDb();

    if (body.settings) {
      const nextMode = body.settings.globalMode;
      if (
        nextMode &&
        ![AD_MODES.DISABLED, AD_MODES.PREVIEW, AD_MODES.TEMPORARY, AD_MODES.ENABLED].includes(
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
        priorityOrder: ['direct', 'network', 'secondary', 'none'],
        fallback: 'none',
      };

      const validSources = ['none', 'network', 'direct'];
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

    writeAdDb(db);
    return NextResponse.json({ ok: true, settings: db.settings });
  } catch {
    return NextResponse.json({ error: 'Invalid request payload.' }, { status: 400 });
  }
}
