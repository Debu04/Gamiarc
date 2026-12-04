/**
 * GamiArc: Prism – Color Fusion
 * Classic Campaign Levels (4 Chapters, 20 Levels) & Smart Hint Helper
 */

import { BOARD_SIZE } from './prismRecipes.js';
import {
  createTile,
  createEmptyBoard,
  getValidPartners,
  executeMove,
  canSelectTile,
} from './prismEngine.js';

export const CHAPTERS = [
  { id: 1, name: 'Spectrum Foundations', levels: [1, 2, 3, 4, 5], accent: '#f97316' },
  { id: 2, name: 'Prismatic Wilds & Locks', levels: [6, 7, 8, 9, 10], accent: '#22c55e' },
  { id: 3, name: 'Energy Cores & Splits', levels: [11, 12, 13, 14, 15], accent: '#3b82f6' },
  { id: 4, name: 'Chromatic Mastery', levels: [16, 17, 18, 19, 20], accent: '#a855f7' },
];

/**
 * Legend for 7x7 layout strings:
 * '.' = empty
 * 'R','Y','B' = Red, Yellow, Blue
 * 'O','G','V' = Orange, Green, Violet
 * 'W' = Prism Wildcard
 * 'X' = Colour Bomb
 * 'C' = Energy Core
 * 'S' = Split Prism
 * '1','2','3' = Locked Crystal (Red, Yellow, Blue)
 */
export function buildBoardFromLayout(rows) {
  const board = createEmptyBoard(BOARD_SIZE);
  for (let r = 0; r < BOARD_SIZE; r++) {
    const rowStr = rows[r] || '.......';
    for (let c = 0; c < BOARD_SIZE; c++) {
      const ch = rowStr[c] || '.';
      switch (ch) {
        case 'R': board[r][c] = createTile('red', 'normal'); break;
        case 'Y': board[r][c] = createTile('yellow', 'normal'); break;
        case 'B': board[r][c] = createTile('blue', 'normal'); break;
        case 'O': board[r][c] = createTile('orange', 'normal'); break;
        case 'G': board[r][c] = createTile('green', 'normal'); break;
        case 'V': board[r][c] = createTile('violet', 'normal'); break;
        case 'W': board[r][c] = createTile(null, 'wildcard'); break;
        case 'X': board[r][c] = createTile(null, 'bomb', { charges: 1 }); break;
        case 'C': board[r][c] = createTile(null, 'core'); break;
        case 'S': board[r][c] = createTile(null, 'split'); break;
        case '1': board[r][c] = createTile('red', 'locked', { lockHp: 1 }); break;
        case '2': board[r][c] = createTile('yellow', 'locked', { lockHp: 1 }); break;
        case '3': board[r][c] = createTile('blue', 'locked', { lockHp: 1 }); break;
        default: board[r][c] = null;
      }
    }
  }
  return board;
}

