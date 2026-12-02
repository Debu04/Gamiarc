/**
 * GamiArc: Prism – Color Fusion
 * Pure Board, Move Validation, Special Tile & Chain-Reaction Engine
 *
 * Zero UI or DOM dependencies. 100% deterministic.
 */

import {
  BOARD_SIZE,
  PRIMARY_COLORS,
  getColorRecipe,
  WILDCARD_FUSION_MAP,
  SPLIT_PRISM_MAP,
} from './prismRecipes.js';

const MAX_CHAIN_STEPS = 24;
const CARDINAL_DIRS = [
  [-1, 0], // Up
  [0, 1],  // Right
  [1, 0],  // Down
  [0, -1], // Left
];

let _tileSeq = 1;

export function nextTileId() {
  _tileSeq += 1;
  return `pt_${_tileSeq}`;
}

export function createTile(color, kind = 'normal', extra = {}) {
  return {
    id: extra.id || nextTileId(),
    color: color || null,
    kind,
    lockHp: kind === 'locked' ? (extra.lockHp ?? 1) : 0,
    charges: kind === 'bomb' ? (extra.charges ?? 1) : 0,
    ...extra,
  };
}

export function cloneBoard(board) {
  return board.map((row) => row.map((cell) => (cell ? { ...cell } : null)));
}

export function createEmptyBoard(size = BOARD_SIZE) {
  return Array.from({ length: size }, () => Array(size).fill(null));
}

export function inBounds(r, c, size = BOARD_SIZE) {
  return r >= 0 && r < size && c >= 0 && c < size;
}

export function areOrthogonallyAdjacent(r1, c1, r2, c2) {
  const dr = Math.abs(r1 - r2);
  const dc = Math.abs(c1 - c2);
  return (dr === 1 && dc === 0) || (dr === 0 && dc === 1);
}

export function canSelectTile(tile) {
  if (!tile) return false;
  if (tile.kind === 'locked') return false;
  if (tile.kind === 'core') return false; // Energy cores trigger via nearby fusion
  return true;
}

/**
 * Determines if two tiles can interact/fuse and what the outcome is.
 * Note: Colour Bomb can target any coloured tile on the board (or adjacent).
 */
export function getFusionOutcome(tileA, tileB, isAdjacent) {
  if (!tileA || !tileB) return null;
  if (tileA.kind === 'locked' || tileB.kind === 'locked') return null;
  if (tileA.kind === 'core' || tileB.kind === 'core') return null;

  // Colour Bomb: clears all tiles of target's colour
  if (tileA.kind === 'bomb' && tileB.color && tileB.kind !== 'bomb') {
    return {
      action: 'bomb',
      targetColor: tileB.color,
      points: 140,
    };
  }

  // All other interactions require orthogonal adjacency
  if (!isAdjacent) return null;

  // Wildcard + Wildcard -> Radiant Gold
  if (tileA.kind === 'wildcard' && tileB.kind === 'wildcard') {
    return {
      action: 'fuse',
      resultColor: 'gold',
      resultKind: 'normal',
      points: 300,
      specialUsed: 'wildcard',
    };
  }

  // Wildcard + Coloured tile
  if (tileA.kind === 'wildcard' && tileB.color) {
    const map = WILDCARD_FUSION_MAP[tileB.color];
    if (!map) return null;
    return {
      action: 'fuse',
      resultColor: map.result,
      resultKind: 'normal',
      points: map.points,
      specialUsed: 'wildcard',
    };
  }
  if (tileB.kind === 'wildcard' && tileA.color) {
    const map = WILDCARD_FUSION_MAP[tileA.color];
    if (!map) return null;
    return {
      action: 'fuse',
      resultColor: map.result,
      resultKind: 'normal',
      points: map.points,
      specialUsed: 'wildcard',
    };
  }

  // Split Prism + Coloured tile
  if (tileA.kind === 'split' && tileB.color && tileB.kind !== 'split' && tileB.kind !== 'bomb') {
    const map = SPLIT_PRISM_MAP[tileB.color];
    if (!map) return null;
    return {
      action: 'fuse',
      resultColor: map.result,
      resultKind: 'normal',
      points: map.points,
      specialUsed: 'split',
    };
  }
  if (tileB.kind === 'split' && tileA.color && tileA.kind !== 'split' && tileA.kind !== 'bomb') {
    const map = SPLIT_PRISM_MAP[tileA.color];
    if (!map) return null;
    return {
      action: 'fuse',
      resultColor: map.result,
      resultKind: 'normal',
      points: map.points,
      specialUsed: 'split',
    };
  }

  // Standard Normal + Normal fusion
  if (tileA.kind === 'normal' && tileB.kind === 'normal') {
    const recipe = getColorRecipe(tileA.color, tileB.color);
    if (!recipe) return null;
    return {
      action: 'fuse',
      resultColor: recipe.result,
      resultKind: 'normal',
      points: recipe.points,
      specialUsed: null,
    };
  }

  return null;
}

