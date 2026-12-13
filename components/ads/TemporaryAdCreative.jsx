'use client';

import React from 'react';
import Link from 'next/link';

const CREATIVES = {
  ludo: {
    accent: '#06b6d4',
    title: 'GamiArc Arcade',
    subtitle: 'Instant browser games. Zero downloads.',
    cta: 'Browse Games',
    href: '/games',
  },
  sudoku: {
    accent: '#3b82f6',
    title: 'Daily Brain Training',
    subtitle: 'Challenge yourself with Nexus & Prism.',
    cta: 'Play Puzzles',
    href: '/games/nexus',
  },
  'tic-tac-toe': {
    accent: '#818cf8',
    title: 'More Strategy Hits',
    subtitle: 'Try 1–8 player Neon Ludo free.',
    cta: 'Play Ludo',
    href: '/games/ludo',
  },
  nexus: {
    accent: '#00f0ff',
    title: 'Shift Gravity Next',
    subtitle: '48 physics chambers await you.',
    cta: 'Play Now',
    href: '/games/gravity-shift',
  },
  'gravity-shift': {
    accent: '#00e5ff',
    title: 'Fuse the Spectrum',
    subtitle: 'Try Prism Color Fusion on GamiArc.',
    cta: 'Play Prism',
    href: '/games/prism',
  },
  prism: {
    accent: '#a855f7',
    title: 'Zen Sudoku Daily',
    subtitle: '5 difficulty tiers. 100% free.',
    cta: 'Play Sudoku',
    href: '/games/sudoku',
  },
};

/**
 * TemporaryAdCreative
 *
 * House-ad creative rendered in `temporary` mode so reserved ad slots
 * are clearly visible on desktop side rails and mobile top banners without
 * loading external ad scripts or making network requests.
 */
