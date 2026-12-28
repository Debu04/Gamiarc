# GamiArc Advertising Management Center — Setup & Operations Guide

## 1. Architecture Overview
- **Registry**: `lib/ads/adPlacementRegistry.js` automatically registers all games from `lib/games.js` (`ludo`, `sudoku`, `solitaire`, `tic-tac-toe`, `nexus`, `gravity-shift`, `prism`) and any future games added there.
- **Serving & Layout**: `AdManagerProvider` (`components/ads/AdManager.jsx`), `AdSlot`, `GameAdLayout`, `MobileTopAdSlot`, and `FullscreenAdStage`.
- **Server-Side Persistence**: Zero-dependency atomic JSON store (`lib/ads/server/adStore.js` -> `.gamiarc-data/ads-db.json`). The canonical Hostinger MariaDB schema and additive migration are in `docs/mysql/`; follow `README_HOSTINGER_MYSQL.md`. The runtime is not connected to that schema yet.
- **First launch** uses sample campaigns and temporary banners. Clear demo data only on a fresh instance before going live.

## 2. Required Server Environment Variables
Set these in your hosting environment (e.g. Hostinger Node.js environment variables or `.env.local` for local testing — never commit secrets to source control):

```env
# Required for /admin AdManager authentication in all environments
GAMIARC_ADMIN_SECRET=
GAMIARC_ADMIN_PASSWORD=

# Optional custom directory for ads-db.json
# GAMIARC_AD_DATA_DIR=/var/data/gamiarc-ads
```

All environments require a random secret of at least 32 characters and a separate password of at least 12 characters. Rotate either to invalidate sessions. Set GAMIARC_ORIGIN to the exact public HTTPS origin, including any nonstandard port. The development server defaults to the request origin. Use independent production credentials.

Keep GAMIARC_AD_DATA_DIR on a private persistent volume outside the deployment. Back up ads-db.json before upgrading. Copy the existing file there before deploying the Git removal. A fresh directory seeds sample data. Use one Node process with this file store. Preserve the same GAMIARC_AD_SECRET across restarts for ad receipts, or the server uses GAMIARC_ADMIN_SECRET. Receipts expire after an hour and do not establish that a visitor is human.

Set GAMIARC_TRUST_PROXY=1 only when direct origin access is blocked and a trusted proxy overwrites X-Real-IP. Otherwise login throttling is shared across visitors (10 attempts per five minutes). Apply request size limits and per-client throttling at the edge as well. For multiple workers use shared counters and transactional storage.

Custom HTML supports simple banner markup and AdSense ins elements. Use provider configuration for scripts. Check custom ads in staging. Use HTTPS and disable HTML caching at the CDN so per-request script nonces match the response.

## 3. Pending External Provider Integrations
The following third-party integrations are architected as isolated adapters (`lib/ads/providers/`) and remain **Not configured** until credentials and account approval are supplied:

1. **Google AdSense** (`lib/ads/providers/adsenseAdapter.js`)
   - Pending: `ADSENSE_PUBLISHER_ID`, `ADSENSE_OAUTH_CLIENT_ID`, `ADSENSE_OAUTH_CLIENT_SECRET`, `ADSENSE_REFRESH_TOKEN`. Verify live delivery against the CSP in middleware.js.
2. **Google Ad Manager** (`lib/ads/providers/gamAdapter.js`, optional Phase 4)
   - Pending: `GAM_NETWORK_CODE` and `GAM_SERVICE_ACCOUNT_JSON`.
3. **GamiArc Direct Ads** (`lib/ads/providers/directAdsAdapter.js`)
   - Built-in and ready immediately with no external credentials required.

## 4. Local security regression suite

From E:\Gamiarc with Node 24, Chrome and development dependencies installed, run these PowerShell commands.

```powershell
$env:GAMIARC_TEST_BUILD='1'
npm.cmd run build
if ($LASTEXITCODE -eq 0) { npm.cmd run test:security }
Remove-Item Env:GAMIARC_TEST_BUILD
```

The suite runs a standalone server on loopback with generated credentials and a temporary database. Browser tests block external requests. They exercise desktop and phone layouts, admin navigation, game boards, campaign CRUD, reports and negative authorization cases. Verify real provider delivery, HTTPS, proxy settings, storage durability and mobile devices separately. Never package local environment files or commit production data. Removing the database from Git tracking leaves prior commits intact. Review historical exposure before sharing the repository.
