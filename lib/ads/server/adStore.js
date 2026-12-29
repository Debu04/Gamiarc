import { loadSqlAds, saveSqlAds } from './sqlAds.mjs';
import fs from 'fs';
import path from 'path';
import { AD_CONFIG, AD_MODES } from '../adConfig.js';
import { getAllGamePlacements, getRegisteredGames } from '../adPlacementRegistry.js';

const DATA_DIR =
  process.env.GAMIARC_AD_DATA_DIR ||
  path.join(process.cwd(), '.gamiarc-data');
const DB_FILE = path.join(DATA_DIR, 'ads-db.json');

const HOUSE_AD_DEFAULTS = {
  ludo: {
    accentColor: '#06b6d4',
    title: 'GamiArc Arcade',
    subtitle: 'Instant browser games. Zero downloads.',
    ctaText: 'Browse Games',
    destinationUrl: '/games',
    altText: 'GamiArc Arcade — Instant browser games',
    imageUrl: '',
  },
  sudoku: {
    accentColor: '#3b82f6',
    title: 'Daily Brain Training',
    subtitle: 'Challenge yourself with Nexus & Prism.',
    ctaText: 'Play Puzzles',
    destinationUrl: '/games/nexus',
    altText: 'Daily Brain Training — Nexus & Prism',
    imageUrl: '',
  },
  'tic-tac-toe': {
    accentColor: '#818cf8',
    title: 'More Strategy Hits',
    subtitle: 'Try 1–8 player Neon Ludo free.',
    ctaText: 'Play Ludo',
    destinationUrl: '/games/ludo',
    altText: 'Play 1-8 player Neon Ludo free',
    imageUrl: '',
  },
  nexus: {
    accentColor: '#00f0ff',
    title: 'Shift Gravity Next',
    subtitle: '48 physics chambers await you.',
    ctaText: 'Play Now',
    destinationUrl: '/games/gravity-shift',
    altText: 'Gravity Shift — 48 physics chambers',
    imageUrl: '',
  },
  'gravity-shift': {
    accentColor: '#00e5ff',
    title: 'Fuse the Spectrum',
    subtitle: 'Try Prism Color Fusion on GamiArc.',
    ctaText: 'Play Prism',
    destinationUrl: '/games/prism',
    altText: 'Prism Color Fusion on GamiArc',
    imageUrl: '',
  },
  prism: {
    accentColor: '#a855f7',
    title: 'Zen Sudoku Daily',
    subtitle: '5 difficulty tiers. 100% free.',
    ctaText: 'Play Sudoku',
    destinationUrl: '/games/sudoku',
    altText: 'Zen Sudoku Daily — 5 difficulty tiers',
    imageUrl: '',
  },
};

function buildDefaultPlacementConfig(pl) {
  return {
    placementId: pl.placementId,
    gameId: pl.gameId,
    slotKey: pl.slotKey,
    enabled: pl.slotEnabled,
    source: 'none', // 'none' | 'direct' | 'code' | 'network'
    providerId: 'none',
    providerUnitId: '',
    directCampaignId: '',
    customBanner: null,
    customCode: null,
    priorityOrder: ['direct', 'network', 'secondary', 'none'],
    fallback: pl.fallback || 'none',
  };
}

function createInitialDb() {
  const games = {};
  for (const g of getRegisteredGames(AD_CONFIG)) {
    games[g.gameId] = { enabled: g.status === 'published' };
  }
  const placementConfigs = {};
  for (const pl of getAllGamePlacements(AD_CONFIG)) {
    const published = games[pl.gameId]?.enabled;
    const banner = published && HOUSE_AD_DEFAULTS[pl.gameId];
    placementConfigs[pl.placementId] = {
      ...buildDefaultPlacementConfig(pl),
      enabled: Boolean(published && pl.slotEnabled),
      source: banner ? 'direct' : 'none',
      directCampaignId: '',
      customBanner: banner ? { ...banner } : null,
      customCode: null,
    };
  }

  return {
    schemaVersion: 5,
    settings: {
      globalMode: AD_MODES.ENABLED,
      activeProvider: 'direct',
      providerPriority: ['direct', 'adsense', 'gam'],
      newGameDefaultEnabled: false,
      reportingCurrency: 'INR',
      reportingTimezone: 'Asia/Kolkata',
      dataRetentionDays: 365,
      minGameSeparationPx: AD_CONFIG.safety.minGameSeparationPx,
      desktopRailMinPx: AD_CONFIG.breakpoints.desktopRailMin,
      consent: { ...AD_CONFIG.consent },
      adsensePublisherId: '',
      adsenseResponsive: true,
    },
    providers: {
      adsense: {
        publisherId: '',
        responsive: true,
        deliveryConfigured: false,
      },
      gam: {
        networkCode: '',
        deliveryConfigured: false,
      },
    },
    games,
    placementConfigs,
    advertisers: [], creatives: [], campaigns: [], events: [],
    providerImports: [], auditLog: [],
  };
}

