/**
 * Nexus – Energy Network
 * Core Puzzle Engine & Deterministic Generator
 *
 * Implements N/E/S/W connection ports, 90-degree rotational geometry,
 * mutual port validation, deterministic flow simulation, loop prevention,
 * special nodes (Splitter, Rotator, Converter, Multiplier, Blocker),
 * and seeded procedural puzzle generation.
 */

// =====================================================
// CONSTANTS & PORT DEFINITIONS
// =====================================================

// Direction Bitmasks: 0: North, 1: East, 2: South, 3: West
export const DIR_N = 0; // 0001 = 1
export const DIR_E = 1; // 0010 = 2
export const DIR_S = 2; // 0100 = 4
export const DIR_W = 3; // 1000 = 8

export const PORT_N = 1 << DIR_N; // 1
export const PORT_E = 1 << DIR_E; // 2
export const PORT_S = 1 << DIR_S; // 4
export const PORT_W = 1 << DIR_W; // 8

export const ALL_PORTS = PORT_N | PORT_E | PORT_S | PORT_W; // 15

export const DELTAS = [
  { dr: -1, dc: 0, dir: DIR_N, port: PORT_N, oppDir: DIR_S, oppPort: PORT_S }, // N
  { dr: 0, dc: 1, dir: DIR_E, port: PORT_E, oppDir: DIR_W, oppPort: PORT_W },  // E
  { dr: 1, dc: 0, dir: DIR_S, port: PORT_S, oppDir: DIR_N, oppPort: PORT_N },  // S
  { dr: 0, dc: -1, dir: DIR_W, port: PORT_W, oppDir: DIR_E, oppPort: PORT_E }, // W
];

export const ENERGY_COLORS = {
  plasma: { id: 'plasma', name: 'Plasma', hex: '#00f0ff', glow: 'rgba(0, 240, 255, 0.6)' },
  quantum: { id: 'quantum', name: 'Quantum', hex: '#c084fc', glow: 'rgba(192, 132, 252, 0.6)' },
  solar: { id: 'solar', name: 'Solar', hex: '#fbbf24', glow: 'rgba(251, 191, 36, 0.6)' },
};

// =====================================================
// PORT ROTATION UTILITIES
// =====================================================

/**
 * Rotate a port bitmask 90 degrees clockwise by `steps` (0..3).
 */
export function rotatePortMask(mask, steps = 1) {
  const s = ((steps % 4) + 4) % 4;
  if (s === 0) return mask;
  let res = 0;
  for (let d = 0; d < 4; d++) {
    if (mask & (1 << d)) {
      const newD = (d + s) % 4;
      res |= (1 << newD);
    }
  }
  return res;
}

/**
 * Check if two adjacent cells have mutually facing active ports.
 */
export function arePortsConnected(portMaskA, dirFromAtoB, portMaskB) {
  const portA = 1 << dirFromAtoB;
  const oppDir = (dirFromAtoB + 2) % 4;
  const portB = 1 << oppDir;
  return Boolean((portMaskA & portA) && (portMaskB & portB));
}

// =====================================================
// PRNG (MULBERRY32)
// =====================================================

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

export function prngChoice(rng, array) {
  return array[Math.floor(rng() * array.length)];
}

// =====================================================
// NODE DEFINITIONS & BASE PORTS
// =====================================================

/**
 * Node Types:
 * - 'source': generates energy. Base port = PORT_N (1)
 * - 'core': receives energy. Base port = PORT_S (4) or ALL_PORTS
 * - 'straight': 2 opposite connections. Base = PORT_N | PORT_S (5)
 * - 'corner': 2 adjacent connections. Base = PORT_N | PORT_E (3)
 * - 't-junction': 3 connections. Base = PORT_N | PORT_E | PORT_S (7)
 * - 'cross': 4 connections. Base = ALL_PORTS (15)
 * - 'splitter': 1 input (S) -> splits to 2 outputs (E, W). Base = PORT_E | PORT_S | PORT_W (14)
 * - 'rotator': redirects energy by 90 deg clockwise. Base = PORT_N | PORT_E (3)
 * - 'converter': converts energy type. Base = PORT_N | PORT_S (5)
 * - 'multiplier': doubles energy amplitude (1x -> 2x). Base = PORT_N | PORT_S (5)
 * - 'blocker': inert barrier. Base = 0
 */
