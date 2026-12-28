# GamiArc — Centralized Ad System & Admin Center Handoff

> **Current handoff:** [GAMIARC_ADMIN_HANDOFF.md](GAMIARC_ADMIN_HANDOFF.md) supersedes the earlier admin shell/navigation and database sections below. Includes the December 25 mobile dashboard, placement visualization, WebP-only validation, canonical SQL files, tests and remaining blockers. The old notes below preserve prior development history only.

**Last Updated:** 2026-12-25
**Latest change:** Canonical 12-table SQL schema, additive migration, 13-game/45-placement seed and WebP-only image validation saved. See docs/mysql/README_HOSTINGER_MYSQL.md. The runtime still uses JSON; no SQL migration has been executed.
**Status:** Local Testing Mode (Admin Center login gate removed for local inspection; `globalMode` set to `temporary` with preloaded **Demo Data** across games & dashboard).

---

## 1. How to Add Ads to Any Game Space (Owner Guide)
1. Open `/admin` → **Ad Manager** → **Game Placements**.
2. Click **Manage** on any game (e.g. *Neon Ludo*, *Zen Sudoku*, *Prism*).
3. Pick an existing Desktop (`Left Rail` / `Right Rail`) or Mobile (`Mobile Top Banner`) space and click **Manage / Configure**:
   - **To add a Custom Banner + Clickable Link**: Select **Custom Banner / Campaign** → upload a verified `WebP` image (max 1.5 MB) or paste a direct .webp image URL, enter the Destination URL, and click **Save & Activate**.
   - **To add Google AdSense or a Code Block**: Select **Ad Network (AdSense)** → paste your numeric `data-ad-slot` OR paste the full `<ins class="adsbygoogle" ...>` snippet into the safe extractor box → click **Extract Slot ID** → **Save & Activate**.
   - **To turn off a space**: Click **Pause Space** (or use the game's **Master Switch** without losing your settings).

---

## 2. Summary of Work Completed

### A. Centralized Ad Infrastructure (`lib/ads/` & `components/ads/`)
1. **Configuration & Registry**
   - `lib/ads/adConfig.js`: Global operating modes (`disabled`, `preview`, `temporary`, `enabled`), standard formats (`728×90`, `160×600`, `300×250`, `320×100`, `320×50`, `fluid`), breakpoints (`desktopRailMin: 1200`), safety thresholds (`minGameSeparationPx: 150`), reporting defaults (`INR`, `Asia/Kolkata`), and per-game placement profiles.
   - `lib/ads/adResponsiveRules.js`: Pure responsive evaluator (`evaluateAdPlacements`, `evaluateMobileTopSlot`) that prevents squeezing, overlapping, or horizontal overflow.
   - `lib/ads/adPlacementRegistry.js`: Auto-registers all games from `lib/games.js` (published + upcoming) and generates 45 stable placements.

2. **Provider Adapter Architecture (`lib/ads/providers/`)**
   - `baseAdapter.js`: Common provider interface.
   - `directAdsAdapter.js`: Built-in GamiArc Direct Ads adapter.
   - `adsenseAdapter.js`: Google AdSense adapter with masked Account/Publisher ID and separated Delivery vs Reporting statuses.
   - `gamAdapter.js`: Optional Google Ad Manager adapter (Phase 4).

3. **Shared Game Ad Components**
   - `components/ads/AdManager.jsx`: React Context (`AdManagerProvider` in `app/layout.js`) syncing `/api/ads/serve`, viewport dimensions, fullscreen state, and slot initialization deduplication.
   - `components/ads/AdSlot.jsx`: Dimension-reserving slot with `IntersectionObserver` lazy-loading, graceful collapse on unfilled/error, zero DOM/requests in `disabled` mode, per-placement custom banner (`customBanner`), direct campaign impression/click tracking, and AdSense unit mapping.
   - `components/ads/AdPreview.jsx`: Development-only wireframe placeholder (`returns null` in production).
   - `components/ads/TemporaryAdCreative.jsx`: GamiArc house-ad / per-game / per-placement custom banner renderer.
   - `components/ads/GameAdLayout.jsx`: Wraps each game's `#arena` without altering board dimensions (`ludo` = left rail only; other 5 games = dual left & right rails on desktop).
   - `components/ads/MobileTopAdSlot.jsx`: Mobile/tablet top banner (`< 1024px`) placed between each game's top bar and playable board.
   - `components/ads/FullscreenAdStage.jsx`: Fullscreen-mode desktop side rails (`ludo` left-only; other 5 games dual rails).

4. **Game Integrations & Fullscreen Fixes**
   - `lib/useGameFullscreen.js`: Shared race-free fullscreen hook targeting each game's own overlay/container `ref` (prevents double-click bounce, whole-website fullscreen, and game state resets).
   - Integrated into all 6 published games (`ludo`, `sudoku`, `tic-tac-toe`, `nexus`, `gravity-shift`, `prism`).

---

### B. Server-Side Persistence, APIs & Mobile-Friendly Admin Center
1. **Server Store & Services (`lib/ads/server/`)**
   - `adStore.js` (`schemaVersion: 3`): Zero-dependency atomic JSON store (`.gamiarc-data/ads-db.json`) with preloaded **Demo Data** (`3` advertisers, `3` creatives, `3` active campaigns, `210` sample events) and one-click `resetToCleanProductionDb()` / `resetToDemoDb()`.
   - `adminAuth.js`: HMAC-SHA256 `HttpOnly` cookie session + CSRF origin check. Bypassed locally whenever `GAMIARC_ADMIN_SECRET` is not configured.
   - `directCampaignService.js`: Direct campaign CRUD, overlap conflict detection, contracted/invoiced/collected tracking, priority selection, and deduplicated impression/click event recording.
   - `adReportingService.js`: Separates `provider-reported` earnings from `direct-campaign-tracked` metrics and supports formula-safe CSV export.

2. **API Routes (`app/api/`)**
   - Admin APIs: `/api/admin/ads/auth`, `/overview`, `/placements`, `/campaigns`, `/advertisers`, `/creatives`, `/providers`, `/reports`.
   - Public Serving & Tracking APIs: `/api/ads/serve`, `/api/ads/track`.

3. **Mobile-Friendly Admin Center & Ad Manager UI (`components/admin/` & `components/ads/admin/`)**
   - `components/admin/AdminCenterShell.jsx` (`/admin`): Unified Admin Center hub with **Ad Manager**, **Games Registry**, **Hostinger MySQL**, and **Security & Gateway**.
   - `components/ads/AdminAdManagerPanel.jsx` + 8 responsive views (`Overview`, `Game Placements`, `Direct Campaigns` 6-step wizard, `Advertisers`, `Ad Providers`, `Creative Library`, `Reports`, `Settings`).

4. **Hostinger MySQL Scripts (`docs/mysql/`)**
   - `01_create_tables.sql`, `02_indexes.sql`, `03_seed_games_and_placements.sql`, `README_HOSTINGER_MYSQL.md`.

---

## 3. What Is Left Before Going Live in Production
1. **Clear Demo Data**: Click **Clear Demo Data** in the top bar of **Admin Center → Ad Manager**.
2. **Restore Admin Center Login Gate**: Re-enable the password gate in `components/admin/AdminCenterShell.jsx` and set `GAMIARC_ADMIN_SECRET` + `GAMIARC_ADMIN_PASSWORD` in Hostinger environment variables.
3. **Import Hostinger MySQL Tables**: Run the 3 SQL files in `docs/mysql/` in Hostinger phpMyAdmin (and optionally wire `mysql2` into `lib/ads/server/adStore.js`).
4. **Google AdSense Credentials (when approved)**:
   - Set `ADSENSE_PUBLISHER_ID`, `ADSENSE_OAUTH_CLIENT_ID`, `ADSENSE_OAUTH_CLIENT_SECRET`, and `ADSENSE_REFRESH_TOKEN` on the server.
   - Add `https://pagead2.googlesyndication.com` to `Content-Security-Policy` in `next.config.mjs`.
5. **Switch Global Mode**: In **Admin Center → Ad Manager → Settings**, switch `globalMode` from `temporary` to `enabled` (or `disabled` until ready).
