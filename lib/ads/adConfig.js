/**
 * GamiArc — Central Advertising Configuration
 *
 * Single source of truth for global ad operating mode, provider settings,
 * standard ad formats, responsive breakpoints, safety thresholds, and
 * per-game placement profiles.
 *
 * Operating modes:
 * - 'disabled': No ad scripts, requests, blank containers, or reserved space.
 * - 'preview':  Development-only outlined placeholders with slot metadata.
 * - 'enabled':  Loads configured provider and renders approved ad slots.
 */

export const AD_MODES = {
  DISABLED: 'disabled',
  PREVIEW: 'preview',
  TEMPORARY: 'temporary',
  ENABLED: 'enabled',
};

export const AD_PROVIDERS = {
  NONE: 'none',
  ADSENSE: 'adsense',
  CUSTOM: 'custom',
};

/**
 * Standard IAB / GamiArc supported ad formats.
 * When a provider supplies a responsive/fluid format, AdSlot avoids forcing
 * a fixed creative size on the inner creative while still reserving safe bounds.
 */
export const AD_FORMATS = {
  // Desktop formats
  leaderboard: {
    id: 'leaderboard',
    label: '728×90 Leaderboard',
    width: 728,
    height: 90,
    device: 'desktop',
    isFluid: false,
  },
  skyscraper: {
    id: 'skyscraper',
    label: '160×600 Side Rail',
    width: 160,
    height: 600,
    device: 'desktop',
    isFluid: false,
  },
  rectangle: {
    id: 'rectangle',
    label: '300×250 Medium Rectangle',
    width: 300,
    height: 250,
    device: 'desktop',
    isFluid: false,
  },

  // Mobile formats
  mobileBannerLarge: {
    id: 'mobileBannerLarge',
    label: '320×100 Large Mobile Banner',
    width: 320,
    height: 100,
    device: 'mobile',
    isFluid: false,
  },
  mobileBannerCompact: {
    id: 'mobileBannerCompact',
    label: '320×50 Compact Mobile Banner',
    width: 320,
    height: 50,
    device: 'mobile',
    isFluid: false,
  },

  // Fluid / responsive format
  fluid: {
    id: 'fluid',
    label: 'Responsive Fluid',
    width: '100%',
    height: 'auto',
    minHeight: 90,
    device: 'any',
    isFluid: true,
  },
};

const envMode =
  typeof process !== 'undefined' ? process.env.NEXT_PUBLIC_AD_MODE : undefined;

const isProduction =
  typeof process !== 'undefined' && process.env.NODE_ENV === 'production';

/**
 * Resolve the effective global operating mode.
 * Preview mode is strictly disallowed in production builds.
 */
export function resolveAdMode(requestedMode) {
  const raw = requestedMode || envMode || AD_CONFIG.globalMode;
  if (raw === AD_MODES.PREVIEW && isProduction) {
    return AD_MODES.DISABLED;
  }
  if (
    raw === AD_MODES.DISABLED ||
    raw === AD_MODES.PREVIEW ||
    raw === AD_MODES.TEMPORARY ||
    raw === AD_MODES.ENABLED
  ) {
    return raw;
  }
  return AD_MODES.DISABLED;
}

