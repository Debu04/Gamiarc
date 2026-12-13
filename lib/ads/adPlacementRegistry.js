import { GAMES } from '../games.js';
import { AD_CONFIG, AD_FORMATS, getGameAdProfile } from './adConfig.js';

/**
 * AdPlacementRegistry
 *
 * Builds the canonical, stable registry of all GamiArc games (including
 * coming-soon and future games added to lib/games.js) and their eligible
 * ad placements.
 */
export function getRegisteredGames(config = AD_CONFIG) {
  const seen = new Set();
  const list = [];

  for (const game of GAMES) {
    seen.add(game.id);
    const profile = getGameAdProfile(game.id, config);
    list.push({
      gameId: game.id,
      slug: game.slug,
      name: game.name,
      route: game.route,
      status: game.status,
      category: game.category,
      enabled: profile?.enabled ?? true,
      profile,
    });
  }

  // Include any config-only game profiles not in GAMES
  for (const [gameId, profile] of Object.entries(config.games || {})) {
    if (seen.has(gameId)) continue;
    list.push({
      gameId,
      slug: gameId,
      name: profile.name || gameId,
      route: `/games/${gameId}`,
      status: 'coming-soon',
      category: 'Game',
      enabled: profile.enabled ?? true,
      profile,
    });
  }

  return list;
}

/**
 * Flatten all registered placements across all games into normalized
 * GameAdPlacement rows for tables, drawers, and server sync.
 */
export function getAllGamePlacements(config = AD_CONFIG) {
  const games = getRegisteredGames(config);
  const rows = [];

  for (const game of games) {
    const p = game.profile?.placements || {};
    const adsenseSlots = game.profile?.adsenseSlots || {};

    // Side rail(s)
    if (p.sideRail) {
      const side = p.sideRail.side || 'right';
      const fmt = AD_FORMATS[p.sideRail.format] || AD_FORMATS.skyscraper;
      if (side === 'both' || side === 'left') {
        rows.push({
          placementId:
            side === 'both'
              ? `${p.sideRail.placementId}-left`
              : p.sideRail.placementId,
          slotKey: 'sideRail',
          gameId: game.gameId,
          gameName: game.name,
          name: `${game.name} — Left Side Rail`,
          position: 'left-rail',
          devices: ['desktop'],
          formatId: fmt.id,
          formatLabel: fmt.label,
          breakpointMinPx: config.breakpoints.desktopRailMin,
          minSeparationPx: config.safety.minGameSeparationPx,
          providerUnitId: adsenseSlots.leftRail || '',
          enabled: Boolean(game.enabled && p.sideRail.enabled),
          slotEnabled: Boolean(p.sideRail.enabled),
          gameEnabled: Boolean(game.enabled),
          priority: p.sideRail.priority ?? 1,
          fallback: 'bottom',
        });
      }
      if (side === 'both' || side === 'right') {
        rows.push({
          placementId:
            side === 'both'
              ? `${p.sideRail.placementId}-right`
              : p.sideRail.placementId,
          slotKey: 'sideRail',
          gameId: game.gameId,
          gameName: game.name,
          name: `${game.name} — Right Side Rail`,
          position: 'right-rail',
          devices: ['desktop'],
          formatId: fmt.id,
          formatLabel: fmt.label,
          breakpointMinPx: config.breakpoints.desktopRailMin,
          minSeparationPx: config.safety.minGameSeparationPx,
          providerUnitId: adsenseSlots.rightRail || '',
          enabled: Boolean(game.enabled && p.sideRail.enabled),
          slotEnabled: Boolean(p.sideRail.enabled),
          gameEnabled: Boolean(game.enabled),
          priority: p.sideRail.priority ?? 1,
          fallback: 'bottom',
        });
      }
    }

    // Mobile Top Banner
    if (p.top) {
      const fmt = AD_FORMATS[p.top.mobileFormat] || AD_FORMATS.mobileBannerCompact;
      rows.push({
        placementId: p.top.mobilePlacementId || `gamiarc-${game.gameId}-mobile-top`,
        slotKey: 'top',
        gameId: game.gameId,
        gameName: game.name,
        name: `${game.name} — Mobile Top Banner`,
        position: 'top',
        devices: ['mobile', 'tablet'],
        formatId: fmt.id,
        formatLabel: fmt.label,
        breakpointMinPx: 320,
        minSeparationPx: 8,
        providerUnitId: adsenseSlots.mobileTop || '',
        enabled: Boolean(game.enabled && p.top.enabled),
        slotEnabled: Boolean(p.top.enabled),
        gameEnabled: Boolean(game.enabled),
        priority: p.top.priority ?? 1,
        fallback: 'none',
      });
    }

    // Desktop Bottom Fallback
    if (p.bottom) {
      const fmt = AD_FORMATS[p.bottom.desktopFormat] || AD_FORMATS.leaderboard;
      rows.push({
        placementId:
          p.bottom.desktopPlacementId || `gamiarc-${game.gameId}-desktop-bottom`,
        slotKey: 'bottom',
        gameId: game.gameId,
        gameName: game.name,
        name: `${game.name} — Desktop Below-Game Fallback`,
        position: 'bottom',
        devices: ['desktop', 'tablet'],
        formatId: fmt.id,
        formatLabel: fmt.label,
        breakpointMinPx: config.breakpoints.desktopMin,
        minSeparationPx: config.safety.minGameSeparationPx,
        providerUnitId: adsenseSlots.bottom || '',
        enabled: Boolean(game.enabled && p.bottom.enabled),
        slotEnabled: Boolean(p.bottom.enabled),
        gameEnabled: Boolean(game.enabled),
        priority: p.bottom.priority ?? 2,
        fallback: 'none',
      });
    }
  }

  return rows;
}
