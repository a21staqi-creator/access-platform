# ACCESS — Production Release Gate

This checklist separates a deployable web/API shell from a verified VPN control plane. A successful frontend build is not proof that customer VPN provisioning works.

## Current release boundary

The current branch contains:
- React/Vite frontend and admin workspaces.
- Cloudflare Worker cookie-session authentication and admin infrastructure endpoints.
- D1 migrations for users/sessions, node inventory/credentials/metrics/audit, login throttling, and non-provisioning Easy Builder drafts.
- A Linux Agent that sends authenticated read-only inventory and resource telemetry.
- Native read-only Xray and sing-box configuration validation.

The current branch does **not** contain production VPN account lifecycle adapters. Xray and sing-box must remain unavailable for customer provisioning until create/inspect/renew/suspend/revoke, measured usage, restart recovery, integration tests, and rollback are implemented and reviewed. OpenVPN, WireGuard, Shadowsocks, Hysteria 2, TUIC, IPsec, and OpenConnect are separate planned adapters—not installed engines.

## Required before publishing the web/API shell

- [ ] Configure the real D1 database ID in `wrangler.toml`.
- [ ] Set `FRONTEND_ORIGINS` to exact HTTPS production origins only.
- [ ] Set `VITE_API_BASE_URL` to the deployed HTTPS Worker origin.
- [ ] Apply all D1 migrations in order and verify the resulting schema.
- [ ] Create the first administrator out-of-band with a unique password.
- [ ] Verify login, logout, session expiry, CORS, cookies, and administrator RBAC in a real browser.
- [ ] Verify node enrollment, one-time token handling, token rotation, disabled-node rejection, and heartbeat authentication.
- [ ] Confirm secrets are stored only in server-side secret bindings and never in Vite variables, Git, URLs, or logs.
- [ ] Verify backups and a tested D1 restore procedure.
- [ ] Run CI on the exact release commit and review dependency/security alerts.
- [ ] Perform an independent security review before inviting customers.

Run the environment-only preflight with:

```bash
VITE_API_BASE_URL=https://api.example.com npm run check:release
```

The example domain above is a placeholder. The preflight deliberately fails while the D1 ID or production API origin is not configured. It does not deploy anything and does not certify provider readiness.

## Required before enabling any VPN provider

For each provider and supported version:
- [ ] Dedicated adapter with explicit capabilities; no generic shell endpoint.
- [ ] Per-node health and compatibility checks.
- [ ] Server-side RBAC, approval, idempotency, audit, and tenant ownership.
- [ ] Real provider integration tests for every lifecycle operation.
- [ ] Usage accounting reconciled against provider counters; unsupported must remain explicit.
- [ ] Secret/profile delivery tests without exposing server credentials.
- [ ] Timeout, duplicate, partial-failure, restart, expiry, and rollback tests.
- [ ] Resource benchmark on the target VPS and compatibility check with existing services.
- [ ] Operator recovery runbook and security review.

Never install multiple VPN stacks automatically on a production VPS. Provider installation or migration requires an explicit maintenance window, a backup, compatibility review, operator approval, and a tested rollback path.

## Release decision

Do not mark the product “production VPN ready” while any provider lifecycle gate is open. Do not enable customer purchase or profile delivery for an adapter that is only detected or config-validated.
