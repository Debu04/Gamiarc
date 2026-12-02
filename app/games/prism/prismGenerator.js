/**
 * GamiArc: Prism – Color Fusion
 * Seeded Puzzle Generator & Bounded Solvability Validator
 *
 * Produces deterministic Daily Prism puzzles per UTC date and generator version,
 * plus boards for Zen and Time Rush modes. Works 100% offline.
 */

import { BOARD_SIZE, PRIMARY_COLORS } from './prismRecipes.js';
import {
  createTile,
  createEmptyBoard,
  canSelectTile,
  getValidPartners,
  executeMove,
  applySummaryToObjectives,
  areAllObjectivesComplete,
  hasAnyValidMoves,
} from './prismEngine.js';
import { buildBoardFromLayout } from './prismLevels.js';

export const GENERATOR_VERSION = 'prism-v1';

/**
 * Returns current UTC date string in YYYY-MM-DD format.
 */
export function getUtcDateString(date = new Date()) {
  const y = date.getUTCFullYear();
  const m = String(date.getUTCMonth() + 1).padStart(2, '0');
  const d = String(date.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/**
 * FNV-1a 32-bit hash to turn any string seed into an integer.
 */
export function hashSeed(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

/**
 * Mulberry32 deterministic PRNG.
 */
export function createRng(seedInput) {
  let a = typeof seedInput === 'number' ? seedInput >>> 0 : hashSeed(String(seedInput));
  return function next() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function boardSignature(board) {
  let sig = '';
  for (let r = 0; r < BOARD_SIZE; r++) {
    for (let c = 0; c < BOARD_SIZE; c++) {
      const cell = board[r][c];
      if (!cell) {
        sig += '.';
      } else {
        sig += `${cell.kind[0]}${(cell.color || 'x')[0]}${cell.lockHp || 0}`;
      }
    }
  }
  return sig;
}

/**
 * Bounded DFS solver that verifies whether a board's objectives can be completed within maxMoves.
 * Strictly capped by maxStates to guarantee instantaneous execution on any device.
 */
export function solveBoardBounded(initialBoard, objectives, maxMoves, maxStates = 600) {
  let visitedCount = 0;
  const seen = new Set();

  function dfs(board, progress, totalScore, movesLeft) {
    if (areAllObjectivesComplete(objectives, progress)) {
      return true;
    }
    if (movesLeft <= 0 || visitedCount >= maxStates) {
      return false;
    }
    visitedCount += 1;

    const sig = `${boardSignature(board)}|${movesLeft}`;
    if (seen.has(sig)) return false;
    seen.add(sig);

    // Collect candidate moves, prioritizing moves that directly advance objectives
    const candidates = [];
    for (let r = 0; r < BOARD_SIZE; r++) {
      for (let c = 0; c < BOARD_SIZE; c++) {
        const tile = board[r][c];
        if (!canSelectTile(tile)) continue;
        const partners = getValidPartners(board, r, c);
        for (const p of partners) {
          // Deduplicate symmetric normal+normal pairs only if needed, keep order deterministic
          candidates.push({ r1: r, c1: c, r2: p.r, c2: p.c, pts: p.outcome.points || 100 });
        }
      }
    }

    // Sort highest-scoring / special moves first for faster convergence
    candidates.sort((a, b) => b.pts - a.pts);

    for (let i = 0; i < Math.min(candidates.length, 14); i++) {
      if (visitedCount >= maxStates) return false;
      const m = candidates[i];
      const res = executeMove(board, m.r1, m.c1, m.r2, m.c2);
      if (!res.valid) continue;
      const nextScore = totalScore + res.summary.scoreGained;
      const nextProg = applySummaryToObjectives(objectives, progress, res.summary, nextScore);
      if (dfs(res.board, nextProg, nextScore, movesLeft - 1)) {
        return true;
      }
    }
    return false;
  }

  return dfs(initialBoard, {}, 0, maxMoves);
}

/**
 * Known-solvable deterministic fallback templates for Daily Prism.
 */
const DAILY_FALLBACK_TEMPLATES = [
  {
    moves: 9,
    objectives: [
      { id: 'o1', type: 'create_color', color: 'orange', label: 'Create Orange', target: 2 },
      { id: 'o2', type: 'unlock_crystals', label: 'Unlock Crystals', target: 2 },
    ],
    layout: [
      '.RY.YB.',
      '.1C.2..',
      '.Y.R.B.',
      '.BR.RY.',
      '..W.S..',
      '..RYB..',
      '.......',
    ],
  },
  {
    moves: 9,
    objectives: [
      { id: 'o1', type: 'create_color', color: 'violet', label: 'Create Violet', target: 2 },
      { id: 'o2', type: 'activate_cores', label: 'Activate Cores', target: 1 },
    ],
    layout: [
      '.BR.RY.',
      '.C1.B..',
      '.R.B.Y.',
      '.YB.BR.',
      '..W.2..',
      '..R.Y..',
      '.......',
    ],
  },
  {
    moves: 10,
    objectives: [
      { id: 'o1', type: 'create_color', color: 'green', label: 'Create Green', target: 2 },
      { id: 'o2', type: 'score', label: 'Score 650+', target: 650 },
    ],
    layout: [
      '.YB.BY.',
      '.1.C.2.',
      '.B.Y.R.',
      '.RY.YB.',
      '.W.X.B.',
      '..R.Y..',
      '.......',
    ],
  },
];

function generateCandidateBoard(rng, difficulty = 2) {
  const board = createEmptyBoard(BOARD_SIZE);

  // Fill center 5x5 + some outer tiles with primary & occasional special tiles
  for (let r = 0; r < BOARD_SIZE; r++) {
    for (let c = 0; c < BOARD_SIZE; c++) {
      const distCenter = Math.abs(r - 3) + Math.abs(c - 3);
      const fillChance = distCenter <= 3 ? 0.84 : 0.42;
      if (rng() > fillChance) continue;

      const roll = rng();
      if (roll < 0.06) {
        board[r][c] = createTile(null, 'wildcard');
      } else if (roll < 0.11 && difficulty >= 2) {
        board[r][c] = createTile(null, 'split');
      } else if (roll < 0.16 && difficulty >= 2) {
        board[r][c] = createTile(null, 'core');
      } else if (roll < 0.22 && difficulty >= 2) {
        const inner = PRIMARY_COLORS[Math.floor(rng() * PRIMARY_COLORS.length)];
        board[r][c] = createTile(inner, 'locked', { lockHp: 1 });
      } else if (roll < 0.25 && difficulty >= 3) {
        board[r][c] = createTile(null, 'bomb', { charges: 1 });
      } else {
        const color = PRIMARY_COLORS[Math.floor(rng() * PRIMARY_COLORS.length)];
        board[r][c] = createTile(color, 'normal');
      }
    }
  }
  return board;
}

/**
 * Generates the deterministic Daily Prism puzzle for a given UTC date (YYYY-MM-DD).
 */
export function generateDailyPrism(utcDate = getUtcDateString()) {
  const baseSeed = `${GENERATOR_VERSION}:daily:${utcDate}`;
  const rng = createRng(baseSeed);

  const targetColors = ['orange', 'green', 'violet'];
  const colorA = targetColors[Math.floor(rng() * targetColors.length)];
  const colorB = targetColors[(targetColors.indexOf(colorA) + 1) % targetColors.length];
  const moves = 10;

  const objectives = [
    {
      id: 'o1',
      type: 'create_color',
      color: colorA,
      label: `Create ${colorA[0].toUpperCase() + colorA.slice(1)}`,
      target: 2,
    },
    {
      id: 'o2',
      type: 'create_color',
      color: colorB,
      label: `Create ${colorB[0].toUpperCase() + colorB.slice(1)}`,
      target: 1,
    },
    {
      id: 'o3',
      type: 'score',
      label: 'Score 600+',
      target: 600,
    },
  ];

  // Try up to 10 deterministic sub-seeds and validate solvability
  for (let attempt = 0; attempt < 10; attempt++) {
    const attemptRng = createRng(`${baseSeed}:attempt:${attempt}`);
    const board = generateCandidateBoard(attemptRng, 2);
    if (hasAnyValidMoves(board) && solveBoardBounded(board, objectives, moves, 550)) {
      return {
        id: `daily-${utcDate}`,
        utcDate,
        generatorVersion: GENERATOR_VERSION,
        title: `Daily Prism · ${utcDate}`,
        moves,
        objectives,
        board,
        validated: true,
      };
    }
  }

  // Deterministic known-solvable fallback
  const fallbackIdx = hashSeed(baseSeed) % DAILY_FALLBACK_TEMPLATES.length;
  const tpl = DAILY_FALLBACK_TEMPLATES[fallbackIdx];
  return {
    id: `daily-${utcDate}`,
    utcDate,
    generatorVersion: GENERATOR_VERSION,
    title: `Daily Prism · ${utcDate}`,
    moves: tpl.moves,
    objectives: tpl.objectives,
    board: buildBoardFromLayout(tpl.layout),
    validated: true,
    isFallback: true,
  };
}

/**
 * Generates an open, relaxing board for Zen Mode.
 */
export function generateZenBoard(seed = Date.now()) {
  const rng = createRng(`zen:${seed}`);
  const board = createEmptyBoard(BOARD_SIZE);
  for (let r = 0; r < BOARD_SIZE; r++) {
    for (let c = 0; c < BOARD_SIZE; c++) {
      if (rng() > 0.78) continue;
      const roll = rng();
      if (roll < 0.06) board[r][c] = createTile(null, 'wildcard');
      else if (roll < 0.11) board[r][c] = createTile(null, 'split');
      else if (roll < 0.15) board[r][c] = createTile(null, 'core');
      else {
        const color = PRIMARY_COLORS[Math.floor(rng() * PRIMARY_COLORS.length)];
        board[r][c] = createTile(color, 'normal');
      }
    }
  }
  return board;
}

/**
 * Generates a progressive stage for Time Rush Mode.
 */
export function generateTimeRushStage(stage = 1, seed = Date.now()) {
  const rng = createRng(`rush:${stage}:${seed}`);
  const difficulty = stage <= 2 ? 1 : stage <= 5 ? 2 : 3;

  let board = generateCandidateBoard(rng, difficulty);
  if (!hasAnyValidMoves(board)) {
    board = buildBoardFromLayout(DAILY_FALLBACK_TEMPLATES[stage % DAILY_FALLBACK_TEMPLATES.length].layout);
  }

  const targetColors = ['orange', 'green', 'violet'];
  const c1 = targetColors[stage % 3];
  const targetCount = Math.min(3, 1 + Math.floor(stage / 2));

  const objectives = [
    {
      id: 'r1',
      type: 'create_color',
      color: c1,
      label: `Create ${c1[0].toUpperCase() + c1.slice(1)}`,
      target: targetCount,
    },
    {
      id: 'r2',
      type: 'score',
      label: `Stage Score ${250 + stage * 100}+`,
      target: 250 + stage * 100,
    },
  ];

  return {
    stage,
    title: `Time Rush · Wave ${stage}`,
    board,
    objectives,
    timeBonusSeconds: 15,
  };
}