function upgradeStore(db) {
  const demoIds = new Set((db.campaigns || []).filter(c => c.isDemo).map(c => c.id));
  for (const key of ['advertisers', 'creatives', 'campaigns', 'events', 'providerImports', 'auditLog']) {
    db[key] = (db[key] || []).filter(row => !row.isDemo && row.action !== 'demo.seed');
  }
  for (const slot of Object.values(db.placementConfigs || {})) {
    if (demoIds.has(slot.directCampaignId)) slot.directCampaignId = '';
  }
  if (db.settings.globalMode === AD_MODES.TEMPORARY) db.settings.globalMode = AD_MODES.ENABLED;
  delete db.isDemoModeData;
  db.schemaVersion = 5;
}

// Only the serving path receives this snapshot. Writes and signing stay live.
let snapshot;
// Next can bundle routes separately. Share the short serving cache in this worker
// so a placement edit invalidates both delivery and tracking immediately.
const snapshotKey = Symbol.for('gamiarc.ads.sql.snapshot');
export async function servingSnapshot() {
  if (process.env.ADMIN_MYSQL_URL) {
    if (!globalThis[snapshotKey] || globalThis[snapshotKey].until <= Date.now()) {
      globalThis[snapshotKey] = { until: Date.now() + 2000, data: loadSqlAds(createInitialDb(), true) };
    }
    return globalThis[snapshotKey].data;
  }
  const stat = fs.statSync(DB_FILE, { throwIfNoEntry: false });
  const revision = stat && [stat.ino, stat.mtimeMs, stat.size].join(':');
  if (revision && snapshot?.revision === revision) return snapshot.data;
  const data = readAdDb();
  snapshot = { revision, data };
  return data;
}

export function readAdDb(reports = false) {
    if (process.env.ADMIN_MYSQL_URL) return loadSqlAds(createInitialDb(), false, reports);
    if (!fs.existsSync(DB_FILE)) return writeAdDb(createInitialDb());
    const parsed = JSON.parse(fs.readFileSync(DB_FILE, 'utf8'));
    let dirty = false;
    if (!parsed.games) { parsed.games = {}; dirty = true; }
    if (!parsed.placementConfigs) { parsed.placementConfigs = {}; dirty = true; }
    if (!parsed.advertisers) { parsed.advertisers = []; dirty = true; }
    if (!parsed.providers) {
      parsed.providers = {
        adsense: {
          publisherId: parsed.settings?.adsensePublisherId || '',
          responsive: true,
          deliveryConfigured: Boolean(parsed.settings?.adsensePublisherId),
        },
        gam: { networkCode: '', deliveryConfigured: false },
      };
      dirty = true;
    }

    for (const g of getRegisteredGames(AD_CONFIG)) {
      if (!parsed.games[g.gameId]) {
        parsed.games[g.gameId] = {
          enabled: Boolean(parsed.settings?.newGameDefaultEnabled),
        };
        dirty = true;
      }
    }

    for (const pl of getAllGamePlacements(AD_CONFIG)) {
      if (!parsed.placementConfigs[pl.placementId]) {
        parsed.placementConfigs[pl.placementId] = {
          ...buildDefaultPlacementConfig(pl),
          enabled: Boolean(parsed.settings?.newGameDefaultEnabled),
        };
        dirty = true;
      }
    }

    if ((parsed.schemaVersion || 1) < 5 || parsed.isDemoModeData) {
      upgradeStore(parsed);
      dirty = true;
    }
    if (dirty) writeAdDb(parsed);
    return parsed;
}

export function writeAdDb(nextDb) {
  if (process.env.ADMIN_MYSQL_URL) return saveSqlAds(nextDb).then(db => {
    globalThis[snapshotKey] = undefined;
    return db;
  });
  fs.mkdirSync(DATA_DIR, { recursive: true, mode: 0o700 });
  const tmpFile = DB_FILE + '.' + process.pid + '.tmp';
  fs.writeFileSync(tmpFile, JSON.stringify(nextDb, null, 2), { encoding: 'utf8', mode: 0o600 });
  fs.renameSync(tmpFile, DB_FILE);
  snapshot = undefined;
  return nextDb;
}

export function appendAuditLog(db, { actor = 'admin', action, target, details = '' }) {
  const entry = {
    id: `aud_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    timestamp: new Date().toISOString(),
    actor,
    action,
    target,
    details,
  };
  db.auditLog = [entry, ...(db.auditLog || [])].slice(0, 200);
  return entry;
}
