# ACCESS API Worker — Deployment & Security Runbook

## Components
- Worker entry: `worker/index.ts`
- D1 binding: `DB`
- D1 migrations: `migrations/0001_init.sql`, `0002_infrastructure.sql`, `0003_auth_rate_limit.sql`, `0004_vpn_service_drafts.sql`
- Worker config: `wrangler.toml`

The API currently provides health, cookie-session login/me/logout, administrator-only node inventory and node enrollment-token issuance/rotation, plus an authenticated Agent heartbeat endpoint. Public registration intentionally returns 503 until a real email delivery and verification flow is configured.

## Before deployment
1. Create a Cloudflare D1 database named `access-platform-db`.
2. Replace the placeholder `database_id` in `wrangler.toml` with the database ID from Cloudflare.
3. Set `FRONTEND_ORIGINS` to the exact deployed Pages/custom-domain origins (comma-separated, no wildcard).
4. Ensure the frontend uses an API hostname under the same registrable site as the frontend where possible. Cross-site cookie restrictions can block session cookies on default `workers.dev` domains.
5. Review the initial schema and take a backup if attaching to an existing database.

## PasarGuard connection verification

Configure these as Cloudflare Worker secrets (never as `VITE_*` variables, in D1, or in Git):

```bash
npx wrangler secret put PASARGUARD_BASE_URL
npx wrangler secret put PASARGUARD_USERNAME
npx wrangler secret put PASARGUARD_PASSWORD
```

`PASARGUARD_BASE_URL` must be the HTTPS origin only, for example `https://panel.example.com:8000`, without a path, query, or embedded credentials. The Worker uses the documented OAuth password-token endpoint `POST /api/admin/token`, then verifies the authenticated administrator with `GET /api/admin`. The short-lived access token exists only in request memory and is never returned to the browser or persisted. The admin UI's connection test is read-only; it does not create, edit, or delete PasarGuard users.

Do not configure the secret values until the exact existing PasarGuard domain and version have been checked. Use a dedicated least-privilege PasarGuard account if the installed version supports the required permissions. Test against a backup/staging instance before enabling any future provisioning operations.

## Apply migrations
```bash
npx wrangler d1 migrations apply access-platform-db --remote
``

For a new database, this applies the canonical base schema before the infrastructure and rate-limit tables. Do not apply the base schema to a database that already contains these tables without reviewing migration history first.

## Local validation
```bash
npx wrangler dev --config wrangler.toml
npm run lint
npm run build
``