export const NODE_PRESETS = {
  source: {
    type: 'source',
    name: 'Power Source',
    basePorts: PORT_N,
    rotatable: true,
    energyType: 'plasma',
    power: 1,
  },
  core: {
    type: 'core',
    name: 'Destination Core',
    basePorts: PORT_S,
    rotatable: true,
    requiredType: 'plasma',
    requiredPower: 1,
  },
  straight: {
    type: 'straight',
    name: 'Conduit Line',
    basePorts: PORT_N | PORT_S,
    rotatable: true,
  },
  corner: {
    type: 'corner',
    name: 'Angled Conduit',
    basePorts: PORT_N | PORT_E,
    rotatable: true,
  },
  't-junction': {
    type: 't-junction',
    name: 'T-Junction',
    basePorts: PORT_N | PORT_E | PORT_S,
    rotatable: true,
  },
  cross: {
    type: 'cross',
    name: 'Nexus Cross',
    basePorts: ALL_PORTS,
    rotatable: true,
  },
  splitter: {
    type: 'splitter',
    name: 'Phase Splitter',
    basePorts: PORT_E | PORT_S | PORT_W, // Input from S (4), distributes out E (2) & W (8)
    rotatable: true,
  },
  rotator: {
    type: 'rotator',
    name: 'Prism Deflector',
    basePorts: PORT_N | PORT_E, // Deflects incoming N to E and incoming E to N
    rotatable: true,
  },
  converter: {
    type: 'converter',
    name: 'Flux Converter',
    basePorts: PORT_N | PORT_S,
    rotatable: true,
    targetType: 'quantum', // Can be quantum or solar
  },
  multiplier: {
    type: 'multiplier',
    name: 'Pulse Amplifier',
    basePorts: PORT_N | PORT_S,
    rotatable: true,
    multiplier: 2,
  },
  blocker: {
    type: 'blocker',
    name: 'Dampener Field',
    basePorts: 0,
    rotatable: false,
  },
};

// =====================================================
// SIMULATION ENGINE
// =====================================================

/**
 * Simulates energy flow through a grid of nodes.
 *
 * @param {Array<Array<Object>>} grid - 2D array of node objects
 * @returns {Object} Simulation results:
 *   - isWon: boolean (true if all cores are powered and meet criteria)
 *   - poweredCoreCount: number
 *   - totalCoreCount: number
 *   - activeNodeCount: number
 *   - nodeStates: 2D array of runtime states { powered, activePorts, energyType, powerLevel }
 */
