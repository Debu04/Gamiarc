# GamiArc work log

Use this single file for development updates. Append one section per task in chronological order. Read the latest entries before editing, especially when agents are working concurrently. Leave other agents’ documentation and previous entries intact. Record corrections in a later entry. Never include secrets, customer data or raw chats.

Use local time (IST, UTC+05:30). Each heading should include the date, start time, agent and task. Include the starting state and source of the request, changes and code locations, verification, and the next action. Identify the branch and commit when available. Distinguish local work from deployed changes.

## 2026-12-25 23:38 IST — Codex — Took over the existing project

**Starting point.** The owner supplied an archived dashboard conversation. The arcade, games, dashboard redesign, placement previews, WebP work and advertising SQL planning were already present. Those contributions belong to earlier work.

**Action.** Acknowledged the archive as background. Made no changes in this session. The later review found branch `fixes` at `a45db73` with additional local work. That commit alone does not contain the changes below.

**Next.** Inspect the current code before relying on historical setup instructions.

## 2026-12-25 23:48 IST — Codex — Security review and repairs

**Starting point.** The owner requested a site-wide review, then remediation. Reviewed the Next.js application, ad administration, public ad endpoints, credentials, storage, headers and dependencies. The development dashboard had been accessible without the intended login gate.

**Changes.** Began implementation at 23:55 and continued past midnight.

- Restored admin login and server authorization across the admin ad routes. The server requires a distinct secret of at least 32 characters and password of at least 12. Admin sessions last 12 hours. Rotating either credential invalidates sessions.
- Added origin checks, request limits and login throttling. Restricted custom ad markup and applied script policy controls. The main areas are middleware, the root layout, Next configuration and `lib/ads/server/`.
- Added signed, expiring receipts and duplicate-event checks to ad serving and tracking. Updated dependencies including Next.js 15.5.31. Added local security regression scripts.
- Excluded runtime data and environment files from Git. The ad JSON removal was staged in the index. Existing Git history still requires review.

**Verified locally.** The session reported a passing build, security suite and dependency audit. Chrome opened all six boards at desktop and mobile viewport sizes. Checks included login, logout, access denial, dashboard navigation, campaign and advertiser operations, WebP uploads, placements, tracking, CSV export and provider settings using disposable data. This did not test every game scenario or the live host.

**Next.** Before deployment, back up the configured JSON store and copy it to persistent private storage outside the deployment. Set GAMIARC_AD_DATA_DIR and use one Node process while storage is file-backed. Configure GAMIARC_ADMIN_SECRET, GAMIARC_ADMIN_PASSWORD, GAMIARC_ORIGIN and a stable receipt secret. Verify HTTPS, origin checks, edge throttling and CDN behavior. Enable GAMIARC_TRUST_PROXY only when the trusted proxy overwrites X-Real-IP and blocks direct origin access. Review historical data exposure.

## 2026-12-26 00:11 IST — Codex — Admin login and genuine ad reporting

**Starting point.** The owner requested a better login screen, then at 00:18 asked for a Google-style layout and removal of simulated dashboard data. The existing dashboard and configured placements were the starting point.

**Changes.** Replaced the first dark design with a responsive white two-column password form, floating label, show-password control and return link. Admin authentication remains password-based. Updated the admin shell, dashboard styling, ad management components, reporting and JSON store.

Schema 5 removes flagged demo records and stale campaign pins while retaining configured house banners and genuine events. Removed demo restoration controls. The cleanup session reported three demo campaigns, sample advertisers and 210 simulated events removed after backup. New stores start with house defaults, empty campaign and event lists and direct delivery enabled. House impressions have no booked revenue.

**Verified locally.** Checked successful and rejected login, return navigation, responsive layouts, build, tracking and six game pages. The session counted 22 configured house slots across six published games. The registry check counted 45 placement IDs across 13 catalog entries. Configured ads and total inventory are different measures.

**Next.** Confirm the server uses the intended data directory before testing. Verify banner settings and event totals survive restart. Advertising still uses JSON. An advertising MySQL adapter, asset storage and serving, migration rehearsal and rollback checks remain outstanding. Player MySQL configuration does not migrate ads.

## 2026-12-26 00:34 IST — Codex — Desktop fullscreen ad repair

**Starting point.** The owner reported desktop ads disappearing when entering or reopening fullscreen.

**Changes.** Updated the shared fullscreen ad flow in `components/ads/` to use configured placements on each entry. Preserved mobile layout behavior.

**Verified locally.** Chrome displayed test ads on both sides of Tic-Tac-Toe through two fullscreen cycles.

**Next.** Repeat entry, exit and re-entry with hosted ads across the published games. Respect Ludo’s left-only desktop rail. Confirm mobile layouts on physical devices.

## 2026-12-26 00:42 IST — Codex — Independent player accounts

**Starting point.** The owner requested Qlexia-style signup and login with separate player SQL and isolated failures so guest games remain available.

**Changes.** Added the player account UI and navbar integration, `/api/player`, account helpers under `lib/accounts/`, separate SQL under `docs/mysql/accounts/` and player tests. Signup uses a display name, unique email and password of at least 12 characters. Display names may repeat. Passwords use salted scrypt. The browser gets an HttpOnly cookie and MySQL stores a token hash for a seven-day session. Login, logout and session recovery are independent of admin access and game saves. No database credentials fall back to browser storage.

**Verified locally.** Password checks passed. The session tested the interface and unavailable-service path. Successful registration against a real MySQL instance remains unverified.