export default function TemporaryAdCreative({
  placementId,
  gameId,
  position,
  format,
  customAd = null,
}) {
  const defaultCreative = CREATIVES[gameId] || CREATIVES.ludo;
  const creative =
    customAd && customAd.enabled && (customAd.title || customAd.imageUrl)
      ? {
          accent: customAd.accentColor || defaultCreative.accent,
          title: customAd.title || defaultCreative.title,
          subtitle: customAd.subtitle || '',
          cta: customAd.ctaText || 'Learn More',
          href: customAd.linkUrl || '/games',
          imageUrl: customAd.imageUrl || '',
          isExternal: Boolean(
            customAd.linkUrl && /^https?:\/\//i.test(customAd.linkUrl)
          ),
        }
      : { ...defaultCreative, imageUrl: '', isExternal: false };
  const isVertical =
    typeof format?.height === 'number' &&
    typeof format?.width === 'number' &&
    format.height > format.width;
  const isCompact =
    typeof format?.height === 'number' && format.height <= 60;

  if (creative.imageUrl) {
    const imgNode = (
      <img
        src={creative.imageUrl}
        alt={creative.title || 'Sponsored Ad'}
        style={{
          width: '100%',
          height: '100%',
          objectFit: 'cover',
          borderRadius: isCompact ? '10px' : '12px',
          display: 'block',
        }}
      />
    );
    return creative.isExternal ? (
      <a
        href={creative.href}
        target="_blank"
        rel="noopener noreferrer sponsored"
        data-temp-ad="true"
        data-placement-id={placementId}
        style={{ width: '100%', height: '100%', display: 'block', position: 'relative' }}
      >
        {imgNode}
      </a>
    ) : (
      <Link
        href={creative.href}
        data-temp-ad="true"
        data-placement-id={placementId}
        style={{ width: '100%', height: '100%', display: 'block', position: 'relative' }}
      >
        {imgNode}
      </Link>
    );
  }

  if (isVertical) {
    return (
      <Link
        href={creative.href}
        data-temp-ad="true"
        data-placement-id={placementId}
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          padding: '14px 12px',
          borderRadius: '14px',
          background:
            'linear-gradient(180deg, rgba(15, 23, 42, 0.92) 0%, rgba(10, 14, 26, 0.96) 100%)',
          border: `1px solid ${creative.accent}40`,
          boxShadow: `0 0 24px ${creative.accent}15`,
          textDecoration: 'none',
          color: '#ffffff',
          boxSizing: 'border-box',
          overflow: 'hidden',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <span
            style={{
              fontSize: '9px',
              fontWeight: 800,
              letterSpacing: '0.08em',
              textTransform: 'uppercase',
              padding: '2px 6px',
              borderRadius: '4px',
              background: 'rgba(255,255,255,0.08)',
              color: '#94a3b8',
            }}
          >
            Ad
          </span>
          <span style={{ fontSize: '9px', color: '#64748b', fontFamily: 'monospace' }}>
            {format.width}×{format.height}
          </span>
        </div>

        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            textAlign: 'center',
            gap: '12px',
          }}
        >
          <div
            style={{
              width: '44px',
              height: '44px',
              borderRadius: '12px',
              background: `${creative.accent}20`,
              border: `1px solid ${creative.accent}55`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '20px',
              color: creative.accent,
              fontWeight: 900,
            }}
          >
            ✦
          </div>
          <div style={{ fontSize: '14px', fontWeight: 800, lineHeight: 1.25 }}>
            {creative.title}
          </div>
          <div style={{ fontSize: '11px', color: '#94a3b8', lineHeight: 1.45 }}>
            {creative.subtitle}
          </div>
          <span
            style={{
              marginTop: '4px',
              padding: '7px 14px',
              borderRadius: '999px',
              background: creative.accent,
              color: '#06101c',
              fontSize: '11px',
              fontWeight: 800,
              letterSpacing: '0.02em',
            }}
          >
            {creative.cta} →
          </span>
        </div>

        <div
          style={{
            textAlign: 'center',
            fontSize: '9px',
            color: '#475569',
            borderTop: '1px solid rgba(255,255,255,0.06)',
            paddingTop: '8px',
          }}
        >
          {position} · GamiArc
        </div>
      </Link>
    );
  }

  // Horizontal banner (320x50, 320x100, 728x90, fluid)
  return (
    <Link
      href={creative.href}
      data-temp-ad="true"
      data-placement-id={placementId}
      style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: '10px',
        padding: isCompact ? '6px 10px' : '10px 16px',
        borderRadius: isCompact ? '10px' : '12px',
        background:
          'linear-gradient(90deg, rgba(15, 23, 42, 0.94) 0%, rgba(17, 24, 39, 0.94) 100%)',
        border: `1px solid ${creative.accent}45`,
        textDecoration: 'none',
        color: '#ffffff',
        boxSizing: 'border-box',
        overflow: 'hidden',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', minWidth: 0 }}>
        <span
          style={{
            fontSize: '9px',
            fontWeight: 800,
            letterSpacing: '0.06em',
            textTransform: 'uppercase',
            padding: '2px 5px',
            borderRadius: '4px',
            background: 'rgba(255,255,255,0.08)',
            color: '#94a3b8',
            flexShrink: 0,
          }}
        >
          Ad
        </span>
        <div style={{ minWidth: 0 }}>
          <div
            style={{
              fontSize: isCompact ? '11px' : '13px',
              fontWeight: 800,
              whiteSpace: 'nowrap',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
            }}
          >
            {creative.title}
          </div>
          {!isCompact && (
            <div
              style={{
                fontSize: '11px',
                color: '#94a3b8',
                whiteSpace: 'nowrap',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
              }}
            >
              {creative.subtitle}
            </div>
          )}
        </div>
      </div>

      <span
        style={{
          padding: isCompact ? '4px 10px' : '6px 12px',
          borderRadius: '999px',
          background: creative.accent,
          color: '#06101c',
          fontSize: isCompact ? '10px' : '11px',
          fontWeight: 800,
          whiteSpace: 'nowrap',
          flexShrink: 0,
        }}
      >
        {creative.cta}
      </span>
    </Link>
  );
}
