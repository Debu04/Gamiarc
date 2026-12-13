import { BaseAdProviderAdapter } from './baseAdapter.js';

export class GoogleAdManagerAdapter extends BaseAdProviderAdapter {
  constructor() {
    super({
      id: 'gam',
      name: 'Google Ad Manager',
      description:
        'Optional enterprise ad server adapter for GPT tags and GAM reporting (Phase 4).',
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
    const networkCode = env.GAM_NETWORK_CODE || db?.providers?.gam?.networkCode || '';
    const hasServiceAccount = Boolean(env.GAM_SERVICE_ACCOUNT_JSON);
    const state =
      networkCode && hasServiceAccount
        ? 'connected'
        : networkCode
          ? 'partial_credentials'
          : 'not_configured';

    const configuredUnitsCount = db
      ? Object.values(db.placementConfigs || {}).filter(
          (p) => p.providerId === 'gam' && p.providerUnitId
        ).length
      : 0;

    return {
      providerId: this.id,
      name: this.name,
      state,
      deliveryStatus: networkCode ? 'configured_unverified' : 'not_configured',
      reportingStatus: hasServiceAccount ? 'authorized' : 'not_authorized',
      accountRef: networkCode || null,
      configuredUnitsCount,
      lastSyncAt: null,
      error:
        state === 'not_configured'
          ? 'Google Ad Manager is optional and not configured.'
          : null,
      setupSteps: [
        'Set GAM_NETWORK_CODE and GAM_SERVICE_ACCOUNT_JSON in server environment variables.',
        'Map GPT ad unit paths per game placement.',
      ],
      capabilities: this.capabilities,
    };
  }
}