**Next.** Apply the player 01 creation script to a separate player database. Schedule the 02 cleanup script daily. Configure PLAYER_MYSQL_URL, PLAYER_ORIGIN and PLAYER_MYSQL_TLS with TLS for remote connections. Use a disposable database to test duplicate signup, wrong passwords, refresh, logout, expiration and outage behavior. Check that guest play continues. Email verification and password recovery remain unimplemented.

## 2026-12-26 00:54 IST — Codex — Google player access and form revisions

**Starting point.** The owner requested closer visual alignment with Qlexia, followed by another refinement at 01:00. GamiArc keeps its own branding and accounts.

**Changes.** Refined the white dialog, logo, field spacing, password controls, Google button and phone positioning in `components/accounts/`. Added Google Identity Services and server token verification. GET with the google query parameter starts a ten-minute challenge. POST accepts google, signup, login or logout. Returning Google users are identified by subject. Matching email alone never links accounts. Google login grants no admin privileges.

**Verified locally.** Production build, desktop and mobile viewport checks and offline token verification with test keys passed. No live Google login or hosted database round trip was confirmed.

**Next.** After player schema 01, apply the 03 Google alteration once. Register exact JavaScript origins for a Google web client, set PLAYER_GOOGLE_CLIENT_ID and restart. Verify cancellation, challenge expiration, duplicate password-account email, returning user identity and logout. Clearing the client ID disables Google independently.

## 2026-12-26 01:06 IST — Codex — Documentation review and consolidation

**Starting point.** The owner requested a handoff across chats and then clarified that agents should maintain one dated work log containing only their own contributions.

**Changes.** Reviewed the five available earlier GamiArc threads, archived context, repository history and working tree. Consolidated Codex activity here and reversed my earlier documentation edits elsewhere. No application, database or deployment change was made during this documentation task.

**Verified locally.** The following four checks passed during the review. Run from E:\Gamiarc with dependencies installed and PLAYER_TEST_ORIGIN unset for offline password testing.

```powershell
node scripts/player-test.mjs
node scripts/player-google-test.mjs
node scripts/security-unit.mjs
node scripts/check-ad-storage.mjs
```

The checks covered passwords, Google test keys, admin configuration and session rotation, request limits, origin checks, markup, WebP validation and static registry/schema consistency. Node emitted module-type warnings. No SQL ran. Earlier browser and build results belong to their respective sessions.

**Next.** Review the staged, unstaged and untracked changes before packaging. Protect the existing ad store first. Validate the player database and Google flow, then repeat the isolated security suite and a normal production build on the release revision. Confirm hosted results separately. No push, release or live migration was confirmed. Append the next agent’s dated work below.

## 2026-12-28 22:28 IST — Codex — Three-database consolidation and Hostinger installation

**Starting point.** Branch `untested`, base `0a61638`. The owner asked for three independent schemas, safe fresh installs and upgrades, and no live migration. This entry supersedes earlier numbered SQL instructions, including the Google setup order. Use only the three imports in `docs/mysql/`. No other agent’s guide was edited.

### What changed and what still runs

The only existing MySQL caller was `lib/accounts/store.mjs` via `/api/player`. It now uses the lazy users pool from `lib/server/databasePools.mjs`. The attempt counter insert names its columns explicitly. Three separate pool factories reuse connections within the server process, with up to four connections per pool. Importing the module opens no connection.

Admin authentication still uses the environment-backed session gate. Admin Center, Ad Manager, `/api/admin/ads/*`, `/api/ads/serve` and `/api/ads/track` continue to use the existing JSON services. Keep the configured private data directory and its backups. The admin and games pools have no active callers. Setting their URLs does not switch delivery or rendering. No SQL administrator is seeded. Creating a role row does not grant dashboard access.

Game pages, metadata and catalogue still read code and static assets. Game engines and localStorage saves stay on the device. No new gameplay reporting, progress upload, server-side player tracking or account requirement was introduced.

### Table mappings and migration dependencies

| Target and import | Existing tables retained | New tables and scope |
| --- | --- | --- |
| Admin • `gamiarc_admin.sql` | `admin_settings`, `admin_audit_log`, `ad_provider_connections`, `game_ad_settings`, `game_ad_placements`, `ad_advertisers`, `ad_creatives`, `ad_image_assets`, `direct_campaigns`, `campaign_targets`, `ad_events`, `provider_report_imports` | `admin_accounts` stores password hashes, enabled state and one role per account. `admin_settings` holds platform and ad settings. Campaign dates, times and timezone are the schedule. Target rows assign games, placements, positions or devices. Placement pins remain supported. |
| Users • `gamiarc_users.sql` | `gamiarc_players`, `gamiarc_player_sessions`, `gamiarc_player_attempts` | `player_profiles` holds optional profile fields and preferences. `player_game_data` holds one optional progress, stats and favourite snapshot per player/game. `player_achievements` stores earned definition IDs. All three remain unused. |
| Games • `gamiarc_games.sql` | No prior catalogue tables. Existing game slugs are the shared keys. | `games` holds name, category and publishing status. `game_versions` owns versioned configuration. `game_levels` stores only explicitly authored levels. `game_definitions` holds challenges and achievements. No placeholder levels, rules or versions were invented. |

The old admin 01–05 commands are consolidated in dependency order. The earlier SQL stub contained comments only. The nine-table upgrade now also adds the missing placement source, provider and pinned campaign fields. Creative URL storage expands to LONGTEXT and the default format becomes WebP without converting legacy images. Target values can hold 128-character placement IDs. House events allow a null campaign and a banner ID. Receipt/type uniqueness permits one impression and one click per receipt. Preserve campaign rows by archiving them because legacy event relationships use cascading deletes.

The users script combines the previous 01 and 03 operations, including nullable password hashes for Google-only users and a unique Google subject. The old 02 expiry cleanup remains commented at the bottom for daily maintenance only. No automatic cleanup runs during import. Game slugs and definition IDs are logical links across databases. All foreign keys stay inside one database.

