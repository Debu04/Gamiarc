# Player accounts

This module is independent of ads, admin login and game data. Qlexia accounts are separate. Display names can repeat. Email is unique. Password registration does not verify email. Google registration requires a verified Google email. Password recovery is not implemented.

## Setup

1. In phpMyAdmin select an empty player database, then import 01_create.sql. No ads scripts are required. CREATE IF NOT EXISTS does not upgrade incompatible tables.
2. Give the runtime user SELECT and INSERT on gamiarc_players, SELECT, INSERT and DELETE on gamiarc_player_sessions and SELECT, INSERT and UPDATE on gamiarc_player_attempts. Schedule 02_cleanup.sql daily under a maintenance user with DELETE permission on sessions and attempts.
3. Set these server variables in E:\Gamiarc\.env.local locally or the host's environment settings in production. URL-encode the username and password. Enable TLS for remote MySQL using a trusted certificate.

```dotenv
PLAYER_MYSQL_URL=mysql://username:encoded_password@localhost:3306/player_database
PLAYER_ORIGIN=http://localhost:3000
PLAYER_MYSQL_TLS=0
```

Use the exact HTTPS origin in production, without a trailing slash. Set PLAYER_MYSQL_TLS=1 for remote connections. Redirect other hostnames to the canonical origin. Restart after changes. Never expose the database URL to browser code.

## Checks

From E:\Gamiarc run npm ci and npm run dev. In a second PowerShell window run the following against a disposable local database only. It leaves one test player with the printed email.

```powershell
Set-Location E:\Gamiarc
$env:PLAYER_TEST_ORIGIN='http://localhost:3000'
$env:PLAYER_TEST_CREATE='1'
node scripts/player-test.mjs
```

With PLAYER_TEST_CREATE unset the HTTP test expects a missing database (503). Without PLAYER_TEST_ORIGIN only password tests run.

## Maintenance

- components/accounts contains the dialog mounted by components/layout/Navbar.jsx. app/api/player/route.js handles guest lookup, signup, login and logout. lib/accounts/store.mjs owns parameterized queries. Keep schema changes in new numbered SQL files. lib/accounts/password.mjs owns the versioned scrypt format.
- Seven-day sessions use a random HttpOnly cookie and a SHA-256 digest in MySQL. A failed logout may leave the session active. Retry after restoring connectivity.
- For 403 check the browser origin. For 503 check database access, schema, TLS and capacity. Removing PLAYER_MYSQL_URL and restarting disables database access without changing games. No local fallback stores credentials.
- Limits per fixed 15-minute window are ten requests per email per action and 600 overall, with two concurrent password jobs per process. Configure per-client limits at the trusted proxy before public launch to reduce abuse of the shared quota. Review capacity as traffic grows.

## Google signup and sign-in

1. Select the player database in phpMyAdmin. Run 01_create.sql for a new database, then run 03_google.sql once. Existing installations with 01 already applied only need 03. It adds a unique Google subject and permits a null password for Google-only players.
2. In Google Cloud Console use Google Auth Platform > Branding to set the app name, support email and authorized domain. Configure Audience and test users as needed. Under Clients create a Web application client for Gamiarc. Add each exact Authorized JavaScript origin, including http://localhost:3000 for development and the production HTTPS origin. No redirect URI or client secret is needed for the popup callback.
3. Set PLAYER_GOOGLE_CLIENT_ID to the web client ID ending in .apps.googleusercontent.com in .env.local or the hosting environment. Set PLAYER_ORIGIN to the matching origin and restart. Clear PLAYER_GOOGLE_CLIENT_ID to disable Google independently.
4. Sign up with a test Google account. Sign out and use Sign in with Google. Confirm the same player ID is reused. Test cancellation and a duplicate password-account email. A duplicate must leave the existing account unchanged. Reopen the dialog if the ten-minute challenge expires.

GoogleButton.jsx loads Google Identity Services only when the dialog opens. lib/accounts/google.mjs verifies the ID token using Google's public keys. The subject identifies returning users. We do not link accounts by email, store Google tokens or grant admin access. Server outbound HTTPS to www.googleapis.com is required. Run node scripts/player-google-test.mjs for offline verification tests.
