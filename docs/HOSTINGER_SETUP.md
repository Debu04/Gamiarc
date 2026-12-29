# GamiArc • Hostinger setup

**One settings file on your PC:** open `E:\Gamiarc\.env.local` with a text editor. It is ignored by Git. Replace the values after `=` locally. Leave the tracked `.env.example` free of secrets. If the private copy is missing on another computer, copy the example once. A local edit cannot update the hosted site. For production use hPanel as the private settings store (step 5). Keep separate production credentials in a password manager.

## 1. Choose the website address

Use the address left in the browser after redirects. For example, set `NEXT_PUBLIC_SITE_URL`, `PLAYER_ORIGIN` and `GAMIARC_ORIGIN` to `https://gamiarc.com` without a trailing slash. Use `https://www.gamiarc.com` instead if that is the final address. Use `http://localhost:3000` for local development. Only public values may start with `NEXT_PUBLIC_`. The existing local `.env.development.local` overrides three development admin/ad values during `npm run dev`. Leave those separate from production.

## 2. Send verification and recovery emails

1. In [hPanel](https://hpanel.hostinger.com/) open **Emails → your domain → Mailboxes → Add mailbox**. You need an active Hostinger Mail plan with an available mailbox. Create a dedicated sender such as `accounts@gamiarc.com`. Set a unique mailbox password and test webmail. [Mailbox instructions](https://www.hostinger.com/support/1583217-how-to-create-and-manage-mailboxes-for-hostinger-email/)
2. Check the domain’s email DNS status. Follow Hostinger’s [MX, SPF and DKIM setup](https://www.hostinger.com/support/8671304-set-up-a-domain-for-hostinger-email-automatically/). If another provider handles your existing inboxes, do not replace its MX records or publish a second SPF record. Review the DNS arrangement first.
3. Set `PLAYER_SMTP_USER` to the full address and `PLAYER_SMTP_PASSWORD` to its **mailbox password**. Keep `PLAYER_MAIL_ENDPOINT` and `PLAYER_MAIL_SECRET` empty. Those belong to a separately operated HTTPS mail service. The new server code uses [Hostinger Mail SMTP](https://www.hostinger.com/support/1575756-how-to-get-email-account-configuration-details-for-hostinger-email/) at `smtp.hostinger.com`, port 465 with TLS. Confirm these details under **Connect Apps & Devices**. This preset is for Hostinger Mail, not Titan or Gmail.
4. Use only one delivery method. A partially filled SMTP pair blocks the old adapter. Check [sending limits](https://www.hostinger.com/support/1583510-is-mass-mailing-supported-at-hostinger/) before launch.

## 3. Connect the three databases

1. In **Websites → Manage site → Databases**, reuse the existing matching databases or choose **Add database**. Create separate users and passwords. Copy the actual prefixed names and usernames from [database details](https://www.hostinger.com/support/1583552-how-to-find-your-mysql-database-details-in-hostinger/). Usually use `localhost:3306` from the same hosting plan. Your PC’s localhost is a different machine.
2. Back up existing databases and test on copies. In phpMyAdmin select the target, open **SQL** and paste **only section 0 through END PREFLIGHT** from its file. For games, copy only the SQL between `/*` and `*/`, excluding the markers. Reselect the games database after the checks and run `SELECT DATABASE();` separately. If the name is wrong, stop. Stop on REVIEW, duplicate groups or unexpected tables. After checking the results, use **Import → SQL → UTF-8 → Go** on the complete matching file. Review section 5. Skip section 6 cleanup. Do not import over an unknown or mixed schema.

| Order | File under docs/mysql | Connection variable | Current purpose |
| --- | --- | --- | --- |
| 1 | gamiarc_admin.sql | ADMIN_MYSQL_URL | Optional. Skip for current file-backed ads and admin authentication. Fresh SQL placement counts are zero. |
| 2 | gamiarc_games.sql | GAMES_MYSQL_URL | Catalogue and score validation. Expect 108 ranking rules on a fresh install. |
| 3 | gamiarc_users.sql | USERS_MYSQL_URL | Accounts, sessions, email tokens, profiles and personal bests. |

3. Use the matching credentials in each URL. Example with invented values only: `mysql://u123_players:ExampleOnly%40x@localhost:3306/u123_users`. Encode special characters in the username and password separately (`@` becomes `%40`). Prefer long random URL-safe passwords. Never use online password encoders. Use `*_MYSQL_TLS=0` only on a trusted local connection. For remote use a certificate-validating connection with `1`. Keep old `PLAYER_MYSQL_*` blank on new installations. Do not enable remote database access just to run the site. See [CODEX.md](../CODEX.md) for table-level grants, cleanup jobs and rollback.

## 4. Google signup and login

In [Google Cloud](https://console.cloud.google.com/) create or select the GamiArc project. Open **Google Auth Platform → Branding** and add the app name, support email and domain. Under **Audience** choose External for public users, and add testers while testing. Open **Clients → Create client → Web application**. Add the exact production address from step 1 under **Authorized JavaScript origins**. Use a separate development client for localhost. Copy the **Client ID** ending in `.apps.googleusercontent.com` into `PLAYER_GOOGLE_CLIENT_ID`. The popup callback needs no redirect URI or Google client secret. Publish the audience when ready. [Google setup](https://developers.google.com/identity/gsi/web/guides/get-google-api-clientid)

## 5. Apply settings and test

1. Keep existing admin and receipt secrets. Back up the private ad directory including `ads-db.json` and `media/`. Configure `GAMIARC_AD_DATA_DIR` outside the public and release directories. For a new installation use independent random secrets, a strong admin password and a private 32-character Base32 authenticator seed. Enroll that seed first, then set `GAMIARC_REQUIRE_ADMIN_MFA=1`. Login uses password, a space and the current six digits. Keep trusted proxy mode off until verified.
2. Set `PLAYER_FEATURES_ENABLED=1` after schema checks. This also enables eligible private game bests. Keep `NEXT_PUBLIC_LEADERBOARDS=0` until ready. In **Websites → GamiArc dashboard → Environment variables** add each production key/value without surrounding quotes. Choose **Apply changes**. [Restart for runtime changes and redeploy for build variables](https://www.hostinger.com/support/how-to-edit-or-add-environment-variables-after-deployment/). This first release requires a full deployment of the updated code and dependencies. [During new deployment](https://www.hostinger.com/support/how-to-add-environment-variables-during-node-js-application-deployment/) hPanel also supports importing environment variables. Never put a populated file in public_html, public, Git or a deployment archive.
3. Use a test player for signup, verification, sign-out and Forgot password. Check inbox and spam. Use the latest code within 15 minutes. A request acknowledgement does not prove delivery. If delivery fails check mailbox login, DNS, outbound SMTP access, plan limits and server logs. Test Google sign-in with a different email, admin MFA and a guest game. Do not send credentials or email codes in screenshots.