### Hostinger phpMyAdmin — manual setup after owner approval

1. In hPanel create three MySQL databases and three separate users, or reuse an existing dedicated database for its matching purpose. Record the actual account-prefixed names, host and port. Use InnoDB and utf8mb4. Keep the PHP import account separate from runtime credentials where available.
2. Before changing an existing installation, pause writes during the final copy, export structure and data for each source, save the current environment securely and back up the active JSON ad store separately. Check that exports can be restored in staging. Never import the ad JSON as SQL.
3. Open phpMyAdmin for each target. Select the database in the left pane, open **SQL** and run the following read-only preflight. Check the selected name before every import.

```sql
SELECT DATABASE() AS target_db, VERSION() AS server_version, @@max_allowed_packet AS max_packet;
SHOW TABLES;
SELECT table_name, engine, table_collation
FROM information_schema.tables WHERE table_schema = DATABASE();
```

4. **Fresh installation** — skip the copy step. **Already dedicated** — upgrade in place after a staging rehearsal. **Mixed or moving databases** — first use Custom export for the exact table groups above, with structure and data, indexes and foreign keys. Exclude database selection, database creation, destructive statements, replacement writes and unrelated tables. Inspect the dump. Restore each group into its own empty target before running the new imports. Keep original IDs. Restore parents before children if importing separately. For ads restore creatives before campaigns and campaigns before targets/events. For users restore players before sessions and dependent rows. If two destinations already contain conflicting records, stop and reconcile in staging. Never merge an export blindly into populated tables.
5. Inspect existing definitions with `SHOW CREATE TABLE game_ad_placements;`, `SHOW CREATE TABLE ad_events;` and `SHOW CREATE TABLE gamiarc_players;` in the respective databases when present. Compare custom tables against section 1 of each script. Resolve incompatible types, missing primary keys, duplicate Google subjects or receipt/type pairs and customized indexes before import. Conditional upgrades cover the repository schemas. They do not repair arbitrary custom structures.
6. In each selected database choose **Import → Choose file → SQL → utf-8 → Go**. Import the complete matching file once, in this recommended order. **Admin** gets `docs/mysql/gamiarc_admin.sql`, **games** gets `docs/mysql/gamiarc_games.sql`, **users** gets `docs/mysql/gamiarc_users.sql`. There is no cross-database execution dependency. Each file runs definitions, conditional upgrades, indexes, missing defaults and verification in order. No extra numbered SQL, manual Google ALTER, CREATE DATABASE or USE command is needed. Keep prepared statements in the same session. If using the SQL tab paste the entire file at once.
7. Review section 5 results and warnings. Duplicate seed keys on repeat imports are expected. Investigate all other warnings. DDL can commit implicitly. After an error check the failed statement and current structure before retrying. Never reset tables to recover. Validate the following queries in the indicated databases separately.

```sql
-- Admin. Fresh defaults total 13 game switches and 45 placements.
SELECT COUNT(*) FROM game_ad_settings;
SELECT COUNT(*) FROM game_ad_placements;
SELECT setting_value FROM admin_settings WHERE setting_key='globalMode';
SHOW INDEX FROM ad_events;
```

```sql
-- Games. Fresh catalogue totals six published and seven coming soon.
SELECT status, COUNT(*) FROM games GROUP BY status;
```

```sql
-- Users. Confirm password_hash is nullable and google_sub has a unique index.
SHOW COLUMNS FROM gamiarc_players;
SHOW INDEX FROM gamiarc_players;
SELECT COUNT(*) FROM gamiarc_players;
```

Expect 13 admin, 4 games and 6 users tables on clean targets. Existing customized counts may be higher. Compare original and destination row counts, settings, account IDs, campaign dates, placements and event totals. Fresh SQL ad mode is disabled. Existing values are preserved. JSON delivery mode is independent.

### Runtime configuration and cutover

Use local server environment settings or Hostinger Node environment variables. Replace placeholders, URL-encode username and password, and use the real prefixed database names. Never use browser-exposed variables. Set TLS to 1 for remote connections with a trusted certificate. Use 0 only for a trusted local connection without TLS.

```dotenv
ADMIN_MYSQL_URL=mysql://USER:ENCODED_PASSWORD@HOST:3306/PREFIX_gamiarc_admin
ADMIN_MYSQL_TLS=1
GAMES_MYSQL_URL=mysql://USER:ENCODED_PASSWORD@HOST:3306/PREFIX_gamiarc_games
GAMES_MYSQL_TLS=1
USERS_MYSQL_URL=mysql://USER:ENCODED_PASSWORD@HOST:3306/PREFIX_gamiarc_users
USERS_MYSQL_TLS=1
PLAYER_ORIGIN=https://your-canonical-host
```

- Admin and games connection settings are reserved for future adapters. Keep current GAMIARC_ADMIN_SECRET, GAMIARC_ADMIN_PASSWORD, GAMIARC_ORIGIN, receipt secret and GAMIARC_AD_DATA_DIR unchanged. Keep one server process while ads use file storage.
- For existing accounts, leave PLAYER_MYSQL_URL and PLAYER_MYSQL_TLS in place until the users copy passes verification. USERS_MYSQL_URL takes precedence and uses USERS_MYSQL_TLS as its own pair. There is no retry against the old database on failure. For guest-only use leave both account URLs unset. PLAYER_ORIGIN must match the exact HTTPS origin without a trailing slash. PLAYER_GOOGLE_CLIENT_ID remains optional.
- Grant the users runtime SELECT and INSERT on gamiarc_players, SELECT/INSERT/DELETE on gamiarc_player_sessions and SELECT/INSERT/UPDATE on gamiarc_player_attempts. No runtime grants are needed for future game snapshots. Schedule only the two commented expiry statements at the end of the users script daily with a maintenance account permitted to delete expired sessions and attempts.
- Restart after environment changes. Test signup, duplicate email, session refresh, login, logout, guest play, admin login, ad delivery, tracking and SEO before reopening writes. If validation fails, retain both copies, restore the old connection settings and restart. Reconcile any new writes before reverting a database that accepted traffic.

