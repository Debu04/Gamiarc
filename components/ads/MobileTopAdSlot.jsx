'use client';

import React, { useMemo } from 'react';
import { evaluateMobileTopSlot } from '../../lib/ads/adResponsiveRules';
import { useAdManager } from './AdManager';
import AdSlot from './AdSlot';

/**
 * MobileTopAdSlot
 *
 * Reserved mobile-only ad banner placed between a game's top bar and its
 * playable board. Uses existing vertical spacing without overflowing,
 * squeezing board dimensions, or blocking controls.
 */
export default function MobileTopAdSlot({ gameId, className = '', style = {} }) {
  const { mode, config, viewport, isFullscreen } = useAdManager();

  const slot = useMemo(
    () =>
      evaluateMobileTopSlot({
        gameId,
        mode,
        viewportWidth: viewport.width,
        viewportHeight: viewport.height,
        isFullscreen,
        config,
      }),
    [gameId, mode, viewport.width, viewport.height, isFullscreen, config]
  );

  if (!slot) {
    return null;
  }

  return (
    <div
      className={`gamiarc-mobile-top-ad-wrap ${className}`.trim()}
      style={{
        width: '100%',
        maxWidth: '100%',
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        margin: '8px auto',
        overflow: 'hidden',
        flexShrink: 0,
        boxSizing: 'border-box',
        ...style,
      }}
    >
      <AdSlot
        placementId={slot.placementId}
        gameId={gameId}
        position={slot.position}
        format={slot.format}
        lazy={slot.lazy}
      />
    </div>
  );
}
