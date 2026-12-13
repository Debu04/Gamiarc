'use client';

import React from 'react';

/**
 * AdPreview
 *
 * Development-only placeholder visualization for inspecting ad placement
 * geometry, separation, and responsive behavior without loading real ads.
 * Strictly returns null in production builds.
 */
export default function AdPreview({
  placementId,
  gameId,
  position,
  format,
  separationPx,
}) {
  if (process.env.NODE_ENV === 'production') {
    return null;
  }

  const dimensionsText = format?.isFluid
    ? `Fluid (min ${format.minHeight || 90}px)`
    : `${format?.width}×${format?.height}`;

  const isVertical =
    typeof format?.height === 'number' &&
    typeof format?.width === 'number' &&
    format.height > format.width;

  return (
    <div
      data-ad-preview="true"
      data-placement-id={placementId}
      style={{
        width: '100%',
        height: '100%',
        minHeight: format?.isFluid ? `${format.minHeight || 90}px` : undefined,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: '4px',
        padding: isVertical ? '16px 10px' : '8px 14px',
        borderRadius: '12px',
        border: '1px dashed rgba(56, 189, 248, 0.35)',
        background: 'rgba(15, 23, 42, 0.45)',
        color: '#94a3b8',
        fontSize: '11px',
        lineHeight: 1.35,
        textAlign: 'center',
        userSelect: 'none',
        pointerEvents: 'none',
      }}
      aria-hidden="true"
    >
      <span
        style={{
          fontSize: '10px',
          fontWeight: 700,
          letterSpacing: '0.08em',
          textTransform: 'uppercase',
          color: '#38bdf8',
        }}
      >
        Ad Preview · {position}
      </span>
      <span
        style={{
          fontWeight: 600,
          color: '#e2e8f0',
          wordBreak: 'break-word',
        }}
      >
        {dimensionsText}
      </span>
      <span
        style={{
          fontSize: '10px',
          color: '#64748b',
          wordBreak: 'break-all',
        }}
      >
        {placementId}
      </span>
      {typeof separationPx === 'number' && (
        <span style={{ fontSize: '10px', color: '#475569' }}>
          {gameId} · ≥{separationPx}px gap
        </span>
      )}
    </div>
  );
}
