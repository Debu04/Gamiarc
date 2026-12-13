import { AD_CONFIG, AD_FORMATS, AD_MODES, getGameAdProfile } from './adConfig.js';

/**
 * AdResponsiveRules
 *
 * Pure deterministic evaluator that determines which ad placements are
 * permitted and safe for a given game, viewport size, and measured game
 * container width. Never allows overlapping, squeezing, or horizontal overflow.
 */
export function evaluateAdPlacements({
  gameId,
  mode = AD_MODES.DISABLED,
  viewportWidth = 0,
  viewportHeight = 0,
  gameWidth = 1200,
  isFullscreen = false,
  config = AD_CONFIG,
}) {
  const emptyResult = {
    active: false,
    deviceType: 'desktop',
    sideRail: null,
    leftRail: null,
    rightRail: null,
    top: null,
    bottom: null,
    suppressedReasons: [],
  };

  if (isFullscreen && config.safety.suppressInFullscreen) {
    return { ...emptyResult, suppressedReasons: ['fullscreen-active'] };
  }

  if (!viewportWidth || viewportWidth <= 0) {
    return { ...emptyResult, suppressedReasons: ['viewport-unknown'] };
  }

  const profile = getGameAdProfile(gameId, config);
  if (!profile || !profile.enabled) {
    return { ...emptyResult, suppressedReasons: ['game-disabled'] };
  }

  const { breakpoints, safety, provider } = config;
  const isMobile = viewportWidth <= breakpoints.mobileMax;
  const isTablet =
    viewportWidth > breakpoints.mobileMax && viewportWidth < breakpoints.desktopMin;
  const isDesktop = viewportWidth >= breakpoints.desktopMin;
  const deviceType = isMobile ? 'mobile' : isTablet ? 'tablet' : 'desktop';

  const suppressedReasons = [];
  let leftRail = null;
  let rightRail = null;
  let bottom = null;
  let top = null;

  const minSep = safety.minGameSeparationPx;
  const compactSep = safety.compactRailSeparationPx ?? 24;
  const edgePad = safety.minViewportEdgePaddingPx;

  // 1. Desktop Side Rail Evaluation (Inside game arena on Desktop 1200px+)
  // - Neon Ludo: left side only (right side has dice)
  // - Other 5 games: both left and right sides
  const railCfg = profile.placements?.sideRail;
  let centerMaxWidth = 1040;
  if (isDesktop && railCfg?.enabled) {
    if (viewportWidth < breakpoints.desktopRailMin) {
      suppressedReasons.push(
        `sideRail: viewport ${viewportWidth}px < ${breakpoints.desktopRailMin}px`
      );
    } else {
      const railFormat = AD_FORMATS[railCfg.format] || AD_FORMATS.skyscraper;
      const sideSetting = railCfg.side || 'right';
      const railCount = sideSetting === 'both' ? 2 : 1;

      // In production AdSense mode, enforce strict minGameSeparationPx (150px);
      // in temporary/preview/reserved modes, use compact 20px gap so rails sit
      // directly inside the game arena alongside the board on 1200px+ screens.
      const gapPerRail =
        mode === AD_MODES.ENABLED ? minSep : Math.min(compactSep, 20);
      const totalRailFootprint =
        railCount * (railFormat.width + gapPerRail) + edgePad * 2;
      const remainingForGame = viewportWidth - totalRailFootprint;

      if (remainingForGame >= 760) {
        centerMaxWidth = Math.min(1100, remainingForGame);
        if (sideSetting === 'both' || sideSetting === 'left') {
          leftRail = {
            placementId:
              sideSetting === 'both'
                ? `${railCfg.placementId}-left`
                : railCfg.placementId,
            position: 'left',
            format: railFormat,
            separationPx: gapPerRail,
            lazy: false,
          };
        }
        if (sideSetting === 'both' || sideSetting === 'right') {
          rightRail = {
            placementId:
              sideSetting === 'both'
                ? `${railCfg.placementId}-right`
                : railCfg.placementId,
            position: 'right',
            format: railFormat,
            separationPx: gapPerRail,
            lazy: false,
          };
        }
      } else {
        suppressedReasons.push(
          `sideRail: remaining game width ${Math.round(remainingForGame)}px < 760px`
        );
      }
    }
  } else if (!isDesktop && railCfg?.enabled) {
    suppressedReasons.push('sideRail: suppressed on mobile/tablet');
  }

  const hasAnyRail = Boolean(leftRail || rightRail);

  // 2. Bottom Horizontal Placement (Fallback on Desktop when sideRail doesn't fit; Tablet)
  // Note: On mobile, the primary reserved space is the in-game top slot between top bar and board.
  const bottomCfg = profile.placements?.bottom;
  if (bottomCfg?.enabled) {
    const shouldRenderBottomOnDesktop = isDesktop && !hasAnyRail;

    if (isTablet || shouldRenderBottomOnDesktop) {
      let chosenFormat = null;

      if (isTablet) {
        if (viewportWidth >= AD_FORMATS.leaderboard.width + edgePad * 2) {
          chosenFormat = AD_FORMATS.leaderboard;
        } else if (
          mode === AD_MODES.ENABLED &&
          provider.supportsResponsiveFormat &&
          provider.type !== 'none'
        ) {
          chosenFormat = AD_FORMATS.fluid;
        } else {
          chosenFormat = AD_FORMATS.mobileBannerLarge;
        }
      } else {
        const desktopFmt =
          AD_FORMATS[bottomCfg.desktopFormat] || AD_FORMATS.leaderboard;
        if (viewportWidth >= desktopFmt.width + edgePad * 2) {
          chosenFormat = desktopFmt;
        } else if (viewportWidth >= AD_FORMATS.rectangle.width + edgePad * 2) {
          chosenFormat = AD_FORMATS.rectangle;
        }
      }

      if (chosenFormat) {
        bottom = {
          placementId: bottomCfg.desktopPlacementId,
          position: 'bottom',
          format: chosenFormat,
          separationPx: minSep,
          lazy: bottomCfg.lazy !== false,
        };
      }
    }
  }

  // 3. Optional Desktop Top Horizontal Fallback (only when desktopEnabled is true)
  const topCfg = profile.placements?.top;
  if (isDesktop && topCfg?.enabled && topCfg?.desktopEnabled) {
    const topFormat = AD_FORMATS[topCfg.desktopFormat] || AD_FORMATS.leaderboard;
    const minRequiredWidth =
      typeof topFormat.width === 'number' ? topFormat.width + edgePad * 2 : 320;

    if (viewportWidth >= minRequiredWidth) {
      top = {
        placementId: topCfg.desktopPlacementId,
        position: 'top',
        format: topFormat,
        separationPx: minSep,
        lazy: Boolean(topCfg.lazy),
      };
    }
  }

  return {
    active: Boolean(hasAnyRail || bottom || top),
    deviceType,
    centerMaxWidth,
    sideRail: rightRail || leftRail,
    leftRail,
    rightRail,
    top,
    bottom,
    suppressedReasons,
  };
}

