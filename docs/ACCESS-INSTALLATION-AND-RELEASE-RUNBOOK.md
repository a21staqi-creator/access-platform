# ACCESS Installation & Release Runbook

> Scope: this installs the ACCESS web/API control plane and the **read-only** Linux inventory Agent. It does not install, configure, or manage VPN/tunnelling engines, create connection profiles, or provision customer connectivity.

## Deployment model

- Web UI: Vite production build hosted on Cloudflare Pages.
- API: Cloudflare Worker in `worker/index.ts`.
- Database: Cloudflare D1; apply migrations in lexical order.
- Node telemetry: optional ACCESS Agent on Linux nodes. Agent sends outbound HTTPS heartbeats only and has no remote command channel.
- Secrets: Cloudflare Worker secrets and root-readable Agent environment file. Never put secrets in Vite variables, Git, screenshots, issue reports, or chat.

## Prerequisites

- Cloudflare account with Pages, Workers and D1 access.
- Node.js 20+ and npm.
- Wrangler CLI authenticated to the intended Cloudflare account.
- A production HTTPS frontend origin and a same-site HTTPS API hostname.
- A verified backup and rollback owner for the D1 database.

## 1. Prepare and validate the source

Use a reviewed commit SHA, not a moving branch name. Review the diff and CI results before release.

```bash
git clone https://github.com/a21staqi-creator/access-platform.git
cd access-platform
git checkout <reviewed-commit-sha>
npm ci
npm run lint
npm run build
```

Do not deploy if any command fails. Do not copy production secrets into `.env` files tracked by Git.

## 2. Create and bind D1

Create a dedicated D1 database for ACCESS. Put its actual database ID in `wrangler.toml`; do not reuse another product's database. Review every migration before applying it.

```bash
npx wrangler d1 create access-platform-db
# Update database_id in wrangler.toml with the ID returned above.
npx wrangler d1 migrations list access-platform-db --remote
npx wrangler d1 migrations apply access-platform-db --remote
```

Take a backup/export before schema changes and record the migration output. Never apply migrations to production from an unreviewed branch.

## 3. Configure Worker origins and secrets

Set `FRONTEND_ORIGINS` to the exact production frontend origin(s), comma-separated, with no wildcard. Remove localhost from production configuration.

```bash
npx wrangler secret put <SECRET_NAME>
```

Only set secrets required by the current Worker implementation and documented in the code. Do not invent placeholder secrets. Verify cookie and CORS behavior using the real HTTPS domains before allowing users in.

## 4. Deploy API

```bash
npx wrangler deploy
```

Verify the Worker health endpoint and inspect logs for errors. A healthy `/health` response proves only that the API process responds; it does not certify every route or production security.

## 5. Build and publish the web UI

Set `VITE_API_BASE_URL` to the deployed HTTPS API origin. This value is public configuration, never a secret.

```bash
VITE_API_BASE_URL=https://<your-api-host> npm run check:release
VITE_API_BASE_URL=https://<your-api-host> npm run build
```

Publish the generated `dist/` directory to the intended Cloudflare Pages project. Configure the exact production domain and HTTPS redirect. Confirm the UI is using the production API, not a preview or localhost endpoint.

## 6. Enroll a Linux node for read-only telemetry

The Agent currently reports bounded host metrics and engine detection/config-validation status. It does not install engines, edit service configuration, restart daemons, or accept remote commands.

1. Create a node from the authenticated ACCESS admin UI.
2. Copy the one-time enrollment token directly into the node's root-only environment file.
3. Install Node.js 20+ from your operating-system vendor's trusted repository.
4. Copy the reviewed `agent/` directory to `/opt/access-agent`.
5. Create `/etc/access-agent/access-agent.env` with `ACCESS_API_URL`, `ACCESS_NODE_ID`, and `ACCESS_AGENT_TOKEN`.
6. Restrict the directory and file to root; use the supplied `agent/access-agent.service.example` as a starting point.
7. Enable the service only after reviewing its unit restrictions and verifying outbound HTTPS connectivity.

Do not paste enrollment tokens into shell commands, shell history, support tickets, or chat. Rotate a token immediately if it may have been exposed.

## 7. Mandatory release checks

- [ ] CI passed on the exact commit being released.
- [ ] Production D1 backup exists and restore procedure was tested.
- [ ] All migrations were reviewed and applied in order.
- [ ] Worker and Pages use exact HTTPS origins; no wildcard CORS.
- [ ] Admin bootstrap completed through the documented secure procedure; no demo credentials remain.
- [ ] Session, logout, role checks, rate limits and origin validation tested.
- [ ] Node enrollment, heartbeat, token rotation and disabled-node behavior tested.
- [ ] Logs and error responses contain no passwords, tokens, private keys or customer secrets.
- [ ] Monitoring, alert ownership and rollback contacts are defined.
- [ ] A security review has been completed.

## Current capability boundary

The current repository is a control-plane foundation, not a finished public VPN service. Easy Builder saves drafts only. Native Xray/sing-box checks are read-only validators; they do not provision users or operate tunnel services. Billing, payment settlement, wallet ledger, reseller accounting, customer delivery, full localization, recovery drills and production security review are not complete. Keep those customer-facing capabilities disabled until they have independent implementation, tests and review.

## Rollback

For a failed frontend release, restore the previous known-good Pages deployment. For a failed Worker release, redeploy the previous reviewed Worker commit. For a failed migration, stop writes and use the pre-change D1 backup/restore plan; do not improvise destructive reverse SQL in production. Record the incident and verify health, auth and data integrity before reopening access.