## Deploy
```bash
npx wrangler deploy --config wrangler.toml
``

Deployment requires an authenticated Cloudflare account and the correct D1 database ID. This repository change does not deploy or mutate any VPS. Apply all four migrations in order; the fourth migration creates the Easy Builder draft table.

## First administrator bootstrap

After applying migrations, generate a password hash on a trusted local machine:

```bash
node scripts/hash-admin-password.mjs
```

The password is entered without terminal echo. Keep the generated hash private enough to avoid accidental disclosure, and never store the plaintext password in SQL or Git.

Insert the first administrator directly into D1 using a unique email and the generated hash:

```sql
INSERT INTO users (
  id, full_name, organization, email, phone, password_hash,
  role, email_verified, status
) VALUES (
  'REPLACE_WITH_RANDOM_UUID',
  'ACCESS Administrator',
  'ACCESS',
  'REPLACE_WITH_ADMIN_EMAIL',
  '',
  'REPLACE_WITH_PBKDF2_HASH',
  'admin',
  1,
  'active'
);
```

Execute this statement using an authenticated operator session and the Wrangler D1 command for the configured database. Do not expose the database credentials or administrator password. Remove any temporary SQL file after use.

## Authentication
- Admin API uses the `HttpOnly; Secure; SameSite=None` `access_session` cookie and validates its SHA-256 token hash against D1.
- Password hashes use `pbkdf2$iterations$base64-salt$base64-derived-key` with SHA-256. Password verification accepts 100,000–600,000 iterations.
- Login attempts are throttled per email + source IP.
- The first administrator must be provisioned out-of-band by a trusted operator. Never promote a public registration to administrator.
- Registration is deliberately disabled until email verification delivery exists. Password reset and 2FA are not implemented yet.
- Use a same-site custom API domain for reliable browser cookie behavior; test CORS and cookies in the real deployed browser.

## API routes included in this Worker

- `GET /health`: Worker health response.
- `POST /api/v1/auth/login`, `GET /api/v1/auth/me`, `POST /api/v1/auth/logout`: D1-backed session authentication.
- `GET /api/v1/admin/infrastructure`: administrator-only node and detected-engine inventory.
- `POST /api/v1/admin/nodes`: administrator-only node creation; returns a one-time enrollment token.
- `GET /api/v1/admin/service-drafts`: list the signed-in administrator’s saved drafts.
- `POST /api/v1/admin/service-drafts`: validate and persist an idempotent VPN service draft; it does not provision a live VPN account.
- `POST /api/v1/admin/nodes/:id/rotate-token`: revoke the previous Agent token and issue a one-time replacement.
- `POST /api/v1/admin/nodes/{nodeId}/rotate-token`: revokes the previous node token and displays a replacement once.
- `GET/POST /api/v1/admin/service-drafts`: stores and lists non-provisioning Easy Builder drafts with idempotency protection.
- `POST /api/v1/agent/nodes/{nodeId}/heartbeat`: token-authenticated read-only inventory and metrics submission.

The frontend API base URL must be configured explicitly with `VITE_API_BASE_URL`. It defaults to UI-preview mode when unset, so an un-deployed Worker is never silently treated as connected.

- `POST /api/v1/admin/pasarguard/connection`: administrator-only, read-only authentication check against the configured PasarGuard instance.

## Node enrollment and heartbeat contract
1. An authenticated administrator creates a node with `POST /api/v1/admin/nodes`.
2. The API returns a random enrollment token exactly once. Store it as a server-side Agent secret; never commit it or put it in a frontend variable.
3. Agent sends `POST /api/v1/agent/nodes/{nodeId}/heartbeat` with `Authorization: Bearer <token>`.
4. The JSON body contains hostname, OS name, Agent version, detected engine records and bounded resource metrics.
5. Only inventory and telemetry are accepted. There is no remote shell, install, restart, firewall or configuration mutation endpoint.

Example heartbeat body:
```json
{
  "hostname": "node-01",
  "osName": "Ubuntu",
  "agentVersion": "0.1.0",
  "engines": [
    {
      "engineId": "xray",
      "implementation": "Xray-core",
      "version": "reported-version",
      "state": "running",
      "capabilities": ["reported-capability"]
    }
  ],
  "metrics": {
    "cpuPercent": 12.5,
    "memoryUsedBytes": 400000000,
    "memoryTotalBytes": 2000000000,
    "diskUsedBytes": 10000000000,
    "diskTotalBytes": 40000000000,
    "uptimeSeconds": 86400
  }
}
```

The example is a contract illustration, not evidence that an engine is installed. Agent implementation, signed update distribution, service supervision, deployment hardening, monitoring retention and security review remain required before production use.

The Agent implementation and systemd example are in `agent/`. It uses a fixed allowlist of binary/service probes and sends no configuration files, client records, private keys or traffic destination data. The example systemd unit is hardened for a read-only service. Review its privilege and filesystem requirements for your distribution before enabling it. The Agent is an initial inventory foundation, not a fully audited production daemon.

## Current limitations
- The repository includes a Node.js Agent script and a hardened systemd example; it is not a compiled standalone binary. Install Node.js 20+ and review the service permissions before enabling it.
- Node status becomes stale/offline based on heartbeat age. Metrics currently need an explicit retention/cleanup policy before long-term production use.
- Provider adapters and actual subscription lifecycle operations are not implemented.
- No payment provider, Telegram bot secret vault, registration email delivery or password-reset mailer is configured.
- The API has not been deployed or tested against a live D1 database in this change.
