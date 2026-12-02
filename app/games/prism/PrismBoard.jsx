'use client';

import React from 'react';
import { BOARD_SIZE, COLORS } from './prismRecipes';

function cellCenterPercent(r, c) {
  const step = 100 / BOARD_SIZE;
  return {
    x: c * step + step / 2,
    y: r * step + step / 2,
  };
}

export default function PrismBoard({
  board,
  selected,
  validPartners,
  hintMove,
  cursor,
  invalidCell,
  emergedKeys,
  fxItems,
  beams,
  isLockedInput,
  onCellClick,
}) {
  const partnerSet = new Set(validPartners.map((p) => `${p.r},${p.c}`));
  const hintSet = hintMove
    ? new Set([`${hintMove.r1},${hintMove.c1}`, `${hintMove.r2},${hintMove.c2}`])
    : new Set();

  return (
    <div
      className="prism-board-stage"
      role="grid"
      aria-label="Prism 7 by 7 Color Fusion Board"
    >
      {/* 7x7 Interactive Tile Grid */}
      <div className="prism-grid">
        {board.map((row, r) =>
          row.map((tile, c) => {
            const key = `${r},${c}`;
            const isSelected = selected && selected.r === r && selected.c === c;
            const isPartner = partnerSet.has(key);
            const isHint = hintSet.has(key);
            const isCursor = cursor && cursor.r === r && cursor.c === c;
            const isInvalid = invalidCell && invalidCell.r === r && invalidCell.c === c;
            const isEmerged = emergedKeys.has(key);

            const colorMeta = tile?.color ? COLORS[tile.color] : null;
            const bgStyle =
              tile?.kind === 'normal' || tile?.kind === 'locked'
                ? {
                    background: colorMeta?.gradient || '#334155',
                    boxShadow: isSelected
                      ? undefined
                      : `0 4px 14px rgba(0,0,0,0.45), 0 0 12px ${colorMeta?.glow || 'transparent'}`,
                  }
                : undefined;

            const kindClass = tile ? `kind-${tile.kind}` : '';
            const tileClasses = [
              'prism-tile',
              kindClass,
              isSelected ? 'is-selected' : '',
              isPartner ? 'is-partner' : '',
              isInvalid ? 'is-invalid' : '',
              isEmerged ? 'is-emerged' : '',
            ]
              .filter(Boolean)
              .join(' ');

            let label = '';
            let ariaTitle = 'Empty cell';
            if (tile) {
              if (tile.kind === 'wildcard') {
                label = '✦';
                ariaTitle = 'Prism Wildcard';
              } else if (tile.kind === 'bomb') {
                label = '💣';
                ariaTitle = 'Colour Bomb';
              } else if (tile.kind === 'core') {
                label = '⚡';
                ariaTitle = 'Energy Core';
              } else if (tile.kind === 'split') {
                label = '◈';
                ariaTitle = 'Split Prism';
              } else if (tile.kind === 'locked') {
                label = colorMeta?.short || '';
                ariaTitle = `Locked ${colorMeta?.name || ''} Crystal`;
              } else {
                label = colorMeta?.short || '';
                ariaTitle = colorMeta?.name || 'Tile';
              }
            }

            return (
              <div
                key={key}
                role="gridcell"
                className={`prism-cell ${isCursor ? 'is-cursor' : ''} ${isHint ? 'is-hint' : ''}`}
                onClick={() => !isLockedInput && onCellClick(r, c)}
                aria-label={`Row ${r + 1} Column ${c + 1}: ${ariaTitle}`}
              >
                {tile && (
                  <button
                    type="button"
                    tabIndex={-1}
                    className={tileClasses}
                    style={bgStyle}
                    title={ariaTitle}
                    aria-pressed={Boolean(isSelected)}
                  >
                    <span className="prism-tile-label">{label}</span>
                    {tile.kind === 'locked' && (
                      <span className="prism-lock-overlay" aria-hidden="true">
                        🔒
                      </span>
                    )}
                  </button>
                )}
              </div>
            );
          })
        )}
      </div>

      {/* SVG Energy Beams for Chain Reactions & Fusions */}
      <svg
        className="prism-fx-layer"
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        <defs>
          <filter id="prismBeamGlow" x="-30%" y="-30%" width="160%" height="160%">
            <feGaussianBlur stdDeviation="1.2" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>
        {beams.map((beam) => {
          const p1 = cellCenterPercent(beam.from[0], beam.from[1]);
          const p2 = cellCenterPercent(beam.to[0], beam.to[1]);
          return (
            <line
              key={beam.id}
              x1={p1.x}
              y1={p1.y}
              x2={p2.x}
              y2={p2.y}
              stroke={beam.color || '#38bdf8'}
              strokeWidth="1.6"
              strokeLinecap="round"
              filter="url(#prismBeamGlow)"
              opacity="0.9"
            />
          );
        })}
      </svg>

      {/* CSS Particle, Wave, and Floating Score Overlay */}
      <div className="prism-fx-layer" aria-hidden="true">
        {fxItems.map((fx) => {
          const pos = cellCenterPercent(fx.r, fx.c);
          if (fx.type === 'burst') {
            return (
              <div
                key={fx.id}
                className="prism-burst-ring"
                style={{ left: `${pos.x}%`, top: `${pos.y}%`, color: fx.color }}
              />
            );
          }
          if (fx.type === 'wave') {
            return (
              <div
                key={fx.id}
                className="prism-wave-ring"
                style={{ left: `${pos.x}%`, top: `${pos.y}%`, borderColor: fx.color || '#38bdf8' }}
              />
            );
          }
          if (fx.type === 'particle') {
            return (
              <div
                key={fx.id}
                className="prism-particle"
                style={{
                  left: `${pos.x}%`,
                  top: `${pos.y}%`,
                  background: fx.color,
                  boxShadow: `0 0 8px ${fx.color}`,
                  '--tx': `${fx.tx}px`,
                  '--ty': `${fx.ty}px`,
                }}
              />
            );
          }
          if (fx.type === 'label') {
            return (
              <div
                key={fx.id}
                className="prism-float-label"
                style={{ left: `${pos.x}%`, top: `${pos.y}%`, color: fx.color || '#ffffff' }}
              >
                {fx.text}
              </div>
            );
          }
          return null;
        })}
      </div>
    </div>
  );
}