/**
 * Evaluate the in-game mobile top ad slot (placed between top bar and game board).
 * Active only on mobile viewports (<= mobileMax) and suppressed on desktop/fullscreen.
 */
export function evaluateMobileTopSlot({
  gameId,
  mode = AD_MODES.DISABLED,
  viewportWidth = 0,
  viewportHeight = 0,
  isFullscreen = false,
  config = AD_CONFIG,
}) {
  if (isFullscreen && config.safety.suppressInFullscreen) {
    return null;
  }

  // Show inside-game top banner on mobile & tablet (< desktopMin, i.e. <= 1023px)
  if (!viewportWidth || viewportWidth >= config.breakpoints.desktopMin) {
    return null;
  }

  if (viewportWidth < config.safety.minMobileViewportWidthPx) {
    return null;
  }

  const profile = getGameAdProfile(gameId, config);
  if (!profile || !profile.enabled) {
    return null;
  }

  const topCfg = profile.placements?.top;
  if (!topCfg || !topCfg.enabled) {
    return null;
  }

  const { provider, safety } = config;
  let format;
  if (
    mode === AD_MODES.ENABLED &&
    provider.supportsResponsiveFormat &&
    provider.type !== 'none'
  ) {
    format = AD_FORMATS.fluid;
  } else if (
    viewportHeight > 0 &&
    viewportHeight <= safety.compactMobileMaxHeightPx
  ) {
    format = AD_FORMATS.mobileBannerCompact; // 320x50
  } else {
    format = AD_FORMATS[topCfg.mobileFormat] || AD_FORMATS.mobileBannerCompact; // 320x50 or 320x100
  }

  return {
    placementId: topCfg.mobilePlacementId || `gamiarc-${gameId}-mobile-top`,
    position: 'mobile-top',
    format,
    lazy: false,
  };
}