### Verification and remaining work

Local disposable MariaDB 11.4.5 passed all three fresh imports, repeated imports, independent pool selection and retention of edited settings, placement switches and a game name. Tested actual nine-table and twelve-table Git schemas against fresh column types and nullability. Tested player upgrades before and after the earlier Google alteration with an existing password record. Verified house events without campaigns. Compared removed SQL with the new definitions, migrations, indexes, seeds, verification and maintenance commands before removal.

The isolated production build and security suite passed. The browser test initially targeted the hidden player password field. Scoped the test to the admin form without changing the UI. Chrome opened all six boards at 1440 and 390 px. Checked six guest HTML titles and descriptions. Player HTTP checks passed with both URL configurations against the disposable server using a simulated HTTPS Origin header on loopback. Optional player tables remained empty. Offline Google checks used test keys.

Repeat the non-live checks from the repository root with dependencies and Chrome installed. Leave PLAYER_TEST_ORIGIN unset for the offline password check.

```powershell
node scripts/check-ad-storage.mjs
node scripts/player-test.mjs
node scripts/player-google-test.mjs
$env:GAMIARC_TEST_BUILD='1'
npm.cmd run build
if ($LASTEXITCODE -eq 0) { npm.cmd run test:security }
Remove-Item Env:GAMIARC_TEST_BUILD
```

**Next.** Confirm the actual Hostinger version, schema and grants before any approved staging import. Oracle MySQL, hosted phpMyAdmin, physical devices, real TLS and Google sign-in remain unverified. Migrating file-based ads, enabling SQL admin roles or publishing catalogue changes from SQL requires future adapters and a separate data cutover. No live migration or deployment was performed.

## 2026-12-28 22:49 IST — Codex — Existing-table conflict checks and cleanup

**Starting point.** On branch `untested` at `0a61638` with the previous consolidation still local, the owner asked whether previously created tables could conflict. Found another schema in commit `fbd8fb4` with eight ad tables. Its placement table lacks the slot key needed by the seed, creatives use MIME types, and campaigns lack alt text and a daily impression cap.

**Changes.** Each of the three imports under `docs/mysql/` now starts with section 0, a read-only inventory and compatibility check. The admin migration also supports the eight-table release. It fills only newly added slot and format fields from recognized positions and MIME types, preserves custom switches, names and original MIME values, and reports unmapped values. Older nullable fields, legacy indexes and the original MIME column can remain different from a fresh installation. SQL comments mark the migration groups and verification steps. The storage checker now checks preflight coverage and legacy additions. No runtime, UI or gameplay changes in this pass.

**Before importing into an existing Hostinger database** use this procedure in addition to the preceding entry.

1. Export structure and data and restore a test copy first. Select the matching database in phpMyAdmin. Open the matching SQL file as text. Copy only section 0 through the line marked `END PREFLIGHT`. Paste into the SQL tab and click Go. Repeat for each database. This checks metadata and aggregate duplicate counts without changing stored data.
2. Check the database name, every result set and any errors. Stop on `REVIEW`, a nonzero `duplicate_groups`, unexpected tables or incompatible custom types, defaults or constraints. The games script has no duplicate count. If reporting issues, share table definitions and index metadata only. Do not share passwords, session values or data exports.
3. This is a manual review step. Importing a whole file does **not** pause on a warning. Test the full file on the backup copy first. Check section 5, including any unmapped legacy fields. Compare settings, event totals, existing player records and placement switches before approving any production import. Investigate warnings beyond existing tables and duplicate seed keys. Never delete a table to resolve a conflict.

**Verification.** Disposable MariaDB 11.4.5 passed fresh and repeat imports, eight/nine/twelve-table ad upgrades and both prior account variants. A disabled custom placement and a PNG creative retained their metadata. Deliberate wrong keys, missing fields, unrelated tables, an incompatible index and duplicate Google identities were flagged. Local build, API and admin regression tests, six game boards at 1440 and 390 pixels, schema checks, password and offline Google tests passed.

**Cleanup and next step.** Kept exactly three SQL imports. No additional empty source folders or confirmed obsolete source files were found. Retained other agents’ guides and private runtime data. Removed temporary test binaries. No Hostinger database was inspected or changed. Check the actual existing schema before production use.

## 2026-12-28 23:29 IST — Codex — Lightweight accounts, records and rankings

**Starting point.** Branch `untested`, base `0a61638`, with the previous three-file consolidation still local. This entry supersedes the previous table counts and activation steps. The owner requested no visible changes to the existing website. Record collection and public rankings therefore ship off. No live migration, commit, push or deployment was performed.

### Where the code lives

