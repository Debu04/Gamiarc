/**
 * GamiArc: Prism – Color Fusion
 * Configurable Colour & Fusion Recipe System
 *
 * Pure data & lookup helpers — zero UI dependencies.
 */

export const BOARD_SIZE = 7;

export const COLORS = {
  red: {
    id: 'red',
    name: 'Ruby Red',
    short: 'R',
    tier: 1,
    hex: '#f43f5e',
    light: '#fda4af',
    dark: '#be123c',
    glow: 'rgba(244, 63, 94, 0.55)',
    gradient: 'linear-gradient(135deg, #fb7185 0%, #e11d48 100%)',
  },
  yellow: {
    id: 'yellow',
    name: 'Solar Yellow',
    short: 'Y',
    tier: 1,
    hex: '#facc15',
    light: '#fef08a',
    dark: '#ca8a04',
    glow: 'rgba(250, 204, 21, 0.55)',
    gradient: 'linear-gradient(135deg, #fde047 0%, #eab308 100%)',
  },
  blue: {
    id: 'blue',
    name: 'Cobalt Blue',
    short: 'B',
    tier: 1,
    hex: '#3b82f6',
    light: '#93c5fd',
    dark: '#1d4ed8',
    glow: 'rgba(59, 130, 246, 0.55)',
    gradient: 'linear-gradient(135deg, #60a5fa 0%, #2563eb 100%)',
  },
  orange: {
    id: 'orange',
    name: 'Amber Orange',
    short: 'O',
    tier: 2,
    hex: '#f97316',
    light: '#fdba74',
    dark: '#c2410c',
    glow: 'rgba(249, 115, 22, 0.6)',
    gradient: 'linear-gradient(135deg, #fb923c 0%, #ea580c 100%)',
  },
  green: {
    id: 'green',
    name: 'Emerald Green',
    short: 'G',
    tier: 2,
    hex: '#22c55e',
    light: '#86efac',
    dark: '#15803d',
    glow: 'rgba(34, 197, 94, 0.6)',
    gradient: 'linear-gradient(135deg, #4ade80 0%, #16a34a 100%)',
  },
  violet: {
    id: 'violet',
    name: 'Prism Violet',
    short: 'V',
    tier: 2,
    hex: '#a855f7',
    light: '#d8b4fe',
    dark: '#7e22ce',
    glow: 'rgba(168, 85, 247, 0.6)',
    gradient: 'linear-gradient(135deg, #c084fc 0%, #9333ea 100%)',
  },
  teal: {
    id: 'teal',
    name: 'Aether Teal',
    short: 'T',
    tier: 3,
    hex: '#14b8a6',
    light: '#5eead4',
    dark: '#0f766e',
    glow: 'rgba(20, 184, 166, 0.65)',
    gradient: 'linear-gradient(135deg, #2dd4bf 0%, #0d9488 100%)',
  },
  magenta: {
    id: 'magenta',
    name: 'Nova Magenta',
    short: 'M',
    tier: 3,
    hex: '#ec4899',
    light: '#f9a8d4',
    dark: '#be185d',
    glow: 'rgba(236, 72, 153, 0.65)',
    gradient: 'linear-gradient(135deg, #f472b6 0%, #db2777 100%)',
  },
  gold: {
    id: 'gold',
    name: 'Radiant Gold',
    short: 'Au',
    tier: 3,
    hex: '#fbbf24',
    light: '#fde68a',
    dark: '#b45309',
    glow: 'rgba(251, 191, 36, 0.7)',
    gradient: 'linear-gradient(135deg, #fcd34d 0%, #d97706 100%)',
  },
};

export const PRIMARY_COLORS = ['red', 'yellow', 'blue'];
export const SECONDARY_COLORS = ['orange', 'green', 'violet'];
export const PRISMATIC_COLORS = ['teal', 'magenta', 'gold'];

/**
 * Configurable fusion recipe table.
 * Order-independent pairs: a + b === b + a.
 */
export const FUSION_RECIPES = [
  // Core Primary -> Secondary
  { a: 'red', b: 'yellow', result: 'orange', points: 120, tier: 1 },
  { a: 'yellow', b: 'blue', result: 'green', points: 120, tier: 1 },
  { a: 'blue', b: 'red', result: 'violet', points: 120, tier: 1 },

  // Advanced Secondary -> Prismatic Tier 3
  { a: 'green', b: 'blue', result: 'teal', points: 240, tier: 2 },
  { a: 'violet', b: 'red', result: 'magenta', points: 240, tier: 2 },
  { a: 'orange', b: 'yellow', result: 'gold', points: 240, tier: 2 },
];

/**
 * Wildcard deterministic morph map when paired with a coloured tile.
 * Adopts the compatible partner needed to elevate the tile to its next hue.
 */
export const WILDCARD_FUSION_MAP = {
  red: { adopted: 'yellow', result: 'orange', points: 150 },
  yellow: { adopted: 'blue', result: 'green', points: 150 },
  blue: { adopted: 'red', result: 'violet', points: 150 },
  orange: { adopted: 'yellow', result: 'gold', points: 260 },
  green: { adopted: 'blue', result: 'teal', points: 260 },
  violet: { adopted: 'red', result: 'magenta', points: 260 },
  teal: { adopted: 'teal', result: 'teal', points: 220 },
  magenta: { adopted: 'magenta', result: 'magenta', points: 220 },
  gold: { adopted: 'gold', result: 'gold', points: 220 },
};

/**
 * Split Prism deterministic output map based on the fusion partner's colour.
 */
export const SPLIT_PRISM_MAP = {
  red: { result: 'violet', points: 160 },
  yellow: { result: 'orange', points: 160 },
  blue: { result: 'green', points: 160 },
  orange: { result: 'gold', points: 260 },
  green: { result: 'teal', points: 260 },
  violet: { result: 'magenta', points: 260 },
};

const recipeLookup = new Map();
for (const r of FUSION_RECIPES) {
  recipeLookup.set(`${r.a}+${r.b}`, r);
  recipeLookup.set(`${r.b}+${r.a}`, r);
}

/**
 * Looks up a standard colour-to-colour fusion recipe.
 * @param {string} colorA
 * @param {string} colorB
 * @returns {{ a: string, b: string, result: string, points: number, tier: number } | null}
 */
export function getColorRecipe(colorA, colorB) {
  if (!colorA || !colorB) return null;
  return recipeLookup.get(`${colorA}+${colorB}`) || null;
}
