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

The Agent reports bounded host metrics and engine detection/config-validation status. It does not install engines, edit service configuration, restart daemons, accept remote commands, or provision customer connectivity.

Prerequisites on the target VPS: Debian/Ubuntu, Node.js 20+, Git and systemd. Create the node in the authenticated ACCESS admin UI first and keep its one-time enrollment token ready. From Termux, connect to the VPS over SSH and run the following command there (the repository must be public for the raw GitHub URL to work):

```bash
curl -fsSL https://raw.githubusercontent.com/a21staqi-creator/access-platform/main/scripts/install-readonly-agent.sh | sudo bash
```

The installer asks for the HTTPS API URL, node ID and one-time token; token input is hidden. It creates a dedicated unprivileged `access-agent` system account, installs the reviewed Agent files under `/opt/access-agent`, stores credentials in `/etc/access-agent/access-agent.env` with restricted permissions, and enables a hardened systemd unit. It refuses to overwrite an existing credentials file unless explicitly forced.

Check service status and logs:

```bash
systemctl status access-agent --no-pager
journalctl -u access-agent -n 50 --no-pager
```

Review the installer before executing it. Do not paste enrollment tokens into shell commands, shell history, support tickets or chat. Rotate a token immediately if it may have been exposed. This is a node-agent installer, not a one-command self-hosted installation of the Cloudflare Pages/Workers control plane.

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
