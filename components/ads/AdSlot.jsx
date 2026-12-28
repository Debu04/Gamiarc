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
  fullscreen = false,
  format,
  separationPx,
  lazy = true,
  className = '',
  style = {},
}) {
  const {
    mode,
    config,
    serverServeState,
    providerStatus,
    isSlotInitialized,
    markSlotInitialized,
    getGameProfile,
  } = useAdManager();

  const placementCfg = serverServeState?.placementConfigs?.[placementId] || null;
  const directCampaign = serverServeState?.directCampaigns?.[placementId] || null;
  const placementBanner = placementCfg?.customBanner;
  const placementCode = placementCfg?.customCode;
  const hasPlacementCode = Boolean(
    placementCfg?.source === 'code' && placementCode?.htmlCode?.trim()
  );
  const hasPlacementBanner = Boolean(
    placementCfg?.source === 'direct' &&
      (placementBanner?.imageUrl || placementBanner?.title)
  );
  const gameProfile = getGameProfile(gameId);
  const customAd = gameProfile?.customAd;
  const usePerGameCustomAd = Boolean(
    customAd?.enabled && (customAd.title || customAd.imageUrl)
  );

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
    if (hasPlacementBanner || hasPlacementCode || directCampaign || !isVisible) return;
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
    // Fullscreen mounts a separate provider element for the same placement.
    if (localInitRef.current || (!fullscreen && isSlotInitialized(placementId))) {
      return;
    }

    if (provider.type === AD_PROVIDERS.ADSENSE) {
      if (!provider.adsense?.publisherId) return;
      try {
        localInitRef.current = true;
        if (!fullscreen) markSlotInitialized(placementId);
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
        if (!fullscreen) markSlotInitialized(placementId);
        setSlotStatus('ready');
      } catch {
        setSlotStatus('error');
      }
    }
  }, [
    mode,
    isVisible, hasPlacementBanner, hasPlacementCode, directCampaign,
    fullscreen,
    placementId,
    config,
    providerStatus,
    isSlotInitialized,
    markSlotInitialized,
  ]);

  // Respect per-placement enabled toggle and No Ad source
  if (placementCfg && placementCfg.enabled === false) {
    return null;
  }
  if (mode === AD_MODES.TEMPORARY && placementCfg?.source === 'none') {
    return null;
  }

  // Disabled mode: no ad scripts, no requests, no blank slots
  if (mode === AD_MODES.DISABLED || !format) {
    return null;
  }

  // In enabled mode, determine active source from placement priority/source
  const resolvedSource = (() => {
    if (mode !== AD_MODES.ENABLED) return null;
    if (hasPlacementBanner || hasPlacementCode) return 'placement';
    if (placementCfg?.source === 'none') return 'none';
    if (placementCfg?.source === 'direct') {
      if (directCampaign) return 'direct';
      if (placementCfg?.fallback === 'network' && placementCfg?.providerUnitId) return 'network';
      return 'none';
    }
    if (placementCfg?.source === 'network') {
      if (placementCfg?.providerId === 'adsense' && config.provider?.adsense?.publisherId) {
        return 'network';
      }
      return 'none';
    }
    // Default priority order if not explicitly pinned
    const order = placementCfg?.priorityOrder || ['direct', 'network', 'none'];
    for (const candidate of order) {
      if (candidate === 'direct' && directCampaign) return 'direct';
      if (
        candidate === 'network' &&
        config.provider?.type === AD_PROVIDERS.ADSENSE &&
        config.provider?.adsense?.publisherId
      ) {
        return 'network';
      }
    }
    return 'none';
  })();

  if (mode === AD_MODES.ENABLED && !usePerGameCustomAd && resolvedSource === 'none') {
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
      data-ad-status={slotStatus}
      data-ad-mode={mode}
      aria-label="Advertisement"
      style={containerStyle}
    >
      {usePerGameCustomAd ? (
        <TemporaryAdCreative
          placementId={placementId}
          gameId={gameId}
          position={position}
          format={format}
          customAd={customAd}
        />
      ) : hasPlacementCode ? (
        <CustomCodeCreative
          htmlCode={placementCode.htmlCode}
          placementId={placementId}
          format={format}
        />
      ) : hasPlacementBanner ? (
        <DirectCampaignCreative campaign={{ receipt: placementCfg.bannerReceipt, campaignId: placementId }}
          placementId={placementId} gameId={gameId} position={position} format={format}>
        <TemporaryAdCreative
          placementId={placementId}
          gameId={gameId}
          position={position}
          format={format}
          customAd={{
            enabled: true,
            title: placementBanner.title || 'Sponsored',
            subtitle: placementBanner.subtitle || '',
            ctaText: placementBanner.ctaText || 'Open',
            linkUrl: placementBanner.destinationUrl || '/games',
            imageUrl: placementBanner.imageUrl || '',
            altText: placementBanner.altText || 'Advertisement',
            accentColor: placementBanner.accentColor || '#06b6d4',
          }}
        />
        </DirectCampaignCreative>
      ) : mode === AD_MODES.PREVIEW ? (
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
      ) : resolvedSource === 'direct' && directCampaign ? (
        <DirectCampaignCreative
          campaign={directCampaign}
          placementId={placementId}
          gameId={gameId}
          position={position}
          format={format}
        />
      ) : (
        <ProviderCreative
          provider={config.provider}
          placementId={placementId}
          adsenseSlotId={
            placementCfg?.providerUnitId ||
            (position.includes('left')
              ? gameProfile?.adsenseSlots?.leftRail
              : position.includes('right')
                ? gameProfile?.adsenseSlots?.rightRail
                : position.includes('mobile')
                  ? gameProfile?.adsenseSlots?.mobileTop
                  : gameProfile?.adsenseSlots?.bottom)
          }
          format={format}
          isVisible={isVisible}
        />
      )}
    </aside>
  );
}

