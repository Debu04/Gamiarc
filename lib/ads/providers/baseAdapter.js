/**
 * Base contract for GamiArc Ad Provider Adapters.
 * Each provider isolates its own authentication, ad-unit mapping, and
 * reporting capabilities without assuming all networks share one API.
 */
export class BaseAdProviderAdapter {
  constructor(meta) {
    this.id = meta.id;
    this.name = meta.name;
    this.description = meta.description;
    this.capabilities = {
      supportsGameLevelReporting: Boolean(meta.capabilities?.supportsGameLevelReporting),
      supportsAdUnitMapping: Boolean(meta.capabilities?.supportsAdUnitMapping),
      supportsResponsiveFormat: Boolean(meta.capabilities?.supportsResponsiveFormat),
      requiresOAuth: Boolean(meta.capabilities?.requiresOAuth),
      isBuiltIn: Boolean(meta.capabilities?.isBuiltIn),
    };
  }

  getConnectionStatus() {
    return {
      providerId: this.id,
      name: this.name,
      state: 'not_configured',
      accountRef: null,
      lastSyncAt: null,
      error: null,
      setupSteps: [],
      capabilities: this.capabilities,
    };
  }

  async syncReport() {
    return {
      ok: false,
      reason: 'Provider is not configured.',
      records: [],
    };
  }
}
