import { DirectAdsAdapter } from './directAdsAdapter.js';
import { AdSenseAdapter } from './adsenseAdapter.js';
import { GoogleAdManagerAdapter } from './gamAdapter.js';

const ADAPTERS = {
  direct: new DirectAdsAdapter(),
  adsense: new AdSenseAdapter(),
  gam: new GoogleAdManagerAdapter(),
};

export function getProviderAdapter(providerId) {
  return ADAPTERS[providerId] || null;
}

export function getAllProviderStatuses(env = process.env, db = null) {
  return Object.values(ADAPTERS).map((adapter) => adapter.getConnectionStatus(env, db));
}
