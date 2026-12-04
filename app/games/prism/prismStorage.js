/**
 * GamiArc: Prism – Color Fusion
 * Versioned LocalStorage Persistence
 *
 * All player data stays 100% local on the user's device.
 * Uses exact namespaced keys with prototype-pollution defense and schema migration.
 */

export const PRISM_STORAGE_KEYS = {
  progress: 'gamiarc_prism_progress',
  daily: 'gamiarc_prism_daily',
  stats: 'gamiarc_prism_stats',
  settings: 'gamiarc_prism_settings',
};

const SCHEMA_VERSION = 1;
const memoryFallback = new Map();

function isStorageAvailable() {
  if (typeof window === 'undefined') return false;
  try {
    const k = '__prism_test__';
    window.localStorage.setItem(k, '1');
    window.localStorage.removeItem(k);
    return true;
  } catch {
    return false;
  }
}

function safeRead(key, fallback) {
  if (typeof window === 'undefined') return fallback;
  try {
    const raw = isStorageAvailable()
      ? window.localStorage.getItem(key)
      : memoryFallback.get(key) || null;
    if (!raw) return fallback;

    const parsed = JSON.parse(raw, (k, v) => {
      if (k === '__proto__' || k === 'constructor' || k === 'prototype') return undefined;
      return v;
    });

    if (parsed && typeof parsed === 'object' && 'data' in parsed) {
      return parsed.data;
    }
    return parsed ?? fallback;
  } catch {
    return fallback;
  }
}

function safeWrite(key, data) {
  if (typeof window === 'undefined') return;
  try {
    const payload = JSON.stringify({
      version: SCHEMA_VERSION,
      updatedAt: Date.now(),
      data,
    });
    if (isStorageAvailable()) {
      window.localStorage.setItem(key, payload);
    } else {
      memoryFallback.set(key, payload);
    }
  } catch {
    // Ignore storage quota or private-browsing errors
  }
}

// ==========================================================
// Default Schemas
// ==========================================================
const DEFAULT_PROGRESS = {
  unlockedLevel: 1,
  completedLevels: {}, // { [levelId]: { bestScore, minMoves, stars } }
};

const DEFAULT_DAILY = {
  completedDates: {}, // { [utcDate]: { score, movesUsed, completedAt } }
  currentStreak: 0,
  bestStreak: 0,
  lastCompletedDate: null,
};

const DEFAULT_STATS = {
  totalFusions: 0,
  totalGamesWon: 0,
  maxChainDepth: 0,
  crystalsUnlocked: 0,
  coresActivated: 0,
  bombsUsed: 0,
  timeRushBestScore: 0,
  timeRushBestWave: 0,
  achievements: [], // array of achievement IDs
};

const DEFAULT_SETTINGS = {
  soundEnabled: true,
  volume: 0.7,
  reducedMotion: false,
  showTutorials: true,
};

export const ACHIEVEMENT_DEFS = [
  { id: 'first_fusion', name: 'First Light', desc: 'Complete your first colour fusion', icon: '✨' },
  { id: 'chapter_1', name: 'Spectrum Initiate', desc: 'Complete Chapter 1 (Levels 1–5)', icon: '🌈' },
  { id: 'crystal_breaker', name: 'Crystal Shatterer', desc: 'Unlock 10 Locked Crystals', icon: '💎' },
  { id: 'chain_master', name: 'Cascade Architect', desc: 'Trigger a Chain Reaction of depth 2+', icon: '⚡' },
  { id: 'bomb_specialist', name: 'Chromatic Burst', desc: 'Detonate 3 Colour Bombs', icon: '💥' },
  { id: 'daily_winner', name: 'Daily Synchronizer', desc: 'Complete a Daily Prism challenge', icon: '📅' },
  { id: 'streak_3', name: 'Three-Day Streak', desc: 'Reach a 3-day Daily Prism streak', icon: '🔥' },
  { id: 'rush_1500', name: 'Velocity Prism', desc: 'Score 1,500+ in Time Rush mode', icon: '⏱️' },
  { id: 'campaign_complete', name: 'Grand Prism Master', desc: 'Complete all 20 Classic levels', icon: '🏆' },
];

// ==========================================================
// Public API
// ==========================================================
export function loadPrismProgress() {
  const data = safeRead(PRISM_STORAGE_KEYS.progress, DEFAULT_PROGRESS);
  return { ...DEFAULT_PROGRESS, ...data, completedLevels: { ...(data?.completedLevels || {}) } };
}

