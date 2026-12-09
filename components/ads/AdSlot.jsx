'use client';

import React, { useEffect, useRef, useState } from 'react';
import { AD_MODES, AD_PROVIDERS } from '../../lib/ads/adConfig';
import { useAdManager } from './AdManager';
import AdPreview from './AdPreview';
import TemporaryAdCreative from './TemporaryAdCreative';

/**
 * AdSlot
 *
 * Reusable advertisement container with unique placement IDs.
 * - Reserves container dimensions to prevent layout shifts (CLS)
 * - Lazy-loads below-the-fold slots with IntersectionObserver
 * - Prevents duplicate initialization/requests across React re-renders
 * - Handles blocked ads, empty inventory, and provider errors gracefully
 */
export default function AdSlot({
  placementId,
  gameId,
  position = 'bottom',
  format,
  separationPx,
  lazy = true,
  className = '',
  style = {},
}) {
  const {
    mode,
    config,
    providerStatus,
    isSlotInitialized,
    markSlotInitialized,
  } = useAdManager();

  const containerRef = useRef(null);
  const localInitRef = useRef(false);
  const [isVisible, setIsVisible] = useState(!lazy);
  const [slotStatus, setSlotStatus] = useState('idle'); // 'idle' | 'ready' | 'filled' | 'unfilled' | 'error'

  // Observe visibility for lazy-loaded slots
  useEffect(() => {
    if (mode !== AD_MODES.ENABLED) return;
    if (!lazy || isVisible) return;
    if (typeof window === 'undefined' || !('IntersectionObserver' in window)) {
      setIsVisible(true);
      return;
    }

    const el = containerRef.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setIsVisible(true);
            observer.disconnect();
            break;
          }
        }
      },
      { rootMargin: '200px 0px' }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [mode, lazy, isVisible]);

  // Initialize provider slot once when visible & enabled
  useEffect(() => {
    if (mode !== AD_MODES.ENABLED) return;
    if (!isVisible) return;
    if (!placementId) return;

    const { provider } = config;
    if (!provider || provider.type === AD_PROVIDERS.NONE) {
      return;
    }

    if (providerStatus === 'error') {
      setSlotStatus('error');
      return;
    }

    // Prevent duplicate initialization across StrictMode / re-renders
    if (localInitRef.current || isSlotInitialized(placementId)) {
      return;
    }

    if (provider.type === AD_PROVIDERS.ADSENSE) {
      if (!provider.adsense?.publisherId) return;
      try {
        localInitRef.current = true;
        markSlotInitialized(placementId);
        if (typeof window !== 'undefined') {
          window.adsbygoogle = window.adsbygoogle || [];
          window.adsbygoogle.push({});
          setSlotStatus('ready');
        }
      } catch {
        setSlotStatus('error');
      }
    } else if (provider.type === AD_PROVIDERS.CUSTOM) {
      try {
        localInitRef.current = true;
        markSlotInitialized(placementId);
        setSlotStatus('ready');
      } catch {
        setSlotStatus('error');
      }
    }
  }, [
    mode,
    isVisible,
    placementId,
    config,
    providerStatus,
    isSlotInitialized,
    markSlotInitialized,
  ]);

  // Format guard
  if (!format) {
    return null;
  }

  // Preview mode is strictly development-only
  if (mode === AD_MODES.PREVIEW && process.env.NODE_ENV === 'production') {
    return null;
  }

  // Graceful collapse when unfilled or blocked/errored in enabled mode
  if (
    mode === AD_MODES.ENABLED &&
    (slotStatus === 'unfilled' || slotStatus === 'error')
  ) {
    return null;
  }

  const isDisabledReserved = mode === AD_MODES.DISABLED;

  const isFluid = Boolean(format.isFluid);
  const reservedStyle = isFluid
    ? {
        width: '100%',
        maxWidth: '100%',
        minHeight: `${format.minHeight || 90}px`,
        height: 'auto',
      }
    : {
        width: `${format.width}px`,
        maxWidth: '100%',
        height: `${format.height}px`,
        minHeight: `${format.height}px`,
      };

  const containerStyle = {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
    overflow: 'hidden',
    flexShrink: 0,
    zIndex: 1,
    ...(isDisabledReserved
      ? {
          visibility: 'hidden',
          opacity: 0,
          pointerEvents: 'none',
        }
      : {}),
    ...reservedStyle,
    ...style,
  };

  return (
    <aside
      ref={containerRef}
      className={`gamiarc-ad-slot ${className}`.trim()}
      data-ad-placement={placementId}
      data-ad-game={gameId}
      data-ad-position={position}
      data-ad-format={format.id}
      data-ad-status={isDisabledReserved ? 'reserved-hidden' : slotStatus}
      data-ad-mode={mode}
      aria-hidden={isDisabledReserved ? 'true' : undefined}
      aria-label={isDisabledReserved ? undefined : 'Advertisement'}
      style={containerStyle}
    >
      {isDisabledReserved ? null : mode === AD_MODES.PREVIEW ? (
        <AdPreview
          placementId={placementId}
          gameId={gameId}
          position={position}
          format={format}
          separationPx={separationPx}
        />
      ) : mode === AD_MODES.TEMPORARY ? (
        <TemporaryAdCreative
          placementId={placementId}
          gameId={gameId}
          position={position}
          format={format}
        />
      ) : (
        <ProviderCreative
          provider={config.provider}
          placementId={placementId}
          format={format}
          isVisible={isVisible}
        />
      )}
    </aside>
  );
}

/**
 * Centralized provider creative renderer.
 * Only renders provider-specific markup when mode === 'enabled' and a
 * provider is configured.
 */
function ProviderCreative({ provider, placementId, format, isVisible }) {
  if (!isVisible || !provider || provider.type === AD_PROVIDERS.NONE) {
    return null;
  }

  if (provider.type === AD_PROVIDERS.ADSENSE && provider.adsense?.publisherId) {
    const isFluid = Boolean(format.isFluid);
    return (
      <ins
        className="adsbygoogle"
        style={
          isFluid
            ? { display: 'block', width: '100%' }
            : {
                display: 'inline-block',
                width: `${format.width}px`,
                height: `${format.height}px`,
              }
        }
        data-ad-client={provider.adsense.publisherId}
        data-ad-slot={placementId}
        {...(isFluid
          ? {
              'data-ad-format': 'auto',
              'data-full-width-responsive': String(
                Boolean(provider.adsense.fullWidthResponsive)
              ),
            }
          : {})}
      />
    );
  }

  if (provider.type === AD_PROVIDERS.CUSTOM) {
    return (
      <div
        data-custom-ad-slot={placementId}
        style={{
          width: format.isFluid ? '100%' : `${format.width}px`,
          height: format.isFluid ? 'auto' : `${format.height}px`,
        }}
      />
    );
  }

  return null;
}
