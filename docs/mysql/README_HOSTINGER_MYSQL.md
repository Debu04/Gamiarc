# Hostinger MySQL Setup Guide for GamiArc Admin & AdManager

Run the 3 SQL files in `docs/mysql/` in order inside **Hostinger hPanel → Databases → phpMyAdmin** (select your database first):

1. `01_create_tables.sql` — Creates all 9 relational tables (`admin_settings`, `ad_provider_connections`, `game_ad_placements`, `ad_creatives`, `direct_campaigns`, `campaign_targets`, `ad_events`, `provider_report_imports`, `admin_audit_log`).
2. `02_indexes.sql` — Adds indexes for fast reporting and filtering.
3. `03_seed_games_and_placements.sql` — Inserts default disabled/INR settings, provider adapters, and all initial game placements.

## Admin Center Password Setup
Set these environment variables in Hostinger (never commit secrets to Git):
```env
GAMIARC_ADMIN_SECRET=your-long-random-session-secret
GAMIARC_ADMIN_PASSWORD=your-admin-center-password
```
In local development (`npm run dev`), if `GAMIARC_ADMIN_PASSWORD` is not set, you can sign in using the local dev passcode `gamiarc-dev-admin`.