export const CLASSIC_LEVELS = [
  // ===== CHAPTER 1: Spectrum Foundations =====
  {
    id: 1,
    chapter: 1,
    title: 'First Light',
    moves: 4,
    tutorial: 'Select Ruby Red and fuse it with an adjacent Solar Yellow tile to forge Amber Orange.',
    objectives: [
      { id: 'o1', type: 'create_color', color: 'orange', label: 'Create Orange', target: 2 },
    ],
    layout: [
      '.......',
      '..RY...',
      '.......',
      '...YR..',
      '.......',
      '..R.Y..',
      '.......',
    ],
  },
  {
    id: 2,
    chapter: 1,
    title: 'Verdant Arc',
    moves: 6,
    tutorial: 'Yellow + Blue fuses into Emerald Green. Plan orthogonal pairs carefully.',
    objectives: [
      { id: 'o1', type: 'create_color', color: 'green', label: 'Create Green', target: 3 },
    ],
    layout: [
      '.......',
      '.YB.BY.',
      '..R.R..',
      '.B.Y.B.',
      '..YB...',
      '.......',
      '.......',
    ],
  },
  {
    id: 3,
    chapter: 1,
    title: 'Violet Resonance',
    moves: 7,
    tutorial: 'Blue + Red creates Prism Violet. Combine all three primary recipes!',
    objectives: [
      { id: 'o1', type: 'create_color', color: 'violet', label: 'Create Violet', target: 2 },
      { id: 'o2', type: 'create_color', color: 'orange', label: 'Create Orange', target: 1 },
    ],
    layout: [
      '.......',
      '.BR.RB.',
      '.Y.R.Y.',
      '..RYB..',
      '..B.R..',
      '.......',
      '.......',
    ],
  },
  {
    id: 4,
    chapter: 1,
    title: 'Triad Spectrum',
    moves: 9,
    objectives: [
      { id: 'o1', type: 'create_color', color: 'orange', label: 'Create Orange', target: 2 },
      { id: 'o2', type: 'create_color', color: 'green', label: 'Create Green', target: 2 },
      { id: 'o3', type: 'create_color', color: 'violet', label: 'Create Violet', target: 1 },
    ],
    layout: [
      '.......',
      '.RY.YB.',
      '.Y.B.R.',
      '.BR.RY.',
      '..BYR..',
      '..R.Y..',
      '.......',
    ],
  },
  {
    id: 5,
    chapter: 1,
    title: 'Aether Synthesis',
    moves: 8,
    tutorial: 'Advanced Fusion: Fuse Green + Blue to synthesize Aether Teal!',
    objectives: [
      { id: 'o1', type: 'create_color', color: 'teal', label: 'Create Teal', target: 1 },
      { id: 'o2', type: 'score', label: 'Score 450+', target: 450 },
    ],
    layout: [
      '.......',
      '..YBB..',
      '..B.Y..',
      '.YB.BY.',
      '..R.Y..',
      '..RY...',
      '.......',
    ],
  },

  // ===== CHAPTER 2: Prismatic Wilds & Locks =====
  {
    id: 6,
    chapter: 2,
    title: 'Prism Wildcard',
    moves: 6,
    tutorial: 'Prism Wildcards morph to match any adjacent tile, elevating it to the next colour!',
    objectives: [
      { id: 'o1', type: 'create_color', color: 'orange', label: 'Create Orange', target: 2 },
      { id: 'o2', type: 'create_color', color: 'violet', label: 'Create Violet', target: 1 },
    ],
    layout: [
      '.......',
      '.RW.WR.',
      '..B.Y..',
      '..W.B..',
      '..R.Y..',
      '.......',
      '.......',
    ],
  },
  {
    id: 7,
    chapter: 2,
    title: 'Shattered Seal',
    moves: 8,
    tutorial: 'Locked Crystals cannot be selected. Perform a fusion orthogonally next to one to shatter its seal!',
    objectives: [
      { id: 'o1', type: 'unlock_crystals', label: 'Unlock Crystals', target: 2 },
      { id: 'o2', type: 'create_color', color: 'green', label: 'Create Green', target: 2 },
    ],
    layout: [
      '.......',
      '..RY1..',
      '..YB...',
      '..2BY..',
      '..RY...',
      '.......',
      '.......',
    ],
  },
  {
    id: 8,
    chapter: 2,
    title: 'Crystalline Vault',
    moves: 9,
    objectives: [
      { id: 'o1', type: 'unlock_crystals', label: 'Unlock Crystals', target: 3 },
      { id: 'o2', type: 'create_color', color: 'violet', label: 'Create Violet', target: 2 },
    ],
    layout: [
      '.......',
      '.BR1RB.',
      '..2.3..',
      '.YB.RY.',
      '..R.B..',
      '.......',
      '.......',
    ],
  },
  {
    id: 9,
    chapter: 2,
    title: 'Radiant Gold',
    moves: 8,
    tutorial: 'Fuse Orange + Yellow (or two Wildcards) to forge Radiant Gold!',
    objectives: [
      { id: 'o1', type: 'create_color', color: 'gold', label: 'Create Gold', target: 1 },
      { id: 'o2', type: 'unlock_crystals', label: 'Unlock Crystals', target: 2 },
    ],
    layout: [
      '.......',
      '..RY2..',
      '..Y1...',
      '..W.W..',
      '..BR...',
      '.......',
      '.......',
    ],
  },
  {
    id: 10,
    chapter: 2,
    title: 'Nova Convergence',
    moves: 10,
    objectives: [
      { id: 'o1', type: 'create_color', color: 'magenta', label: 'Create Magenta', target: 1 },
      { id: 'o2', type: 'score', label: 'Score 700+', target: 700 },
    ],
    layout: [
      '.......',
      '.BR.RY.',
      '.R1.2B.',
      '.W.R.W.',
      '.YB.BR.',
      '.......',
      '.......',
    ],
  },

  // ===== CHAPTER 3: Energy Cores & Splits =====
  {
    id: 11,
    chapter: 3,
    title: 'Core Ignition',
    moves: 7,
    tutorial: 'Fuse tiles next to an Energy Core to trigger a radial pulse and chain reaction!',
    objectives: [
      { id: 'o1', type: 'activate_cores', label: 'Activate Cores', target: 1 },
      { id: 'o2', type: 'score', label: 'Score 500+', target: 500 },
    ],
    layout: [
      '.......',
      '..RY...',
      '..CBY..',
      '..1.R..',
      '..YB...',
      '.......',
      '.......',
    ],
  },
  {
    id: 12,
    chapter: 3,
    title: 'Cascade Relay',
    moves: 8,
    objectives: [
      { id: 'o1', type: 'activate_cores', label: 'Activate Cores', target: 2 },
      { id: 'o2', type: 'unlock_crystals', label: 'Unlock Crystals', target: 2 },
    ],
    layout: [
      '.......',
      '.RYC1..',
      '..BC2..',
      '..YR...',
      '.BR.YB.',
      '.......',
      '.......',
    ],
  },
  {
    id: 13,
    chapter: 3,
    title: 'Split Polarity',
    moves: 7,
    tutorial: 'Split Prisms yield different colours depending on their partner: Red→Violet, Yellow→Orange, Blue→Green.',
    objectives: [
      { id: 'o1', type: 'create_color', color: 'violet', label: 'Create Violet', target: 1 },
      { id: 'o2', type: 'create_color', color: 'orange', label: 'Create Orange', target: 1 },
      { id: 'o3', type: 'create_color', color: 'green', label: 'Create Green', target: 1 },
    ],
    layout: [
      '.......',
      '.RS.SY.',
      '..B.R..',
      '.BS.RY.',
      '..Y.B..',
      '.......',
      '.......',
    ],
  },
  {
    id: 14,
    chapter: 3,
    title: 'Harmonic Chain',
    moves: 9,
    objectives: [
      { id: 'o1', type: 'activate_cores', label: 'Activate Cores', target: 2 },
      { id: 'o2', type: 'create_color', color: 'teal', label: 'Create Teal', target: 1 },
    ],
    layout: [
      '.......',
      '.YBC.B.',
      '.R.S.Y.',
      '.1C2.B.',
      '.BY.RY.',
      '.......',
      '.......',
    ],
  },
  {
    id: 15,
    chapter: 3,
    title: 'Prismatic Reactor',
    moves: 10,
    objectives: [
      { id: 'o1', type: 'score', label: 'Score 900+', target: 900 },
      { id: 'o2', type: 'unlock_crystals', label: 'Unlock Crystals', target: 3 },
    ],
    layout: [
      '..RY...',
      '.1C2B..',
      '.Y.S.R.',
      '.B3C1..',
      '..RYB..',
      '..W....',
      '.......',
    ],
  },

  // ===== CHAPTER 4: Chromatic Mastery =====
  {
    id: 16,
    chapter: 4,
    title: 'Colour Bomb',
    moves: 7,
    tutorial: 'Select a Colour Bomb, then tap ANY coloured tile on the board to clear all tiles of that colour!',
    objectives: [
      { id: 'o1', type: 'use_bomb', label: 'Use Colour Bomb', target: 1 },
      { id: 'o2', type: 'unlock_crystals', label: 'Unlock Crystals', target: 2 },
    ],
    layout: [
      '.R.R.R.',
      '.1.X.2.',
      '.R.Y.R.',
      '..YB...',
      '..RY...',
      '.......',
      '.......',
    ],
  },
  {
    id: 17,
    chapter: 4,
    title: 'Spectrum Purge',
    moves: 8,
    objectives: [
      { id: 'o1', type: 'use_bomb', label: 'Use Colour Bomb', target: 1 },
      { id: 'o2', type: 'create_color', color: 'gold', label: 'Create Gold', target: 1 },
    ],
    layout: [
      '.B.B...',
      '.X.OY..',
      '.1.B.2.',
      '.RY.W..',
      '..BR...',
      '.......',
      '.......',
    ],
  },
  {
    id: 18,
    chapter: 4,
    title: 'Twin Reactors',
    moves: 9,
    objectives: [
      { id: 'o1', type: 'activate_cores', label: 'Activate Cores', target: 2 },
      { id: 'o2', type: 'create_color', color: 'magenta', label: 'Create Magenta', target: 1 },
    ],
    layout: [
      '.BR.RY.',
      '.1C.C2.',
      '.R.S.B.',
      '.W.R.Y.',
      '.BY.BR.',
      '.......',
      '.......',
    ],
  },
  {
    id: 19,
    chapter: 4,
    title: 'Apex Synthesis',
    moves: 10,
    objectives: [
      { id: 'o1', type: 'create_color', color: 'teal', label: 'Create Teal', target: 1 },
      { id: 'o2', type: 'create_color', color: 'gold', label: 'Create Gold', target: 1 },
      { id: 'o3', type: 'unlock_crystals', label: 'Unlock Crystals', target: 2 },
    ],
    layout: [
      '.YBB...',
      '.1C.OY.',
      '.2.S.Y.',
      '.W.R.R.',
      '.RY.YB.',
      '.......',
      '.......',
    ],
  },
  {
    id: 20,
    chapter: 4,
    title: 'Grand Prism Finale',
    moves: 9,
    objectives: [
      { id: 'o1', type: 'score', label: 'Score 900+', target: 900 },
      { id: 'o2', type: 'activate_cores', label: 'Activate Cores', target: 2 },
      { id: 'o3', type: 'unlock_crystals', label: 'Unlock Crystals', target: 3 },
    ],
    layout: [
      '...R...',
      '.1CYC2.',
      '..3.S..',
      '..W.Y..',
      '.YR.BR.',
      '.......',
      '.......',
    ],
  },
];