export function simulateEnergyFlow(grid) {
  const rows = grid.length;
  const cols = grid[0].length;

  // Initialize runtime state for each cell
  const nodeStates = Array.from({ length: rows }, (_, r) =>
    Array.from({ length: cols }, (_, c) => {
      const node = grid[r][c];
      const effectivePorts = node.rotatable !== false
        ? rotatePortMask(node.basePorts, node.rotation || 0)
        : node.basePorts;

      return {
        row: r,
        col: c,
        type: node.type,
        effectivePorts,
        powered: false,
        activePortMask: 0,
        energyType: node.type === 'source' ? (node.energyType || 'plasma') : null,
        powerLevel: node.type === 'source' ? (node.power || 1) : 0,
        coreSatisfied: false,
        conduitFlows: [], // Array of { fromDir, toDir, type, power }
      };
    })
  );

  let totalCoreCount = 0;
  let poweredCoreCount = 0;
  let activeNodeCount = 0;

  // Find all sources and count cores
  const queue = [];
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const node = grid[r][c];
      if (node.type === 'core') {
        totalCoreCount++;
      } else if (node.type === 'source') {
        const state = nodeStates[r][c];
        state.powered = true;
        const eType = node.energyType || 'plasma';
        const pLevel = node.power || 1;

        // Push energy out of each active port of the source
        for (let d = 0; d < 4; d++) {
          if (state.effectivePorts & (1 << d)) {
            state.activePortMask |= (1 << d);
            state.conduitFlows.push({ fromDir: null, toDir: d, type: eType, power: pLevel });
            const delta = DELTAS[d];
            const nr = r + delta.dr;
            const nc = c + delta.dc;

            if (nr >= 0 && nr < rows && nc >= 0 && nc < cols) {
              queue.push({
                r: nr,
                c: nc,
                fromDir: delta.oppDir, // Incoming direction on neighbor
                energyType: eType,
                power: pLevel,
              });
            }
          }
        }
      }
    }
  }

  // BFS Queue processing with cycle prevention
  // visited key tracks cell + incoming port + energy type + power level
  const visited = new Set();

  while (queue.length > 0) {
    const { r, c, fromDir, energyType, power } = queue.shift();
    const cell = grid[r][c];
    const state = nodeStates[r][c];

    // Check if current cell has a port facing the incoming direction
    const incomingPort = 1 << fromDir;
    if (!(state.effectivePorts & incomingPort)) {
      continue; // No matching port, flow stops
    }

    // Visited key to prevent infinite loops
    const visitKey = `${r},${c},${fromDir},${energyType},${power}`;
    if (visited.has(visitKey)) {
      continue;
    }
    visited.add(visitKey);

    // Mark current cell as powered
    state.powered = true;
    state.activePortMask |= incomingPort;
    state.energyType = energyType;
    state.powerLevel = Math.max(state.powerLevel, power);

    // Handle Core destination
    if (cell.type === 'core') {
      const typeMatches = !cell.requiredType || cell.requiredType === energyType;
      const powerMatches = !cell.requiredPower || power >= cell.requiredPower;

      if (typeMatches && powerMatches) {
        state.coreSatisfied = true;
      }
      // Cores consume energy; do not propagate further
      continue;
    }

    // Handle Blocker: stops flow immediately
    if (cell.type === 'blocker') {
      continue;
    }

    // Calculate transformed energy if passing through special nodes
    let outEnergyType = energyType;
    let outPower = power;

    if (cell.type === 'converter') {
      outEnergyType = cell.targetType || (energyType === 'plasma' ? 'quantum' : 'plasma');
      state.energyType = outEnergyType;
    } else if (cell.type === 'multiplier') {
      outPower = power * (cell.multiplier || 2);
      state.powerLevel = outPower;
    }

    // Determine outgoing ports based on node type
    let outgoingPorts = [];

    if (cell.type === 'splitter') {
      // Splitter has 1 designated input and 2 branching outputs
      // Base orientation: input from S (4), splits to E (2) and W (8)
      // When rotated, find which port corresponds to the input
      const rot = cell.rotation || 0;
      const baseInput = DIR_S;
      const currentInput = (baseInput + rot) % 4;

      if (fromDir === currentInput) {
        // Distribute to the other two active ports
        for (let d = 0; d < 4; d++) {
          if (d !== fromDir && (state.effectivePorts & (1 << d))) {
            outgoingPorts.push(d);
          }
        }
      } else {
        // Reverse flow through splitter (acts as merger)
        if (state.effectivePorts & (1 << currentInput)) {
          outgoingPorts.push(currentInput);
        }
      }
    } else if (cell.type === 'rotator') {
      // Rotator prism redirects flow by 90 degrees
      // If incoming from port A, exit through port B
      for (let d = 0; d < 4; d++) {
        if (d !== fromDir && (state.effectivePorts & (1 << d))) {
          outgoingPorts.push(d);
        }
      }
    } else {
      // Standard conduits (Straight, Corner, T-Junction, Cross, Converter, Multiplier)
      // Energy flows out through all other active ports
      for (let d = 0; d < 4; d++) {
        if (d !== fromDir && (state.effectivePorts & (1 << d))) {
          outgoingPorts.push(d);
        }
      }
    }

    // Propagate energy through all outgoing ports
    for (const outDir of outgoingPorts) {
      state.activePortMask |= (1 << outDir);
      state.conduitFlows.push({
        fromDir,
        toDir: outDir,
        type: outEnergyType,
        power: outPower,
      });

      const delta = DELTAS[outDir];
      const nr = r + delta.dr;
      const nc = c + delta.dc;

      if (nr >= 0 && nr < rows && nc >= 0 && nc < cols) {
        queue.push({
          r: nr,
          c: nc,
          fromDir: delta.oppDir,
          energyType: outEnergyType,
          power: outPower,
        });
      }
    }
  }

  // Count active nodes and satisfied cores
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const state = nodeStates[r][c];
      if (state.powered) activeNodeCount++;
      if (grid[r][c].type === 'core' && state.coreSatisfied) {
        poweredCoreCount++;
      }
    }
  }

  const isWon = totalCoreCount > 0 && poweredCoreCount === totalCoreCount;

  return {
    isWon,
    poweredCoreCount,
    totalCoreCount,
    activeNodeCount,
    nodeStates,
  };
}

