# Plane game (demo, play-money only)

## Project layout
- `index.html` - the entry point (open this file): the game. It loads everything below in the right order.
- `login.html`, `register.html`, `forgot.html`, `deposit.html`, `withdraw.html` - separate pages (withdraw.html is opened by the "Withdraw" button of the deposit page). The gear button / "+" / links move between them (gear -> login or deposit, close -> back to the game). Each one loads the same scripts and `js/router/01-page-router.js` decides what the page shows (`<body data-page="...">`).
- `js/router/` - the page router (navigation between the pages above). E-mail links (activation / reset) still land on `index.html` and open the "new password" screen there.
- `config.js` - Supabase URL + public anon key (leave empty to run fully offline).
- `js/game/` - the game itself (16 files, numbered in load order: helpers, texts, state, bet panels, round flow, online sync, canvas drawing, game loop, wiring).
- `js/auth/` - account pages (13 files: login, register, human check, forgot password, e-mail link landing).
- `js/deposit/` - deposit page (5 files).
- `js/notify/` - notifications page (notifications.html, opened by the envelope button in the header of the deposit / withdraw pages). SQL: `supabase/010_notifications.sql` (run after 009): the admin's approve / reject creates a message; opening the page marks all as read.
- `js/withdraw/` - withdraw page (2 files, re-uses the deposit helpers/styles). SQL: `supabase/009_withdrawals.sql` (run after 008). The amount is taken from the balance when the request is made; the admin approves (money sent by hand) or rejects (amount returns); the player can cancel a pending request.
- `css/game/`, `css/auth/`, `css/deposit/` - the styles, split the same way and loaded in numeric order (order matters).
- `assets/` - images and fonts. `supabase/` - SQL files (run in the order given below).
- Files of one JS group share one scope, so keep the numeric order in `index.html`.
- The connection check in `js/game/10-loaders-and-connection.js` pings `config.js` (tiny file) every 2.5 s; do not delete `config.js`.

## Run offline
Open `index.html` (leave `config.js` empty). Everything is simulated locally.

## Run with Supabase
1. Supabase -> Database -> Extensions: enable `pg_cron`.
2. SQL Editor: run `supabase/001_plane_game.sql`, then `supabase/002_fix_and_lazy_tick.sql` (fixes the pg_config name clash and makes rounds advance without pg_cron).
   Then run `supabase/005_exact_crash_cap31_and_ids.sql` (exact crash timing, hard ceiling x31, full player ids in the dashboard).
   If something is wrong, run the blocks of `supabase/003_check.sql` and read the results.
   Then run `supabase/006_email_auth.sql` (login by e-mail / ID / username).
   Rooms: after 012_rooms.sql run `supabase/013_rooms_fix.sql` (all rooms run non-stop via pg_cron; players move only between rounds).
   Then run `supabase/014_move_after_crash.sql` (the room is picked right after the crash).
3. Authentication -> Providers -> Email: enable, and turn **ON** "Confirm email" (accounts now use a REAL e-mail and must activate it).
4. Authentication -> Providers/Settings: allow sign-ups. Then Authentication -> URL Configuration:
   set **Site URL** to the address where the game is hosted and add the same address to **Redirect URLs**
   (activation and password-reset links come back to it).
   Authentication -> Emails -> SMTP Settings: add your own SMTP (Resend, Brevo, Gmail app password...).
   Supabase's built-in mail server only sends a few e-mails per hour, which is not enough for real players.
   Optional: edit the "Confirm signup" / "Reset password" templates (Authentication -> Emails) to your language.
5. `config.js` already holds the project URL + public anon key (never the secret/service_role key).
   Never put the service_role key in the browser.
6. Serve the folder from any static host (Vercel, Netlify, GitHub Pages...).

Balances are virtual. The "deposit" page only calls `pg_top_up()` (fixed play chips, rate-limited);
no payment is processed.

## How it works
- Rounds (waiting -> flying -> crashed) are advanced **inside the database** by `pg_advance()`; the crash point is secret until the round crashes.
- Every open page calls `pg_state()` every ~2 s; that call advances the round, so the plane moves even if `pg_cron` is off.
- Accounts live in Supabase Auth (`auth.users`, password hashed) + `public.pg_profiles` (username, balance). Nothing is stored in a folder on a server.
- If the page cannot get a round, a red message at the bottom shows the exact server error. Login/sign-up errors are shown on the login page.
- Accounts: the player registers with a real e-mail, gets an activation link, then logs in with e-mail, ID or username.
  "Forgot your password?" on the login page sends a reset link (by e-mail or ID); the link opens the "New password" page.
- `config.js` -> `emailDomain` is only used for OLD accounts made before this change (`<id>@<emailDomain>`); they still log in but cannot recover a password by e-mail.

## Crash timing and secrecy (005)
- The crash point is never sent to a browser before the crash. Every answer of `pg_state()` carries only the server clock
  ("the round is still alive as of this instant"). The plane is drawn on a display clock a little behind the server clock
  (~0.5 s, adapts to the connection) and never past the last confirmed instant, so it cannot overshoot: when the crash
  arrives it keeps flying to exactly `crashed_at` and stops on exactly `crash_point`.
- While the plane flies the page asks the server about every 0.3 s (every 2 s otherwise).
- The multiplier ceiling is 31.00 (server: crash point, config CHECK; page: `MAX_MULT`).
- `pg_bets_public` (dashboard) shows the full player id. Browsers read the live list through `pg_live_bets()`,
  which masks other players on the server (`*******76`); a player always sees his own full id.

## Deposits by electronic transfer + admin approval (008)
1. Run the admin project's `007_admin_readonly.sql` first (it creates `pg_admins`), then `supabase/008_deposits.sql` here (tables `pg_deposits`, `pg_deposit_accounts`, private Storage bucket `deposit-proofs`).
2. Transfer numbers live in table `pg_deposit_accounts` (demo `0102345678` for every provider): change them from Table Editor, no code change.
3. Player: Deposit -> Mobile wallet -> provider -> amount + number he sent from + receipt photo -> request is `pending`. Other payment methods show "Soon".
4. Admin: the approval screen is in the separate admin project (tab "Deposit requests"), not in this game.

Provider logos: copy the official images into `assets/providers/` named `vf`, `insta`, `et`, `og`, `telda` (.png or .svg) - see the README.txt in that folder.
