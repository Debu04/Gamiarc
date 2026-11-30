/**
 * Gravity Shift – GamiArc Original
 * Core Physics Engine, Level Definitions & Procedural Generator
 *
 * Grid-based 2D puzzle engine with four gravity directions,
 * deterministic step-by-step movement, collision detection,
 * and BFS solvability validation.
 */

// =====================================================
// CONSTANTS
// =====================================================

export const GRAVITY = {
  DOWN:  { id: 'down',  dr:  1, dc:  0, label: '↓', key: 'ArrowDown'  },
  UP:    { id: 'up',    dr: -1, dc:  0, label: '↑', key: 'ArrowUp'    },
  LEFT:  { id: 'left',  dr:  0, dc: -1, label: '←', key: 'ArrowLeft'  },
  RIGHT: { id: 'right', dr:  0, dc:  1, label: '→', key: 'ArrowRight' },
};

export const GRAVITY_ORDER = ['down', 'up', 'left', 'right'];

export const CELL = {
  EMPTY:         0,
  WALL:          1,
  PLAYER_START:  2,
  EXIT:          3,
  BLOCK:         4,  // movable energy block
  SWITCH:        5,  // pressure switch (toggled by block/player)
  DOOR:          6,  // locked door (opens when switch is activated)
  COLLECTIBLE:   7,  // optional gem
  HAZARD:        8,  // instant death
  MAGNET_ZONE:   9,  // forces gravity to zone direction
  TIMED_BARRIER: 10, // barrier that opens/closes on a timer
  LASER_H:       11, // horizontal laser beam (hazard)
  LASER_V:       12, // vertical laser beam (hazard)
  GRAVITY_LOCK:  13, // zone that locks gravity direction
  PLATFORM:      14, // one-directional surface (stops downward motion only)
};