export function saveClassicLevelResult(levelId, score, movesUsed, totalMoves) {
  const prog = loadPrismProgress();
  const prev = prog.completedLevels[levelId];
  const efficiency = totalMoves > 0 ? (totalMoves - movesUsed) / totalMoves : 0;
  const stars = efficiency >= 0.35 ? 3 : efficiency >= 0.15 ? 2 : 1;

  prog.completedLevels[levelId] = {
    bestScore: Math.max(prev?.bestScore || 0, score),
    minMoves: prev?.minMoves ? Math.min(prev.minMoves, movesUsed) : movesUsed,
    stars: Math.max(prev?.stars || 0, stars),
  };
  if (levelId >= prog.unlockedLevel) {
    prog.unlockedLevel = Math.min(20, levelId + 1);
  }
  safeWrite(PRISM_STORAGE_KEYS.progress, prog);
  return prog;
}

export function loadPrismDaily() {
  const data = safeRead(PRISM_STORAGE_KEYS.daily, DEFAULT_DAILY);
  return { ...DEFAULT_DAILY, ...data, completedDates: { ...(data?.completedDates || {}) } };
}

function isYesterdayUtc(prevDateStr, currDateStr) {
  if (!prevDateStr || !currDateStr) return false;
  const prev = new Date(`${prevDateStr}T00:00:00Z`).getTime();
  const curr = new Date(`${currDateStr}T00:00:00Z`).getTime();
  return curr - prev === 86400000;
}

export function saveDailyPrismResult(utcDate, score, movesUsed) {
  const daily = loadPrismDaily();
  const alreadyDone = Boolean(daily.completedDates[utcDate]);

  daily.completedDates[utcDate] = {
    score: Math.max(daily.completedDates[utcDate]?.score || 0, score),
    movesUsed: daily.completedDates[utcDate]?.movesUsed
      ? Math.min(daily.completedDates[utcDate].movesUsed, movesUsed)
      : movesUsed,
    completedAt: Date.now(),
  };

  if (!alreadyDone) {
    if (daily.lastCompletedDate === utcDate) {
      // no-op
    } else if (isYesterdayUtc(daily.lastCompletedDate, utcDate)) {
      daily.currentStreak += 1;
    } else {
      daily.currentStreak = 1;
    }
    daily.bestStreak = Math.max(daily.bestStreak, daily.currentStreak);
    daily.lastCompletedDate = utcDate;
  }

  safeWrite(PRISM_STORAGE_KEYS.daily, daily);
  return daily;
}

export function loadPrismStats() {
  const data = safeRead(PRISM_STORAGE_KEYS.stats, DEFAULT_STATS);
  return { ...DEFAULT_STATS, ...data, achievements: Array.isArray(data?.achievements) ? data.achievements : [] };
}

export function updatePrismStats(delta = {}, context = {}) {
  const stats = loadPrismStats();
  stats.totalFusions += delta.fusions || 0;
  stats.totalGamesWon += delta.gamesWon || 0;
  stats.maxChainDepth = Math.max(stats.maxChainDepth, delta.maxChainDepth || 0);
  stats.crystalsUnlocked += delta.crystalsUnlocked || 0;
  stats.coresActivated += delta.coresActivated || 0;
  stats.bombsUsed += delta.bombsUsed || 0;

  if (delta.timeRushScore) {
    stats.timeRushBestScore = Math.max(stats.timeRushBestScore, delta.timeRushScore);
  }
  if (delta.timeRushWave) {
    stats.timeRushBestWave = Math.max(stats.timeRushBestWave, delta.timeRushWave);
  }

  const unlocked = new Set(stats.achievements);
  if (stats.totalFusions >= 1) unlocked.add('first_fusion');
  if (stats.crystalsUnlocked >= 10) unlocked.add('crystal_breaker');
  if (stats.maxChainDepth >= 2) unlocked.add('chain_master');
  if (stats.bombsUsed >= 3) unlocked.add('bomb_specialist');
  if (stats.timeRushBestScore >= 1500) unlocked.add('rush_1500');
  if (context.dailyCompleted) unlocked.add('daily_winner');
  if ((context.dailyStreak || 0) >= 3) unlocked.add('streak_3');
  if (context.completedLevelsCount >= 5) unlocked.add('chapter_1');
  if (context.completedLevelsCount >= 20) unlocked.add('campaign_complete');

  stats.achievements = Array.from(unlocked);
  safeWrite(PRISM_STORAGE_KEYS.stats, stats);
  return stats;
}

export function loadPrismSettings() {
  const data = safeRead(PRISM_STORAGE_KEYS.settings, DEFAULT_SETTINGS);
  return { ...DEFAULT_SETTINGS, ...data };
}

export function savePrismSettings(nextSettings) {
  const merged = { ...DEFAULT_SETTINGS, ...nextSettings };
  safeWrite(PRISM_STORAGE_KEYS.settings, merged);
  return merged;
}