/**
 * Returns all valid partner positions for a selected tile at (r, c).
 */
export function getValidPartners(board, r, c) {
  if (!inBounds(r, c)) return [];
  const tileA = board[r][c];
  if (!canSelectTile(tileA)) return [];

  const partners = [];

  if (tileA.kind === 'bomb') {
    for (let nr = 0; nr < BOARD_SIZE; nr++) {
      for (let nc = 0; nc < BOARD_SIZE; nc++) {
        if (nr === r && nc === c) continue;
        const tileB = board[nr][nc];
        const outcome = getFusionOutcome(tileA, tileB, areOrthogonallyAdjacent(r, c, nr, nc));
        if (outcome) {
          partners.push({ r: nr, c: nc, outcome });
        }
      }
    }
    return partners;
  }

  for (const [dr, dc] of CARDINAL_DIRS) {
    const nr = r + dr;
    const nc = c + dc;
    if (!inBounds(nr, nc)) continue;
    const tileB = board[nr][nc];
    const outcome = getFusionOutcome(tileA, tileB, true);
    if (outcome) {
      partners.push({ r: nr, c: nc, outcome });
    }
  }

  return partners;
}

/**
 * Checks whether at least one valid move exists on the board.
 */
export function hasAnyValidMoves(board) {
  for (let r = 0; r < BOARD_SIZE; r++) {
    for (let c = 0; c < BOARD_SIZE; c++) {
      const tile = board[r][c];
      if (!canSelectTile(tile)) continue;
      if (getValidPartners(board, r, c).length > 0) return true;
    }
  }
  return false;
}

/**
 * Executes a player move from (r1, c1) -> (r2, c2) and runs the deterministic chain-reaction engine.
 * Resulting tile occupies (r1, c1), and (r2, c2) becomes empty (null) for standard fusions.
 */
