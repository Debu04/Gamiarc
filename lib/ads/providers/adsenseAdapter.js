import { BaseAdProviderAdapter } from './baseAdapter.js';

function maskAccountRef(ref) {
  if (!ref || ref.length < 8) return ref || null;
  return `${ref.slice(0, 7)}••••${ref.slice(-4)}`;
}

export class AdSenseAdapter extends BaseAdProviderAdapter {
  constructor() {
    super({
      id: 'adsense',
      name: 'Google AdSense',
      description:
        'Google AdSense display & responsive units with official AdSense Management API v2 reporting.',
      capabilities: {
        supportsGameLevelReporting: true,
        supportsAdUnitMapping: true,
        supportsResponsiveFormat: true,
        requiresOAuth: true,
        isBuiltIn: false,
      },
    });
  }

  getConnectionStatus(env = process.env, db = null) {
    const envPublisherId = env.ADSENSE_PUBLISHER_ID || '';
    const dbPublisherId = db?.providers?.adsense?.publisherId || db?.settings?.adsensePublisherId || '';
    const publisherId = envPublisherId || dbPublisherId;

    const hasOAuth = Boolean(
      env.ADSENSE_OAUTH_CLIENT_ID &&
        env.ADSENSE_OAUTH_CLIENT_SECRET &&
        env.ADSENSE_REFRESH_TOKEN
    );

    const deliveryStatus = publisherId ? 'configured_unverified' : 'not_configured';
    const reportingStatus = hasOAuth ? 'authorized' : 'not_authorized';

    const state =
      publisherId && hasOAuth
        ? 'connected'
        : publisherId
          ? 'partial_credentials'
          : 'not_configured';

    const configuredUnitsCount = db
      ? Object.values(db.placementConfigs || {}).filter(
          (p) => p.providerId === 'adsense' && p.providerUnitId
        ).length
      : 0;

    return {
      providerId: this.id,
      name: this.name,
      state,
      deliveryStatus,
      reportingStatus,
      accountRef: maskAccountRef(publisherId),
      rawPublisherConfigured: Boolean(publisherId),
      configuredUnitsCount,
      lastSyncAt: null,
      error:
        state === 'not_configured'
          ? 'Publisher ID and Reporting OAuth credentials are not configured.'
          : state === 'partial_credentials'
            ? 'Delivery Publisher ID is saved, but AdSense Reporting API OAuth tokens are not configured. Site approval is not verified automatically.'
            : null,
      setupSteps: [
        'Enter your AdSense Publisher ID (ca-pub-...) in Ad Providers -> Configure.',
        'For automated revenue reporting, set ADSENSE_OAUTH_CLIENT_ID, ADSENSE_OAUTH_CLIENT_SECRET, and ADSENSE_REFRESH_TOKEN on the server.',
        'Map per-game ad-unit Slot IDs in Game Placements.',
        'Add https://pagead2.googlesyndication.com to Content-Security-Policy in next.config.mjs.',
      ],
      capabilities: this.capabilities,
    };
  }
}