// =====================================================
// DETERMINISTIC PUZZLE GENERATOR
// =====================================================

export const DIFFICULTY_PRESETS = {
  beginner: {
    id: 'beginner',
    label: 'Beginner',
    gridSize: 4,
    sources: 1,
    cores: 1,
    specialNodes: [],
    minMoves: 4,
    color: '#22c55e',
  },
  easy: {
    id: 'easy',
    label: 'Easy',
    gridSize: 5,
    sources: 1,
    cores: 2,
    specialNodes: [],
    minMoves: 7,
    color: '#06b6d4',
  },
  medium: {
    id: 'medium',
    label: 'Medium',
    gridSize: 6,
    sources: 1,
    cores: 2,
    specialNodes: ['splitter', 'blocker'],
    minMoves: 10,
    color: '#3b82f6',
  },
  hard: {
    id: 'hard',
    label: 'Hard',
    gridSize: 7,
    sources: 2,
    cores: 3,
    specialNodes: ['splitter', 'converter', 'rotator', 'blocker'],
    minMoves: 14,
    color: '#a855f7',
  },
  expert: {
    id: 'expert',
    label: 'Expert',
    gridSize: 8,
    sources: 2,
    cores: 4,
    specialNodes: ['splitter', 'converter', 'multiplier', 'rotator', 'blocker'],
    minMoves: 18,
    color: '#ef4444',
  },
  master: {
    id: 'master',
    label: 'Master',
    gridSize: 9,
    sources: 2,
    cores: 5,
    specialNodes: ['splitter', 'converter', 'multiplier', 'rotator', 'blocker'],
    minMoves: 22,
    color: '#f59e0b',
  },
};

/**
 * Generates a verified, solvable puzzle board using procedural generation.
 *
 * @param {string|number} seed - PRNG seed for deterministic output
 * @param {string} difficultyId - One of 'beginner', 'easy', 'medium', 'hard', 'expert', 'master'
 * @returns {Object} Puzzle specification containing grid, solution, metadata
 */
export function generatePuzzle(seed, difficultyId = 'easy') {
  const diff = DIFFICULTY_PRESETS[difficultyId] || DIFFICULTY_PRESETS.easy;
  const rng = createPRNG(seed);
  const size = diff.gridSize;

  const maxAttempts = 25;
  for (let attempt = 0; attempt < maxAttempts; attempt++) {
    const puzzle = tryGeneratePuzzle(rng, diff, size);
    if (puzzle) {
      return {
        ...puzzle,
        seed: String(seed),
        difficulty: difficultyId,
        size,
      };
    }
  }

  // Guaranteed deterministic fallback generator if random attempts fail
  return generateFallbackPuzzle(seed, difficultyId, size);
}

/**
 * Internal single attempt at constructing a valid network puzzle.
 */
