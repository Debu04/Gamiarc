'use client';

import React from 'react';
import { PORT_N, PORT_E, PORT_S, PORT_W, ENERGY_COLORS } from './nexusEngine';

/**
 * NexusNode - Classic, High-Performance Circuit Node
 *
 * Designed with a clean, classic puzzle aesthetic (reminiscent of tactile
 * circuit boards / pipe connections) without cluttered AI-style decorations.
 * Lightweight DOM with hardware-accelerated CSS transforms for silky 60fps
 * on mobile and desktop devices.
 */
export default React.memo(function NexusNode({
  node,
  state,
  isFocused,
  onRotate,
  onFocus,
  reducedMotion = false,
}) {
  const { type, rotation = 0, rotatable = true, row, col } = node;
  const isPowered = state?.powered || false;
  const eType = state?.energyType || node.energyType || 'plasma';
  const colorScheme = ENERGY_COLORS[eType] || ENERGY_COLORS.plasma;
  const isSatisfied = state?.coreSatisfied || false;

  const handleClick = (e) => {
    e.preventDefault();
    if (!rotatable) return;
    onRotate(row, col, 1);
  };

  const handleContextMenu = (e) => {
    e.preventDefault();
    if (!rotatable) return;
    onRotate(row, col, -1);
  };

  const rotationDeg = rotation * 90;

  return (
    <button
      type="button"
      className={`nexus-node-btn ${isPowered ? 'is-powered' : ''} ${
        !rotatable ? 'is-fixed' : ''
      } ${isFocused ? 'is-focused' : ''} node-${type}`}
      onClick={handleClick}
      onContextMenu={handleContextMenu}
      onFocus={() => onFocus && onFocus(row, col)}
      aria-label={`${type} node at row ${row + 1}, column ${col + 1}, ${
        rotatable ? `rotation ${rotationDeg} degrees` : 'fixed'
      }, ${isPowered ? 'powered' : 'unpowered'}`}
      tabIndex={0}
      style={{
        '--node-accent': colorScheme.hex,
        '--node-glow': colorScheme.glow,
      }}
    >
      <div
        className="nexus-node-rotator"
        style={{
          transform: `rotate(${rotationDeg}deg)`,
          transition: reducedMotion ? 'none' : 'transform 0.22s cubic-bezier(0.34, 1.56, 0.64, 1)',
        }}
      >
        <svg
          viewBox="0 0 100 100"
          className="nexus-node-svg"
          xmlns="http://www.w3.org/2000/svg"
        >
          {/* Tile Background Base */}
          <rect
            x="3"
            y="3"
            width="94"
            height="94"
            rx="14"
            className="node-tile-bg"
          />

          {/* Circuit Conduits (Pipes) */}
          <g className="node-pipes">
            {renderClassicConduits(node, isPowered, colorScheme.hex, reducedMotion)}
          </g>

          {/* Central Component Element */}
          <g className="node-center-element">
            {renderCenterElement(node, state, colorScheme, isPowered, isSatisfied, reducedMotion)}
          </g>

          {/* Terminal Socket Pins at Edges */}
          {renderTerminalPins(node.basePorts, isPowered, colorScheme.hex)}
        </svg>
      </div>

      {/* Discrete minimal badge for special functional requirements */}
      {type === 'core' && (
        <span className={`classic-core-badge ${isSatisfied ? 'satisfied' : ''}`}>
          {isSatisfied ? '✓' : node.requiredPower === 2 ? '2×' : '⚡'}
        </span>
      )}
      {type === 'converter' && (
        <span className="classic-special-badge flux">
          FLUX
        </span>
      )}
      {type === 'multiplier' && (
        <span className="classic-special-badge amp">
          ×2
        </span>
      )}
    </button>
  );
});

/**
 * Draws clean, classic, tactile circuit conduits.
 * Smooth outer sleeve + vibrant inner core + electric flow pulse.
 */
