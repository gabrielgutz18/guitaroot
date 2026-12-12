# Progress sync (approved 2026-12-12)

**Intent:** one person's practice progress, the same on every device. Hosted on Vercel.

**Scope:** practice time per day and best chord changes. A private passcode, no accounts.

**Approaches:** (a) a SQLite file on the server: Vercel doesn't keep written files.
(b) Turso, a hosted SQLite-compatible database: chosen. (c) sign-in service with
per-user data: not needed for one person.

**How:** the browser saves first and sends later, so offline practice isn't lost. Each
practice session has an id, so sending it twice counts it once. Without a passcode the
app works as before.

**Settings on Vercel:** TURSO_DATABASE_URL, TURSO_AUTH_TOKEN, GUITAROOT_PASSCODE.