export function executeMove(board, r1, c1, r2, c2) {
  if (!inBounds(r1, c1) || !inBounds(r2, c2)) {
    return { valid: false, reason: 'Out of bounds' };
  }
  if (r1 === r2 && c1 === c2) {
    return { valid: false, reason: 'Same tile' };
  }

  const tileA = board[r1][c1];
  const tileB = board[r2][c2];
  if (!canSelectTile(tileA)) {
    return { valid: false, reason: 'Tile cannot be selected' };
  }

  const adjacent = areOrthogonallyAdjacent(r1, c1, r2, c2);
  const outcome = getFusionOutcome(tileA, tileB, adjacent);
  if (!outcome) {
    return { valid: false, reason: 'Incompatible or non-adjacent tiles' };
  }

  const nextBoard = cloneBoard(board);
  const events = [];
  const summary = {
    scoreGained: 0,
    createdColors: {},
    unlockedCrystals: 0,
    activatedCores: 0,
    bombsUsed: 0,
    wildcardsUsed: 0,
    splitsUsed: 0,
    clearedTiles: 0,
    maxChainDepth: 0,
  };

  const addCreatedColor = (color) => {
    if (!color) return;
    summary.createdColors[color] = (summary.createdColors[color] || 0) + 1;
  };

  const activityOrigins = [];

  if (outcome.action === 'bomb') {
    const targetColor = outcome.targetColor;
    const clearedCells = [];

    for (let rr = 0; rr < BOARD_SIZE; rr++) {
      for (let cc = 0; cc < BOARD_SIZE; cc++) {
        const cell = nextBoard[rr][cc];
        if (cell && cell.kind !== 'locked' && cell.kind !== 'core' && cell.color === targetColor) {
          nextBoard[rr][cc] = null;
          clearedCells.push([rr, cc]);
          activityOrigins.push([rr, cc]);
        }
      }
    }

    // Consume or decrement bomb
    const bombTile = nextBoard[r1][c1];
    if (bombTile && bombTile.charges > 1) {
      bombTile.charges -= 1;
    } else {
      nextBoard[r1][c1] = null;
    }

    const pts = outcome.points + clearedCells.length * 45;
    summary.scoreGained += pts;
    summary.bombsUsed += 1;
    summary.clearedTiles += clearedCells.length;

    events.push({
      step: 0,
      type: 'bomb',
      origin: [r1, c1],
      target: [r2, c2],
      targetColor,
      clearedCells,
      points: pts,
    });
  } else {
    // Standard / Wildcard / Split fusion: result at (r1, c1), (r2, c2) becomes empty
    const colorA = tileA.color || 'wildcard';
    const colorB = tileB.color || 'wildcard';

    nextBoard[r1][c1] = createTile(outcome.resultColor, outcome.resultKind || 'normal');
    nextBoard[r2][c2] = null;

    summary.scoreGained += outcome.points;
    addCreatedColor(outcome.resultColor);
    if (outcome.specialUsed === 'wildcard' || tileA.kind === 'wildcard' || tileB.kind === 'wildcard') {
      summary.wildcardsUsed += 1;
    }
    if (outcome.specialUsed === 'split' || tileA.kind === 'split' || tileB.kind === 'split') {
      summary.splitsUsed += 1;
    }

    activityOrigins.push([r1, c1]);

    events.push({
      step: 0,
      type: 'fusion',
      from: [r2, c2],
      to: [r1, c1],
      colorA,
      colorB,
      resultColor: outcome.resultColor,
      specialUsed: outcome.specialUsed,
      points: outcome.points,
    });
  }

  // ==========================================================
  // Deterministic Chain-Reaction Engine
  // ==========================================================
  const firedCores = new Set();
  const damagedLocksThisWave = new Set();
  const queue = activityOrigins.map(([r, c]) => ({ r, c, depth: 1 }));
  let stepCount = 0;

  while (queue.length > 0 && stepCount < MAX_CHAIN_STEPS) {
    const { r, c, depth } = queue.shift();
    stepCount += 1;

    // 1. Check orthogonal neighbors for Locked Crystals and Energy Cores
    for (const [dr, dc] of CARDINAL_DIRS) {
      const nr = r + dr;
      const nc = c + dc;
      if (!inBounds(nr, nc)) continue;
      const neighbor = nextBoard[nr][nc];
      if (!neighbor) continue;

      if (neighbor.kind === 'locked') {
        const lockKey = `${nr},${nc}:${depth}`;
        if (!damagedLocksThisWave.has(lockKey)) {
          damagedLocksThisWave.add(lockKey);
          neighbor.lockHp -= 1;
          if (neighbor.lockHp <= 0) {
            nextBoard[nr][nc] = createTile(neighbor.color, 'normal');
            const unlockPts = 80 * depth;
            summary.scoreGained += unlockPts;
            summary.unlockedCrystals += 1;
            summary.maxChainDepth = Math.max(summary.maxChainDepth, depth);
            events.push({
              step: depth,
              type: 'unlock',
              cell: [nr, nc],
              from: [r, c],
              color: neighbor.color,
              points: unlockPts,
            });
          } else {
            events.push({
              step: depth,
              type: 'crack',
              cell: [nr, nc],
              from: [r, c],
              remainingHp: neighbor.lockHp,
            });
          }
        }
      } else if (neighbor.kind === 'core') {
        const coreKey = `${nr},${nc}`;
        if (!firedCores.has(coreKey)) {
          firedCores.add(coreKey);
          summary.activatedCores += 1;
          summary.maxChainDepth = Math.max(summary.maxChainDepth, depth);

          const pulsePts = 100 * depth;
          summary.scoreGained += pulsePts;

          // Consume / discharge the core so it cannot loop
          nextBoard[nr][nc] = null;

          const waveTargets = [];
          // Core emits radial energy to its 4 cardinal neighbors
          for (const [cdr, cdc] of CARDINAL_DIRS) {
            const tr = nr + cdr;
            const tc = nc + cdc;
            if (!inBounds(tr, tc)) continue;
            const tTile = nextBoard[tr][tc];
            if (!tTile) continue;
            waveTargets.push([tr, tc]);

            if (tTile.kind === 'locked') {
              tTile.lockHp -= 1;
              if (tTile.lockHp <= 0) {
                nextBoard[tr][tc] = createTile(tTile.color, 'normal');
                const uPts = 90 * depth;
                summary.scoreGained += uPts;
                summary.unlockedCrystals += 1;
                events.push({
                  step: depth,
                  type: 'unlock',
                  cell: [tr, tc],
                  from: [nr, nc],
                  color: tTile.color,
                  points: uPts,
                });
              }
            } else if (tTile.kind === 'core' && !firedCores.has(`${tr},${tc}`)) {
              queue.push({ r: tr, c: tc, depth: depth + 1 });
            }
          }

          events.push({
            step: depth,
            type: 'core_pulse',
            core: [nr, nc],
            trigger: [r, c],
            waveTargets,
            points: pulsePts,
          });

          // Core also triggers an automatic chain fusion if two adjacent tiles around it are compatible
          let chainFused = false;
          for (const [cdr, cdc] of CARDINAL_DIRS) {
            if (chainFused) break;
            const ar = nr + cdr;
            const ac = nc + cdc;
            if (!inBounds(ar, ac)) continue;
            const tile1 = nextBoard[ar][ac];
            if (!tile1 || tile1.kind !== 'normal') continue;

            for (const [mdr, mdc] of CARDINAL_DIRS) {
              const br = ar + mdr;
              const bc = ac + mdc;
              if (!inBounds(br, bc)) continue;
              const tile2 = nextBoard[br][bc];
              if (!tile2 || tile2.kind !== 'normal') continue;

              const autoRecipe = getColorRecipe(tile1.color, tile2.color);
              if (autoRecipe) {
                nextBoard[ar][ac] = createTile(autoRecipe.result, 'normal');
                nextBoard[br][bc] = null;
                const chainMultiplier = 1 + depth * 0.5;
                const chainPts = Math.round(autoRecipe.points * chainMultiplier);
                summary.scoreGained += chainPts;
                addCreatedColor(autoRecipe.result);
                summary.maxChainDepth = Math.max(summary.maxChainDepth, depth + 1);

                events.push({
                  step: depth + 1,
                  type: 'chain_fusion',
                  from: [br, bc],
                  to: [ar, ac],
                  beamFrom: [nr, nc],
                  colorA: tile1.color,
                  colorB: tile2.color,
                  resultColor: autoRecipe.result,
                  chainLevel: depth + 1,
                  points: chainPts,
                });

                queue.push({ r: ar, c: ac, depth: depth + 1 });
                chainFused = true;
                break;
              }
            }
          }
        }
      }
    }
  }

  return {
    valid: true,
    board: nextBoard,
    events,
    summary,
  };
}