export function getClassicLevel(levelId) {
  return CLASSIC_LEVELS.find((l) => l.id === levelId) || CLASSIC_LEVELS[0];
}

/**
 * Finds a helpful valid move for the Hint button, prioritizing objective colors and special chains.
 */
export function getHintMove(board, objectives = []) {
  const neededColors = new Set(
    objectives.filter((o) => o.type === 'create_color').map((o) => o.color)
  );

  let bestMove = null;
  let bestWeight = -1;

  for (let r = 0; r < BOARD_SIZE; r++) {
    for (let c = 0; c < BOARD_SIZE; c++) {
      const tile = board[r][c];
      if (!canSelectTile(tile)) continue;
      const partners = getValidPartners(board, r, c);
      for (const p of partners) {
        let weight = p.outcome.points || 100;
        if (p.outcome.resultColor && neededColors.has(p.outcome.resultColor)) {
          weight += 500;
        }
        const sim = executeMove(board, r, c, p.r, p.c);
        if (sim.valid) {
          weight += sim.summary.activatedCores * 350 + sim.summary.unlockedCrystals * 250;
        }
        if (weight > bestWeight) {
          bestWeight = weight;
          bestMove = { r1: r, c1: c, r2: p.r, c2: p.c };
        }
      }
    }
  }
  return bestMove;
}
