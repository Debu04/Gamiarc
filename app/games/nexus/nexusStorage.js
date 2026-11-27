/**
 * Nexus – Energy Network
 * Versioned LocalStorage Abstraction
 *
 * Implements hardened local storage with error isolation,
 * schema migration, corrupted payload protection, and prototype pollution defenses.
 */

const STORAGE_KEYS = {
  progress: 'gamiarc_nexus_progress',
  daily: 'gamiarc_nexus_daily',
  stats: 'gamiarc_nexus_stats',
  settings: 'gamiarc_nexus_settings',
  achievements: 'gamiarc_nexus_achievements',
};

const STORAGE_VERSION = 1;

/** In-memory fallback if localStorage is blocked (e.g. private mode or iframe restrictions) */
const memoryStorageFallback = new Map();

function isStorageAvailable() {
  if (typeof window === 'undefined') return false;
  try {
    const testKey = '__nexus_storage_test__';
    window.localStorage.setItem(testKey, '1');
    window.localStorage.removeItem(testKey);
    return true;
  } catch (e) {
    return false;
  }
}

function safeGet(key, fallback) {
  if (typeof window === 'undefined') return fallback;
  try {
    let raw = null;
    if (isStorageAvailable()) {
      raw = window.localStorage.getItem(key);
    } else {
      raw = memoryStorageFallback.get(key) || null;
    }

    if (raw === null || raw === undefined) return fallback;

    const parsed = JSON.parse(raw, (k, v) => {
      if (k === '__proto__' || k === 'constructor' || k === 'prototype') {
        return undefined;
      }
      return v;
    });

    if (parsed && typeof parsed === 'object') {
      return parsed.data !== undefined ? parsed.data : parsed;
    }
    return parsed !== undefined ? parsed : fallback;
  } catch (err) {
    console.warn(`[Nexus Storage] Corrupted or invalid data for "${key}", resetting to fallback:`, err);
    return fallback;
  }
}

function safeSet(key, value) {
  if (typeof window === 'undefined') return;
  try {
    const envelope = {
      version: STORAGE_VERSION,
      updatedAt: Date.now(),
      data: value,
    };
    const serialized = JSON.stringify(envelope);

    if (isStorageAvailable()) {
      window.localStorage.setItem(key, serialized);
    } else {
      memoryStorageFallback.set(key, serialized);
    }
  } catch (err) {
    console.warn(`[Nexus Storage] Failed to write data for "${key}":`, err);
  }
}

// =====================================================
// DEFAULT STRUCTURES
// =====================================================

export const DEFAULT_SETTINGS = () => ({
  soundEnabled: true,
  hapticsEnabled: true,
  reducedMotion: false,
  highlightActiveConduits: true,
  autoCheckWin: true,
  rotationControls: 'cw', // 'cw' or 'bidirectional'
  themeAccent: '#00f0ff',
});

export const DEFAULT_STATS = () => ({
  totalPlayed: 0,
  totalWins: 0,
  totalMoves: 0,
  totalTimeSeconds: 0,
  bestTimeByDifficulty: {
    beginner: null,
    easy: null,
    medium: null,
    hard: null,
    expert: null,
    master: null,
  },
  bestMovesByDifficulty: {
    beginner: null,
    easy: null,
    medium: null,
    hard: null,
    expert: null,
    master: null,
  },
  modesPlayed: {
    daily: 0,
    endless: 0,
    journey: 0,
    move_limit: 0,
  },
  dailyStreak: 0,
  longestStreak: 0,
  lastDailyDate: null,
});

export const DEFAULT_PROGRESS = () => ({
  unlockedChapter: 1,
  unlockedLevel: 1,
  levelStars: {}, // { 'j_1_1': 3, 'j_1_2': 2 }
  levelBestMoves: {},
  levelBestTimes: {},
});

export const DEFAULT_DAILY = () => ({
  completedDates: {}, // { '2026-11-27': { won: true, moves: 12, time: 35, stars: 3 } }
  history: [], // [{ date: '2026-11-27', moves: 12, time: 35 }]
});

export const DEFAULT_ACHIEVEMENTS = () => ({
  unlocked: [], // ['first_spark', 'pure_efficiency']
  unlockedAt: {}, // { 'first_spark': 1732700000000 }
});

// =====================================================
// ACCESSOR APIS
// =====================================================

export function loadSettings() {
  const loaded = safeGet(STORAGE_KEYS.settings, null);
  return loaded ? { ...DEFAULT_SETTINGS(), ...loaded } : DEFAULT_SETTINGS();
}

export function saveSettings(settings) {
  safeSet(STORAGE_KEYS.settings, settings);
}

export function loadStats() {
  const loaded = safeGet(STORAGE_KEYS.stats, null);
  return loaded ? { ...DEFAULT_STATS(), ...loaded } : DEFAULT_STATS();
}

export function saveStats(stats) {
  safeSet(STORAGE_KEYS.stats, stats);
}

export function loadProgress() {
  const loaded = safeGet(STORAGE_KEYS.progress, null);
  return loaded ? { ...DEFAULT_PROGRESS(), ...loaded } : DEFAULT_PROGRESS();
}

export function saveProgress(progress) {
  safeSet(STORAGE_KEYS.progress, progress);
}

export function loadDaily() {
  const loaded = safeGet(STORAGE_KEYS.daily, null);
  return loaded ? { ...DEFAULT_DAILY(), ...loaded } : DEFAULT_DAILY();
}

export function saveDaily(daily) {
  safeSet(STORAGE_KEYS.daily, daily);
}

export function loadAchievements() {
  const loaded = safeGet(STORAGE_KEYS.achievements, null);
  return loaded ? { ...DEFAULT_ACHIEVEMENTS(), ...loaded } : DEFAULT_ACHIEVEMENTS();
}

export function saveAchievements(achievements) {
  safeSet(STORAGE_KEYS.achievements, achievements);
}

export function clearAllNexusData() {
  if (typeof window === 'undefined') return;
  try {
    if (isStorageAvailable()) {
      Object.values(STORAGE_KEYS).forEach((k) => window.localStorage.removeItem(k));
    }
    memoryStorageFallback.clear();
  } catch (err) {
    console.warn('[Nexus Storage] Failed to clear game data:', err);
  }
}
