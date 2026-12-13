# GamiArc Advertising Management Center — Setup & Operations Guide

## 1. Architecture Overview
- **Registry**: `lib/ads/adPlacementRegistry.js` automatically registers all games from `lib/games.js` (`ludo`, `sudoku`, `solitaire`, `tic-tac-toe`, `nexus`, `gravity-shift`, `prism`) and any future games added there.
- **Serving & Layout**: `AdManagerProvider` (`components/ads/AdManager.jsx`), `AdSlot`, `GameAdLayout`, `MobileTopAdSlot`, and `FullscreenAdStage`.
- **Server-Side Persistence**: Zero-dependency atomic JSON store (`lib/ads/server/adStore.js` -> `.gamiarc-data/ads-db.json`). A relational SQL migration schema is provided at `docs/ads-schema.sql` for future PostgreSQL/MySQL migration on Hostinger or managed DB.
- **Production Default**: `globalMode` defaults to `disabled` (no ad scripts, no requests, no blank containers) until explicitly enabled by an authenticated administrator.

## 2. Required Server Environment Variables
Set these in your hosting environment (e.g. Hostinger Node.js environment variables or `.env.local` for local testing — never commit secrets to source control):

```env
# Required for /admin AdManager authentication in production
GAMIARC_ADMIN_SECRET=replace-with-long-random-secret
GAMIARC_ADMIN_PASSWORD=replace-with-strong-admin-password

# Optional custom directory for ads-db.json
# GAMIARC_AD_DATA_DIR=/var/data/gamiarc-ads
```

> In local development (`NODE_ENV !== 'production'`), if `GAMIARC_ADMIN_SECRET` is not set, a local dev fallback passcode `gamiarc-dev-admin` is enabled with a warning banner. In production, admin login is blocked (`503`) until `GAMIARC_ADMIN_SECRET` is configured.

## 3. Pending External Provider Integrations
The following third-party integrations are architected as isolated adapters (`lib/ads/providers/`) and remain **Not configured** until credentials and account approval are supplied:

1. **Google AdSense** (`lib/ads/providers/adsenseAdapter.js`)
   - Pending: `ADSENSE_PUBLISHER_ID`, `ADSENSE_OAUTH_CLIENT_ID`, `ADSENSE_OAUTH_CLIENT_SECRET`, `ADSENSE_REFRESH_TOKEN`, plus adding `https://pagead2.googlesyndication.com` to `Content-Security-Policy` in `next.config.mjs`.
2. **Google Ad Manager** (`lib/ads/providers/gamAdapter.js`, optional Phase 4)
   - Pending: `GAM_NETWORK_CODE` and `GAM_SERVICE_ACCOUNT_JSON`.
3. **GamiArc Direct Ads** (`lib/ads/providers/directAdsAdapter.js`)
   - Built-in and ready immediately with no external credentials required.