- The only SQL imports remain in `docs/mysql/`. The server-only environment template is `.env.example` except for the public UI build flag. Never put credentials in a NEXT_PUBLIC variable.
- `lib/server/databasePools.mjs` creates independent lazy mysql2 pools (four connections each per process, three-second connect timeout, no unbounded wait queue). Account queries use bound parameters and a four-second execution timeout. The serving path for ads does not open an admin SQL connection.
- `lib/accounts/`, `app/api/player/` and `components/accounts/PlayerAccount.jsx` handle manual and Google access and the session marker. The marker alone cannot authenticate. Session identity comes from the HttpOnly cookie. Google sign-in uses a verified subject and nonce. Email collisions never merge accounts. There is no account-linking endpoint.
- `lib/records/` and `app/api/records/route.js` implement completion-only submission, checks, rankings and opt-in. The existing navbar and mobile trophy controls and `app/leaderboards/page.js` are gated by the build flag. The redirect in `next.config.mjs` remains in effect when disabled. No new game controls, layout or storage keys were introduced.
- `lib/ads/server/`, ad serving, admin creative, placement and overview handlers, and `app/ad-media/[file]/route.js` handle new image paths, aggregation, reporting, cached serving and admin MFA. Existing user data, the other agents’ guides and local storage helpers were retained.

### Current database mapping

| Import | Fresh installation and earlier names |
| --- | --- |
| `gamiarc_admin.sql` | 13 base tables and six invoker views. `admin_users` reads `admin_accounts`. `ad_campaigns`, `ad_placements`, `ad_assignments`, `platform_settings` and `admin_audit_logs` map respectively to `direct_campaigns`, `game_ad_placements`, `campaign_targets`, `admin_settings` and `admin_audit_log`. Keep `ad_creatives`, `ad_advertisers`, `game_ad_settings`, `ad_provider_connections` and `provider_report_imports`. Added `admin_sessions` and `ad_daily_stats`. |
| `gamiarc_users.sql` | Six base tables and three invoker views. `users` reads `gamiarc_players`, `user_sessions` reads `gamiarc_player_sessions` and `user_auth_accounts` projects the existing unique Google subject. Keep `gamiarc_player_attempts`. Added `user_auth_tokens`, `user_favorites` and `user_game_records`. Random public aliases are independent of display name and email. No duplicate credential stores. |
| `gamiarc_games.sql` | Five base tables. `games` keeps game_id and name, with generated slug/title, version, publishing metadata and thumbnail path. `game_categories` groups the catalogue. `game_settings` and `game_daily_stats` are available for dynamic settings and aggregates, with no gameplay writes enabled. `leaderboard_categories` holds 108 comparable categories across five games. |

The views are compatibility names over existing records. Do not grant the browser or public API direct access to views containing credential fields. SQL admin users, roles, sessions and daily totals are prepared for a later cutover. Existing signed admin sessions and private ad file storage still run the website. SQL settings do not override JSON. Static game rendering, SEO and game assets still use the shipped registry. The games database is accessed only for record eligibility.

### Hostinger installation and rollback

1. Export structure and data from every source, save environment settings privately and copy the entire configured GAMIARC_AD_DATA_DIR including `ads-db.json` and `media/`. Verify restore on staging. Use three dedicated databases and different runtime credentials. Use the exact hPanel prefixes. When splitting an old shared installation, copy base tables into empty staging targets by the mapping above, with foreign key parents first. Preserve IDs. Do not import old views or merge populated targets blindly.
2. In phpMyAdmin select each matching database. In **SQL** paste only section 0 through END PREFLIGHT from the matching file and run it. Check the selected name, engine, required columns, primary keys, uniqueness and duplicate groups. Stop on REVIEW, errors, unexpected names or incompatible definitions. Inspect any existing views and legacy tables. Check `SHOW GRANTS;` for migration privileges including CREATE VIEW, ALTER, INDEX and DML. Check version support for generated columns, RANDOM_BYTES and prepared DDL. A full import cannot pause automatically on warnings.
3. On the disposable copy first, use **Import → SQL → UTF-8 → Go** with the complete matching script in this order: admin, games, users. There are no cross-database foreign keys. Fresh and repository upgrades use the same files. Keep prepared statements together. DDL implicitly commits. Review section 5 and compare earlier IDs, permissions, counts, custom placements and player data. Also run the following separately in the corresponding databases.

~~~sql
-- Admin
SHOW FULL TABLES;
SELECT COUNT(*) FROM game_ad_placements;
-- Games
SELECT game_id, COUNT(*) FROM leaderboard_categories GROUP BY game_id;
-- Users
SHOW INDEX FROM user_game_records;
SELECT COUNT(*) FROM gamiarc_players WHERE username IS NULL;
~~~