function renderClassicConduits(node, isPowered, accentHex, reducedMotion) {
  const { type, basePorts } = node;
  const elements = [];

  // Corner is specially rendered as a smooth rounded pipe arc if exactly 2 adjacent ports
  const isCorner = (type === 'corner') || (basePorts === (PORT_N | PORT_E));

  if (isCorner && basePorts === (PORT_N | PORT_E)) {
    // Classic right-angle L-corner: North arm (50,3→50,50) + East arm (50,50→97,50)
    // Uses two straight segments meeting at the center (50,50) — clear 90° corner
    const cornerPath = "M 50 3 L 50 50 L 97 50";
    elements.push(
      <g key="corner-elbow">
        {/* Outer Dark Pipe Sleeve */}
        <path
          d={cornerPath}
          fill="none"
          stroke="#0f172a"
          strokeWidth="18"
          strokeLinecap="round"
          strokeLinejoin="miter"
        />
        {/* Mid Pipe Body */}
        <path
          d={cornerPath}
          fill="none"
          stroke={isPowered ? '#1e293b' : '#334155'}
          strokeWidth="14"
          strokeLinecap="round"
          strokeLinejoin="miter"
        />
        {/* Inner Conductive Core */}
        <path
          d={cornerPath}
          fill="none"
          stroke={isPowered ? accentHex : '#475569'}
          strokeWidth="6"
          strokeLinecap="round"
          strokeLinejoin="miter"
        />
        {/* Energized Electric Pulse Wave */}
        {isPowered && (
          <path
            d={cornerPath}
            fill="none"
            stroke="#ffffff"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="miter"
            className={reducedMotion ? '' : 'electric-flow-pulse'}
          />
        )}
      </g>
    );
    return elements;
  }

  // Linear conduits extending from center (50, 50) to the 4 edges
  const pipes = [
    { dir: PORT_N, x1: 50, y1: 50, x2: 50, y2: 3, key: 'n' },
    { dir: PORT_E, x1: 50, y1: 50, x2: 97, y2: 50, key: 'e' },
    { dir: PORT_S, x1: 50, y1: 50, x2: 50, y2: 97, key: 's' },
    { dir: PORT_W, x1: 50, y1: 50, x2: 3, y2: 50, key: 'w' },
  ];

  pipes.forEach((p) => {
    if (basePorts & p.dir) {
      elements.push(
        <g key={`pipe-${p.key}`}>
          {/* Base pipe casing */}
          <line
            x1={p.x1}
            y1={p.y1}
            x2={p.x2}
            y2={p.y2}
            stroke="#0f172a"
            strokeWidth="18"
            strokeLinecap="round"
          />
          <line
            x1={p.x1}
            y1={p.y1}
            x2={p.x2}
            y2={p.y2}
            stroke={isPowered ? '#1e293b' : '#334155'}
            strokeWidth="14"
            strokeLinecap="round"
          />
          {/* Inner core */}
          <line
            x1={p.x1}
            y1={p.y1}
            x2={p.x2}
            y2={p.y2}
            stroke={isPowered ? accentHex : '#475569'}
            strokeWidth="6"
            strokeLinecap="round"
          />
          {/* High-voltage filament pulse */}
          {isPowered && (
            <line
              x1={p.x1}
              y1={p.y1}
              x2={p.x2}
              y2={p.y2}
              stroke="#ffffff"
              strokeWidth="2.5"
              strokeLinecap="round"
              className={reducedMotion ? '' : 'electric-flow-pulse'}
            />
          )}
        </g>
      );
    }
  });

  return elements;
}

/**
 * Draws the clean, classic central component icon.
 */
