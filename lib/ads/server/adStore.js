import fs from 'fs';
import path from 'path';
import { AD_CONFIG, AD_MODES } from '../adConfig.js';
import { getAllGamePlacements, getRegisteredGames } from '../adPlacementRegistry.js';

const DATA_DIR =
  process.env.GAMIARC_AD_DATA_DIR ||
  path.join(process.cwd(), '.gamiarc-data');
const DB_FILE = path.join(DATA_DIR, 'ads-db.json');

function buildDefaultPlacementConfig(pl) {
  return {
    placementId: pl.placementId,
    gameId: pl.gameId,
    slotKey: pl.slotKey,
    enabled: pl.slotEnabled,
    source: 'none',
    providerId: 'none',
    providerUnitId: pl.providerUnitId || '',
    directCampaignId: '',
    priorityOrder: ['direct', 'network', 'secondary', 'none'],
    fallback: pl.fallback || 'none',
  };
}

function daysAgo(n) {
  return new Date(Date.now() - n * 86400000).toISOString().slice(0, 10);
}

function daysFromNow(n) {
  return new Date(Date.now() + n * 86400000).toISOString().slice(0, 10);
}

function createDemoSeedData() {
  const now = new Date().toISOString();

  const advertisers = [
    {
      id: 'adv_demo_gamiarc',
      name: 'GamiArc Arcade (House)',
      contactName: 'GamiArc Promo Team',
      contactEmail: 'ads@gamiarc.com',
      notes: 'Internal cross-promotion for GamiArc browser games.',
      status: 'active',
      isDemo: true,
      createdAt: now,
    },
    {
      id: 'adv_demo_novagear',
      name: 'NovaGear Peripherals',
      contactName: 'Rohan Mehta',
      contactEmail: 'rohan@novagear.example',
      notes: 'Demo sponsor for board & strategy games.',
      status: 'active',
      isDemo: true,
      createdAt: now,
    },
    {
      id: 'adv_demo_pixelpulse',
      name: 'PixelPulse Studio',
      contactName: 'Ananya Rao',
      contactEmail: 'ananya@pixelpulse.example',
      notes: 'Demo sponsor for puzzle & arcade titles.',
      status: 'active',
      isDemo: true,
      createdAt: now,
    },
  ];

  const creatives = [
    {
      id: 'crt_demo_ludo_rail',
      filename: 'gamiarc-arcade-rail-160x600.webp',
      advertiser: 'GamiArc Arcade (House)',
      format: 'webp',
      width: 160,
      height: 600,
      imageUrl: '/images/gamiarc-ludo-game-cover-by-ai-artz.webp',
      destinationUrl: '/games',
      altText: 'Advertisement — Play Free Browser Games on GamiArc',
      status: 'approved',
      isDemo: true,
      createdAt: now,
    },
    {
      id: 'crt_demo_sudoku_rail',
      filename: 'novagear-strategy-160x600.webp',
      advertiser: 'NovaGear Peripherals',
      format: 'webp',
      width: 160,
      height: 600,
      imageUrl: '/images/zen-sudoku-gamiarc-game-cover-by-aiartz.webp',
      destinationUrl: '/games/nexus',
      altText: 'Advertisement — NovaGear Pro Gaming Gear',
      status: 'approved',
      isDemo: true,
      createdAt: now,
    },
    {
      id: 'crt_demo_puzzle_mobile',
      filename: 'pixelpulse-mobile-320x50.webp',
      advertiser: 'PixelPulse Studio',
      format: 'webp',
      width: 320,
      height: 50,
      imageUrl: '/images/nexus-energy-network-game-by-aiartz.webp',
      destinationUrl: '/games/prism',
      altText: 'Advertisement — PixelPulse Puzzle Collection',
      status: 'approved',
      isDemo: true,
      createdAt: now,
    },
  ];

  const campaigns = [
    {
      id: 'cmp_demo_house',
      name: 'GamiArc Cross-Game House Promo',
      advertiserId: 'adv_demo_gamiarc',
      advertiser: 'GamiArc Arcade (House)',
      advertiserContact: 'ads@gamiarc.com',
      internalNotes: 'Demo house campaign active across Ludo & Tic-Tac-Toe.',
      status: 'active',
      creativeId: 'crt_demo_ludo_rail',
      mobileCreativeId: 'crt_demo_puzzle_mobile',
      destinationUrl: '/games',
      altText: 'Advertisement — GamiArc Free Browser Games',
      targetGames: ['ludo', 'tic-tac-toe'],
      targetPlacements: [
        'gamiarc-ludo-desktop-rail',
        'gamiarc-ludo-mobile-top',
        'gamiarc-ttt-desktop-rail-left',
        'gamiarc-ttt-desktop-rail-right',
        'gamiarc-ttt-mobile-top',
      ],
      targetPositions: ['all'],
      targetDevices: ['desktop', 'mobile', 'tablet'],
      startDate: daysAgo(10),
      startTime: '00:00',
      endDate: daysFromNow(20),
      endTime: '23:59',
      timezone: 'Asia/Kolkata',
      priority: 10,
      dailyImpressionCap: 0,
      maxClicks: 0,
      commercialModel: 'fixed',
      contractedAmount: 15000,
      invoicedAmount: 15000,
      collectedAmount: 10000,
      invoiceStatus: 'partial',
      impressions: 1840,
      clicks: 46,
      isDemo: true,
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 'cmp_demo_novagear',
      name: 'NovaGear Winter Sponsorship',
      advertiserId: 'adv_demo_novagear',
      advertiser: 'NovaGear Peripherals',
      advertiserContact: 'rohan@novagear.example',
      internalNotes: 'Demo fixed sponsorship on Zen Sudoku & Gravity Shift.',
      status: 'active',
      creativeId: 'crt_demo_sudoku_rail',
      mobileCreativeId: 'crt_demo_puzzle_mobile',
      destinationUrl: '/games/gravity-shift',
      altText: 'Advertisement — NovaGear Sponsorship',
      targetGames: ['sudoku', 'gravity-shift'],
      targetPlacements: [
        'gamiarc-sudoku-desktop-rail-left',
        'gamiarc-sudoku-desktop-rail-right',
        'gamiarc-sudoku-mobile-top',
        'gamiarc-gravity-desktop-rail-left',
        'gamiarc-gravity-desktop-rail-right',
        'gamiarc-gravity-mobile-top',
      ],
      targetPositions: ['all'],
      targetDevices: ['desktop', 'mobile', 'tablet'],
      startDate: daysAgo(6),
      startTime: '00:00',
      endDate: daysFromNow(5),
      endTime: '23:59',
      timezone: 'Asia/Kolkata',
      priority: 15,
      dailyImpressionCap: 0,
      maxClicks: 0,
      commercialModel: 'fixed',
      contractedAmount: 25000,
      invoicedAmount: 25000,
      collectedAmount: 25000,
      invoiceStatus: 'paid',
      impressions: 2410,
      clicks: 68,
      isDemo: true,
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 'cmp_demo_pixelpulse',
      name: 'PixelPulse Puzzle Launch',
      advertiserId: 'adv_demo_pixelpulse',
      advertiser: 'PixelPulse Studio',
      advertiserContact: 'ananya@pixelpulse.example',
      internalNotes: 'Demo scheduled campaign starting in 2 days for Nexus & Prism.',
      status: 'active',
      creativeId: 'crt_demo_puzzle_mobile',
      mobileCreativeId: 'crt_demo_puzzle_mobile',
      destinationUrl: '/games/prism',
      altText: 'Advertisement — PixelPulse Puzzle Launch',
      targetGames: ['nexus', 'prism'],
      targetPlacements: [
        'gamiarc-nexus-desktop-rail-left',
        'gamiarc-nexus-desktop-rail-right',
        'gamiarc-nexus-mobile-top',
        'gamiarc-prism-desktop-rail-left',
        'gamiarc-prism-desktop-rail-right',
        'gamiarc-prism-mobile-top',
      ],
      targetPositions: ['all'],
      targetDevices: ['desktop', 'mobile', 'tablet'],
      startDate: daysAgo(3),
      startTime: '00:00',
      endDate: daysFromNow(14),
      endTime: '23:59',
      timezone: 'Asia/Kolkata',
      priority: 12,
      dailyImpressionCap: 0,
      maxClicks: 0,
      commercialModel: 'cpm',
      contractedAmount: 12000,
      invoicedAmount: 6000,
      collectedAmount: 0,
      invoiceStatus: 'invoiced',
      impressions: 1120,
      clicks: 29,
      isDemo: true,
      createdAt: now,
      updatedAt: now,
    },
  ];

  // Sample 7-day trend events (labeled isDemo: true)
  const events = [];
  const demoGames = ['ludo', 'sudoku', 'tic-tac-toe', 'nexus', 'gravity-shift', 'prism'];
  for (let d = 6; d >= 0; d--) {
    const date = daysAgo(d);
    for (let i = 0; i < 6; i++) {
      const gameId = demoGames[i];
      const campaignId =
        i === 0 || i === 2
          ? 'cmp_demo_house'
          : i === 1 || i === 4
            ? 'cmp_demo_novagear'
            : 'cmp_demo_pixelpulse';
      const impCount = 3 + ((d + i) % 4);
      for (let k = 0; k < impCount; k++) {
        events.push({
          id: `evt_demo_${d}_${i}_${k}`,
          date,
          type: 'impression',
          campaignId,
          gameId,
          placementId: `gamiarc-${gameId}-desktop-rail-left`,
          position: 'left-rail',
          deviceType: 'desktop',
          isDemo: true,
        });
      }
      if ((d + i) % 2 === 0) {
        events.push({
          id: `evt_demo_clk_${d}_${i}`,
          date,
          type: 'click',
          campaignId,
          gameId,
          placementId: `gamiarc-${gameId}-desktop-rail-left`,
          position: 'left-rail',
          deviceType: 'desktop',
          isDemo: true,
        });
      }
    }
  }

  const auditLog = [
    {
      id: 'aud_demo_1',
      timestamp: now,
      actor: 'system-demo',
      action: 'demo.seed',
      target: 'global',
      details: 'Loaded sample demo advertisers, campaigns, and placement mappings for local testing.',
    },
  ];

  return { advertisers, creatives, campaigns, events, auditLog };
}

