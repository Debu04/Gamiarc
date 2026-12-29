# GamiArc Admin Center and Ad Manager — current implementation handoff

**Updated:** 25 December 2026. This document describes the actual local checkout, not a deployed production release. Read it before modifying the dashboard or advertising system. Earlier project documents and conversation archives are historical; this handoff and the current source code take precedence. 

## 1. Scope and guardrails

- GamiArc is a Next.js App Router/React browser gaming platform, deployed through GitHub to Hostinger Business. Player game progress stays on the device (localStorage); no new player accounts, server game saves, or multiplayer features were introduced.
- Admin Center is at /admin. This work focused on administration and ads only. Do not redesign the public website, game screens, engines, shared player navigation, responsive ad delivery or SEO as part of an admin-only change.
- Repository contains existing uncommitted work; inspect git status and diffs before changes, preserve the owner's edits and never reset, commit, push, deploy, delete live data or alter production credentials implicitly.
- The interactive dashboard prototype was a design reference, not live backend code. Real UI reads the existing APIs and registry; no invented metrics or fake provider status.

## 2. Work completed

| Area | Implementation |
|---|---|
| Admin shell | Professional light SaaS workspace, dark-purple navigation, real GamiArc brand, header with sign-out, dataset and delivery-mode badges, refresh, quick actions. |
| Eight sections | Overview, Game Ads (Placements), Campaigns, Advertisers, Ad Providers, Creative Library, Reports, Settings. Existing handlers and API contracts retained. |
| Inventory | Published/upcoming/all release filters and search; 13 registered games, 45 stable ad placements, 6 published games with 23 slots, 7 upcoming with 22 slots. |
| Placement maps | Clickable desktop/mobile schematics driven by actual placement registry; left/right rails, mobile top and desktop below-game fallback, with actual slot dimensions and status. |
| Placement editor | Sliding drawer with safe preview, keyboard focus and Escape close. Uses existing image banner/campaign, custom code, ad network and none source options. No game render changes. |
| Artwork | Proportionate preview matching actual configured format and crop behavior; displays selected image dimensions, warns on aspect ratio mismatch or low resolution. New uploads are validated WebP only, maximum 1.5 MB. Frontend warnings and server byte/decoder validation cover Game Ads, Creative Library, and Campaigns inline uploads. Existing legacy references are preserved. Linked .webp URLs remain references, not downloaded DB assets. |
| Mobile UX | At <=900 px, collapsible sticky dashboard menu replaces fixed desktop sidebar; navigation closes on selecting a section. Touch controls are >=44 px where applicable, form text is 16 px on mobile, responsive cards avoid horizontal page overflow; existing campaign View/Duplicate/Edit/Pause/Archive actions available on mobile. Placement editor fills phone viewport, sticky close header, accessible keyboard controls. |
| MySQL planning | Canonical 12-table MariaDB schema, safe additive upgrade, indexes, accurate complete registry seed and read-only verification scripts. No SQL was applied to production. See docs/mysql/README_HOSTINGER_MYSQL.md. |

## 3. Key code locations

