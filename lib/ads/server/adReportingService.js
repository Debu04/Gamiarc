import { getRegisteredGames } from '../adPlacementRegistry.js';

/**
 * AdReportingService
 *
 * Aggregates provider-reported earnings and direct-campaign tracked metrics
 * separately without double-counting or allocating unsegmented revenue.
 */
export function buildOverviewReport(db, { dateFrom = '', dateTo = '' } = {}) {
  const currency = db.settings?.reportingCurrency || 'INR';
  const timezone = db.settings?.reportingTimezone || 'Asia/Kolkata';

  const imports = (db.providerImports || []).filter((r) => {
    if (dateFrom && r.date < dateFrom) return false;
    if (dateTo && r.date > dateTo) return false;
    return true;
  });

  const providerRevenue = imports.reduce((acc, r) => acc + (Number(r.revenue) || 0), 0);
  const providerImpressions = imports.reduce((acc, r) => acc + (Number(r.impressions) || 0), 0);
  const providerClicks = imports.reduce((acc, r) => acc + (Number(r.clicks) || 0), 0);

  const campaigns = db.campaigns || [];
  const directContracted = campaigns.reduce((acc, c) => acc + (Number(c.contractedAmount) || 0), 0);
  const directInvoiced = campaigns.reduce((acc, c) => acc + (Number(c.invoicedAmount) || 0), 0);
  const directCollected = campaigns.reduce((acc, c) => acc + (Number(c.collectedAmount) || 0), 0);

  const directEvents = (db.events || []).filter((e) => {
    if (dateFrom && e.date < dateFrom) return false;
    if (dateTo && e.date > dateTo) return false;
    return true;
  });

  const directImpressions = directEvents.reduce((n, e) => n + (e.type === 'impression' ? (e.count ?? 1) : 0), 0);
  const directClicks = directEvents.reduce((n, e) => n + (e.type === 'click' ? (e.count ?? 1) : 0), 0);

  const totalImpressions = providerImpressions + directImpressions;
  const totalClicks = providerClicks + directClicks;
  const ctr = totalImpressions > 0 ? (totalClicks / totalImpressions) * 100 : null;
  const ecpm =
    providerImpressions > 0 ? (providerRevenue / providerImpressions) * 1000 : null;

  return {
    currency,
    timezone,
    providerReported: {
      revenue: providerRevenue,
      impressions: providerImpressions,
      clicks: providerClicks,
      sourceLabel: imports.length > 0 ? 'provider-reported' : 'unavailable',
      lastSyncAt: imports[0]?.importedAt || null,
    },
    directCampaigns: {
      contracted: directContracted,
      invoiced: directInvoiced,
      collected: directCollected,
      impressions: directImpressions,
      clicks: directClicks,
      sourceLabel: 'direct-campaign-tracked',
    },
    combinedTraffic: {
      impressions: totalImpressions,
      clicks: totalClicks,
      ctr,
      ecpm,
    },
    gameBreakdown: buildGameRevenueReport(db, { dateFrom, dateTo }),
    trend: buildDailyTrend(imports, directEvents),
  };
}

export function buildGameRevenueReport(db, { dateFrom = '', dateTo = '' } = {}) {
  const games = getRegisteredGames();
  const imports = (db.providerImports || []).filter((r) => {
    if (dateFrom && r.date < dateFrom) return false;
    if (dateTo && r.date > dateTo) return false;
    return true;
  });
  const events = (db.events || []).filter((e) => {
    if (dateFrom && e.date < dateFrom) return false;
    if (dateTo && e.date > dateTo) return false;
    return true;
  });

  return games.map((g) => {
    const gImports = imports.filter((r) => r.gameId === g.gameId);
    const gEvents = events.filter((e) => e.gameId === g.gameId);

    const providerRev = gImports.reduce((s, r) => s + (Number(r.revenue) || 0), 0);
    const providerImp = gImports.reduce((s, r) => s + (Number(r.impressions) || 0), 0);
    const providerClk = gImports.reduce((s, r) => s + (Number(r.clicks) || 0), 0);

    const directImp = gEvents.reduce((n, e) => n + (e.type === 'impression' ? (e.count ?? 1) : 0), 0);
    const directClk = gEvents.reduce((n, e) => n + (e.type === 'click' ? (e.count ?? 1) : 0), 0);

    const totalImp = providerImp + directImp;
    const totalClk = providerClk + directClk;

    return {
      gameId: g.gameId,
      name: g.name,
      status: g.status,
      enabled: db.games?.[g.gameId]?.enabled ?? true,
      providerRevenue: gImports.length > 0 ? providerRev : null,
      providerCoverage: gImports.length > 0 ? 'provider-reported' : 'unavailable',
      directImpressions: directImp,
      directClicks: directClk,
      impressions: totalImp,
      clicks: totalClk,
      ctr: totalImp > 0 ? (totalClk / totalImp) * 100 : null,
      rpm: providerImp > 0 ? (providerRev / providerImp) * 1000 : null,
    };
  });
}

function buildDailyTrend(imports, events) {
  const byDate = new Map();
  for (const r of imports) {
    const cur = byDate.get(r.date) || { date: r.date, providerRevenue: 0, impressions: 0, clicks: 0 };
    cur.providerRevenue += Number(r.revenue) || 0;
    cur.impressions += Number(r.impressions) || 0;
    cur.clicks += Number(r.clicks) || 0;
    byDate.set(r.date, cur);
  }
  for (const e of events) {
    const cur = byDate.get(e.date) || { date: e.date, providerRevenue: 0, impressions: 0, clicks: 0 };
    if (e.type === 'impression') cur.impressions += e.count ?? 1;
    if (e.type === 'click') cur.clicks += e.count ?? 1;
    byDate.set(e.date, cur);
  }
  return Array.from(byDate.values()).sort((a, b) => a.date.localeCompare(b.date));
}

function escapeCsvCell(val) {
  const str = String(val ?? '');
  const safe = /^[=+\-@]/.test(str) ? `'${str}` : str;
  return `"${safe.replace(/"/g, '""')}"`;
}

export function toCsv(headers, rows) {
  const headerLine = headers.map(escapeCsvCell).join(',');
  const bodyLines = rows.map((row) => row.map(escapeCsvCell).join(','));
  return [headerLine, ...bodyLines].join('\n');
}