function createInitialDb(withDemo = true) {
  const games = {};
  for (const g of getRegisteredGames(AD_CONFIG)) {
    games[g.gameId] = {
      enabled: g.status === 'published',
    };
  }

  const demo = withDemo
    ? createDemoSeedData()
    : { advertisers: [], creatives: [], campaigns: [], events: [], auditLog: [] };

  const placementConfigs = {};
  for (const pl of getAllGamePlacements(AD_CONFIG)) {
    const isPublished = games[pl.gameId]?.enabled ?? false;
    const matchingDemoCmp = withDemo
      ? demo.campaigns.find((c) => c.targetPlacements.includes(pl.placementId))
      : null;

    placementConfigs[pl.placementId] = {
      ...buildDefaultPlacementConfig(pl),
      enabled: isPublished ? pl.slotEnabled : false,
      source: matchingDemoCmp ? 'direct' : 'none',
      directCampaignId: matchingDemoCmp ? matchingDemoCmp.id : '',
    };
  }

  return {
    schemaVersion: 3,
    isDemoModeData: withDemo,
    settings: {
      globalMode: withDemo ? AD_MODES.TEMPORARY : AD_MODES.DISABLED,
      activeProvider: withDemo ? 'direct' : 'none',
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
    advertisers: demo.advertisers,
    creatives: demo.creatives,
    campaigns: demo.campaigns,
    events: demo.events,
    providerImports: [],
    auditLog: demo.auditLog,
  };
}

export function resetToCleanProductionDb() {
  const clean = createInitialDb(false);
  return writeAdDb(clean);
}

export function resetToDemoDb() {
  const demo = createInitialDb(true);
  return writeAdDb(demo);
}

let memoryFallbackDb = null;

export function readAdDb() {
  try {
    if (!fs.existsSync(DB_FILE)) {
      const initial = createInitialDb(true);
      writeAdDb(initial);
      return initial;
    }
    const raw = fs.readFileSync(DB_FILE, 'utf8');
    const parsed = JSON.parse(raw);

    // Upgrade older empty schema < 3 to schema 3 with demo seed if empty
    if ((parsed.schemaVersion || 1) < 3 && (parsed.campaigns || []).length === 0) {
      const upgraded = createInitialDb(true);
      writeAdDb(upgraded);
      return upgraded;
    }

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

    if (dirty) writeAdDb(parsed);
    return parsed;
  } catch {
    if (!memoryFallbackDb) {
      memoryFallbackDb = createInitialDb(true);
    }
    return memoryFallbackDb;
  }
}

export function writeAdDb(nextDb) {
  memoryFallbackDb = nextDb;
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    const tmpFile = `${DB_FILE}.tmp`;
    fs.writeFileSync(tmpFile, JSON.stringify(nextDb, null, 2), 'utf8');
    fs.renameSync(tmpFile, DB_FILE);
  } catch {
    // Fallback to in-memory store
  }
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