export const AD_CONFIG = {
  /**
   * Default global mode: 'temporary' shows GamiArc demo ads in all reserved
   * game slots (desktop rails, mobile top, and fullscreen) for local testing.
   * Switch to 'disabled' or 'enabled' in Admin Center -> Ad Manager -> Settings.
   */
  globalMode: AD_MODES.TEMPORARY,

  reporting: {
    currency: 'INR',
    timezone: 'Asia/Kolkata',
    dataRetentionDays: 365,
  },

  consent: {
    requireConsentForPersonalizedAds: true,
    gdprAppliesDefault: false,
    ccpaAppliesDefault: false,
  },

  /**
   * Active ad network provider configuration.
   * No external scripts or requests are triggered when mode is 'disabled'
   * or provider.type is 'none'.
   */
  provider: {
    type: AD_PROVIDERS.NONE,
    supportsResponsiveFormat: true,
    adsense: {
      publisherId: '', // e.g. 'ca-pub-xxxxxxxxxxxxxxxx'
      scriptUrl: 'https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js',
      fullWidthResponsive: true,
    },
    custom: {
      name: 'custom-network',
      scriptUrl: '',
    },
  },

  /**
   * Viewport width breakpoints (px).
   */
  breakpoints: {
    mobileMax: 767,
    tabletMax: 1023,
    desktopMin: 1024,
    desktopRailMin: 1200,
  },

  /**
   * Policy & layout safety thresholds.
   * Follows Google AdSense game-placement guidance (150px minimum separation
   * from the playable game edge for ordinary content ads).
   */
  safety: {
    minGameSeparationPx: 150,
    compactRailSeparationPx: 24,
    minViewportEdgePaddingPx: 16,
    minMobileViewportWidthPx: 320,
    compactMobileMaxHeightPx: 700,
    suppressInFullscreen: false,
    allowOverlay: false,
    allowSticky: false,
  },

  /**
   * Placement priority & fallback rules.
   */
  placementRules: {
    desktop: {
      primary: 'sideRail',
      fallback: 'bottom',
      optionalFallback: 'top',
    },
    mobile: {
      primary: 'bottom',
      allowSideRail: false,
      optionalFallback: 'top',
    },
  },

  /**
   * Per-game placement profiles.
   * Each game can independently enable/disable advertising and individual slots.
   */
  games: {
    ludo: {
      gameId: 'ludo',
      name: 'Neon Ludo',
      enabled: true,
      // Custom per-game ad creative (optional)
      customAd: {
        enabled: false,
        title: '',
        subtitle: '',
        ctaText: 'Learn More',
        linkUrl: '',
        imageUrl: '',
        accentColor: '#06b6d4',
      },
      adsenseSlots: {
        leftRail: '',
        rightRail: '',
        mobileTop: '',
        bottom: '',
      },
      placements: {
        sideRail: {
          enabled: true,
          side: 'left',
          format: 'skyscraper',
          placementId: 'gamiarc-ludo-desktop-rail',
          priority: 1,
        },
        bottom: {
          enabled: true,
          desktopFormat: 'leaderboard',
          mobileFormat: 'mobileBannerLarge',
          mobileCompactFormat: 'mobileBannerCompact',
          desktopPlacementId: 'gamiarc-ludo-desktop-bottom',
          mobilePlacementId: 'gamiarc-ludo-mobile-bottom',
          priority: 2,
          lazy: true,
        },
        top: {
          enabled: true,
          desktopEnabled: false,
          desktopFormat: 'leaderboard',
          mobileFormat: 'mobileBannerCompact',
          desktopPlacementId: 'gamiarc-ludo-desktop-top',
          mobilePlacementId: 'gamiarc-ludo-mobile-top',
          priority: 1,
          lazy: false,
        },
      },
    },

    sudoku: {
      gameId: 'sudoku',
      name: 'Zen Sudoku',
      enabled: true,
      // Custom per-game ad creative (optional)
      customAd: {
        enabled: false,
        title: '',
        subtitle: '',
        ctaText: 'Learn More',
        linkUrl: '',
        imageUrl: '',
        accentColor: '#06b6d4',
      },
      adsenseSlots: {
        leftRail: '',
        rightRail: '',
        mobileTop: '',
        bottom: '',
      },
      placements: {
        sideRail: {
          enabled: true,
          side: 'both',
          format: 'skyscraper',
          placementId: 'gamiarc-sudoku-desktop-rail',
          priority: 1,
        },
        bottom: {
          enabled: true,
          desktopFormat: 'leaderboard',
          mobileFormat: 'mobileBannerLarge',
          mobileCompactFormat: 'mobileBannerCompact',
          desktopPlacementId: 'gamiarc-sudoku-desktop-bottom',
          mobilePlacementId: 'gamiarc-sudoku-mobile-bottom',
          priority: 2,
          lazy: true,
        },
        top: {
          enabled: true,
          desktopEnabled: false,
          desktopFormat: 'leaderboard',
          mobileFormat: 'mobileBannerCompact',
          desktopPlacementId: 'gamiarc-sudoku-desktop-top',
          mobilePlacementId: 'gamiarc-sudoku-mobile-top',
          priority: 1,
          lazy: false,
        },
      },
    },

    solitaire: {
      gameId: 'solitaire',
      name: 'Crystal Solitaire',
      enabled: true,
      // Custom per-game ad creative (optional)
      customAd: {
        enabled: false,
        title: '',
        subtitle: '',
        ctaText: 'Learn More',
        linkUrl: '',
        imageUrl: '',
        accentColor: '#06b6d4',
      },
      adsenseSlots: {
        leftRail: '',
        rightRail: '',
        mobileTop: '',
        bottom: '',
      },
      placements: {
        sideRail: {
          enabled: true,
          side: 'both',
          format: 'skyscraper',
          placementId: 'gamiarc-solitaire-desktop-rail',
          priority: 1,
        },
        bottom: {
          enabled: true,
          desktopFormat: 'leaderboard',
          mobileFormat: 'mobileBannerLarge',
          mobileCompactFormat: 'mobileBannerCompact',
          desktopPlacementId: 'gamiarc-solitaire-desktop-bottom',
          mobilePlacementId: 'gamiarc-solitaire-mobile-bottom',
          priority: 2,
          lazy: true,
        },
        top: {
          enabled: true,
          desktopEnabled: false,
          desktopFormat: 'leaderboard',
          mobileFormat: 'mobileBannerCompact',
          desktopPlacementId: 'gamiarc-solitaire-desktop-top',
          mobilePlacementId: 'gamiarc-solitaire-mobile-top',
          priority: 1,
          lazy: false,
        },
      },
    },

    'tic-tac-toe': {
      gameId: 'tic-tac-toe',
      name: 'Neon Tic-Tac-Toe',
      enabled: true,
      // Custom per-game ad creative (optional)
      customAd: {
        enabled: false,
        title: '',
        subtitle: '',
        ctaText: 'Learn More',
        linkUrl: '',
        imageUrl: '',
        accentColor: '#06b6d4',
      },
      adsenseSlots: {
        leftRail: '',
        rightRail: '',
        mobileTop: '',
        bottom: '',
      },
      placements: {
        sideRail: {
          enabled: true,
          side: 'both',
          format: 'skyscraper',
          placementId: 'gamiarc-ttt-desktop-rail',
          priority: 1,
        },
        bottom: {
          enabled: true,
          desktopFormat: 'leaderboard',
          mobileFormat: 'mobileBannerLarge',
          mobileCompactFormat: 'mobileBannerCompact',
          desktopPlacementId: 'gamiarc-ttt-desktop-bottom',
          mobilePlacementId: 'gamiarc-ttt-mobile-bottom',
          priority: 2,
          lazy: true,
        },
        top: {
          enabled: true,
          desktopEnabled: false,
          desktopFormat: 'leaderboard',
          mobileFormat: 'mobileBannerCompact',
          desktopPlacementId: 'gamiarc-ttt-desktop-top',
          mobilePlacementId: 'gamiarc-ttt-mobile-top',
          priority: 1,
          lazy: false,
        },
      },
    },

    nexus: {
      gameId: 'nexus',
      name: 'Nexus',
      enabled: true,
      // Custom per-game ad creative (optional)
      customAd: {
        enabled: false,
        title: '',
        subtitle: '',
        ctaText: 'Learn More',
        linkUrl: '',
        imageUrl: '',
        accentColor: '#06b6d4',
      },
      adsenseSlots: {
        leftRail: '',
        rightRail: '',
        mobileTop: '',
        bottom: '',
      },
      placements: {
        sideRail: {
          enabled: true,
          side: 'both',
          format: 'skyscraper',
          placementId: 'gamiarc-nexus-desktop-rail',
          whenSpacePermits: true,
          priority: 1,
        },
        bottom: {
          enabled: true,
          desktopFormat: 'leaderboard',
          mobileFormat: 'mobileBannerLarge',
          mobileCompactFormat: 'mobileBannerCompact',
          desktopPlacementId: 'gamiarc-nexus-desktop-bottom',
          mobilePlacementId: 'gamiarc-nexus-mobile-bottom',
          priority: 2,
          lazy: true,
        },
        top: {
          enabled: true,
          desktopEnabled: false,
          desktopFormat: 'leaderboard',
          mobileFormat: 'mobileBannerCompact',
          desktopPlacementId: 'gamiarc-nexus-desktop-top',
          mobilePlacementId: 'gamiarc-nexus-mobile-top',
          priority: 1,
          lazy: false,
        },
      },
    },

    'gravity-shift': {
      gameId: 'gravity-shift',
      name: 'Gravity Shift',
      enabled: true,
      // Custom per-game ad creative (optional)
      customAd: {
        enabled: false,
        title: '',
        subtitle: '',
        ctaText: 'Learn More',
        linkUrl: '',
        imageUrl: '',
        accentColor: '#06b6d4',
      },
      adsenseSlots: {
        leftRail: '',
        rightRail: '',
        mobileTop: '',
        bottom: '',
      },
      placements: {
        sideRail: {
          enabled: true,
          side: 'both',
          format: 'skyscraper',
          placementId: 'gamiarc-gravity-desktop-rail',
          whenSpacePermits: true,
          priority: 1,
        },
        bottom: {
          enabled: true,
          desktopFormat: 'leaderboard',
          mobileFormat: 'mobileBannerLarge',
          mobileCompactFormat: 'mobileBannerCompact',
          desktopPlacementId: 'gamiarc-gravity-desktop-bottom',
          mobilePlacementId: 'gamiarc-gravity-mobile-bottom',
          priority: 2,
          lazy: true,
        },
        top: {
          enabled: true,
          desktopEnabled: false,
          desktopFormat: 'leaderboard',
          mobileFormat: 'mobileBannerCompact',
          desktopPlacementId: 'gamiarc-gravity-desktop-top',
          mobilePlacementId: 'gamiarc-gravity-mobile-top',
          priority: 1,
          lazy: false,
        },
      },
    },

    prism: {
      gameId: 'prism',
      name: 'Prism',
      enabled: true,
      // Custom per-game ad creative (optional)
      customAd: {
        enabled: false,
        title: '',
        subtitle: '',
        ctaText: 'Learn More',
        linkUrl: '',
        imageUrl: '',
        accentColor: '#06b6d4',
      },
      adsenseSlots: {
        leftRail: '',
        rightRail: '',
        mobileTop: '',
        bottom: '',
      },
      placements: {
        sideRail: {
          enabled: true,
          side: 'both',
          format: 'skyscraper',
          placementId: 'gamiarc-prism-desktop-rail',
          whenSpacePermits: true,
          priority: 1,
        },
        bottom: {
          enabled: true,
          desktopFormat: 'leaderboard',
          mobileFormat: 'mobileBannerLarge',
          mobileCompactFormat: 'mobileBannerCompact',
          desktopPlacementId: 'gamiarc-prism-desktop-bottom',
          mobilePlacementId: 'gamiarc-prism-mobile-bottom',
          priority: 2,
          lazy: true,
        },
        top: {
          enabled: true,
          desktopEnabled: false,
          desktopFormat: 'leaderboard',
          mobileFormat: 'mobileBannerCompact',
          desktopPlacementId: 'gamiarc-prism-desktop-top',
          mobilePlacementId: 'gamiarc-prism-mobile-top',
          priority: 1,
          lazy: false,
        },
      },
    },
  },
};

