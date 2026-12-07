# ACCESS Ultimate Platform — Product & Delivery Specification v1

> ACCESS — CONNECT • BUILD • BEYOND
> Product class: multilingual commerce, customer operations, automation and infrastructure control plane.
> Status: product specification; not a claim that listed modules are implemented or production-certified.

## Product principles

1. Real operations only: every live metric comes from an API/provider, never demo constants in production.
2. Secure by default: least privilege, server-side authorization, secret isolation, auditability and recoverability.
3. Modular: commerce remains available even when a VPN node is offline.
4. Provider-neutral: protocol engines are external providers behind versioned adapters.
5. Mobile-first and accessible: responsive layouts, keyboard navigation, clear empty/loading/error states.
6. Persian-first localization with correct RTL/LTR behavior across every screen and notification.

## Product surfaces

### Public storefront
- Product and plan catalog, localized pricing, plan comparison and availability.
- Order creation, coupon validation, payment instructions and payment status.
- Public status page and support entry point.
- SEO metadata and accessible responsive pages.

### Customer portal
- Profile, locale, security sessions and password management.
- Active/expired subscriptions, quota and expiry information where provider data is available.
- Renewal, order history, invoices, payment history and receipts.
- Device/session management where supported by the provider.
- Support tickets, announcements and notification preferences.

### Admin workspace
- Overview with real revenue, orders, active subscriptions, pending reviews and node health.
- Customer directory, customer timeline, notes, tags and account status.
- Products, plans, price versions, coupons, bundles and availability windows.
- Orders, invoices, payment attempts, manual review, refunds and reconciliation.
- Subscription lifecycle: issue, renew, suspend, resume, revoke and inspect usage, subject to adapter capabilities.
- Reseller accounts, commissions, settlement ledger and scoped reseller access.
- Support inbox, assignment, priorities, internal notes, canned replies and SLA reporting.
- Reports, exports, audit history, system settings and feature flags.

### Infrastructure workspace
- Node inventory: provider, region, address metadata, OS, agent version and maintenance state.
- Health and resource telemetry: availability, CPU, memory, disk, network counters and service status.
- Per-node engine capability matrix and pinned supported versions.
- Adapter lifecycle state: planned, development, verified, degraded or disabled.
- Safe maintenance workflow with preflight checks, confirmation, audit record and rollback plan.
- Read-only monitoring first; provisioning actions enabled only after security and recovery tests.

## Engine and provider strategy

ACCESS does not implement VPN protocols. It integrates existing supported software through provider adapters.

Initial adapter roadmap:
- Xray: first compatibility target for the current PasarGuard-based node, pending inspection of the installed API and lifecycle.
- sing-box: next adapter after compatibility and usage accounting tests.
- Hysteria 2, TUIC and Shadowsocks: optional adapters, enabled only where the provider/node supports them.

A capability must not be shown as supported until version reporting, health, create/update/disable/revoke lifecycle, client compatibility, quota accounting, restart recovery, rollback and security review pass. Exporting a client profile is not proof that the server runs that engine. Never install multiple engines just for a marketing checklist; choose based on actual node and client requirements.

## Telegram integration

### Connection experience
- Admin opens Integrations → Telegram → Connect bot.
- Admin supplies the bot token through a password-style secret input; never echo it back after submission.
- Backend validates the token using Telegram's bot identity endpoint and displays the bot username/ID only.
- Store the token as a server-side secret (Cloudflare Worker secret or dedicated secret manager). D1 stores only a secret reference, bot metadata, scopes and connection state.
- Provide disconnect, rotate-token, health-check and webhook/polling configuration status.
- Webhook setup must use a random secret path/header value, verify Telegram's secret-token header, rate-limit requests and reject replay/invalid payloads.

### Scoped bot API
- Issue a dedicated credential per bot with revocation, expiry, rotation and explicit scopes.
- Suggested scopes: read catalog, create order, read order status, read customer-owned subscription, request renewal, open support ticket, send approved notification.
- Do not give the bot owner/admin privileges or unrestricted customer lookup.
- Enforce customer identity linking and ownership on every customer-specific request.
- Make order creation and subscription actions idempotent.
- Never put bot tokens in frontend bundles, URLs, logs, analytics, Git, D1 plaintext or customer-visible responses.
- Redact tokens and sensitive Telegram payload fields from logs.
- Provide a test mode using a non-production bot and isolated data.

### Bot workflows
- /start and account linking
- localized catalog and plan selection
- order creation and payment instructions
- payment status notifications after verified backend events
- subscription status and renewal
- support ticket creation and status
- referral attribution and coupon application
- admin notifications for pending manual reviews and node incidents

## Payments and accounting

- Provider adapter interface; do not assume a gateway before credentials and merchant requirements are confirmed.
- Manual payment review can be supported as a first real payment method.
- Verify signed webhooks, deduplicate event IDs and reconcile asynchronous payment states.
- Store money as integer minor units with explicit ISO currency code; keep display formatting separate.
- Immutable ledger entries for wallet movements, commissions, refunds and adjustments.
- Never mark an order paid based only on a browser redirect or user-submitted claim.
- Require explicit operator permission and audit reason for manual adjustments/refunds.

