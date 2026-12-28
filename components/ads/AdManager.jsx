'use client';

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  AD_CONFIG,
  AD_MODES,
  AD_PROVIDERS,
  getGameAdProfile,
  resolveAdMode,
} from '../../lib/ads/adConfig';

export const AD_STORAGE_KEY = 'gamiarc_ad_manager_overrides_v1';
const AD_CONFIG_EVENT = 'gamiarc-ad-config-updated';

const AdManagerContext = createContext(null);

function getFullscreenActive() {
  if (typeof document === 'undefined') return false;
  return Boolean(
    document.fullscreenElement ||
      document.webkitFullscreenElement ||
      document.mozFullScreenElement ||
      document.msFullscreenElement
  );
}

function mergeGamesConfig(baseGames = {}, overrideGames = {}) {
  const merged = { ...baseGames };
  for (const [gameId, gameOverride] of Object.entries(overrideGames || {})) {
    const baseGame = baseGames[gameId] || {};
    const basePlacements = baseGame.placements || {};
    const overridePlacements = gameOverride.placements || {};
    const mergedPlacements = { ...basePlacements };
    for (const [slotKey, slotOverride] of Object.entries(overridePlacements)) {
      mergedPlacements[slotKey] = {
        ...(basePlacements[slotKey] || {}),
        ...slotOverride,
      };
    }
    merged[gameId] = {
      ...baseGame,
      ...gameOverride,
      customAd: {
        ...(baseGame.customAd || {}),
        ...(gameOverride.customAd || {}),
      },
      adsenseSlots: {
        ...(baseGame.adsenseSlots || {}),
        ...(gameOverride.adsenseSlots || {}),
      },
      placements: mergedPlacements,
    };
  }
  return merged;
}

function mergeAdConfig(base, ...overridesList) {
  let result = { ...base };
  for (const ov of overridesList) {
    if (!ov) continue;
    result = {
      ...result,
      ...ov,
      provider: {
        ...result.provider,
        ...(ov.provider || {}),
        adsense: {
          ...(result.provider?.adsense || {}),
          ...(ov.provider?.adsense || {}),
        },
        custom: {
          ...(result.provider?.custom || {}),
          ...(ov.provider?.custom || {}),
        },
      },
      breakpoints: {
        ...result.breakpoints,
        ...(ov.breakpoints || {}),
      },
      safety: {
        ...result.safety,
        ...(ov.safety || {}),
      },
      games: mergeGamesConfig(result.games, ov.games),
    };
  }
  return result;
}