function tryGeneratePuzzle(rng, diff, size) {
  // 1. Initialize empty connectivity adjacency matrix
  // cellConnections[r][c] = set of active directions in solution
  const connections = Array.from({ length: size }, () =>
    Array.from({ length: size }, () => 0)
  );

  // 2. Place Source at a corner or outer edge
  const sourceRow = prngInt(rng, 0, 1) === 0 ? 0 : size - 1;
  const sourceCol = prngInt(rng, 0, size - 1);
  const sourcePos = { r: sourceRow, c: sourceCol };

  // 3. Place Cores at sufficiently distant positions
  const corePositions = [];
  const minCoreDist = Math.max(2, Math.floor(size / 2));
  let attempts = 0;

  while (corePositions.length < diff.cores && attempts < 100) {
    attempts++;
    const cr = prngInt(rng, 0, size - 1);
    const cc = prngInt(rng, 0, size - 1);
    const distToSource = Math.abs(cr - sourceRow) + Math.abs(cc - sourceCol);

    const farFromOthers = corePositions.every(
      (pos) => Math.abs(pos.r - cr) + Math.abs(pos.c - cc) >= 2
    );

    if (distToSource >= minCoreDist && farFromOthers && (cr !== sourceRow || cc !== sourceCol)) {
      corePositions.push({ r: cr, c: cc });
    }
  }

  if (corePositions.length < diff.cores) return null;

  // 4. Connect Source to each Core via randomized path carving
  const inNetwork = new Set([`${sourceRow},${sourceCol}`]);
  const corePaths = [];

  for (const core of corePositions) {
    let curr = { r: core.r, c: core.c };
    const path = [curr];
    const visitedInPath = new Set([`${curr.r},${curr.c}`]);
    let pathSteps = 0;

    // Walk towards the existing network
    while (!inNetwork.has(`${curr.r},${curr.c}`) && pathSteps < size * size * 2) {
      pathSteps++;
      // Gather valid neighbors
      const neighbors = [];
      for (let d = 0; d < 4; d++) {
        const nr = curr.r + DELTAS[d].dr;
        const nc = curr.c + DELTAS[d].dc;
        if (nr >= 0 && nr < size && nc >= 0 && nc < size) {
          const key = `${nr},${nc}`;
          if (!visitedInPath.has(key)) {
            // Give preference to steps that move closer to the network
            neighbors.push({ r: nr, c: nc, dir: d, oppDir: DELTAS[d].oppDir });
          }
        }
      }

      if (neighbors.length === 0) break; // Dead end

      // Pick neighbor (bias slightly towards cells already inNetwork)
      neighbors.sort((a, b) => {
        const aIn = inNetwork.has(`${a.r},${a.c}`) ? 0 : 1;
        const bIn = inNetwork.has(`${b.r},${b.c}`) ? 0 : 1;
        return aIn - bIn + (rng() - 0.5);
      });

      const next = neighbors[0];
      // Carve mutual connection
      connections[curr.r][curr.c] |= (1 << next.dir);
      connections[next.r][next.c] |= (1 << next.oppDir);

      curr = { r: next.r, c: next.c };
      path.push(curr);
      visitedInPath.add(`${curr.r},${curr.c}`);
    }

    // Add all nodes along this path to the network
    for (const p of path) {
      inNetwork.add(`${p.r},${p.c}`);
    }
    corePaths.push(path);
  }

  // 5. Connect remaining background cells or create secondary loops
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      if (connections[r][c] === 0 && rng() > 0.4) {
        // Connect to a random adjacent neighbor to avoid dead empty cells
        const validDirs = [];
        for (let d = 0; d < 4; d++) {
          const nr = r + DELTAS[d].dr;
          const nc = c + DELTAS[d].dc;
          if (nr >= 0 && nr < size && nc >= 0 && nc < size) {
            validDirs.push(d);
          }
        }
        if (validDirs.length >= 2) {
          const d1 = prngChoice(rng, validDirs);
          const opp1 = DELTAS[d1].oppDir;
          connections[r][c] |= (1 << d1);
          connections[r + DELTAS[d1].dr][c + DELTAS[d1].dc] |= (1 << opp1);

          // Add a second connection to make it a line or corner
          const otherDirs = validDirs.filter((d) => d !== d1);
          if (otherDirs.length > 0 && rng() > 0.3) {
            const d2 = prngChoice(rng, otherDirs);
            const opp2 = DELTAS[d2].oppDir;
            connections[r][c] |= (1 << d2);
            connections[r + DELTAS[d2].dr][c + DELTAS[d2].dc] |= (1 << opp2);
          }
        }
      }
    }
  }

  // 6. Map connections into concrete node types and solution orientations
  const solutionGrid = [];
  const playerGrid = [];
  let totalMinRotations = 0;

  for (let r = 0; r < size; r++) {
    const solRow = [];
    const playRow = [];

    for (let c = 0; c < size; c++) {
      const conn = connections[r][c];
      const isSource = r === sourcePos.r && c === sourcePos.c;
      const coreIdx = corePositions.findIndex((p) => p.r === r && p.c === c);
      const isCore = coreIdx !== -1;

      let nodeSpec = null;
      let solutionRot = 0;

      if (isSource) {
        // Find direction of connection
        const dir = getFirstActiveDir(conn) !== -1 ? getFirstActiveDir(conn) : DIR_S;
        // Base port is DIR_N (0); rotation needed = dir
        solutionRot = dir;
        nodeSpec = {
          id: `node-${r}-${c}`,
          type: 'source',
          basePorts: PORT_N,
          rotatable: true,
          energyType: 'plasma',
          power: 1,
        };
      } else if (isCore) {
        const dir = getFirstActiveDir(conn) !== -1 ? getFirstActiveDir(conn) : DIR_N;
        // Core base port is DIR_S (2)
        solutionRot = (dir + 2) % 4;

        // Check if difficulty warrants special required energy or power
        let reqType = 'plasma';
        let reqPower = 1;
        if (diff.specialNodes.includes('converter') && coreIdx === 1) {
          reqType = 'quantum';
        } else if (diff.specialNodes.includes('multiplier') && coreIdx === 2) {
          reqPower = 2;
        }

        nodeSpec = {
          id: `node-${r}-${c}`,
          type: 'core',
          basePorts: PORT_S,
          rotatable: true,
          requiredType: reqType,
          requiredPower: reqPower,
        };
      } else {
        // Map connected port mask to standard shape
        const shape = deriveNodeShape(conn);
        nodeSpec = {
          id: `node-${r}-${c}`,
          type: shape.type,
          basePorts: shape.basePorts,
          rotatable: shape.type !== 'blocker',
          targetType: shape.targetType,
          multiplier: shape.multiplier,
        };
        solutionRot = shape.solutionRot;
      }

      // Record solution node
      const solNode = {
        ...nodeSpec,
        rotation: solutionRot,
        solutionRotation: solutionRot,
        row: r,
        col: c,
      };
      solRow.push(solNode);

      // Scramble player node
      let playerRot = solutionRot;
      if (nodeSpec.rotatable) {
        const rotOffset = prngInt(rng, 1, 3); // 1, 2, or 3 turns away
        playerRot = (solutionRot + rotOffset) % 4;
        totalMinRotations += Math.min(rotOffset, 4 - rotOffset);
      }

      const playNode = {
        ...nodeSpec,
        rotation: playerRot,
        solutionRotation: solutionRot,
        row: r,
        col: c,
      };
      playRow.push(playNode);
    }

    solutionGrid.push(solRow);
    playerGrid.push(playRow);
  }

  // 7. Insert appropriate special nodes if enabled in this difficulty
  applySpecialNodesToPuzzles(solutionGrid, playerGrid, diff, rng, corePaths, corePositions);

  // 8. Verify the solution solves using the actual energy simulator!
  const solSim = simulateEnergyFlow(solutionGrid);
  if (!solSim.isWon) {
    return null; // Reject attempt if solution doesn't power 100% of cores
  }

  // 9. Verify the scrambled initial board is NOT already won
  const initialSim = simulateEnergyFlow(playerGrid);
  if (initialSim.isWon) {
    // Re-scramble one of the rotatable nodes
    for (let r = 0; r < size; r++) {
      for (let c = 0; c < size; c++) {
        if (playerGrid[r][c].rotatable) {
          playerGrid[r][c].rotation = (playerGrid[r][c].rotation + 1) % 4;
          break;
        }
      }
    }
  }

  return {
    initialGrid: playerGrid,
    solutionGrid,
    optimalMoves: Math.max(diff.minMoves, totalMinRotations),
    sourcePos,
    corePositions,
  };
}

