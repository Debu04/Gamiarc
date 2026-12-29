import { issueReceipt, houseBannerId, directSlotEnabled } from '../../../../lib/ads/server/adReceipt';
import { clientId, withinLimit } from '../../../../lib/ads/server/requestPolicy';
import { cleanAdCode } from '../../../../lib/ads/server/adMarkup';
import { isValidDestinationUrl, selectEligibleCampaign } from '../../../../lib/ads/server/directCampaignService';
import { NextResponse } from 'next/server';
import { servingSnapshot } from '../../../../lib/ads/server/adStore';
import { getAllGamePlacements } from '../../../../lib/ads/adPlacementRegistry';
import { AD_MODES } from '../../../../lib/ads/adConfig';

export const dynamic = 'force-dynamic';

export async function GET(request) {
  if (!withinLimit('serve:' + clientId(request), process.env.GAMIARC_TRUST_PROXY === '1' ? 120 : 3000)) {
    return NextResponse.json({ error: 'Too many requests.' }, { status: 429 });
  }
  const { searchParams } = new URL(request.url);
  const gameId = searchParams.get('gameId') || '';
  const deviceType = ['mobile', 'tablet'].includes(searchParams.get('device')) ? searchParams.get('device') : 'desktop';

  const db = await servingSnapshot().catch(() => ({ settings: { globalMode: AD_MODES.DISABLED } }));
  const mode = db.settings?.globalMode || AD_MODES.DISABLED;

  const effectiveMode =
    mode === AD_MODES.PREVIEW && process.env.NODE_ENV === 'production'
      ? AD_MODES.DISABLED
      : mode;

  if (effectiveMode === AD_MODES.DISABLED) {
    return NextResponse.json({
      mode: AD_MODES.DISABLED,
      activeProvider: 'none',
      games: {},
      placementConfigs: {},
      directCampaigns: {},
    });
  }

  const placementConfigs = {};
  for (const [id, cfg] of Object.entries(db.placementConfigs || {})) {
    const safe = { ...cfg };
    if (cfg.customCode) safe.customCode = { htmlCode: cleanAdCode(cfg.customCode.htmlCode) };
    if (cfg.customBanner && !isValidDestinationUrl(cfg.customBanner.destinationUrl)) {
      safe.customBanner = { ...cfg.customBanner, destinationUrl: '/games' };
    }
    placementConfigs[id] = safe;
  }
  const directCampaigns = {};
  if (effectiveMode === AD_MODES.ENABLED) {
    const targetPlacements = gameId
      ? getAllGamePlacements().filter((p) => p.gameId === gameId)
      : getAllGamePlacements();
    for (const pl of targetPlacements) {
      const bannerId = houseBannerId(db, pl);
      if (bannerId) {
        placementConfigs[pl.placementId].bannerReceipt = issueReceipt(request, pl, bannerId, deviceType);
        continue;
      }
      if (!directSlotEnabled(db, pl)) continue;
      const match = selectEligibleCampaign(db, {
        gameId: pl.gameId,
        placementId: pl.placementId,
        position: pl.position,
        deviceType,
      });
      if (match) {
        directCampaigns[pl.placementId] = {
          receipt: issueReceipt(request, pl, match.campaign.id, deviceType),
          campaignId: match.campaign.id,
          altText: match.campaign.altText || 'Sponsored Advertisement',
          destinationUrl: isValidDestinationUrl(match.campaign.destinationUrl) ? match.campaign.destinationUrl : '/games',
          imageUrl: match.creative?.imageUrl || '',
          title: match.campaign.name,
        };
      }
    }
  }

  return NextResponse.json({
    mode: effectiveMode,
    activeProvider: db.settings?.activeProvider || 'none',
    adsensePublisherId:
      effectiveMode === AD_MODES.ENABLED
        ? db.providers?.adsense?.publisherId || db.settings?.adsensePublisherId || ''
        : '',
    adsenseResponsive: Boolean(
      db.providers?.adsense?.responsive ?? db.settings?.adsenseResponsive ?? true
    ),
    safety: {
      minGameSeparationPx: db.settings?.minGameSeparationPx ?? 150,
      desktopRailMinPx: db.settings?.desktopRailMinPx ?? 1200,
    },
    games: db.games || {},
    placementConfigs,
    directCampaigns,
  });
}