function readStoredOverrides() {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(AD_STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

/**
 * AdManagerProvider
 *
 * Central state & lifecycle coordinator for GamiArc's advertising system.
 * - Controls global operating mode ('disabled' | 'preview' | 'enabled')
 * - Syncs Admin Center overrides via localStorage
 * - Tracks viewport dimensions & fullscreen state
 * - Coordinates provider script loading (strictly skipped when disabled)
 * - Prevents duplicate slot initialization across React re-renders
 */
export function AdManagerProvider({ children, configOverrides = null }) {
  const [storedOverrides, setStoredOverrides] = useState(null);

  const [serverServeState, setServerServeState] = useState(null);

  useEffect(() => {
    setStoredOverrides(readStoredOverrides());

    const fetchServerConfig = () => {
      const device = window.innerWidth < 768 ? 'mobile' : window.innerWidth < 1024 ? 'tablet' : 'desktop';
      fetch('/api/ads/serve?device=' + device)
        .then((r) => (r.ok ? r.json() : null))
        .then((data) => {
          if (data) setServerServeState(data);
        })
        .catch(() => {});
    };

    fetchServerConfig();

    const handleSync = () => {
      setStoredOverrides(readStoredOverrides());
      fetchServerConfig();
    };

    window.addEventListener('storage', handleSync);
    window.addEventListener(AD_CONFIG_EVENT, handleSync);
    return () => {
      window.removeEventListener('storage', handleSync);
      window.removeEventListener(AD_CONFIG_EVENT, handleSync);
    };
  }, []);

  const config = useMemo(() => {
    const serverOv = serverServeState
      ? {
          globalMode: serverServeState.mode,
          provider: {
            type:
              serverServeState.activeProvider === 'adsense'
                ? AD_PROVIDERS.ADSENSE
                : serverServeState.activeProvider === 'gam'
                  ? AD_PROVIDERS.CUSTOM
                  : AD_PROVIDERS.NONE,
            supportsResponsiveFormat: serverServeState.adsenseResponsive,
            adsense: {
              publisherId: serverServeState.adsensePublisherId || '',
            },
          },
          safety: serverServeState.safety
            ? { minGameSeparationPx: serverServeState.safety.minGameSeparationPx }
            : undefined,
          breakpoints: serverServeState.safety
            ? { desktopRailMin: serverServeState.safety.desktopRailMinPx }
            : undefined,
          games: serverServeState.games || undefined,
        }
      : null;
    return mergeAdConfig(AD_CONFIG, configOverrides, serverOv, storedOverrides);
  }, [configOverrides, serverServeState, storedOverrides]);

  const effectiveMode = useMemo(
    () => resolveAdMode(config.globalMode),
    [config.globalMode]
  );

  const [viewport, setViewport] = useState({ width: 0, height: 0 });
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [providerStatus, setProviderStatus] = useState('idle');

  const initializedSlotsRef = useRef(new Set());
  const providerScriptLoadedRef = useRef(false);

  const updateAdOverrides = useCallback((updater) => {
    if (typeof window === 'undefined') return;
    setStoredOverrides((prev) => {
      const current = prev || {};
      const next = typeof updater === 'function' ? updater(current) : updater;
      try {
        window.localStorage.setItem(AD_STORAGE_KEY, JSON.stringify(next));
        window.dispatchEvent(new Event(AD_CONFIG_EVENT));
      } catch {
        // Ignore storage quota errors
      }
      return next;
    });
  }, []);

  const resetAdOverrides = useCallback(() => {
    if (typeof window === 'undefined') return;
    try {
      window.localStorage.removeItem(AD_STORAGE_KEY);
      window.dispatchEvent(new Event(AD_CONFIG_EVENT));
    } catch {
      // Ignore storage errors
    }
    setStoredOverrides(null);
  }, []);

  // Track viewport size with rAF throttling
  useEffect(() => {
    if (typeof window === 'undefined') return;

    let rafId = null;
    const updateViewport = () => {
      if (rafId !== null) return;
      rafId = window.requestAnimationFrame(() => {
        rafId = null;
        setViewport({
          width: window.innerWidth,
          height: window.innerHeight,
        });
      });
    };

    setViewport({
      width: window.innerWidth,
      height: window.innerHeight,
    });

    window.addEventListener('resize', updateViewport, { passive: true });
    window.addEventListener('orientationchange', updateViewport, { passive: true });

    return () => {
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', updateViewport);
      window.removeEventListener('orientationchange', updateViewport);
    };
  }, []);

  // Track native browser fullscreen state
  useEffect(() => {
    if (typeof document === 'undefined') return;

    const handleFsChange = () => {
      setIsFullscreen(getFullscreenActive());
    };

    handleFsChange();
    document.addEventListener('fullscreenchange', handleFsChange);
    document.addEventListener('webkitfullscreenchange', handleFsChange);
    document.addEventListener('mozfullscreenchange', handleFsChange);
    document.addEventListener('MSFullscreenChange', handleFsChange);

    return () => {
      document.removeEventListener('fullscreenchange', handleFsChange);
      document.removeEventListener('webkitfullscreenchange', handleFsChange);
      document.removeEventListener('mozfullscreenchange', handleFsChange);
      document.removeEventListener('MSFullscreenChange', handleFsChange);
    };
  }, []);

  // Expose read-only DevTools inspection object on window.__GAMIARC_ADS__
  useEffect(() => {
    if (typeof window === 'undefined') return;
    window.__GAMIARC_ADS__ = {
      mode: effectiveMode,
      provider: config.provider?.type,
      viewport,
      isFullscreen,
      minSeparationPx: config.safety?.minGameSeparationPx,
      getReservedSlots: () =>
        Array.from(document.querySelectorAll('[data-ad-placement]')).map((el) => ({
          placementId: el.getAttribute('data-ad-placement'),
          gameId: el.getAttribute('data-ad-game'),
          position: el.getAttribute('data-ad-position'),
          format: el.getAttribute('data-ad-format'),
          status: el.getAttribute('data-ad-status'),
          rect: el.getBoundingClientRect(),
        })),
    };
  }, [effectiveMode, config, viewport, isFullscreen]);

  // Centralized provider script loader (only runs when mode === 'enabled' and provider is configured)
  useEffect(() => {
    if (effectiveMode !== AD_MODES.ENABLED) return;
    if (typeof document === 'undefined' || /^\/admin(?:\/|$)/i.test(window.location.pathname)) return;

    const { provider } = config;
    if (!provider || provider.type === AD_PROVIDERS.NONE) {
      setProviderStatus('idle');
      return;
    }

    if (providerScriptLoadedRef.current) {
      setProviderStatus('ready');
      return;
    }

    let scriptSrc = '';
    if (provider.type === AD_PROVIDERS.ADSENSE && provider.adsense?.publisherId) {
      scriptSrc = `${provider.adsense.scriptUrl}?client=${encodeURIComponent(
        provider.adsense.publisherId
      )}`;
    } else if (provider.type === AD_PROVIDERS.CUSTOM && provider.custom?.scriptUrl) {
      scriptSrc = provider.custom.scriptUrl;
    }

    if (!scriptSrc) {
      setProviderStatus('idle');
      return;
    }

    const existingScript = document.querySelector(
      `script[data-gamiarc-ad-provider="${provider.type}"]`
    );
    if (existingScript) {
      providerScriptLoadedRef.current = true;
      setProviderStatus('ready');
      return;
    }

    setProviderStatus('loading');
    const script = document.createElement('script');
    script.src = scriptSrc;
    script.async = true;
    script.crossOrigin = 'anonymous';
    script.setAttribute('data-gamiarc-ad-provider', provider.type);

    script.onload = () => {
      providerScriptLoadedRef.current = true;
      setProviderStatus('ready');
    };
    script.onerror = () => {
      setProviderStatus('error');
    };

    document.head.appendChild(script);
  }, [effectiveMode, config]);

  const isSlotInitialized = useCallback((placementId) => {
    return initializedSlotsRef.current.has(placementId);
  }, []);

  const markSlotInitialized = useCallback((placementId) => {
    initializedSlotsRef.current.add(placementId);
  }, []);

  const clearSlotInitialized = useCallback((placementId) => {
    initializedSlotsRef.current.delete(placementId);
  }, []);

  const getGameProfile = useCallback(
    (gameId) => getGameAdProfile(gameId, config),
    [config]
  );

  const value = useMemo(
    () => ({
      mode: effectiveMode,
      config,
      serverServeState,
      storedOverrides,
      viewport,
      isFullscreen,
      providerStatus,
      isSlotInitialized,
      markSlotInitialized,
      clearSlotInitialized,
      getGameProfile,
      updateAdOverrides,
      resetAdOverrides,
    }),
    [
      effectiveMode,
      config,
      serverServeState,
      storedOverrides,
      viewport,
      isFullscreen,
      providerStatus,
      isSlotInitialized,
      markSlotInitialized,
      clearSlotInitialized,
      getGameProfile,
      updateAdOverrides,
      resetAdOverrides,
    ]
  );

  return (
    <AdManagerContext.Provider value={value}>
      {children}
    </AdManagerContext.Provider>
  );
}

/**
 * Access the centralized AdManager context.
 * Returns a safe disabled fallback if used outside AdManagerProvider.
 */
export function useAdManager() {
  const ctx = useContext(AdManagerContext);
  if (ctx) return ctx;

  return {
    mode: AD_MODES.DISABLED,
    config: AD_CONFIG,
    serverServeState: null,
    storedOverrides: null,
    viewport: { width: 0, height: 0 },
    isFullscreen: false,
    providerStatus: 'idle',
    isSlotInitialized: () => false,
    markSlotInitialized: () => {},
    clearSlotInitialized: () => {},
    getGameProfile: (gameId) => getGameAdProfile(gameId, AD_CONFIG),
    updateAdOverrides: () => {},
    resetAdOverrides: () => {},
  };
}

export default AdManagerProvider;