/**
 * Derives standard conduit shape (straight, corner, t-junction, cross, blocker)
 * and the rotation required to produce the specified connection mask.
 */
function deriveNodeShape(connMask) {
  const activeCount = countActiveBits(connMask);

  if (activeCount === 0) {
    return { type: 'blocker', basePorts: 0, solutionRot: 0 };
  }

  if (activeCount === 1) {
    // Dead-end: represent as straight or corner with 1 active port
    const d = getFirstActiveDir(connMask);
    return {
      type: 'corner',
      basePorts: PORT_N | PORT_E,
      solutionRot: d,
    };
  }

  if (activeCount === 2) {
    // Check if opposite (straight) or adjacent (corner)
    const isOpposite = (connMask === (PORT_N | PORT_S)) || (connMask === (PORT_E | PORT_W));
    if (isOpposite) {
      const rot = connMask === (PORT_N | PORT_S) ? 0 : 1;
      return {
        type: 'straight',
        basePorts: PORT_N | PORT_S,
        solutionRot: rot,
      };
    } else {
      // Corner: find rotation that matches
      for (let r = 0; r < 4; r++) {
        if (rotatePortMask(PORT_N | PORT_E, r) === connMask) {
          return {
            type: 'corner',
            basePorts: PORT_N | PORT_E,
            solutionRot: r,
          };
        }
      }
      return { type: 'corner', basePorts: PORT_N | PORT_E, solutionRot: 0 };
    }
  }

  if (activeCount === 3) {
    // T-junction: find rotation
    for (let r = 0; r < 4; r++) {
      if (rotatePortMask(PORT_N | PORT_E | PORT_S, r) === connMask) {
        return {
          type: 't-junction',
          basePorts: PORT_N | PORT_E | PORT_S,
          solutionRot: r,
        };
      }
    }
    return { type: 't-junction', basePorts: PORT_N | PORT_E | PORT_S, solutionRot: 0 };
  }

  // 4 connections
  return {
    type: 'cross',
    basePorts: ALL_PORTS,
    solutionRot: 0,
  };
}

