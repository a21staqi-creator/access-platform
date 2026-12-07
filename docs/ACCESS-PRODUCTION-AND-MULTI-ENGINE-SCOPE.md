# ACCESS Control Center — Production Scope & Engine Strategy

This document extends the v1 architecture with the requested multi-engine and multilingual product scope. It is a delivery contract, not a claim that every provider adapter or locale is already production-ready.

## Product promise

ACCESS is a complete commerce and infrastructure control plane for the ACCESS ecosystem:
- Public storefront and plan catalog
- Customer account portal
- Admin operations console
- Customers, products, plan versions, orders, subscriptions, invoices, payments and support
- Infrastructure inventory, health and usage
- Telegram bot API
- Auditable provider integrations

The current Netherlands VPS remains the first node. The control plane must continue to function if that node is unavailable.

## Multi-engine strategy

ACCESS uses provider adapters; it does not implement VPN protocols itself and must not run several engines merely for a marketing checklist. Each adapter has a capability contract and a lifecycle state:
- Xray: first compatibility target because the current deployment is PasarGuard-based; verify the installed panel/core API before implementation.
- sing-box: second planned adapter.
- Hysteria 2: optional adapter.
- TUIC: optional adapter.
- Shadowsocks: optional compatibility adapter.

Do not mark an engine supported until all checks pass:
1. Supported upstream version and API are pinned.
2. Health/status and version reporting work.
3. Create/update/disable/delete lifecycle is tested.
4. Subscription output is verified against supported client applications.
5. Usage accounting and quota behavior are verified.
6. Restart/recovery and rollback are tested.
7. Adapter permissions are scoped; no arbitrary shell execution.
8. Compatibility and security review is recorded.

An engine may be available only on providers/nodes that actually support it. The UI must show capability and status per node; never imply that every engine runs on every node.

## Multilingual product

Initial locales:
- Persian (fa, RTL) — default
- English (en, LTR)
- Arabic (ar, RTL)
- Turkish (tr, LTR)
- German (de, LTR)

Requirements:
- Locale selection must update document language and direction.
- Store locale preference per user; use browser preference only as first-visit fallback.
- No hard-coded UI strings in new modules.
- Use locale-aware number/date/currency formatting. Persist timestamps in UTC and monetary amounts as integer minor units with currency code.
- Persian/Jalali calendar display is a presentation preference; canonical timestamps remain UTC.
- Translation completeness checks must fail CI when a required key is missing.
- Customer-facing transactional emails and bot messages must use the customer's selected locale.

A starter typed message catalog is in src/i18n/messages.ts. It is not yet wired to every existing route.

## Production data model additions

Commerce tables:
- products, plans, plan_price_versions
- orders, order_items, coupons, coupon_redemptions
- payment_attempts, payment_events, refunds
- subscriptions, subscription_events, subscription_usage

Infrastructure tables:
- infrastructure_nodes, node_engine_capabilities
- node_health_snapshots, node_usage_snapshots
- provider_accounts (non-secret metadata only)
- provider_secret_refs (secret-manager reference only)

Operations:
- audit_logs, webhook_events, idempotency_records, notification_deliveries

Do not store raw provider passwords, API keys, private keys, client subscription secrets, or bot tokens in D1. Store secrets in Cloudflare Worker secrets or a dedicated secret manager; D1 stores only references and metadata.

## Security and reliability gates

- Server-side RBAC and tenant/ownership enforcement on every endpoint.
- Secure HttpOnly cookies, CSRF defenses, strict CORS allow-list and rate limiting.
- Payment webhook signature verification, deduplication and reconciliation.
- Idempotency for order, payment and provider lifecycle operations.
- Agent uses outbound authenticated communication and typed allow-listed operations only.
- No remote root shell, arbitrary command execution, or UI-only authorization.
- Append-only audit records for privileged operations.
- Backups, restore drills, monitoring and incident runbooks.
- Staging and production environments must use separate D1 databases, R2 buckets and secrets.

## Definition of production-ready

A module is not production-ready merely because its screen exists. It must have:
- Real Worker endpoints and database migrations
- Server-side authorization and input validation
- Loading, empty, error and retry states
- Audit trail for privileged mutations
- Automated unit/integration tests
- Observability and documented recovery behavior
- No demo/mock data in production mode

## Delivery order

1. Preserve existing ACCESS public/project functionality.
2. Complete shared app shell, localization runtime, locale switcher and RTL/LTR behavior.
3. Add commerce schema migrations and typed domain services.
4. Implement authentication, RBAC and audit logs in Workers.
5. Implement catalog, orders, subscriptions and payments with manual review first if no verified gateway is selected.
6. Build customer and admin commerce workspaces.
7. Register current Netherlands node and ship read-only health agent.
8. Implement and validate Xray adapter.
9. Add sing-box adapter, then optional Hysteria 2, TUIC and Shadowsocks adapters one at a time.
10. Connect Telegram bot with scoped credentials; run security, load, backup/restore and failure tests before production cutover.

## Honest deployment status

The repository currently has a frontend and API contracts, plus an existing project-oriented D1 schema. This scope adds a typed locale catalog and engine capability registry. It does not by itself deploy a backend, provision Cloudflare resources, install engines on the VPS, connect a payment gateway, or certify production capacity. Those require environment access, secrets, migrations, tests and explicit deployment.
