'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AD_MODES } from '../../lib/ads/adConfig';
import { evaluateAdPlacements } from '../../lib/ads/adResponsiveRules';
import { useAdManager } from './AdManager';
import AdSlot from './AdSlot';

/**
 * GameAdLayout
 *
 * Wraps a GamiArc game arena and orchestrates safe, non-intrusive desktop
 * and mobile ad placements around the game without ever squeezing,
 * resizing, or overlaying the playable board or controls.
 */
export default function GameAdLayout({
  gameId,
  children,
  containerClassName = 'container',
  className = '',
}) {
  const { mode, config, viewport, isFullscreen } = useAdManager();
  const gameContainerRef = useRef(null);
  const [measuredGameWidth, setMeasuredGameWidth] = useState(1200);

  // Measure the actual rendered width of the centered game container
  useEffect(() => {
    const el = gameContainerRef.current;
    if (!el || typeof ResizeObserver === 'undefined') return;

    const updateWidth = () => {
      const rect = el.getBoundingClientRect();
      if (rect.width > 0) {
        setMeasuredGameWidth(Math.round(rect.width));
      }
    };

    updateWidth();
    const observer = new ResizeObserver(updateWidth);
    observer.observe(el);

    return () => observer.disconnect();
  }, []);

  const evaluation = useMemo(
    () =>
      evaluateAdPlacements({
        gameId,
        mode,
        viewportWidth: viewport.width,
        viewportHeight: viewport.height,
        gameWidth: measuredGameWidth,
        isFullscreen,
        config,
      }),
    [
      gameId,
      mode,
      viewport.width,
      viewport.height,
      measuredGameWidth,
      isFullscreen,
      config,
    ]
  );

  // When disabled or no placements are approved, preserve exact original DOM
  if (mode === AD_MODES.DISABLED || !evaluation.active) {
    return (
      <div ref={gameContainerRef} className={containerClassName}>
        {children}
      </div>
    );
  }

  const { top, leftRail, rightRail, bottom } = evaluation;
  const hasRails = Boolean(leftRail || rightRail);

  return (
    <div
      className={`gamiarc-game-ad-layout ${className}`.trim()}
      data-ad-game-layout={gameId}
      data-ad-device={evaluation.deviceType}
      style={{ width: '100%' }}
    >
      {/* Optional Desktop Top Horizontal Fallback */}
      {top && (
        <div
          style={{
            width: '100%',
            display: 'flex',
            justifyContent: 'center',
            paddingLeft: '16px',
            paddingRight: '16px',
            marginBottom: `${top.separationPx}px`,
            boxSizing: 'border-box',
          }}
        >
          <AdSlot
            placementId={top.placementId}
            gameId={gameId}
            position="top"
            format={top.format}
            separationPx={top.separationPx}
            lazy={top.lazy}
          />
        </div>
      )}

      {/* Middle Stage: Inline Game Arena with Left / Both Side Rails Inside */}
      {hasRails ? (
        <div
          style={{
            display: 'flex',
            alignItems: 'flex-start',
            justifyContent: 'center',
            gap: `${(leftRail || rightRail)?.separationPx ?? 20}px`,
            width: '100%',
            maxWidth: '1480px',
            margin: '0 auto',
            paddingLeft: '16px',
            paddingRight: '16px',
            boxSizing: 'border-box',
          }}
        >
          {leftRail && (
            <div style={{ flexShrink: 0, paddingTop: '4px' }}>
              <AdSlot
                placementId={leftRail.placementId}
                gameId={gameId}
                position="left-rail"
                format={leftRail.format}
                separationPx={leftRail.separationPx}
                lazy={leftRail.lazy}
              />
            </div>
          )}

          <div
            ref={gameContainerRef}
            className={containerClassName}
            style={{
              flex: '1 1 auto',
              minWidth: 0,
              maxWidth: `${evaluation.centerMaxWidth || 1040}px`,
              marginLeft: 0,
              marginRight: 0,
              paddingLeft: 0,
              paddingRight: 0,
            }}
          >
            {children}
          </div>

          {rightRail && (
            <div style={{ flexShrink: 0, paddingTop: '4px' }}>
              <AdSlot
                placementId={rightRail.placementId}
                gameId={gameId}
                position="right-rail"
                format={rightRail.format}
                separationPx={rightRail.separationPx}
                lazy={rightRail.lazy}
              />
            </div>
          )}
        </div>
      ) : (
        <div ref={gameContainerRef} className={containerClassName}>
          {children}
        </div>
      )}

      {/* Below-Game Horizontal Placement (Desktop Fallback / Tablet) */}
      {bottom && (
        <div
          style={{
            width: '100%',
            display: 'flex',
            justifyContent: 'center',
            paddingLeft: '16px',
            paddingRight: '16px',
            marginTop: `${bottom.separationPx}px`,
            boxSizing: 'border-box',
          }}
        >
          <AdSlot
            placementId={bottom.placementId}
            gameId={gameId}
            position="bottom"
            format={bottom.format}
            separationPx={bottom.separationPx}
            lazy={bottom.lazy}
          />
        </div>
      )}
    </div>
  );
}
