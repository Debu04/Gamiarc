import { NextResponse } from 'next/server';
import { readAdDb } from '../../../../lib/ads/server/adStore';
import { selectEligibleCampaign } from '../../../../lib/ads/server/directCampaignService';
import { getAllGamePlacements } from '../../../../lib/ads/adPlacementRegistry';
import { AD_MODES } from '../../../../lib/ads/adConfig';

export const dynamic = 'force-dynamic';

export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const gameId = searchParams.get('gameId') || '';
  const deviceType = searchParams.get('device') || 'desktop';

  const db = readAdDb();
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

  const directCampaigns = {};
  if (effectiveMode === AD_MODES.ENABLED) {
    const targetPlacements = gameId
      ? getAllGamePlacements().filter((p) => p.gameId === gameId)
      : getAllGamePlacements();
    for (const pl of targetPlacements) {
      const match = selectEligibleCampaign(db, {
        gameId: pl.gameId,
        placementId: pl.placementId,
        position: pl.position,
        deviceType,
      });
      if (match) {
        directCampaigns[pl.placementId] = {
          campaignId: match.campaign.id,
          altText: match.campaign.altText || 'Sponsored Advertisement',
          destinationUrl: match.campaign.destinationUrl,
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
    placementConfigs: db.placementConfigs || {},
    directCampaigns,
  });
}