function renderCenterElement(node, state, colorScheme, isPowered, isSatisfied, reducedMotion) {
  const { type } = node;
  const accent = colorScheme.hex;

  switch (type) {
    case 'source':
      return (
        <g>
          {/* Classic Generator Socket */}
          <circle cx="50" cy="50" r="22" fill="#0f172a" stroke="#334155" strokeWidth="3" />
          <circle cx="50" cy="50" r="16" fill="#090e17" stroke={accent} strokeWidth="2" />
          {/* Central Luminous Core */}
          <circle
            cx="50"
            cy="50"
            r="10"
            fill={accent}
            className={reducedMotion ? '' : 'classic-core-pulse'}
          />
          <circle cx="50" cy="50" r="4.5" fill="#ffffff" />
          {/* Emitter Directional Arrowhead facing North */}
          <polygon points="50,22 43,30 57,30" fill={accent} />
        </g>
      );

    case 'core':
      return (
        <g>
          {/* Classic Destination Receptacle */}
          <circle
            cx="50"
            cy="50"
            r="23"
            fill={isSatisfied ? '#0d2238' : '#0f172a'}
            stroke={isSatisfied ? accent : '#475569'}
            strokeWidth="3.5"
          />
          {/* Power Level / Target Indicator Ring */}
          <circle
            cx="50"
            cy="50"
            r="15"
            fill={isSatisfied ? accent : '#1e293b'}
            stroke={isSatisfied ? '#ffffff' : '#334155'}
            strokeWidth="2"
          />
          {/* Center Diode / Glow */}
          {isSatisfied ? (
            <circle cx="50" cy="50" r="6" fill="#ffffff" />
          ) : (
            <circle cx="50" cy="50" r="5" fill="#475569" />
          )}
          {/* Secondary Ring for Heavy 2x Cores */}
          {node.requiredPower === 2 && (
            <circle
              cx="50"
              cy="50"
              r="27"
              fill="none"
              stroke="#f59e0b"
              strokeWidth="2"
              strokeDasharray="4 4"
            />
          )}
        </g>
      );

    case 'splitter':
      return (
        <g>
          <circle cx="50" cy="50" r="15" fill="#0f172a" stroke={isPowered ? accent : '#475569'} strokeWidth="2.5" />
          {/* Clean Branch Divider Prism */}
          <polygon
            points="50,38 59,56 41,56"
            fill={isPowered ? accent : '#334155'}
            stroke={isPowered ? '#ffffff' : '#64748b'}
            strokeWidth="1.5"
          />
        </g>
      );

    case 'rotator':
      return (
        <g>
          <circle cx="50" cy="50" r="15" fill="#0f172a" stroke={isPowered ? accent : '#475569'} strokeWidth="2.5" />
          {/* Diagonal Reflector Mirror */}
          <line x1="39" y1="39" x2="61" y2="61" stroke={isPowered ? '#ffffff' : '#94a3b8'} strokeWidth="3.5" strokeLinecap="round" />
        </g>
      );

    case 'converter':
      return (
        <g>
          <circle cx="50" cy="50" r="16" fill="#1e1b4b" stroke={isPowered ? '#c084fc' : '#475569'} strokeWidth="2.5" />
          {/* Flux Resonance Diode */}
          <circle cx="50" cy="50" r="8" fill={isPowered ? '#c084fc' : '#334155'} />
          <circle cx="50" cy="50" r="3.5" fill="#ffffff" />
        </g>
      );

    case 'multiplier':
      return (
        <g>
          <circle cx="50" cy="50" r="16" fill="#1c1917" stroke={isPowered ? '#f59e0b' : '#475569'} strokeWidth="2.5" />
          <circle cx="50" cy="50" r="10" fill="none" stroke={isPowered ? '#f59e0b' : '#475569'} strokeWidth="2" strokeDasharray="3 3" />
          <circle cx="50" cy="50" r="4" fill={isPowered ? '#fbbf24' : '#475569'} />
        </g>
      );

    case 'blocker':
      return (
        <g>
          {/* Classic Dampener Block */}
          <rect x="24" y="24" width="52" height="52" rx="10" fill="#111827" stroke="#ef4444" strokeWidth="2" />
          <line x1="32" y1="32" x2="68" y2="68" stroke="#ef4444" strokeWidth="3" strokeLinecap="round" opacity="0.8" />
          <line x1="68" y1="32" x2="32" y2="68" stroke="#ef4444" strokeWidth="3" strokeLinecap="round" opacity="0.8" />
        </g>
      );

    default:
      // Standard junction hub (Straight, Corner, T, Cross)
      return (
        <g>
          <circle
            cx="50"
            cy="50"
            r={isPowered ? 9 : 7}
            fill="#0b1120"
            stroke={isPowered ? accent : '#334155'}
            strokeWidth="3"
          />
          {isPowered && <circle cx="50" cy="50" r="3.5" fill="#ffffff" />}
        </g>
      );
  }
}

/**
 * Clean edge terminal socket pins.
 */
function renderTerminalPins(basePorts, isPowered, accentHex) {
  const pins = [];
  const coords = [
    { dir: PORT_N, cx: 50, cy: 3 },
    { dir: PORT_E, cx: 97, cy: 50 },
    { dir: PORT_S, cx: 50, cy: 97 },
    { dir: PORT_W, cx: 3, cy: 50 },
  ];

  coords.forEach((p, idx) => {
    if (basePorts & p.dir) {
      pins.push(
        <circle
          key={`term-${idx}`}
          cx={p.cx}
          cy={p.cy}
          r="3"
          fill={isPowered ? accentHex : '#334155'}
          stroke="#0f172a"
          strokeWidth="1"
        />
      );
    }
  });

  return pins;
}