/**
 * Inserts special mechanics (Converter, Multiplier, Splitter) along the solution paths.
 */
function applySpecialNodesToPuzzles(solGrid, playGrid, diff, rng, corePaths = [], corePositions = []) {
  if (diff.specialNodes.includes('converter') && corePaths.length > 1) {
    // Find node along the path feeding core 1 (which requires quantum)
    const path1 = corePaths[1] || [];
    for (let i = 1; i < path1.length; i++) {
      const p = path1[i];
      const solNode = solGrid[p.r]?.[p.c];
      if (solNode && (solNode.type === 'straight' || solNode.type === 'corner')) {
        solNode.type = 'converter';
        solNode.targetType = 'quantum';
        playGrid[p.r][p.c].type = 'converter';
        playGrid[p.r][p.c].targetType = 'quantum';
        break;
      }
    }
  }

  if (diff.specialNodes.includes('multiplier') && corePaths.length > 2) {
    // Find node along the path feeding core 2 (which requires 2x power)
    const path2 = corePaths[2] || [];
    for (let i = 1; i < path2.length; i++) {
      const p = path2[i];
      const solNode = solGrid[p.r]?.[p.c];
      if (solNode && solNode.type !== 'converter' && (solNode.type === 'straight' || solNode.type === 'corner')) {
        solNode.type = 'multiplier';
        solNode.multiplier = 2;
        playGrid[p.r][p.c].type = 'multiplier';
        playGrid[p.r][p.c].multiplier = 2;
        break;
      }
    }
  }
}

/**
 * Fallback generator providing a rock-solid deterministic puzzle
 * if procedural randomized generation exceeds attempts.
 */
