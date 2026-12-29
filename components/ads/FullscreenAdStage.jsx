'use client';

import React, { useMemo } from 'react';
import { evaluateAdPlacements } from '../../lib/ads/adResponsiveRules';
import { useAdManager } from './AdManager';
import AdSlot from './AdSlot';

/**
 * FullscreenAdStage
 *
 * Wraps the playable board stage inside a game's Fullscreen Focus Overlay.
 * - Desktop (1200px+): Displays left rail (Ludo) or left + right rails (all
 *   other 5 games) flanking the centered game stage without squeezing it.
 * - Mobile / Tablet: Suppresses side rails (mobile uses MobileTopAdSlot
 *   between the fullscreen top bar and the board).
 */
export default function FullscreenAdStage({
  gameId,
  active = true,
  children,
  className = '',
  style = {},
}) {
  const { mode, config, viewport } = useAdManager();

  const evaluation = useMemo(
    () =>
      active
        ? evaluateAdPlacements({
            gameId,
            mode,
            viewportWidth: viewport.width,
            viewportHeight: viewport.height,
            gameWidth: 1040,
            isFullscreen: false,
            config,
          })
        : { leftRail: null, rightRail: null },
    [active, gameId, mode, viewport.width, viewport.height, config]
  );

  const { leftRail, rightRail } = evaluation;
  const hasRails = Boolean(active && (leftRail || rightRail));

  if (!hasRails) {
    return (
      <div
        className={className}
        style={
          active
            ? {
                width: '100%',
                flex: 1,
                minHeight: 0,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                ...style,
              }
            : {
                width: '100%',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                ...style,
              }
        }
      >
        {children}
      </div>
    );
  }

  return (
    <div
      className={`gamiarc-fs-ad-stage ${className}`.trim()}
      data-ad-fs-stage={gameId}
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: `${(leftRail || rightRail)?.separationPx ?? 20}px`,
        width: '100%',
        flex: 1,
        minHeight: 0,
        paddingLeft: '16px',
        paddingRight: '16px',
        boxSizing: 'border-box',
        ...style,
      }}
    >
      {leftRail && (
        <div style={{ flexShrink: 0 }}>
          <AdSlot
            placementId={leftRail.placementId}
            fullscreen
            gameId={gameId}
            position="fs-left-rail"
            format={leftRail.format}
            separationPx={leftRail.separationPx}
            lazy={false}
          />
        </div>
      )}

      <div
        style={{
          flex: '1 1 auto',
          minWidth: 0,
          height: '100%',
          maxHeight: '100%',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        {children}
      </div>

      {rightRail && (
        <div style={{ flexShrink: 0 }}>
          <AdSlot
            placementId={rightRail.placementId}
            fullscreen
            gameId={gameId}
            position="fs-right-rail"
            format={rightRail.format}
            separationPx={rightRail.separationPx}
            lazy={false}
          />
        </div>
      )}
    </div>
  );
}