/**
 * Computes updated objective progress from a move summary.
 */
export function applySummaryToObjectives(objectives, prevProgress, summary, totalScore) {
  const next = { ...prevProgress };
  for (const obj of objectives) {
    if (obj.type === 'create_color') {
      const gained = summary.createdColors[obj.color] || 0;
      next[obj.id] = (next[obj.id] || 0) + gained;
    } else if (obj.type === 'score') {
      next[obj.id] = totalScore;
    } else if (obj.type === 'unlock_crystals') {
      next[obj.id] = (next[obj.id] || 0) + summary.unlockedCrystals;
    } else if (obj.type === 'activate_cores') {
      next[obj.id] = (next[obj.id] || 0) + summary.activatedCores;
    } else if (obj.type === 'use_bomb') {
      next[obj.id] = (next[obj.id] || 0) + summary.bombsUsed;
    }
  }
  return next;
}

export function areAllObjectivesComplete(objectives, progress) {
  if (!objectives || objectives.length === 0) return false;
  return objectives.every((obj) => (progress[obj.id] || 0) >= obj.target);
}

/**
 * Zen Mode helper: gently spawns primary tiles into empty cells if the board has no valid moves left.
 */
export function replenishZenBoard(board, randomFn = Math.random) {
  const next = cloneBoard(board);
  const empties = [];
  for (let r = 0; r < BOARD_SIZE; r++) {
    for (let c = 0; c < BOARD_SIZE; c++) {
      if (!next[r][c]) empties.push([r, c]);
    }
  }
  if (empties.length === 0) return next;

  // Shuffle empties deterministically if randomFn provided
  for (let i = empties.length - 1; i > 0; i--) {
    const j = Math.floor(randomFn() * (i + 1));
    [empties[i], empties[j]] = [empties[j], empties[i]];
  }

  const count = Math.min(empties.length, 10);
  for (let i = 0; i < count; i++) {
    const [r, c] = empties[i];
    const color = PRIMARY_COLORS[Math.floor(randomFn() * PRIMARY_COLORS.length)];
    const roll = randomFn();
    let kind = 'normal';
    if (roll > 0.94) kind = 'wildcard';
    else if (roll > 0.89) kind = 'split';
    next[r][c] = createTile(kind === 'wildcard' || kind === 'split' ? null : color, kind);
  }
  return next;
}