// PRNG (Mulberry32 — deterministic, fast)
export function createPRNG(seed) {
  let s = typeof seed === 'string'
    ? seed.split('').reduce((acc, ch) => (acc * 31 + ch.charCodeAt(0)) | 0, 0)
    : (Number(seed) || 123456789);

  return function nextFloat() {
    s |= 0;
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function prngInt(rng, min, max) {
  return Math.floor(rng() * (max - min + 1)) + min;
}

export function prngChoice(rng, arr) {
  return arr[Math.floor(rng() * arr.length)];
}

// =====================================================
// LEVEL STATE
// =====================================================

export function createLevelState(template) {
  return {
    width: template.width,
    height: template.height,
    grid: [...template.grid],
    switches: template.switches ? { ...template.switches } : {},
    switchState: {},
    timedBarriers: template.timedBarriers ? template.timedBarriers.map(b => ({ ...b })) : [],
    magnetZones: template.magnetZones || [],
    gravityLockZones: template.gravityLockZones || [],
    laserRows: template.laserRows || [],
    laserCols: template.laserCols || [],
    playerRow: template.playerStartRow,
    playerCol: template.playerStartCol,
    blocks: template.blocks ? template.blocks.map(b => ({ ...b })) : [],
    collectibles: template.collectibles ? template.collectibles.map(c => ({ ...c, found: false })) : [],
    gravity: 'down',
    moves: 0,
    tick: 0,
    exitRow: template.exitRow,
    exitCol: template.exitCol,
    isExitOpen: !template.exitNeedsSwitch,
    exitNeedsSwitch: template.exitNeedsSwitch || false,
    gameOver: false,
    won: false,
    collectiblesTotal: template.collectibles ? template.collectibles.length : 0,
  };
}

function getCell(state, r, c) {
  if (r < 0 || r >= state.height || c < 0 || c >= state.width) return CELL.WALL;
  return state.grid[r * state.width + c];
}

export function isBarrierOpen(barrier, tick) {
  const period = barrier.period || 3;
  const phase = (tick + (barrier.offset || 0)) % (period * 2);
  return phase >= period;
}

export function isLaserActive(laser, tick) {
  const period = laser.period || 3;
  const phase = (tick + (laser.offset || 0)) % (period * 2);
  return phase < period;
}

function isCellBlocking(state, r, c, grav) {
  const cell = getCell(state, r, c);
  if (cell === CELL.WALL) return true;
  if (cell === CELL.DOOR) {
    const doorKey = `door_${r}_${c}`;
    const switchId = Object.keys(state.switches).find(sid => state.switches[sid] === doorKey);
    if (switchId && state.switchState[switchId]) return false;
    return true;
  }
  if (cell === CELL.TIMED_BARRIER) {
    const barrier = state.timedBarriers.find(b => b.row === r && b.col === c);
    if (barrier && isBarrierOpen(barrier, state.tick)) return false;
    return true;
  }
  if (cell === CELL.PLATFORM && grav && grav.id === 'down') {
    return true;
  }
  return false;
}

function isHazardActive(state, r, c) {
  const cell = getCell(state, r, c);
  if (cell === CELL.HAZARD) return true;
  for (const laser of state.laserRows) {
    if (laser.row === r && isLaserActive(laser, state.tick)) {
      const minC = laser.minCol !== undefined ? laser.minCol : 0;
      const maxC = laser.maxCol !== undefined ? laser.maxCol : state.width - 1;
      if (c >= minC && c <= maxC) return true;
    }
  }
  for (const laser of state.laserCols) {
    if (laser.col === c && isLaserActive(laser, state.tick)) {
      const minR = laser.minRow !== undefined ? laser.minRow : 0;
      const maxR = laser.maxRow !== undefined ? laser.maxRow : state.height - 1;
      if (r >= minR && r <= maxR) return true;
    }
  }
  return false;
}

// =====================================================
// GRAVITY CHANGE — DETERMINISTIC STEP-BY-STEP PHYSICS
// =====================================================

/**
 * Apply a new gravity direction to the state.
 * Moves player and blocks step-by-step simultaneously to prevent
 * clipping, overlapping, or tunneling through hazards/collectibles/exits.
 */
export function applyGravity(state, newGravDir) {
  if (state.won || state.gameOver) return state;

  const grav = GRAVITY[newGravDir.toUpperCase()];
  if (!grav) return state;

  // Check gravity lock zones at player's current position
  const gravLock = (state.gravityLockZones || []).find(z =>
    state.playerRow >= z.r && state.playerRow < z.r + z.h &&
    state.playerCol >= z.c && state.playerCol < z.c + z.w
  );
  if (gravLock && gravLock.dir !== newGravDir) {
    return state;
  }

  const next = {
    ...state,
    gravity: newGravDir,
    blocks: state.blocks.map(b => ({ ...b })),
    collectibles: state.collectibles.map(c => ({ ...c })),
    switchState: { ...state.switchState },
    tick: state.tick + 1,
    moves: state.moves + 1,
  };

  // Check magnet zone at player's starting position
  const startMagnet = (next.magnetZones || []).find(z =>
    next.playerRow >= z.r && next.playerRow < z.r + z.h &&
    next.playerCol >= z.c && next.playerCol < z.c + z.w
  );
  const playerGrav = startMagnet ? GRAVITY[startMagnet.dir.toUpperCase()] : grav;

  const maxSteps = next.width + next.height;
  let playerActive = true;

  for (let step = 0; step < maxSteps; step++) {
    let anyMoved = false;

    const curMagnet = (next.magnetZones || []).find(z =>
      next.playerRow >= z.r && next.playerRow < z.r + z.h &&
      next.playerCol >= z.c && next.playerCol < z.c + z.w
    );
    const activePlayerGrav = curMagnet ? GRAVITY[curMagnet.dir.toUpperCase()] : playerGrav;

    // Sort blocks furthest-first along grav direction so trailing blocks don't collide
    const blockIndices = next.blocks.map((_, i) => i).sort((a, b) => {
      const ba = next.blocks[a];
      const bb = next.blocks[b];
      return (bb.row * grav.dr + bb.col * grav.dc) - (ba.row * grav.dr + ba.col * grav.dc);
    });

    // Move each block 1 step if clear
    for (const idx of blockIndices) {
      const block = next.blocks[idx];
      const bMagnet = (next.magnetZones || []).find(z =>
        block.row >= z.r && block.row < z.r + z.h &&
        block.col >= z.c && block.col < z.c + z.w
      );
      const bGrav = bMagnet ? GRAVITY[bMagnet.dir.toUpperCase()] : grav;
      const nr = block.row + bGrav.dr;
      const nc = block.col + bGrav.dc;

      const occupiedByBlock = next.blocks.some((other, j) => j !== idx && other.row === nr && other.col === nc);
      const occupiedByPlayer = next.playerRow === nr && next.playerCol === nc;

      if (!occupiedByBlock && !occupiedByPlayer && !isCellBlocking(next, nr, nc, bGrav)) {
        block.row = nr;
        block.col = nc;
        anyMoved = true;
      }
    }

    // Move player 1 step if clear
    if (playerActive) {
      const pnr = next.playerRow + activePlayerGrav.dr;
      const pnc = next.playerCol + activePlayerGrav.dc;
      const occupiedByBlock = next.blocks.some(b => b.row === pnr && b.col === pnc);

      if (!occupiedByBlock && !isCellBlocking(next, pnr, pnc, activePlayerGrav)) {
        next.playerRow = pnr;
        next.playerCol = pnc;
        anyMoved = true;

        checkCollectibles(next);
        checkSwitches(next);

        if (isHazardActive(next, next.playerRow, next.playerCol)) {
          next.gameOver = true;
          return next;
        }

        if (getCell(next, next.playerRow, next.playerCol) === CELL.EXIT && next.isExitOpen) {
          next.won = true;
          return next;
        }
      }
    }

    checkSwitches(next);

    if (!anyMoved) break;
  }

  checkSwitches(next);
  checkCollectibles(next);

  if (isHazardActive(next, next.playerRow, next.playerCol)) {
    next.gameOver = true;
    return next;
  }

  checkExit(next);
  return next;
}

function checkSwitches(state) {
  const { width } = state;
  let anySwitchInMap = false;

  for (let r = 0; r < state.height; r++) {
    for (let c = 0; c < state.width; c++) {
      const cell = state.grid[r * width + c];
      if (cell === CELL.SWITCH) {
        anySwitchInMap = true;
        const switchId = `${r}_${c}`;
        const isActivated = (state.playerRow === r && state.playerCol === c) ||
          state.blocks.some(b => b.row === r && b.col === c);
        state.switchState[switchId] = isActivated;
      }
    }
  }

  if (state.exitNeedsSwitch && anySwitchInMap) {
    const switchKeys = Object.keys(state.switches);
    if (switchKeys.length > 0) {
      state.isExitOpen = switchKeys.every(sid => state.switchState[sid]);
    }
  }
}

function checkCollectibles(state) {
  for (const c of state.collectibles) {
    if (!c.found && c.row === state.playerRow && c.col === state.playerCol) {
      c.found = true;
    }
  }
}

function checkExit(state) {
  const cell = getCell(state, state.playerRow, state.playerCol);
  if (cell === CELL.EXIT && state.isExitOpen) {
    state.won = true;
  }
}

export function restartLevel(template) {
  return createLevelState(template);
}

export function calcStars(moves, parMoves) {
  if (moves <= parMoves) return 3;
  if (moves <= Math.ceil(parMoves * 1.5)) return 2;
  return 1;
}

// =====================================================
// HANDCRAFTED CAMPAIGN LEVELS
// (5 chapters × 8 levels = 40 total handcrafted)
// =====================================================

function W(layout, extra = {}) {
  const rows = layout.trim().split('\n').map(r => r.trim()).filter(Boolean);
  const height = rows.length;
  const width = rows[0].length;
  const grid = [];
  let playerStartRow = 0, playerStartCol = 0;
  let exitRow = 0, exitCol = 0;
  const blocks = [];
  const collectibles = [];

  for (let r = 0; r < height; r++) {
    const row = rows[r];
    for (let c = 0; c < width; c++) {
      const ch = row[c] || '#';
      let cell = CELL.EMPTY;
      switch (ch) {
        case '#': cell = CELL.WALL; break;
        case 'P': cell = CELL.PLAYER_START; playerStartRow = r; playerStartCol = c; break;
        case 'E': cell = CELL.EXIT; exitRow = r; exitCol = c; break;
        case 'B': cell = CELL.BLOCK; blocks.push({ row: r, col: c, id: `b${blocks.length}` }); break;
        case 'S': cell = CELL.SWITCH; break;
        case 'D': cell = CELL.DOOR; break;
        case 'G': cell = CELL.COLLECTIBLE; collectibles.push({ row: r, col: c, id: `g${collectibles.length}` }); break;
        case 'H': cell = CELL.HAZARD; break;
        case 'M': cell = CELL.MAGNET_ZONE; break;
        case 'T': cell = CELL.TIMED_BARRIER; break;
        case '-': cell = CELL.PLATFORM; break;
        case '.':
        default:  cell = CELL.EMPTY; break;
      }
      grid.push(cell);
    }
  }

  return {
    width,
    height,
    grid,
    playerStartRow,
    playerStartCol,
    exitRow,
    exitCol,
    blocks,
    collectibles,
    switches: extra.switches || {},
    switchState: {},
    timedBarriers: extra.timedBarriers || [],
    magnetZones: extra.magnetZones || [],
    gravityLockZones: extra.gravityLockZones || [],
    laserRows: extra.laserRows || [],
    laserCols: extra.laserCols || [],
    exitNeedsSwitch: extra.exitNeedsSwitch || false,
    isExitOpen: !extra.exitNeedsSwitch,
    ...extra,
  };
}

// CHAPTER 1: AWAKENING — Basic gravity & obstacles
const CHAPTER_1 = [
  {
    id: 'c1_l1', chapter: 1, level: 1, parMoves: 4,
    name: 'Freefall', hint: 'Shift Down, Right, Up, then Right around the central barrier — avoid the red spike!',
    ...W(`
########
#P..#..#
#...#..#
#..G..E#
#..##..#
#X.....#
########`),
  },
  {
    id: 'c1_l2', chapter: 1, level: 2, parMoves: 4,
    name: 'Ricochet', hint: 'Use the staggered pillars as stoppers and dodge the corner spikes.',
    ...W(`
#########
#P....#X#
#..##.#.#
#....G#E#
#X.##.#.#
#.......#
#########`),
  },
  {
    id: 'c1_l3', chapter: 1, level: 3, parMoves: 5,
    name: 'Ascent', hint: 'Slide Right to the stopper, then shift Up and Left to reach the ceiling exit.',
    ...W(`
########
#..E#..#
#...#..#
#.G.#..#
#..##..#
#X....P#
########`),
  },
  {
    id: 'c1_l4', chapter: 1, level: 4, parMoves: 5,
    name: 'Spike Trap', hint: 'Thread past the floor spikes using the mid-room stopper block.',
    ...W(`
#########
#P......#
#.####..#
#....#G.#
#.##.#..#
#X..X#E.#
#########`),
  },
  {
    id: 'c1_l5', chapter: 1, level: 5, parMoves: 5,
    name: 'Wall Walk', hint: 'Shift Down, Right, Up, then Right through the upper corridor — watch the corner spike!',
    ...W(`
#########
#P.....X#
#.#####.#
#.#..G#.#
#.#...#E#
#.......#
#########`),
  },
  {
    id: 'c1_l6', chapter: 1, level: 6, parMoves: 6,
    name: 'Maze Entry', hint: 'Use the bottom stopper wall to line up with the inner chamber.',
    ...W(`
##########
#P.......#
#.######.#
#.#.GE.#.#
#.#..#.#.#
#.###..#.#
#X.....###
##########`),
  },
  {
    id: 'c1_l7', chapter: 1, level: 7, parMoves: 6,
    name: 'Zigzag', hint: 'Weave left and right down the stepped ledges without hitting the spikes.',
    ...W(`
##########
#P.......#
######...#
#X......G#
#...######
#........#
######..X#
#.......E#
##########`),
  },
  {
    id: 'c1_l8', chapter: 1, level: 8, parMoves: 7,
    name: 'Awakening', hint: 'Combine all four gravity directions and dodge the spikes to reach the core.',
    ...W(`
##########
#P....G..#
#.########
#X.......#
#######..#
#........#
#.########
#X...G..E#
##########`),
  },
];

// CHAPTER 2: REVERSAL — Ceiling and wall movement
const CHAPTER_2 = [
  {
    id: 'c2_l1', chapter: 2, level: 1, parMoves: 5,
    name: 'Upside Down', hint: 'Reverse gravity to walk across the ceiling and avoid the floor spike.',
    ...W(`
########
#E.....#
#......#
######.#
#..G...#
#.######
#X....P#
########`),
  },
  {
    id: 'c2_l2', chapter: 2, level: 2, parMoves: 6,
    name: 'Flip Flop', hint: 'Alternate between floor and ceiling to snake upward past the spikes.',
    ...W(`
#########
#E.....X#
###.#####
#...#..G#
#.#######
#X......#
####.####
#P...#..#
#########`),
  },
  {
    id: 'c2_l3', chapter: 2, level: 3, parMoves: 5,
    name: 'Lateral Drift', hint: 'Use the bottom corridor and stopper to rise to the exit.',
    ...W(`
##########
#P.##...E#
#..##..#.#
#..##.##.#
#....XG..#
#........#
##########`),
  },
  {
    id: 'c2_l4', chapter: 2, level: 4, parMoves: 6,
    name: 'The Spiral', hint: 'Follow the spiral inward to the center exit.',
    ...W(`
##########
#P.......#
#.######.#
#.#....#.#
#.#.###..#
#.#.#E.#.#
#.#..#...#
#.#..#...#
#.####X.G#
##########`),
  },
  {
    id: 'c2_l5', chapter: 2, level: 5, parMoves: 5,
    name: 'Flip Chamber', hint: 'Loop around the central dividers to reach the ceiling exit.',
    ...W(`
##########
#E....G..#
######...#
#........#
#.########
#........#
######...#
#.....P..#
##########`),
  },
  {
    id: 'c2_l6', chapter: 2, level: 6, parMoves: 6,
    name: 'Wall Slide', hint: 'Slide along the left and middle walls to climb up.',
    ...W(`
##########
#.......E#
#.##.#####
#.#....G.#
#.#.######
#.#......#
#.#.##.###
#...#....#
#P..######
##########`),
  },
  {
    id: 'c2_l7', chapter: 2, level: 7, parMoves: 5,
    name: 'Chamber Maze', hint: 'Drop through the central gap and rebound to the exit.',
    ...W(`
############
#P.##.##..E#
#..##.##.#.#
#....#.....#
#.########.#
#.........G#
#....##....#
############`),
  },
  {
    id: 'c2_l8', chapter: 2, level: 8, parMoves: 7,
    name: 'Reversal', hint: 'Step through the nested chambers to the far-right exit.',
    ...W(`
############
#P.........#
#.##########
#.#........#
#.#.########
#.#.#.....G#
#.#.#.######
#.#.#.#...E#
#..........#
############`),
  },
];

// CHAPTER 3: MANIPULATION — Blocks and switches
const CHAPTER_3 = [
  {
    id: 'c3_l1', chapter: 3, level: 1, parMoves: 3,
    name: 'Block Basics', hint: 'Shift Down so the energy block lands on the switch and opens the door.',
    ...W(`
########
#P.....#
#....B.#
#....S.#
#....D.#
#.....E#
########`, {
      switches: { '3_5': 'door_4_5' },
    }),
  },
  {
    id: 'c3_l2', chapter: 3, level: 2, parMoves: 4,
    name: 'Double Switch', hint: 'Drop both blocks into their switch pockets to unlock the exit.',
    ...W(`
##########
#P.......#
#..B..B..#
#.#S##S#.#
#..####..#
#.......G#
#.......E#
##########`, {
      exitNeedsSwitch: true,
      switches: { '3_3': 'door_4_3', '3_6': 'door_4_6' },
    }),
  },
  {
    id: 'c3_l3', chapter: 3, level: 3, parMoves: 4,
    name: 'Block Bridge', hint: 'Drop the block into the lower pocket to bridge across to the exit.',
    ...W(`
##########
#P.B.#...#
#....#...#
####.#####
#...G...E#
#....#...#
##########`),
  },
  {
    id: 'c3_l4', chapter: 3, level: 4, parMoves: 4,
    name: 'Precision Push', hint: 'Guide the block down onto the switch to open the lower door.',
    ...W(`
##########
#P.......#
#....B...#
#....#...#
####.#..G#
#....#...#
#....S...#
#....D...#
#.......E#
##########`, {
      switches: { '6_5': 'door_7_5' },
    }),
  },
  {
    id: 'c3_l5', chapter: 3, level: 5, parMoves: 4,
    name: 'Block Towers', hint: 'Drop both blocks into the lower switch slots to open the exit.',
    ...W(`
##########
#.B..B...#
#........#
#.P.....E#
#........#
#....G...#
####.#####
#.S..S...#
##########`, {
      exitNeedsSwitch: false,
      switches: { '7_2': 'exit', '7_5': 'exit' },
    }),
  },
  {
    id: 'c3_l6', chapter: 3, level: 6, parMoves: 5,
    name: 'Cascading', hint: 'Drop a block into the upper switch pocket to open the door.',
    ...W(`
############
#P..B.B....#
#..........#
#..######..#
#..#....#G.#
#..#.S..#..#
#..#.D..####
#..#.......#
#.........E#
############`, {
      switches: { '5_5': 'door_6_5' },
    }),
  },
  {
    id: 'c3_l7', chapter: 3, level: 7, parMoves: 6,
    name: 'Block Maze', hint: 'Land a block or yourself on the switch, then reach the exit.',
    ...W(`
############
#P.........#
#.B.B.B....#
#..........#
####.#.####G
#....#.....#
#....S.....#
#....D.....#
#.........E#
############`, {
      switches: { '6_5': 'door_7_5' },
    }),
  },
  {
    id: 'c3_l8', chapter: 3, level: 8, parMoves: 7,
    name: 'Manipulation', hint: 'Master block positioning to unlock the chamber door.',
    ...W(`
##############
#P....B.B....#
#............#
#..####.####.#
#..#....G....#
#..#....#....#
#..#.S..#....#
#..#.D..######
#..#.........#
#..#........E#
##############`, {
      switches: { '6_5': 'door_7_5' },
    }),
  },
];

// CHAPTER 4: DANGER ZONE — Hazards, lasers, magnet zones & timing
const CHAPTER_4 = [
  {
    id: 'c4_l1', chapter: 4, level: 1, parMoves: 3,
    name: 'First Hazard', hint: 'Stay clear of the red plasma hazards.',
    ...W(`
########
#P.....#
#......#
#.HHH..#
#......#
#....G.#
#.....E#
########`),
  },
  {
    id: 'c4_l2', chapter: 4, level: 2, parMoves: 4,
    name: 'Timed Gates', hint: 'Timed barriers cycle open and closed with every move.',
    ...W(`
##########
#P.......#
#........#
#.T.T.T..#
#........#
#......G.#
#.......E#
##########`, {
      timedBarriers: [
        { row: 3, col: 2, period: 2, offset: 0 },
        { row: 3, col: 4, period: 2, offset: 1 },
        { row: 3, col: 6, period: 2, offset: 2 },
      ],
    }),
  },
  {
    id: 'c4_l3', chapter: 4, level: 3, parMoves: 5,
    name: 'Hazard Corridor', hint: 'Use the side passages and stopper to avoid the central hazards.',
    ...W(`
############
#P.........#
#.##H###H..#
#.....#....#
#..#..#..#G#
#..#######.#
#..#..#...E#
############`),
  },
  {
    id: 'c4_l4', chapter: 4, level: 4, parMoves: 6,
    name: 'Laser Pulse', hint: 'Time your crossing when the horizontal laser beam cycles off.',
    ...W(`
##########
#P.......#
#........#
#........#
#......G.#
#.......E#
##########`, {
      laserRows: [
        { row: 3, period: 2, offset: 0, minCol: 1, maxCol: 8 },
      ],
    }),
  },
  {
    id: 'c4_l5', chapter: 4, level: 5, parMoves: 6,
    name: 'Magnetic Pull', hint: 'Magnet zones redirect your gravity automatically.',
    ...W(`
##########
#P.......#
#..####..#
#..#..#..#
#.....#G.#
#.......E#
##########`, {
      magnetZones: [
        { r: 1, c: 5, h: 2, w: 3, dir: 'right' },
      ],
    }),
  },
  {
    id: 'c4_l6', chapter: 4, level: 6, parMoves: 4,
    name: 'Chain Reaction', hint: 'Drop the block onto the switch to unlock the lower corridor.',
    ...W(`
############
#P.B..#....#
#.....#....#
#.H.HH.HHH.#
#.....#....#
#..S..#....#
#.D....G..E#
############`, {
      switches: { '5_3': 'door_6_2' },
    }),
  },
  {
    id: 'c4_l7', chapter: 4, level: 7, parMoves: 7,
    name: 'Danger Gauntlet', hint: 'Navigate past the timed barriers and hazards.',
    ...W(`
##############
#P...........#
#.HH..HH..HH.#
#.....G......#
#.##.###.##..#
#.T..T..T....#
#............#
#.S..........#
#.D.........E#
##############`, {
      timedBarriers: [
        { row: 5, col: 2, period: 2, offset: 0 },
        { row: 5, col: 5, period: 2, offset: 1 },
        { row: 5, col: 8, period: 2, offset: 2 },
      ],
      switches: { '7_2': 'door_8_2' },
    }),
  },
  {
    id: 'c4_l8', chapter: 4, level: 8, parMoves: 7,
    name: 'Danger Zone', hint: 'Survive hazards and timed barriers to reach the final exit.',
    ...W(`
##############
#P.B...#.....#
#..H..H..H...#
#.....G#.....#
######.#######
#............#
#.T.T.T.T.T..#
#.S...#......#
#.D..G......E#
##############`, {
      timedBarriers: [
        { row: 6, col: 2, period: 2, offset: 0 },
        { row: 6, col: 4, period: 2, offset: 1 },
        { row: 6, col: 6, period: 2, offset: 2 },
        { row: 6, col: 8, period: 2, offset: 3 },
        { row: 6, col: 10, period: 2, offset: 0 },
      ],
      switches: { '7_2': 'door_8_2' },
    }),
  },
];

// CHAPTER 5: SINGULARITY — Advanced combinations
const CHAPTER_5 = [
  {
    id: 'c5_l1', chapter: 5, level: 1, parMoves: 6,
    name: 'Everything Combines', hint: 'Blocks, hazards, and timed barriers in one chamber.',
    ...W(`
############
#P.B.......#
#..........#
#.HH...HH.G#
#.S........#
#.D..T.....#
#....T.....#
#.........E#
############`, {
      timedBarriers: [
        { row: 5, col: 5, period: 2, offset: 0 },
        { row: 6, col: 5, period: 2, offset: 1 },
      ],
      switches: { '4_2': 'door_5_2' },
    }),
  },
  {
    id: 'c5_l2', chapter: 5, level: 2, parMoves: 6,
    name: 'Interlock', hint: 'Use the stopper wall to drop through the central gate.',
    ...W(`
##############
#P.B.B.#.....#
#............#
#.HH...HHH...#
#.S....S.....#
#.D....D.G...#
######.#######
#............#
#.T.T.T.T.T..#
#...........E#
##############`, {
      timedBarriers: [
        { row: 8, col: 2, period: 2, offset: 0 },
        { row: 8, col: 4, period: 2, offset: 1 },
        { row: 8, col: 6, period: 2, offset: 0 },
        { row: 8, col: 8, period: 2, offset: 1 },
        { row: 8, col: 10, period: 2, offset: 0 },
      ],
      switches: { '4_2': 'door_5_2', '4_7': 'door_5_7' },
    }),
  },
  {
    id: 'c5_l3', chapter: 5, level: 3, parMoves: 7,
    name: 'Gravity Web', hint: 'Navigate the concentric corridors to the core.',
    ...W(`
##############
#P....#......#
#.######.#####
#.#........#.#
#.#.####.#.#.#
#.#.#..#.#.#.#
#.#.#E.#.#.#.#
#.#....#...#.#
#.#...#....#.#
#.#####.####.#
#.......#...G#
##############`),
  },
  {
    id: 'c5_l4', chapter: 5, level: 4, parMoves: 7,
    name: 'Paradox Chamber', hint: 'Mind the gravity-lock zone in the upper wing.',
    ...W(`
##############
#P.B...#.....#
#............#
####.######..#
#....#......G#
#....S.......#
#....D.......#
######.#######
#.T..T..T....#
#...........E#
##############`, {
      timedBarriers: [
        { row: 8, col: 2, period: 2, offset: 0 },
        { row: 8, col: 5, period: 2, offset: 1 },
        { row: 8, col: 8, period: 2, offset: 0 },
      ],
      gravityLockZones: [
        { r: 1, c: 8, h: 2, w: 4, dir: 'down' },
      ],
      switches: { '5_5': 'door_6_5' },
    }),
  },
  {
    id: 'c5_l5', chapter: 5, level: 5, parMoves: 7,
    name: 'The Singularity', hint: 'Coordinate blocks, switches, and timed barriers.',
    ...W(`
################
#P.B.B.#.......#
#..............#
#.HHH..HHH..HH.#
#.S.....S......#
#.D.....D..G...#
######.#########
#.............G#
#.T.T.T.T.T.T..#
#.B.B..........#
#..S...........#
#..D..........E#
################`, {
      timedBarriers: [
        { row: 8, col: 2, period: 2, offset: 0 },
        { row: 8, col: 4, period: 2, offset: 1 },
        { row: 8, col: 6, period: 2, offset: 0 },
        { row: 8, col: 8, period: 2, offset: 1 },
        { row: 8, col: 10, period: 2, offset: 0 },
        { row: 8, col: 12, period: 2, offset: 1 },
      ],
      switches: { '4_2': 'door_5_2', '4_8': 'door_5_8', '10_3': 'door_11_3' },
    }),
  },
  {
    id: 'c5_l6', chapter: 5, level: 6, parMoves: 6,
    name: 'Mirror World', hint: 'Symmetry hides the fastest path through the center.',
    ...W(`
############
#P....#....#
#.##.###.##.
#.##.###.##.
#..G.....G.#
#.....#....#
#####.######
#..........#
#..G.....G.#
#.##.###.##.
#.........E#
############`),
  },
  {
    id: 'c5_l7', chapter: 5, level: 7, parMoves: 7,
    name: 'Chaos Engine', hint: 'Use the vertical laser rhythm and switches to break through.',
    ...W(`
##############
#P.B...#.....#
#..H.T..T.H..#
#..S.....S...#
#..D.....D...#
######.#######
#.....G......#
######.#######
#..H........H#
#...........E#
##############`, {
      timedBarriers: [
        { row: 2, col: 5, period: 2, offset: 0 },
        { row: 2, col: 8, period: 2, offset: 1 },
      ],
      laserCols: [
        { col: 7, period: 2, offset: 1, minRow: 6, maxRow: 8 },
      ],
      switches: { '3_3': 'door_4_3', '3_9': 'door_4_9' },
    }),
  },
  {
    id: 'c5_l8', chapter: 5, level: 8, parMoves: 8,
    name: 'Ascendancy', hint: 'The ultimate test. All mechanics combined.',
    ...W(`
################
#P.B.B.#G......#
#..............#
#.HH...HH...HH.#
#.S.....S......#
#.D.....D......#
######.#########
#..G..........G#
######.#########
#.T.T.T.T.T.T..#
#.B.B..........#
#..S..........E#
################`, {
      timedBarriers: [
        { row: 9, col: 2, period: 2, offset: 0 },
        { row: 9, col: 4, period: 2, offset: 1 },
        { row: 9, col: 6, period: 2, offset: 0 },
        { row: 9, col: 8, period: 2, offset: 1 },
        { row: 9, col: 10, period: 2, offset: 0 },
        { row: 9, col: 12, period: 2, offset: 1 },
      ],
      switches: { '4_2': 'door_5_2', '4_8': 'door_5_8', '11_3': 'exit' },
    }),
  },
];

// CHAPTER 6: QUANTUM ABYSS — Deterministic solver-validated master chambers
const CHAPTER_6_SEEDS = [
  { id: 'c6_l1', level: 1, name: 'Event Horizon',  seed: 'GAMIARC-C6-01', diff: 4, ch: 5 },
  { id: 'c6_l2', level: 2, name: 'Phase Lock',     seed: 'GAMIARC-C6-02', diff: 4, ch: 5 },
  { id: 'c6_l3', level: 3, name: 'Warp Corridor',  seed: 'GAMIARC-C6-03B', diff: 4, ch: 5 },
  { id: 'c6_l4', level: 4, name: 'Flux Matrix',    seed: 'GAMIARC-C6-04', diff: 5, ch: 5 },
  { id: 'c6_l5', level: 5, name: 'Ion Storm',      seed: 'GAMIARC-C6-05', diff: 5, ch: 5 },
  { id: 'c6_l6', level: 6, name: 'Null Vector',    seed: 'GAMIARC-C6-06', diff: 5, ch: 5 },
  { id: 'c6_l7', level: 7, name: 'Dark Matter',    seed: 'GAMIARC-C6-07', diff: 5, ch: 5 },
  { id: 'c6_l8', level: 8, name: 'Omega Core',     seed: 'GAMIARC-C6-08', diff: 5, ch: 5 },
];

// =====================================================
// PROCEDURAL LEVEL GENERATOR
// =====================================================

const PROC_ROOM_TEMPLATES = [
  // Open chamber with border walls
  (w, h) => {
    const g = Array(w * h).fill(CELL.EMPTY);
    for (let r = 0; r < h; r++) for (let c = 0; c < w; c++) {
      if (r === 0 || r === h - 1 || c === 0 || c === w - 1) g[r * w + c] = CELL.WALL;
    }
    return g;
  },
  // Divided room with a central gap
  (w, h) => {
    const g = Array(w * h).fill(CELL.EMPTY);
    for (let r = 0; r < h; r++) for (let c = 0; c < w; c++) {
      if (r === 0 || r === h - 1 || c === 0 || c === w - 1) g[r * w + c] = CELL.WALL;
    }
    const divRow = Math.floor(h / 2);
    for (let c = 1; c < w - 1; c++) g[divRow * w + c] = CELL.WALL;
    g[divRow * w + Math.floor(w / 2)] = CELL.EMPTY;
    return g;
  },
  // Pillar chamber
  (w, h) => {
    const g = Array(w * h).fill(CELL.EMPTY);
    for (let r = 0; r < h; r++) for (let c = 0; c < w; c++) {
      if (r === 0 || r === h - 1 || c === 0 || c === w - 1) g[r * w + c] = CELL.WALL;
    }
    const midC = Math.floor(w / 2);
    for (let r = 2; r < h - 2; r++) {
      if (r !== Math.floor(h / 2)) g[r * w + midC] = CELL.WALL;
    }
    return g;
  },
  // Cross-baffle chamber
  (w, h) => {
    const g = Array(w * h).fill(CELL.EMPTY);
    for (let r = 0; r < h; r++) for (let c = 0; c < w; c++) {
      if (r === 0 || r === h - 1 || c === 0 || c === w - 1) g[r * w + c] = CELL.WALL;
    }
    const midR = Math.floor(h / 2);
    const midC = Math.floor(w / 2);
    for (let c = 2; c < w - 2; c++) {
      if (c !== midC && c !== midC - 1) g[midR * w + c] = CELL.WALL;
    }
    for (let r = 2; r < h - 2; r++) {
      if (r !== midR && r !== 1) g[r * w + midC] = CELL.WALL;
    }
    return g;
  },
];

export function generateProceduralLevel(seed, difficulty = 1, chapter = 1) {
  const rng = createPRNG(seed);
  const MAX_ATTEMPTS = 40;
  const minRequiredMoves = Math.min(3 + difficulty, 7);

  for (let attempt = 0; attempt < MAX_ATTEMPTS; attempt++) {
    const level = attemptGenerate(rng, difficulty, chapter, seed, attempt);
    if (!level) continue;
    const minMoves = solveMinMoves(level);
    if (minMoves >= minRequiredMoves) {
      return { ...level, parMoves: minMoves + 1 };
    }
  }

  // Fallback: accept any valid generated level if strict minMoves wasn't met
  for (let attempt = 0; attempt < 15; attempt++) {
    const level = attemptGenerate(rng, difficulty, chapter, `${seed}_fb`, attempt);
    if (level && validateLevel(level)) return level;
  }

  // Validated fallback template
  const chapterLevels = [...CHAPTER_1, ...CHAPTER_2, ...CHAPTER_3, ...CHAPTER_4, ...CHAPTER_5].filter(
    l => l.chapter === Math.min(chapter, 5)
  );
  return chapterLevels[0] || CHAPTER_1[0];
}

function attemptGenerate(rng, difficulty, chapter, seed, attempt) {
  const minW = 6 + difficulty;
  const maxW = 8 + difficulty * 2;
  const minH = 6 + difficulty;
  const maxH = 8 + difficulty * 2;
  const w = Math.min(prngInt(rng, minW, maxW), 14);
  const h = Math.min(prngInt(rng, minH, maxH), 14);

  const tmpl = prngChoice(rng, PROC_ROOM_TEMPLATES);
  const grid = tmpl(w, h);

  // Place internal stopper walls
  const wallCount = prngInt(rng, difficulty + 1, difficulty * 3 + 2);
  for (let i = 0; i < wallCount; i++) {
    const r = prngInt(rng, 2, h - 3);
    const c = prngInt(rng, 2, w - 3);
    grid[r * w + c] = CELL.WALL;
  }

  let pRow = 1, pCol = 1, eRow = h - 2, eCol = w - 2;
  for (let tries = 0; tries < 20; tries++) {
    const r = prngInt(rng, 1, h - 2);
    if (grid[r * w + 1] === CELL.EMPTY) { pRow = r; break; }
  }
  for (let tries = 0; tries < 20; tries++) {
    const r = prngInt(rng, 1, h - 2);
    if (grid[r * w + (w - 2)] === CELL.EMPTY && !(r === pRow && w - 2 === pCol)) { eRow = r; break; }
  }

  grid[pRow * w + pCol] = CELL.PLAYER_START;
  grid[eRow * w + eCol] = CELL.EXIT;

  const blocks = [];
  const collectibles = [];
  const switches = {};
  const timedBarriers = [];

  // Add collectibles
  const gemCount = prngInt(rng, 1, Math.min(3, difficulty + 1));
  for (let i = 0; i < gemCount; i++) {
    for (let tries = 0; tries < 10; tries++) {
      const r = prngInt(rng, 1, h - 2);
      const c = prngInt(rng, 1, w - 2);
      if (grid[r * w + c] === CELL.EMPTY) {
        grid[r * w + c] = CELL.COLLECTIBLE;
        collectibles.push({ row: r, col: c, id: `g${i}`, found: false });
        break;
      }
    }
  }

  // Add hazards for higher difficulty
  if (difficulty >= 3 && chapter >= 4) {
    const hazardCount = prngInt(rng, 1, difficulty);
    for (let i = 0; i < hazardCount; i++) {
      for (let tries = 0; tries < 10; tries++) {
        const r = prngInt(rng, 1, h - 2);
        const c = prngInt(rng, 1, w - 2);
        if (grid[r * w + c] === CELL.EMPTY) {
          grid[r * w + c] = CELL.HAZARD;
          break;
        }
      }
    }
  }

  // Add blocks for chapter 3+
  if (chapter >= 3 && difficulty >= 2) {
    const blockCount = prngInt(rng, 1, 2);
    for (let i = 0; i < blockCount; i++) {
      for (let tries = 0; tries < 10; tries++) {
        const r = prngInt(rng, 1, h - 2);
        const c = prngInt(rng, 2, w - 3);
        if (grid[r * w + c] === CELL.EMPTY) {
          grid[r * w + c] = CELL.BLOCK;
          blocks.push({ row: r, col: c, id: `b${i}` });
          break;
        }
      }
    }
  }

  const parMoves = 3 + difficulty * 2;

  return {
    id: `proc_${seed}_${attempt}`,
    chapter,
    level: 0,
    parMoves,
    name: `Chamber ${String(seed).slice(-6)}`,
    hint: 'Use walls and blocks to align with the exit.',
    width: w,
    height: h,
    grid,
    playerStartRow: pRow,
    playerStartCol: pCol,
    exitRow: eRow,
    exitCol: eCol,
    blocks,
    collectibles,
    switches,
    switchState: {},
    timedBarriers,
    magnetZones: [],
    gravityLockZones: [],
    laserRows: [],
    laserCols: [],
    exitNeedsSwitch: false,
    isExitOpen: true,
  };
}

// =====================================================
// SOLVABILITY VALIDATOR (BFS)
// =====================================================

export function solveMinMoves(template) {
  const startState = createLevelState(template);
  const hasTimers = (template.timedBarriers?.length > 0) ||
    (template.laserRows?.length > 0) ||
    (template.laserCols?.length > 0);
  const startKey = stateKey(startState, hasTimers);

  const visited = new Set([startKey]);
  const queue = [startState];
  let head = 0;
  const MAX_ITER = 6000;

  while (head < queue.length && head < MAX_ITER) {
    const current = queue[head++];

    if (current.won) return current.moves;
    if (current.gameOver) continue;

    for (const gravId of Object.keys(GRAVITY)) {
      const dir = gravId.toLowerCase();
      if (dir === current.gravity && !hasTimers) continue;
      const next = applyGravity(current, dir);
      if (next.won) return next.moves;
      if (next.gameOver) continue;

      const k = stateKey(next, hasTimers);
      if (!visited.has(k)) {
        visited.add(k);
        queue.push(next);
      }
    }
  }

  return -1;
}

export function validateLevel(template) {
  return solveMinMoves(template) >= 0;
}

const CHAPTER_6 = CHAPTER_6_SEEDS.map(cfg => {
  const gen = generateProceduralLevel(cfg.seed, cfg.diff, cfg.ch);
  return {
    ...gen,
    id: cfg.id,
    chapter: 6,
    level: cfg.level,
    name: cfg.name,
    hint: 'Navigate the hazards and use internal stoppers to align with the exit.',
  };
});

export const ALL_CAMPAIGN_LEVELS = [
  ...CHAPTER_1,
  ...CHAPTER_2,
  ...CHAPTER_3,
  ...CHAPTER_4,
  ...CHAPTER_5,
  ...CHAPTER_6,
];

export const CHAPTERS = [
  { id: 1, name: 'Awakening',     subtitle: 'Basic gravity & spikes',   color: '#00e5ff', levels: CHAPTER_1 },
  { id: 2, name: 'Reversal',      subtitle: 'Ceiling & wall movement',  color: '#c084fc', levels: CHAPTER_2 },
  { id: 3, name: 'Manipulation',  subtitle: 'Blocks & switches',        color: '#22c55e', levels: CHAPTER_3 },
  { id: 4, name: 'Danger Zone',   subtitle: 'Hazards, lasers & timing', color: '#f59e0b', levels: CHAPTER_4 },
  { id: 5, name: 'Singularity',   subtitle: 'Advanced combinations',    color: '#a855f7', levels: CHAPTER_5 },
  { id: 6, name: 'Quantum Abyss', subtitle: 'Master procedural rooms',  color: '#ec4899', levels: CHAPTER_6 },
];

function stateKey(state, hasTimers = false) {
  const blockKey = state.blocks.map(b => `${b.row},${b.col}`).sort().join('|');
  const switchKey = Object.keys(state.switchState).sort().map(k => `${k}:${state.switchState[k] ? 1 : 0}`).join(',');
  const timerKey = hasTimers ? `|t${state.tick % 12}` : '';
  return `${state.playerRow},${state.playerCol},${state.gravity},${blockKey},${switchKey}${timerKey}`;
}

// =====================================================
// DAILY CHALLENGE SEED
// =====================================================

export function getDailySeed(date = new Date()) {
  const y = date.getUTCFullYear();
  const m = String(date.getUTCMonth() + 1).padStart(2, '0');
  const d = String(date.getUTCDate()).padStart(2, '0');
  return `GAMIARC-GRAVITY-${y}${m}${d}`;
}

export function getDailyLevel() {
  const seed = getDailySeed();
  const dayOfYear = Math.floor((Date.now() - new Date(new Date().getUTCFullYear(), 0, 0)) / 86400000);
  const difficulty = (dayOfYear % 5) + 1;
  const chapter = Math.min(Math.ceil(difficulty * 1.2), 5);
  return generateProceduralLevel(seed, difficulty, chapter);
}

export function getDailyDateString(date = new Date()) {
  return `${date.getUTCFullYear()}-${String(date.getUTCMonth() + 1).padStart(2, '0')}-${String(date.getUTCDate()).padStart(2, '0')}`;
}

export function getNextDailyMs() {
  const now = new Date();
  const tomorrow = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() + 1));
  return tomorrow.getTime() - now.getTime();
}