- app/admin/page.js imports app/admin/admin-dashboard.css and renders components/admin/AdminCenterShell.jsx.
- components/ads/AdminAdManagerPanel.jsx — main dashboard shell, compact navigation and existing API data/mutation handlers.
- components/ads/admin/{OverviewTab,PlacementsTab,CampaignsTab,AdvertisersTab,ProvidersTab,CreativesTab,AnalyticsTab,SettingsTab}.jsx — existing screens.
- components/ads/admin/PlacementLayoutPreview.jsx — noninteractive game-area schematic with clickable ad placeholders; proportionate creative preview and size warnings. Does not execute arbitrary ad code or simulate provider delivery.
- app/admin/admin-dashboard.css — scoped dashboard styles; no global game styling changes. Keep all new selectors under .ga-admin (except explicitly admin-conditional body selectors).
- lib/ads/adImagePolicy.js — shared file/URL validation and upload limit. lib/ads/server/adImageValidation.js — server checks actual WebP signature and sharp decoding. app/api/admin/ads/{placements,creatives}/route.js — validates changed images before save. The current upload still uses a Data URI in the JSON store; WebP validation is not a binary SQL storage implementation.
- lib/games.js, lib/ads/adConfig.js, lib/ads/adPlacementRegistry.js — single sources for game status, IDs, actual formats and placement geometry. Do not invent new placements/IDs. lib/ads/adResponsiveRules.js governs actual responsive serving; the map illustrates reserved slots, not simultaneous delivery.
- components/ads/{AdManager,AdSlot,GameAdLayout,MobileTopAdSlot,FullscreenAdStage,TemporaryAdCreative}.jsx — shared player-side ad rendering; preserve gameplay layout.
- app/api/admin/ads/* — admin overview, placements, campaigns, advertisers, providers, creatives, reports, auth.
- app/api/ads/serve/route.js and track/route.js — public serving and event tracking.
- lib/ads/server/{adStore,directCampaignService,adReportingService,adminAuth}.js — server persistence, scheduling, reporting and authorization.

## 4. Placement data and important distinctions

- Neon Ludo has only a left desktop rail (160x600); the right side is used by the game. It also reserves mobile top (320x50), and below-game fallback (728x90).
- Other five published games (Neon Tic-Tac-Toe, Zen Sudoku, Nexus, Gravity Shift, Prism) have the registered left/right rails, mobile top and below-game fallback. Derive future games from registry, not hardcoded visuals.
- Modes are disabled, development preview and enabled. The overview groups enabled house banners by content. Game Ads edits the placement that supplies both delivery and reporting. A signed receipt tracks a banner at 50% visibility and records clicks separately. House traffic generates no booked revenue.
- Schema 5 removes flagged samples and demo campaign pins on first read, preserving configured banners, placement switches and actual events. The old temporary mode becomes enabled. Back up the configured store before deploying.
- New WebP image uploads: verify extension, actual signature/decodability, maximum bytes and dimensions. Keep uploaded image preview proportional; use matching aspect ratio or higher-resolution artwork in the same ratio. AdSense snippets should use numeric provider slot extraction whenever possible.

## 5. Database status — important before production

The local runtime currently reads/writes .gamiarc-data/ads-db.json through the file-backed adStore (schema v5). GAMIARC_AD_DATA_DIR overrides the directory. Storage errors surface to callers. It does not yet use a MySQL connection. SQL file creation is not proof of database installation, and no Hostinger schema/version or actual data has been verified by these local changes.

Canonical files: docs/mysql/01_create_tables.sql, 02_indexes.sql, 03_seed_games_and_placements.sql, 04_upgrade_existing_tables.sql, 05_verify_schema.sql, README_HOSTINGER_MYSQL.md. Twelve tables preserve the nine originally defined tables and add ad_image_assets, ad_advertisers and game_ad_settings. The binary asset table is intended for validated WebP bytes; creative/placement image_asset_id and short image URL reference the asset. Custom HTML is text in game_ad_placements.custom_code_html; do not create executable server files or duplicate code tables. Registry seed covers all 13 games/45 slots using INSERT IGNORE, not a reset. Fresh DB: 01 -> 02 -> 03 -> 05. Existing Hostinger MariaDB: backup, SELECT VERSION()/SHOW TABLES, 01 -> 04 -> 02 -> 03 -> 05. Do not drop, truncate, or overwrite existing data; check customized live schema before migration.

Next database work: implement server-only pooled connection with environment variables, parameterized SQL/transactions, normalized row-to-current-API mapping, authenticated upload and cacheable binary WebP endpoint keyed by SHA-256. Keep BLOBs out of listing/serve queries, migrate only validated bytes (no bulky Data URIs in serving responses), preserve asset references and stable placement IDs. Test using a disposable MariaDB database, migrate existing legitimate data explicitly and verify production before enabling delivery. No production DB credentials belong in the repo or frontend.

## 6. Production blockers (not changed by this work)

- Admin login and server authorization are required in all environments. See docs/ad-management-setup.md for credential, proxy, data directory and deployment requirements.
- Custom HTML renderer currently uses raw HTML insertion in the game page. Move approved third-party HTML to an appropriately isolated, allowlisted/sandboxed rendering path; prefer structured provider unit IDs. Never grant arbitrary ad code first-party page privileges or trust a remote URL based on file extension alone.
- MySQL adapter and production data migration are not implemented; verify Hostinger limits/version and keep ads disabled until ready.
- Production deployment/build and full real-device/browser testing have not been completed. package.json already contains duplicate Next.js keys (lockfile and installed Next version should be reviewed separately); no package or deployment changes were made in the dashboard work.
- Do not call live provider configuration, billing, or reset endpoints for local QA.

## 7. Testing and local workflow

- npm run dev launches Next dev. Use loopback host 127.0.0.1 only for local admin testing. Use GAMIARC_AD_DATA_DIR pointing at a temporary copy of .gamiarc-data/ads-db.json before mutation tests; the original database remains untouched. Check whether port 3000 already has an isolated dev server before launching another. Never blindly reuse a live server/database for writes.
- Local browser QA: all eight sections navigated; published/upcoming filters verified; Ludo and Tic-Tac-Toe map positions; 160x600, 320x50, 728x90 preview proportions; placement save success in disposable data; mismatched image warning.
- Image tests: node scripts/check-ad-storage.mjs (no external DB, no user-data mutations). Verifies actual valid WebP, non-WebP/disguised PNG, malformed/oversize image, URL policy, registry IDs/count, 12 tables and absence of destructive DDL. API smoke checks: PNG rejected (400), WebP placement saved (200), WebP Creative Library saved (201 with decoded size). UI warning shown before non-WebP reference save.
- Responsive browser QA: 320 and 390 px nominal mobile viewport widths (314/385 CSS content widths after scrollbars), all eight pages loaded, document scroll width matched viewport; menu collapsed after selection, mobile Ludo drawer filled viewport without horizontal overflow and save control height 44 px, campaign View/Duplicate/Edit/Pause/Archive accessible, desktop 1366 px nominal viewport retained sidebar and four-KPI layout. Browser emulation, not a physical phone.
- Earlier route smoke checks returned HTTP 200 for home, games catalogue and all six published game pages; Tic-Tac-Toe local two-player move verified. Last WebP tests checked home and Ludo 200. No exhaustive gameplay certification.
- No changes pushed to GitHub or deployed. Current local working tree includes the owner's existing modifications and the dashboard work.

## 8. Continue safely

Start by reading this handoff, docs/PROJECT_KNOWLEDGE_BASE.md, docs/mysql/README_HOSTINGER_MYSQL.md, then the exact current files for the pending task. Use small scoped changes and validate through the same route the owner uses. The local conversation archive in docs/conversation_archive is historical and intentionally gitignored; do not treat earlier proposals therein as the current schema or authorizations.
