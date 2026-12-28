# GamiArc advertising schema — Hostinger MariaDB

Updated 25 December 2026. This is the canonical SQL record, not proof of live installation. The application still uses the JSON ad store in lib/ads/server/adStore.js. A MySQL adapter, authenticated asset upload/public cached asset serving endpoint and data migration are needed before the production database is used.

## Run order

- Select the correct GamiArc database in Hostinger phpMyAdmin and export a backup. Run SELECT VERSION(), @@max_allowed_packet; SHOW TABLES;. The scripts use MariaDB conditional ADD COLUMN/INDEX syntax.
- **Fresh database:** 01_create_tables.sql → 02_indexes.sql → 03_seed_games_and_placements.sql.
- **Existing database (including the original nine tables):** 01_create_tables.sql (creates missing tables only) → 04_upgrade_existing_tables.sql (adds missing columns only) → 02_indexes.sql → 03_seed_games_and_placements.sql (inserts missing primary keys only).
- Run 05_verify_schema.sql to check schema and counts. Review SHOW CREATE TABLE for any customized schemas first. No script drops tables, deletes rows, replaces configuration, or resets data.

## Twelve necessary tables

| Table | Responsibility |
|---|---|
| admin_settings | Global delivery mode, currency, consent, defaults, dataset flag |
| ad_provider_connections | Direct/AdSense/GAM configurations and status |
| game_ad_settings | Independent game-level on/off switch |
| game_ad_placements | Stable IDs, sources, banner metadata, code text/label, provider unit, campaign |
| ad_image_assets | Shared validated WebP bytes + content hash and image metadata |
| ad_creatives | Creative Library, image URL/asset ID, destination and dimensions |
| ad_advertisers | Advertiser directory and contacts |
| direct_campaigns | Scheduling, mobile/desktop creatives, campaign financials |
| campaign_targets | Game, placement, position, device targeting |
| ad_events | Direct campaign impressions/clicks |
| provider_report_imports | Provider-reported metrics |
| admin_audit_log | Administrative changes |

No per-game tables, duplicate code-file table, player data, or duplicate blobs. Custom HTML remains text in game_ad_placements.custom_code_html, never an executable server file. New binary images are WebP only, max 1,500,000 bytes; older creatives remain unchanged. The seed reflects the actual registry: 13 games, 45 placements (23 published, 22 upcoming). Upcoming games start paused; global delivery defaults disabled; existing values remain unchanged.

## Integration still required (no production connection yet)

- Server-only pooled MariaDB connection with Hostinger environment credentials. Never expose secrets in frontend variables or Git. Map current API shape, use parameterized SQL and transactions. Decode settings values as appropriate (JSON arrays/objects and booleans). Use campaign target type placement as well as game/position/device.
- Validate actual WebP bytes and dimensions on upload, deduplicate by SHA-256 hex asset_id. Save short asset URL and nullable image_asset_id in placement/creative records. Store bytes once. No SELECT * with image_data in listing/serve responses. Provide authenticated upload and public binary GET with image/webp, nosniff, ETag/cache headers. Never fetch arbitrary external URLs from server. Existing link-only .webp URLs remain references; the actual remote bytes cannot be guaranteed by extension alone.
- Migrate from an exported copy of the JSON DB with a dry run, skip demo records, preserve existing SQL records, migrate valid uploaded WebP bytes and reference IDs transactionally. No automatic activation. Do not overwrite production rows.
- Restore authentication (fail closed in production) and isolate/allowlist approved HTML ad code before enabling delivery. Keep global mode disabled until verified.
- Test on a disposable MariaDB database. Do not rely on table creation alone to connect the application.

## Admin authentication

Set GAMIARC_ADMIN_SECRET and GAMIARC_ADMIN_PASSWORD in the Hostinger server environment, never commit them. Admin Center currently has its testing login gate removed; restore the gate and server-side fail-closed behavior before deployment.

## Local regression check
From the project root run "node scripts/check-ad-storage.mjs". It checks WebP byte validation and registry/schema alignment without accessing the database. The SQL files were reviewed but have not been executed against Hostinger.