/**
 * Retrieve a game's placement profile with safe defaults for future games.
 */
export function getGameAdProfile(gameId, config = AD_CONFIG) {
  if (!gameId) return null;
  if (config.games && config.games[gameId]) {
    return config.games[gameId];
  }

  // Reusable fallback profile for any future GamiArc game
  return {
    gameId,
    name: gameId,
    enabled: true,
    placements: {
      sideRail: {
        enabled: true,
        side: 'right',
        format: 'skyscraper',
        placementId: `gamiarc-${gameId}-desktop-rail`,
        whenSpacePermits: true,
        priority: 1,
      },
      bottom: {
        enabled: true,
        desktopFormat: 'leaderboard',
        mobileFormat: 'mobileBannerLarge',
        mobileCompactFormat: 'mobileBannerCompact',
        desktopPlacementId: `gamiarc-${gameId}-desktop-bottom`,
        mobilePlacementId: `gamiarc-${gameId}-mobile-bottom`,
        priority: 2,
        lazy: true,
      },
      top: {
        enabled: false,
        desktopFormat: 'leaderboard',
        mobileFormat: 'mobileBannerCompact',
        desktopPlacementId: `gamiarc-${gameId}-desktop-top`,
        mobilePlacementId: `gamiarc-${gameId}-mobile-top`,
        priority: 3,
        lazy: false,
      },
    },
  };
}