/**
 * Direct Campaign creative with visibility-gated impression tracking (>=50% in view)
 * and genuine user click tracking. Never runs in preview or disabled modes.
 */
function DirectCampaignCreative({ children, campaign, placementId, gameId, position, format }) {
  const ref = useRef(null);
  const trackedRef = useRef(false);

  useEffect(() => {
    if (!campaign.receipt || trackedRef.current || !ref.current || typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting && entry.intersectionRatio >= 0.5 && !trackedRef.current) {
            trackedRef.current = true;
            fetch('/api/ads/track', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                type: 'impression',
                receipt: campaign.receipt,
                gameId,
                placementId,
                position,
              }),
            }).catch(() => {});
            observer.disconnect();
            break;
          }
        }
      },
      { threshold: 0.5 }
    );
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, [campaign.receipt, campaign.campaignId, gameId, placementId, position]);

  const handleClick = () => {
    if (!campaign.receipt) return;
    fetch('/api/ads/track', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        type: 'click',
        receipt: campaign.receipt,
        gameId,
        placementId,
        position,
      }),
      keepalive: true,
    }).catch(() => {});
  };

  if (children) return (
    <div ref={ref} onClickCapture={handleClick} style={{ width: '100%', height: '100%' }}>
      {children}
    </div>
  );

  return (
    <a
      ref={ref}
      href={campaign.destinationUrl || '/games'}
      target={/^https?:\/\//i.test(campaign.destinationUrl || '') ? '_blank' : undefined}
      rel="noopener noreferrer sponsored"
      onClick={handleClick}
      aria-label={campaign.altText || 'Sponsored Advertisement'}
      style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        position: 'relative',
        borderRadius: '10px',
        overflow: 'hidden',
        border: '1px solid rgba(255,255,255,0.12)',
        background: '#0e1526',
        color: '#ffffff',
        textDecoration: 'none',
      }}
    >
      {campaign.imageUrl ? (
        <img
          src={campaign.imageUrl}
          alt={campaign.altText || 'Sponsored Advertisement'}
          style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
        />
      ) : (
        <div style={{ padding: '8px 12px', textAlign: 'center', fontSize: '12px', fontWeight: 700 }}>
          {campaign.title}
        </div>
      )}
      <span
        style={{
          position: 'absolute',
          top: '4px',
          left: '4px',
          fontSize: '9px',
          fontWeight: 700,
          padding: '1px 5px',
          borderRadius: '4px',
          background: 'rgba(0,0,0,0.65)',
          color: '#cbd5e1',
          letterSpacing: '0.04em',
          textTransform: 'uppercase',
        }}
      >
        Ad
      </span>
    </a>
  );
}

/**
 * Centralized provider creative renderer.
 * Only renders provider-specific markup when mode === 'enabled' and a
 * provider is configured.
 */
function ProviderCreative({ provider, placementId, adsenseSlotId, format, isVisible }) {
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
        data-ad-slot={adsenseSlotId || placementId}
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

/**
 * Custom HTML / Ad Code renderer for placements configured with `source === 'code'`.
 */
function CustomCodeCreative({ htmlCode, placementId, format }) {
  const containerRef = useRef(null);

  useEffect(() => {
    if (!htmlCode || typeof window === 'undefined') return;
    if (htmlCode.includes('adsbygoogle')) {
      try {
        window.adsbygoogle = window.adsbygoogle || [];
        window.adsbygoogle.push({});
      } catch {
        // Ignore AdSense push errors
      }
    }
  }, [htmlCode, placementId]);

  return (
    <div
      ref={containerRef}
      data-custom-code-slot={placementId}
      style={{
        width: format.isFluid ? '100%' : `${format.width}px`,
        height: format.isFluid ? 'auto' : `${format.height}px`,
        overflow: 'hidden',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
      }}
      dangerouslySetInnerHTML={{ __html: htmlCode }}
    />
  );
}
