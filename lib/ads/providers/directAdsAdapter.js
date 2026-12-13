import { BaseAdProviderAdapter } from './baseAdapter.js';

export class DirectAdsAdapter extends BaseAdProviderAdapter {
  constructor() {
    super({
      id: 'direct',
      name: 'GamiArc Direct Ads',
      description:
        'Built-in first-party sponsorship and direct-sold campaign engine. Works without any external ad network.',
      capabilities: {
        supportsGameLevelReporting: true,
        supportsAdUnitMapping: true,
        supportsResponsiveFormat: true,
        requiresOAuth: false,
        isBuiltIn: true,
      },
    });
  }

  getConnectionStatus(_env, db = null) {
    const activeDirectCount = db
      ? Object.values(db.placementConfigs || {}).filter((p) => p.source === 'direct').length
      : 0;
    return {
      providerId: this.id,
      name: this.name,
      state: 'connected',
      deliveryStatus: 'built_in_ready',
      reportingStatus: 'built_in_ready',
      accountRef: 'first-party-builtin',
      configuredUnitsCount: activeDirectCount,
      lastSyncAt: new Date().toISOString(),
      error: null,
      setupSteps: [
        'Upload approved creatives in Creative Library.',
        'Create and activate a campaign in Direct Campaigns.',
        'Set global mode to Enabled in Settings to serve live campaigns.',
      ],
      capabilities: this.capabilities,
    };
  }
}
