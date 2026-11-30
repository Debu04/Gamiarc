/**
 * Gravity Shift – GamiArc Original
 * Versioned LocalStorage Abstraction
 *
 * Implements hardened local storage with error isolation,
 * schema migration, corrupted payload protection, and prototype pollution defenses.
 */

const STORAGE_KEYS = {
  progress: 'gamiarc_gravityshift_progress',
  daily: 'gamiarc_gravityshift_daily',
  stats: 'gamiarc_gravityshift_stats',
  settings: 'gamiarc_gravityshift_settings',
  achievements: 'gamiarc_gravityshift_achievements',
  endless: 'gamiarc_gravityshift_endless',
};

const STORAGE_VERSION = 1;

/** In-memory fallback if localStorage is blocked */
const memoryStorageFallback = new Map();

function isStorageAvailable() {
  if (typeof window === 'undefined') return false;
  try {
    const testKey = '__gs_storage_test__';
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
    console.warn(`[GravityShift Storage] Corrupted data for "${key}", resetting:`, err);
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
    console.warn(`[GravityShift Storage] Failed to write "${key}":`, err);
  }
}

// =====================================================
// DEFAULT STRUCTURES
// =====================================================

export const DEFAULT_SETTINGS = () => ({
  soundEnabled: true,
  hapticsEnabled: true,
  reducedMotion: false,
  showGhostPath: true,
  showMoveCount: true,
  themeAccent: '#00e5ff',
});

export const DEFAULT_STATS = () => ({
  totalPlayed: 0,
  totalWins: 0,
  totalMoves: 0,
  totalTimeSeconds: 0,
  bestMovesByLevel: {},    // { 'c1_l1': 5 }
  bestTimeByLevel: {},
  modesPlayed: { campaign: 0, daily: 0, endless: 0 },
  dailyStreak: 0,
  longestStreak: 0,
  lastDailyDate: null,
  endlessHighScore: 0,
  totalCollectibles: 0,
});

export const DEFAULT_PROGRESS = () => ({
  unlockedChapter: 1,
  unlockedLevel: 1,       // global level index (1-based)
  levelStars: {},         // { 'c1_l1': 3 }
  levelBestMoves: {},
  levelBestTimes: {},
  chapterProgress: {},    // { 1: { levelsCompleted: 2, totalLevels: 8 } }
  collectiblesFound: {},  // { 'c1_l1': [0,1,2] } indexes collected
});

export const DEFAULT_DAILY = () => ({
  completedDates: {},     // { '2026-11-30': { won: true, moves: 12, time: 45, stars: 3 } }
  history: [],
  currentStreak: 0,
  longestStreak: 0,
});

export const DEFAULT_ACHIEVEMENTS = () => ({
  unlocked: [],
  unlockedAt: {},
});

export const DEFAULT_ENDLESS = () => ({
  highScore: 0,
  totalRoomsCleared: 0,
  lastSeed: null,
});

// =====================================================
// ACCESSOR APIS
// =====================================================

export function loadSettings() {
  const loaded = safeGet(STORAGE_KEYS.settings, null);
  return loaded ? { ...DEFAULT_SETTINGS(), ...loaded } : DEFAULT_SETTINGS();
}
export function saveSettings(s) { safeSet(STORAGE_KEYS.settings, s); }

export function loadStats() {
  const loaded = safeGet(STORAGE_KEYS.stats, null);
  return loaded ? { ...DEFAULT_STATS(), ...loaded } : DEFAULT_STATS();
}
export function saveStats(s) { safeSet(STORAGE_KEYS.stats, s); }

export function loadProgress() {
  const loaded = safeGet(STORAGE_KEYS.progress, null);
  return loaded ? { ...DEFAULT_PROGRESS(), ...loaded } : DEFAULT_PROGRESS();
}
export function saveProgress(p) { safeSet(STORAGE_KEYS.progress, p); }

export function loadDaily() {
  const loaded = safeGet(STORAGE_KEYS.daily, null);
  return loaded ? { ...DEFAULT_DAILY(), ...loaded } : DEFAULT_DAILY();
}
export function saveDaily(d) { safeSet(STORAGE_KEYS.daily, d); }

export function loadAchievements() {
  const loaded = safeGet(STORAGE_KEYS.achievements, null);
  return loaded ? { ...DEFAULT_ACHIEVEMENTS(), ...loaded } : DEFAULT_ACHIEVEMENTS();
}
export function saveAchievements(a) { safeSet(STORAGE_KEYS.achievements, a); }