4. Expect 45 seeded placement IDs, 13 catalogue slugs and zero missing aliases immediately after installation. Existing records may increase totals. Validate real hosting compatibility before approving a production copy. Pause writes for final export and cutover. Run no cleanup statements during installation.
5. With a dedicated runtime user grant only SELECT on games and leaderboard_categories in the games database. Users runtime needs SELECT, INSERT, UPDATE on gamiarc_players, gamiarc_player_attempts and user_game_records, SELECT/INSERT/DELETE on gamiarc_player_sessions, and SELECT/INSERT/UPDATE/DELETE on user_auth_tokens. No game-history, admin database or DDL grants are needed for runtime. Schedule the expired-session, attempt and token cleanup statements under a separate maintenance role. Never use database root in the app.
6. In Hostinger Node environment settings put URL-encoded connection strings in USERS_MYSQL_URL and GAMES_MYSQL_URL. Set the corresponding USERS_MYSQL_TLS and GAMES_MYSQL_TLS to 1 for remote TLS. ADMIN_MYSQL_URL and ADMIN_MYSQL_TLS are reserved. PLAYER_MYSQL_URL and PLAYER_MYSQL_TLS remain a legacy users fallback only when USERS_MYSQL_URL is absent. Use the exact HTTPS origin without a trailing slash for PLAYER_ORIGIN and GAMIARC_ORIGIN. Configure PLAYER_GOOGLE_CLIENT_ID in Google’s matching web client. Keep the existing independent admin and receipt secrets.
7. **Before production admin access**, provision a private random 32-character uppercase Base32 GAMIARC_ADMIN_TOTP_SECRET without padding in an authenticator and on the host. Set GAMIARC_REQUIRE_ADMIN_MFA=1. Use six digits, SHA-1, 30 seconds, synchronized clocks. In the unchanged password field enter the admin password followed by one space and the current six digits. Production defaults to requiring MFA and fails closed without a secret. Test before rollout and retain secure hPanel recovery access. Changing the factor invalidates prior sessions. Replay protection is process-local. Keep the JSON store on one process. Enable GAMIARC_TRUST_PROXY only behind a restricted proxy that replaces X-Real-IP. Apply edge limits for auth, records, ads and body size.
8. Configure PLAYER_MAIL_ENDPOINT as a trusted HTTPS transactional mail adapter and PLAYER_MAIL_SECRET as a separate bearer secret of at least 32 characters. The adapter receives JSON with email, purpose (verify or reset), code and expiresMinutes. Never log codes. A 202 response acknowledges a request without confirming delivery. Google-only accounts do not acquire passwords through reset.
9. Restart with PLAYER_FEATURES_ENABLED=1 only after the server schemas and grants are tested. This enables the access and record endpoints and starts submitting eligible authenticated bests. NEXT_PUBLIC_LEADERBOARDS=1 is a separate build-time opt-in for the existing ranking page and controls. Rebuild after changing it. Keep both at 0 for the previous public experience. Do not enable publishing before testing the moderation and privacy policy. Roll back with the feature switches, rebuild and restore the prior known-good release and connection settings if necessary. Preserve both copies and reconcile any intervening writes. A rollback to the old ad reader also needs its original JSON snapshot because it cannot count aggregated buckets. Keep new media and post-cutover traffic for reconciliation.

### Authentication and game contract

The new POST `/api/player/access` actions use same-origin JSON. A signed-in player sends `requestVerification`, then `verify` with code in the same account. Password recovery sends `requestReset` with email and then `reset` with code and a 12–128 character password. Codes are random, single-use, hashed in SQL and valid for 15 minutes. Reset revokes existing sessions. These are API flows only. A mail adapter and separate user-facing entry point are still needed for self-service in a browser. No additional forms were added.

Guest progress, unfinished boards, detailed statistics, settings, match history and offline saves stay local. New games add a bounded rule to `lib/records/categories.mjs` and a matching seed in the games SQL. Only compare identical game, category and version. Use a new key for incompatible rules. Capture beginRecord() when a new attempt starts and call finishRecord(owner, game, key, integerValue) once after successful validation. Clear eligibility for assistance or a different user. No guest import, retry queue, polling, full saves or per-move server calls. The first candidate in a new session may be below the server best. The atomic upsert retains the better result and its original tie time. Network failures never block gameplay.

| Game | Enabled measurements and exclusions |
| --- | --- |
| Tic-Tac-Toe | Consecutive AI wins by difficulty in one match. Loss, draw, abandoned round and difficulty changes reset eligibility. No local multiplayer. |
| Sudoku | Completed classic puzzles by difficulty without hints. Local whole seconds converted to milliseconds. Timed, daily and resumed puzzles excluded. |
| Gravity Shift | Highest campaign level unlocked, capped at 48, and times per fixed campaign level. No randomized comparisons. |
| Nexus | Fewest moves per fixed journey seed without hints. No endless, rotating or move-limit puzzles. |
| Prism | Score per classic level and Time Rush. Zen and changing daily boards excluded. |
| Ludo and Solitaire | No fair Ludo ranking yet. Solitaire has no published implementation. |

GET `/api/records?game=sudoku&key=easy` returns at most 100 public results and an independent private best. POST accepts game, key, version, value and the session marker returned by the player API. Visibility uses a separate optIn boolean and marker. The cookie determines identity. Public results require an active verified account and explicit opt-in. Only generated usernames and scores are returned. The UI uses a local icon. All results are unverified client reports. No prizes or competitive trust should depend on them. Indexed order uses normalized value, first achievement timestamp and user ID. Public rows cache for ten seconds and category checks for sixty seconds per process. Private responses use no-store. The per-player write limit is 24 per minute. Shared IP limits can affect unrelated players if no trusted proxy is configured. No production load capacity has been established.

### Storage, cleanup and checks

New uploads are decoded as WebP and stored at content-addressed paths in the private media directory. The public media handler accepts only a 64-hex WebP filename. Existing data URIs and URLs remain readable. Back up the entire directory. Never delete artwork based on filename age. Serving reuses the file snapshot until its revision changes and signs fresh receipts. Legacy events count as one. New impressions and clicks increment daily dimension buckets. A separate one-hour receipt map is capped at 10,000 entries. Tracking rejects additional unique receipts at capacity. Review this cap, file growth and single-process throughput before scaling.

The earlier numbered SQL removals remain part of the pending changes. No unrelated routes or game storage helpers were removed. Section 6 in each SQL file lists commented cleanup only. Retain old ad_image_assets and ad_events until path export, receipt expiry and reconciliation. Retain player_profiles, player_game_data and player_achievements until preferences, favourites and awards are preserved. Prior code never wrote game snapshots. For any custom data, inspect the exported JSON and extract comparable bests on staging before considering removal. There is no safe generic interpretation of custom progress. Preserve game_levels, game_versions and game_definitions until custom content and all references have been archived. No destructive command runs during import.

