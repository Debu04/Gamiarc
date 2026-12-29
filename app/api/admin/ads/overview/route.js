import { houseBannerId } from '../../../../../lib/ads/server/adReceipt';
import { NextResponse } from 'next/server';
import { requireAdminRequest } from '../../../../../lib/ads/server/adminAuth';
import { readAdDb } from '../../../../../lib/ads/server/adStore';
import { buildOverviewReport } from '../../../../../lib/ads/server/adReportingService';
import { getAllProviderStatuses } from '../../../../../lib/ads/providers/index';
import { getAllGamePlacements } from '../../../../../lib/ads/adPlacementRegistry';

export async function GET(request) {
  const auth = await requireAdminRequest(request);
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const { searchParams } = new URL(request.url);
  const dateFrom = searchParams.get('from') || '';
  const dateTo = searchParams.get('to') || '';

  const db = await readAdDb(true);
  const overview = buildOverviewReport(db, { dateFrom, dateTo });
  const providers = getAllProviderStatuses(process.env, db);

  // Compute real placement warnings & campaigns starting/expiring soon
  const allPlacements = getAllGamePlacements();
  const warnings = [];
  const banners = new Map();
  let activePlacementsCount = 0;

  for (const pl of allPlacements) {
    const gameEnabled = db.games?.[pl.gameId]?.enabled ?? pl.gameEnabled;
    const cfg = db.placementConfigs?.[pl.placementId] || {};
    const slotEnabled = typeof cfg.enabled === 'boolean' ? cfg.enabled : pl.slotEnabled;
    const isActive = Boolean(db.settings.globalMode === 'enabled' && gameEnabled && slotEnabled && cfg.source !== 'none');
    if (isActive) {
      if (cfg.source === 'code' && !cfg.customCode?.htmlCode?.trim()) {
        warnings.push({ id: pl.placementId, message: pl.name + ' has empty ad code.' });
        continue;
      }
      activePlacementsCount += 1;
      const id = houseBannerId(db, pl);
      if (id) {
        const row = banners.get(id) || { id, games: [], title: cfg.customBanner.title || cfg.customBanner.altText || 'Image banner', slots: 0, impressions: 0, clicks: 0 };
        if (!row.games.includes(pl.gameName)) row.games.push(pl.gameName);
        row.slots++;
        banners.set(id, row);
        continue;
      }
      if (cfg.source === 'network' && cfg.providerId === 'adsense' && !cfg.providerUnitId) {
        warnings.push({
          id: `warn-unit-${pl.placementId}`,
          level: 'warning',
          message: `${pl.name} is set to AdSense without a mapped Ad Unit Slot ID.`,
        });
      }
      if (cfg.source === 'direct' && !cfg.directCampaignId) {
        const hasAnyActiveDirect = (db.campaigns || []).some(
          (c) =>
            c.status === 'active' &&
            (c.targetGames?.includes('all') || c.targetGames?.includes(pl.gameId))
        );
        if (!hasAnyActiveDirect) {
          warnings.push({
            id: `warn-direct-${pl.placementId}`,
            level: 'warning',
            message: `${pl.name} is set to Direct Campaign, but no active campaign targets it.`,
          });
        }
      }
    }
  }

  const today = new Date().toISOString().slice(0, 10);
  const in7Days = new Date(Date.now() + 7 * 86400000).toISOString().slice(0, 10);

  const activeCampaignsCount = (db.campaigns || []).filter((c) => c.status === 'active').length;
  const upcomingOrExpiringCampaigns = (db.campaigns || []).filter((c) => {
    if (c.status === 'scheduled' && c.startDate >= today && c.startDate <= in7Days) return true;
    if (c.status === 'active' && c.endDate && c.endDate >= today && c.endDate <= in7Days) return true;
    return false;
  });

  for (const event of db.events) {
    const row = banners.get(event.bannerId);
    if (!row || (dateFrom && event.date < dateFrom) || (dateTo && event.date > dateTo)) continue;
    if (event.type === 'impression') row.impressions += event.count ?? 1;
    if (event.type === 'click') row.clicks += event.count ?? 1;
  }
  return NextResponse.json({
    overview,
    providers,
    settings: db.settings,
    stats: {
      banners: [...banners.values()],
      activeCampaignsCount,
      activePlacementsCount,
      totalPlacementsCount: allPlacements.length,
    },
    upcomingOrExpiringCampaigns,
    warnings: warnings.slice(0, 10),
    auditLog: (db.auditLog || []).slice(0, 30),
  });
}