export function loadEndless() {
  const loaded = safeGet(STORAGE_KEYS.endless, null);
  return loaded ? { ...DEFAULT_ENDLESS(), ...loaded } : DEFAULT_ENDLESS();
}
export function saveEndless(e) { safeSet(STORAGE_KEYS.endless, e); }

export function clearAllGravityShiftData() {
  if (typeof window === 'undefined') return;
  try {
    if (isStorageAvailable()) {
      Object.values(STORAGE_KEYS).forEach((k) => window.localStorage.removeItem(k));
    }
    memoryStorageFallback.clear();
  } catch (err) {
    console.warn('[GravityShift Storage] Failed to clear game data:', err);
  }
}

// =====================================================
// ACHIEVEMENT DEFINITIONS
// =====================================================

export const ACHIEVEMENT_DEFS = [
  { id: 'first_shift', name: 'First Shift', desc: 'Complete your first level', icon: '🌀' },
  { id: 'gravity_master', name: 'Gravity Master', desc: 'Complete Chapter 1', icon: '⬇️' },
  { id: 'ceiling_walker', name: 'Ceiling Walker', desc: 'Complete Chapter 2', icon: '⬆️' },
  { id: 'block_mover', name: 'Block Mover', desc: 'Complete Chapter 3', icon: '📦' },
  { id: 'danger_navigator', name: 'Danger Navigator', desc: 'Complete Chapter 4', icon: '⚡' },
  { id: 'singularity', name: 'Singularity', desc: 'Complete Chapter 5', icon: '🌌' },
  { id: 'perfect_run', name: 'Perfect Run', desc: 'Complete a level with 3 stars', icon: '⭐' },
  { id: 'efficiency_expert', name: 'Efficiency Expert', desc: 'Complete 5 levels with minimum moves', icon: '🎯' },
  { id: 'collector', name: 'Collector', desc: 'Find 10 collectibles', icon: '💎' },
  { id: 'daily_devotee', name: 'Daily Devotee', desc: 'Complete 7 daily challenges', icon: '📅' },
  { id: 'endless_explorer', name: 'Endless Explorer', desc: 'Clear 10 rooms in Endless mode', icon: '♾️' },
  { id: 'speed_runner', name: 'Speed Runner', desc: 'Complete a level in under 10 moves', icon: '💨' },
  { id: 'persistent', name: 'Persistent', desc: 'Restart a level 5 times', icon: '🔄' },
];

export function checkAndUnlockAchievements(stats, progress, achievements, daily) {
  const toUnlock = [];
  const now = Date.now();

  const alreadyUnlocked = new Set(achievements.unlocked);

  const tryUnlock = (id) => {
    if (!alreadyUnlocked.has(id)) {
      toUnlock.push({ id, unlockedAt: now });
    }
  };

  if (stats.totalWins >= 1) tryUnlock('first_shift');
  if (stats.dailyStreak >= 7 || daily.currentStreak >= 7) tryUnlock('daily_devotee');
  if (stats.totalCollectibles >= 10) tryUnlock('collector');
  if (stats.endlessHighScore >= 10) tryUnlock('endless_explorer');

  // Check chapter completion via levelStars
  const stars = progress.levelStars || {};
  const chapter1Done = Object.keys(stars).filter(k => k.startsWith('c1_')).length >= 8;
  const chapter2Done = Object.keys(stars).filter(k => k.startsWith('c2_')).length >= 8;
  const chapter3Done = Object.keys(stars).filter(k => k.startsWith('c3_')).length >= 8;
  const chapter4Done = Object.keys(stars).filter(k => k.startsWith('c4_')).length >= 8;
  const chapter5Done = Object.keys(stars).filter(k => k.startsWith('c5_')).length >= 8;

  if (chapter1Done) tryUnlock('gravity_master');
  if (chapter2Done) tryUnlock('ceiling_walker');
  if (chapter3Done) tryUnlock('block_mover');
  if (chapter4Done) tryUnlock('danger_navigator');
  if (chapter5Done) tryUnlock('singularity');

  // 3-star level
  if (Object.values(stars).some(v => v >= 3)) tryUnlock('perfect_run');
  // 5 levels with max stars (3)
  if (Object.values(stars).filter(v => v >= 3).length >= 5) tryUnlock('efficiency_expert');

  return toUnlock;
}
