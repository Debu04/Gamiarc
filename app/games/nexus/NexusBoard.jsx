'use client';

import React, { useState, useEffect, useRef } from 'react';
import NexusNode from './NexusNode';

/**
 * NexusBoard - Interactive Puzzle Grid Board
 *
 * Manages responsive grid rendering, keyboard accessibility (WASD/Arrows),
 * focus management, and node rotation delegation.
 */
export default function NexusBoard({
  grid,
  simResult,
  onRotateNode,
  onUndo,
  onRestart,
  onHint,
  reducedMotion = false,
  highlightCell = null,
}) {
  const [focusedCell, setFocusedCell] = useState({ r: 0, c: 0 });
  const boardRef = useRef(null);

  const size = grid.length;

  // Handle keyboard navigation across the grid
  useEffect(() => {
    const handleKeyDown = (e) => {
      // Don't intercept if an input or modal has active focus
      if (['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement?.tagName)) {
        return;
      }

      const { r, c } = focusedCell;

      switch (e.key) {
        case 'ArrowUp':
        case 'w':
        case 'W':
          e.preventDefault();
          setFocusedCell((prev) => ({ ...prev, r: Math.max(0, prev.r - 1) }));
          break;

        case 'ArrowDown':
        case 's':
        case 'S':
          e.preventDefault();
          setFocusedCell((prev) => ({ ...prev, r: Math.min(size - 1, prev.r + 1) }));
          break;

        case 'ArrowLeft':
        case 'a':
        case 'A':
          e.preventDefault();
          setFocusedCell((prev) => ({ ...prev, c: Math.max(0, prev.c - 1) }));
          break;

        case 'ArrowRight':
        case 'd':
        case 'D':
          e.preventDefault();
          setFocusedCell((prev) => ({ ...prev, c: Math.min(size - 1, prev.c + 1) }));
          break;

        case 'Enter':
        case ' ':
          e.preventDefault();
          onRotateNode(r, c, e.shiftKey ? -1 : 1);
          break;

        case 'u':
        case 'U':
          e.preventDefault();
          onUndo && onUndo();
          break;

        case 'r':
        case 'R':
          e.preventDefault();
          onRestart && onRestart();
          break;

        case 'h':
        case 'H':
          e.preventDefault();
          onHint && onHint();
          break;

        default:
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [focusedCell, size, onRotateNode, onUndo, onRestart, onHint]);

  return (
    <div
      ref={boardRef}
      className={`nexus-board-container size-${size}`}
      style={{
        '--grid-size': size,
      }}
      role="grid"
      aria-label={`${size} by ${size} circuit puzzle board`}
    >
      <div className="nexus-board-grid">
        {grid.map((row, r) =>
          row.map((node, c) => {
            const isFocused = focusedCell.r === r && focusedCell.c === c;
            const isHighlighted = highlightCell && highlightCell.r === r && highlightCell.c === c;
            const state = simResult?.nodeStates?.[r]?.[c] || null;

            return (
              <div
                key={node.id || `${r}-${c}`}
                className={`nexus-cell-wrapper ${isHighlighted ? 'is-hint-highlight' : ''}`}
                style={{
                  gridRow: r + 1,
                  gridColumn: c + 1,
                }}
              >
                <NexusNode
                  node={node}
                  state={state}
                  isFocused={isFocused}
                  onRotate={onRotateNode}
                  onFocus={(fr, fc) => setFocusedCell({ r: fr, c: fc })}
                  reducedMotion={reducedMotion}
                />
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