function generateFallbackPuzzle(seed, difficultyId, size) {
  const diff = DIFFICULTY_PRESETS[difficultyId] || DIFFICULTY_PRESETS.easy;
  const solGrid = [];
  const playGrid = [];
  let optimalMoves = 0;

  for (let r = 0; r < size; r++) {
    const sRow = [];
    const pRow = [];

    for (let c = 0; c < size; c++) {
      let node = null;
      let solRot = 0;

      if (r === 0 && c === 0) {
        node = {
          id: `node-${r}-${c}`,
          type: 'source',
          basePorts: PORT_N,
          rotatable: true,
          energyType: 'plasma',
          power: 1,
        };
        solRot = DIR_E; // Points East
      } else if (r === size - 1 && c === size - 1) {
        node = {
          id: `node-${r}-${c}`,
          type: 'core',
          basePorts: PORT_S,
          rotatable: true,
          requiredType: 'plasma',
          requiredPower: 1,
        };
        solRot = (DIR_N + 2) % 4; // Receives from North
      } else if (r === 0 && c < size - 1) {
        // Top row straight conduit
        node = {
          id: `node-${r}-${c}`,
          type: 'straight',
          basePorts: PORT_N | PORT_S,
          rotatable: true,
        };
        solRot = 1; // E-W
      } else if (r === 0 && c === size - 1) {
        // Top right corner connecting West and South
        node = {
          id: `node-${r}-${c}`,
          type: 'corner',
          basePorts: PORT_N | PORT_E,
          rotatable: true,
        };
        solRot = 2; // South & West (4 | 8 = 12)
      } else if (c === size - 1 && r < size - 1) {
        // Right column straight conduit
        node = {
          id: `node-${r}-${c}`,
          type: 'straight',
          basePorts: PORT_N | PORT_S,
          rotatable: true,
        };
        solRot = 0; // N-S
      } else {
        // Ambient background node
        node = {
          id: `node-${r}-${c}`,
          type: (r + c) % 2 === 0 ? 'straight' : 'corner',
          basePorts: (r + c) % 2 === 0 ? (PORT_N | PORT_S) : (PORT_N | PORT_E),
          rotatable: true,
        };
        solRot = (r + c) % 4;
      }

      const solNode = {
        ...node,
        rotation: solRot,
        solutionRotation: solRot,
        row: r,
        col: c,
      };
      sRow.push(solNode);

      const rotOffset = node.rotatable ? ((r * 3 + c + 1) % 3) + 1 : 0;
      const playRot = (solRot + rotOffset) % 4;
      if (node.rotatable) {
        optimalMoves += Math.min(rotOffset, 4 - rotOffset);
      }

      const playNode = {
        ...node,
        rotation: playRot,
        solutionRotation: solRot,
        row: r,
        col: c,
      };
      pRow.push(playNode);
    }

    solGrid.push(sRow);
    playGrid.push(pRow);
  }

  return {
    initialGrid: playGrid,
    solutionGrid: solGrid,
    optimalMoves: Math.max(diff.minMoves, optimalMoves),
    sourcePos: { r: 0, c: 0 },
    corePositions: [{ r: size - 1, c: size - 1 }],
    seed: String(seed),
    difficulty: difficultyId,
    size,
  };
}

// =====================================================
// HELPER UTILITIES
// =====================================================

function countActiveBits(mask) {
  let count = 0;
  for (let i = 0; i < 4; i++) {
    if (mask & (1 << i)) count++;
  }
  return count;
}

function getFirstActiveDir(mask) {
  for (let i = 0; i < 4; i++) {
    if (mask & (1 << i)) return i;
  }
  return -1;
}

/**
 * Calculates optimal move count between current board state and solution.
 */
export function calculateRemainingOptimalMoves(currentGrid, solutionGrid) {
  let remaining = 0;
  const rows = currentGrid.length;
  const cols = currentGrid[0].length;

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const cur = currentGrid[r][c];
      const sol = solutionGrid[r][c];
      if (cur.rotatable !== false) {
        const diff = ((sol.rotation - cur.rotation) % 4 + 4) % 4;
        remaining += Math.min(diff, 4 - diff);
      }
    }
  }
  return remaining;
}