**Verification this session.** Production-mode isolated builds and the browser/security suite passed with the public leaderboard flag set to 1 and 0. Chrome opened the six boards at 1440 and 390 px. Verified admin navigation, access checks, TOTP unit vector and replay rejection, ad delivery, WebP byte round-trip, unrelated media path rejection, tracking and campaign operations. The default test suite uses isolated admin credentials and explicitly disables MFA for the browser fixture. On disposable MariaDB 11.4.5 tested fresh and repeated imports, 8/9/12-table ad upgrades and pre/post-Google player schemas. Simulated HTTPS Origin on loopback, mocked the mail adapter and used local Google test keys. Tested two accounts, duplicate email, logout, cross-session rejection, verification, expired/reused reset codes, old session invalidation, concurrent improvements, both directions, opt-in and opt-out and deterministic top 100 from 105 ties. A 390 px browser loaded real test rankings. A browser completed one Sudoku using the disposable session and local solution fixture with exactly one record submission. Checked localStorage survived reload. Other games received board smoke checks, not full completion certification.

To repeat the build use the PowerShell commands in the earlier entry with NEXT_PUBLIC_LEADERBOARDS set before building. For disposable account API tests only, set PLAYER_TEST_ORIGIN to the local test origin and PLAYER_TEST_CREATE=1 before running node scripts/player-test.mjs. This creates a disposable account and, when enabled, test bests. Clear both test variables afterward. Never run creation tests against production. Remaining checks include real Hostinger grants/version, Oracle MySQL, live HTTPS and OAuth/email delivery, real devices, production admin MFA enrollment, capacity and sustained traffic. No live service was changed.

## 2026-12-29 22:28 IST — Codex — Player profiles and Admin Center user management

**Starting point.** Branch `untested`, base `d85ae6c`. The owner requested player profile editing and administrator access controls similar to Qlexia. Used the existing GamiArc account dialog and dashboard. No Qlexia credentials, data or private pages were accessed.

**Player flow.** Sign in and select your name in the navigation. The saved account row is the profile, including for existing players. Change the display name, unique public username and avatar, then choose Save changes. Usernames are normalized to lowercase and allow 3–24 ASCII letters, digits or underscores. A published leaderboard entry uses the public username. Email, provider, verification state and join date are read-only. Seven local avatar choices avoid arbitrary uploads and remote image requests. Changing email and linking providers require separate verification workflows and remain outside this editor.

**Admin flow.** Open /admin → Users. Search by the beginning of a name, email or username. Results load on demand in pages of 20. Confirm Sign out devices, Suspend or Restore. Status changes and revocation invalidate sessions and outstanding verification/reset tokens together. Restoration requires a fresh sign-in. No player deletion, password display, account impersonation or admin promotion is offered. Suspending an account preserves records and hides it from rankings after cache expiry.

**Implementation.** PlayerAccount and ProfileEditor call GET/PATCH /api/player/profile. Writes are scoped to the session with a marker and an allowed set of fields. AdminAdManagerPanel mounts UsersTab, which uses GET/PATCH /api/admin/users under the existing admin session and origin checks. Account store checks status inside the login transaction, including when player features are rolled back on an upgraded schema. Older schemas without status retain the earlier login flow. The profile and admin actions invalidate the local ranking cache. No gameplay or advertising delivery code changed.

**Activation.** No new table or SQL import is required on the current users schema. Confirm the previous users migration, USERS_MYSQL_URL, TLS, exact PLAYER_ORIGIN and GAMIARC_ORIGIN and existing admin MFA configuration. Set PLAYER_FEATURES_ENABLED=1 and restart. This shared switch also enables eligible private game record submissions. Public leaderboard navigation has its own build flag. The users connection needs SELECT and UPDATE on gamiarc_players and SELECT and DELETE on sessions and tokens in addition to existing login grants. Deploy the new application code together. Roll back the profile UI and handlers only with care to preserve suspension enforcement.

**Verification and next steps.** The isolated production build and security suite passed, including existing ad workflows and all six boards at 390 and 1440 px. Disposable MariaDB 11.4.5 with simulated HTTPS Origin and test sessions passed profile isolation, duplicate username rejection, local avatar restrictions, read-only email, regular-user denial, search, pagination across 23 accounts, suspension, restoration and forced logout. Chrome saved a profile at 390 px, opened Users at 1366 px and checked it fit at 390 px. Test production MFA, database permissions and actual device behavior on staging before deployment. No live user, database or deployment changes.

## 2026-12-29 22:34 IST — Codex — Email verification, recovery and password changes

**Starting point.** Branch `untested`, base `d85ae6c` plus local profile work. The owner requested Qlexia-style account security options. Reused the GamiArc dialog, existing access route, hashed mail tokens, account sessions and mail adapter. No private Qlexia implementation was accessed.

**User flows.** Password registration automatically requests a verification code when account features are enabled. Returning unverified password users get a verification prompt. Verification is optional for play and remains necessary for public ranking opt-in. The profile offers Verify email while unverified and Change password for password accounts. Sign in → Forgot password accepts an email address. I have a code also works after reopening the dialog. Copy the latest code into the form. Google-only accounts use Google recovery. No additional schema migration is required on the current users schema.

**Implementation.** PlayerAccount, AccountAccess and ProfileEditor use POST /api/player/access. The player login handler and account store identify unverified accounts after successful authentication. Codes use 16 random bytes encoded as 32 hexadecimal characters. Previously issued 64-character codes remain acceptable until expiry. Mail contains no password. Only digests are stored, with 15-minute expiry and one active code per user and purpose. Request responses conceal registration status. Verification requires a matching signed-in account. Password changes use the current password, five attempts per account per 15-minute window and a transactional recheck of the session and previous hash. Both reset and change revoke existing sessions and outstanding mail codes in the password update transaction. Passwords are still hashed with salted scrypt.

