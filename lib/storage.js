/**
 * Gamiarc - Namespaced Browser Storage Abstraction
 * Ensures SSR safety and isolates per-game data in localStorage.
 * Hardened against prototype pollution, DOM clobbering, and unvalidated payloads.
 */

const STORAGE_PREFIX = 'gamiarc_game';
const FORBIDDEN_KEYS = new Set(['__proto__', 'constructor', 'prototype']);

export function getSafeStorage() {
  if (typeof window === 'undefined') return null;
  try {
    const storage = window.localStorage;
    if (!storage) return null;
    const testKey = '__gamiarc_test__';
    storage.setItem(testKey, '1');
    storage.removeItem(testKey);
    return storage;
  } catch (e) {
    return null;
  }
}

export function getStorageKey(gameId, key) {
  if (!gameId || !key) return null;
  const cleanId = String(gameId).trim().toLowerCase().replace(/[^a-z0-9_]/g, '_');
  const cleanKey = String(key).trim().toLowerCase().replace(/[^a-z0-9_]/g, '_');

  if (FORBIDDEN_KEYS.has(cleanId) || FORBIDDEN_KEYS.has(cleanKey)) {
    console.warn(`[Gamiarc Security] Blocked invalid storage key: ${gameId}/${key}`);
    return null;
  }

  return `${STORAGE_PREFIX}_${cleanId}_${cleanKey}`;
}

export function saveGameData(gameId, key, value) {
  const storage = getSafeStorage();
  if (!storage) return;
  try {
    const storageKey = getStorageKey(gameId, key);
    if (!storageKey) return;
    storage.setItem(storageKey, JSON.stringify(value));
  } catch (err) {
    console.warn(`[Gamiarc Storage] Failed to save data for ${gameId}/${key}:`, err);
  }
}

export function loadGameData(gameId, key, fallback = null) {
  const storage = getSafeStorage();
  if (!storage) return fallback;
  try {
    const storageKey = getStorageKey(gameId, key);
    if (!storageKey) return fallback;
    const item = storage.getItem(storageKey);
    if (item === null) return fallback;

    const parsed = JSON.parse(item, (k, v) => {
      if (k === '__proto__' || k === 'constructor') {
        return undefined;
      }
      return v;
    });

    return parsed !== undefined ? parsed : fallback;
  } catch (err) {
    console.warn(`[Gamiarc Storage] Failed to load data for ${gameId}/${key}:`, err);
    return fallback;
  }
}

export function clearGameData(gameId) {
  const storage = getSafeStorage();
  if (!storage) return;
  try {
    const cleanId = String(gameId).trim().toLowerCase().replace(/[^a-z0-9_]/g, '_');
    if (FORBIDDEN_KEYS.has(cleanId)) return;

    const prefix = `${STORAGE_PREFIX}_${cleanId}_`;
    const keysToRemove = [];
    for (let i = 0; i < storage.length; i++) {
      const k = storage.key(i);
      if (k && k.startsWith(prefix)) {
        keysToRemove.push(k);
      }
    }
    keysToRemove.forEach((k) => storage.removeItem(k));
  } catch (err) {
    console.warn(`[Gamiarc Storage] Failed to clear data for ${gameId}:`, err);
  }
}