## Localization and UX

Initial locales: Persian (default, RTL), English, Arabic (RTL), Turkish and German. Architecture must allow adding more locales without route rewrites.
- Every user-facing string belongs in translation catalogs.
- Locale switch updates language, direction, number/date/currency formatting and persists per user.
- Canonical timestamps are UTC; Jalali is a display calendar preference.
- Customer bot messages and notifications use the customer's locale.
- CI checks missing translation keys.
- Include reduced-motion support, accessible contrast, focus states and responsive navigation.

## Identity, roles and security

Roles: owner, administrator, finance, support, infrastructure operator, reseller and customer. Permissions are granular and enforced in the API, not merely hidden in the UI.
- Secure HttpOnly, Secure, SameSite session cookies; hashed session identifiers at rest.
- Maintained password hashing, CSRF defenses, strict CORS allow-list and rate limiting.
- Optional MFA for privileged accounts.
- Login/session history, revocation and suspicious-activity alerts.
- Append-only audit records for privileged actions; redact secrets and unnecessary personal data.
- Validate all inputs and enforce tenant/customer ownership on every endpoint.
- No arbitrary remote shell, general-purpose command runner or unrestricted root API.

## Suggested data domains

Identity: users, sessions, roles, permissions, user_preferences, login_events.
Catalog: products, plans, plan_price_versions, coupons, coupon_redemptions.
Commerce: orders, order_items, invoices, payment_attempts, payment_events, refunds.
Ledger: wallets, ledger_accounts, ledger_entries, reseller_commissions, settlements.
Subscriptions: subscriptions, subscription_events, subscription_usage, device_records.
Infrastructure: nodes, node_engine_capabilities, node_health_snapshots, node_usage_snapshots, provider_accounts, provider_secret_refs.
Integrations: telegram_bots, bot_credentials_metadata, bot_webhook_events, notification_deliveries.
Support: support_tickets, support_replies, support_attachments.
Governance: audit_logs, idempotency_records, system_settings, feature_flags.

Secret values are never stored in D1. D1 stores references and non-secret metadata only.

## API boundaries

Versioned API base: /api/v1
- /auth/*
- /catalog/*
- /customer/*
- /admin/*
- /integrations/telegram/*
- /bot/v1/*
- /webhooks/payments/*
- /nodes/agent/*

Every route has an explicit authentication mode, permission scope, input schema, rate limit, idempotency policy and audit behavior. Public endpoints expose only published catalog and intentionally public status information.

## Reliability and operations

- Separate staging and production Cloudflare resources and secrets.
- D1 migrations are forward-only where possible, reviewed and paired with backup/restore procedures.
- R2 private objects use short-lived authorized access; no public receipt buckets.
- Queue/retry long-running notifications and provisioning only when needed; use deduplication and dead-letter handling.
- Node agent initiates outbound authenticated communication and accepts typed, allow-listed operations only.
- Agent starts read-only. Mutating operations require signed short-lived requests, actor identity, expiry, idempotency key, audit record and tested rollback.
- Health checks, alert routing, incident runbooks and status history.
- Do not run heavy analytics or commerce database on the current 2-vCPU/1.9-GB VPS.

## Delivery milestones and acceptance gates

### M0 — Repository baseline
- Inventory current routes, API, D1 schema, bindings, deployment and existing customer/project workflows.
- Record staging/production boundaries and rollback plan.

### M1 — Shared application foundation
- Admin/customer/storefront shells, design tokens, navigation, localization runtime, RTL/LTR and accessibility.
- Real health endpoint and typed API client.

### M2 — Identity and governance
- Authentication, sessions, RBAC, MFA option, audit logs, rate limits and security tests.

### M3 — Commerce
- Products, plans, orders, invoices, manual payment review, payment adapter interface, reconciliation and customer portal.

### M4 — Subscription lifecycle
- Subscription records, events, customer views and provider-neutral lifecycle service.
- No provisioning action until the provider adapter is verified.

### M5 — Infrastructure visibility
- Register the Netherlands node; read-only agent, health telemetry and engine capability display.

### M6 — Telegram integration
- Secret-safe bot connection, scoped bot credential, webhook verification, customer linking and core purchase/support workflows.

### M7 — Verified provider adapters
- Validate Xray against the actual installed PasarGuard/core API, then add sing-box and optional adapters individually.
- Publish only capabilities that passed lifecycle, quota, compatibility and recovery tests.

### M8 — Production readiness
- Unit/integration/security tests, load tests, backup/restore drill, incident runbooks, alerting and staged rollout.

## Definition of done

A module is production-ready only when it has real persisted data, server-side authorization, validation, auditability, loading/empty/error states, automated tests, monitoring and documented recovery. No mock data, unverified engine claims, exposed secrets or unreviewed production cutovers.