**Setup and verification.** Set PLAYER_FEATURES_ENABLED=1, exact HTTPS PLAYER_ORIGIN, PLAYER_MAIL_ENDPOINT and PLAYER_MAIL_SECRET (at least 32 characters) on the server, then restart. The HTTPS endpoint must accept bearer-authenticated POST JSON with email, purpose (verify or reset), code and expiresMinutes and send the code privately. Do not log the body. Monitor delivery separately from request acceptance. Keep the existing user database grants and expiry maintenance. No real messages sent.

Production-mode build and regression suite passed, including admin, ads and all six boards at desktop and mobile widths. Disposable MariaDB and simulated HTTPS Origin with mocked mail passed mobile registration, verification and profile password change, desktop forgot/reset, returning login, resend invalidation, wrong-account rejection, expired/replayed codes, cross-origin rejection, wrong current password, multi-device revocation and new-password login. Extended scripts/player-test.mjs for password changes. Check actual inbox delivery, hosted HTTPS cookies and physical devices on staging. No deployment or live data changes.

## 2026-12-29 22:47 IST — Codex — Hostinger settings and direct account email

**Starting point.** The owner requested one private settings file and a separate short setup guide. The existing code required a custom HTTPS mail adapter. Hostinger mailbox credentials are different from that adapter’s credentials.

**Changes.** Added the ignored local .env.local worksheet and updated the safe .env.example template. The existing development admin overrides were preserved. See [Hostinger setup](docs/HOSTINGER_SETUP.md) for databases, mailbox DNS, Google client, MFA and deployment. lib/server/accountMail.mjs and the access API use Nodemailer over verified TLS on smtp.hostinger.com:465 when PLAYER_SMTP_USER and PLAYER_SMTP_PASSWORD are configured. Leave PLAYER_MAIL_ENDPOINT and PLAYER_MAIL_SECRET empty for this method. If both SMTP settings are absent the existing HTTPS adapter still works. No browser credentials, database migration, production settings or UI changes were required.

**Checks and next steps.** The offline account-mail-test script checked both message bodies, recipient restrictions and TLS options without sending mail. Production dependency audit reported zero known vulnerabilities. Google offline checks, isolated production build, admin, ad and six-game regression tests passed. Git ignored .env.local, the standalone build excluded it and a dummy SMTP password was absent from browser assets. Configure production secrets in hPanel, deploy and test real inbox delivery, live Google login, database access and MFA. No live mail or deployment took place.

## 2026-12-29 | Codex | SQL cleanup and upgrade checks

**Starting point.** Reviewed the three scripts at 4069ff7 against the file-backed ad registry, static catalogue, account queries and score validation.

**Changes.** This supersedes earlier SQL seed counts. Admin imports no longer insert provider, settings, game or placement rows. Existing rows remain. Games creates three tables (games, game_categories, leaderboard_categories). It retains 13 catalogue entries, generates 98 numbered rules alongside 10 fixed rules and leaves artwork to the static registry. Existing game_settings and game_daily_stats tables are flagged for review. User schema and runtime unchanged. Updated scripts/check-ad-storage.mjs and the Hostinger guide.

**Verification and next steps.** Local MariaDB 11.4.5 passed repeat imports on three empty databases, three previous schemas, three historical admin releases and the password account schema. All rule keys, metrics and directions matched the application. A disabled rule and 45 existing placements survived. No production changes. No import needed solely for this cleanup. Before any upgrade, export backups and run section 0 separately on copies. Check external consumers and archived data before considering removal of legacy tables.

## 2026-12-30 | Codex | Games import error 1044

Hostinger reported information_schema as the CREATE target. The exact session change is unconfirmed. Isolated section 0 as a manual comment block, replaced the verification inventory with SHOW TABLES and retained conditional column checks for upgrades. Updated the guide and import regression check. Recheck the selected games database before retrying in phpMyAdmin. No live SQL executed.

## 2026-12-30 | Codex | Hostinger object inventory

Screenshots show 3 games tables, 6 player tables plus 3 views and 14 admin tables plus 6 views. The account and ranking queries use base tables. Removed automatic creation of unused compatibility views from the admin and user scripts and added a regression check. Existing objects remain untouched. Retain catalogue rows, ad settings and placements. Only retire the extra legacy ad_events table after verifying zero rows and no external consumers. Check external reports before manually retiring aliases. No hosted changes.

## 2026-12-30 | Codex | Three database integration

**Starting point.** At 8f28353, player accounts and scores used the users pool and score validation used games. The static library and file-backed ads did not use the other SQL paths. All local URL slots were blank. No production access was established.

**Changes.** The server catalogue uses games and game_categories, retaining static routes, guest fallback and matching escaped JSON-LD. User management continues to use the player tables. The admin pool now verifies the configured owner and revocable hashed sessions after the existing password/MFA check. SQL ad reads and transactional configuration edits use settings, games, providers, placements, creatives, advertisers, campaigns, targets and audit rows. Reports use provider imports and daily counters. New ad_receipts stores only expiring hashes for atomic cross-worker deduplication. This supersedes the prior 13-table admin recommendation. Guest storage, ad media and game assets remain outside MySQL. No API for favorites or provider imports was added.

**Validation and handoff.** Disposable MariaDB with separate limited users, repeated schema loads, 108 rules, player sessions, SQL-backed user listing, owner suspension and logout, homepage/library overrides, concurrent configuration conflict, migration preview/import and repeat protection passed. Production build, security checks, Admin Center, ads and six games checked with file and SQL storage at 1440 and 390 pixels. See docs/HOSTINGER_SETUP.md section 3 for provisioning and rollback. Production requires real credentials, owner authorization, the receipt table and reconciliation of live ad data. No live migrations, ad imports, email sends or deployments.
