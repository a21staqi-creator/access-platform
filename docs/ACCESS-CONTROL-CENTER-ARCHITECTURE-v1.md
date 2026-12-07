# ACCESS Control Center — Architecture v1

> CONNECT • BUILD • BEYOND  
> Product direction: minimal, professional, Persian-first (RTL), modular commerce and infrastructure control platform.

## 1. Product definition

ACCESS is a multi-tenant-ready commerce and infrastructure management platform. The first deployment is for ACCESS/Limoovpn, but domain boundaries must allow additional products and providers later.

The platform is not a VPN protocol implementation. It manages customers, products, subscriptions, orders, payments, support, infrastructure inventory, and provider integrations. Existing protocol engines remain external services.

## 2. v1 goals

- One unified admin workspace for catalog, customers, orders, subscriptions, payments, support, and infrastructure health.
- A customer portal for account, active subscriptions, invoices/payments, devices, and support.
- A versioned API for the ACCESS Telegram bot and future storefront clients.
- One initial infrastructure node (the existing Netherlands VPS) represented as a managed node.
- Safe, auditable provider actions with explicit permissions and idempotency.
- Keep the existing public ACCESS website and customer/project workflows working during the transition.

## 3. Explicit non-goals for v1

- Building a VPN/network protocol or custom proxy core.
- Promising a fixed concurrent-user capacity before load testing.
- Multi-country infrastructure or automatic traffic routing.
- Storing raw passwords, provider credentials, private keys, or subscription secrets in browser code or Git.
- Running the commerce database or heavy analytics on the 2-vCPU VPS.

## 4. Architecture

### Frontend
- Keep the existing React 19 + TypeScript + Vite + Tailwind CSS v4 application.
- Use route-level modules: public storefront, customer portal, admin console.
- Preserve Persian RTL as the default; design responsive layouts for mobile and desktop.
- Use a shared design system (tokens, typography, spacing, tables, dialogs, status indicators).

### Application API
- Cloudflare Worker as the public API boundary.
- D1 as the transactional relational store for users, catalog, orders, subscriptions, payments, support, audit records, and node metadata.
- R2 only for private uploaded files (receipts/attachments) with short-lived signed access.
- KV only for cache/rate-limit or short-lived lookup data; never as the source of truth for balances or payment state.
- Queue/Workflow may be introduced later for retries and long-running provisioning; do not add them until needed.

### Infrastructure agent
- A small agent runs on each managed VPS and initiates an outbound authenticated connection to the control plane.
- Do not expose a general-purpose root shell or arbitrary command endpoint.
- Agent accepts only typed, allow-listed operations (health check, read metrics, validate configuration, apply a versioned service action).
- Each action carries an actor, request ID, expiry, idempotency key, and audit record.
- Start in read-only monitoring mode. Enable provisioning actions only after authentication, authorization, replay protection, and rollback behavior are tested.
- Store node credentials as server-side secrets; rotate them and support revocation.

### External service boundary
- Protocol engines and VPN panels are providers behind an adapter interface.
- v1 should integrate the current provider/core only after its supported API and lifecycle are verified. Do not assume a panel's subscription export format means it runs that core.
- Provider adapters expose normalized operations such as getHealth, listClients, createSubscription, updateSubscription, disableSubscription, and getUsage where supported.

## 5. Main modules

1. Identity & access: users, sessions, roles, permissions, optional MFA, login history.
2. Catalog: products, plans, price versions, availability, product metadata.
3. Commerce: carts/orders, order items, discounts, coupons, invoices, payment attempts.
4. Subscription lifecycle: activation, renewal, expiry, suspension, quota and status snapshots.
5. Payments: gateway adapter, signed webhook verification, reconciliation, refunds/manual review.
6. Customer portal: profile, active subscriptions, payment history, device/help pages.
7. Infrastructure: nodes, regions, providers, health snapshots, usage snapshots, maintenance state.
8. Support: tickets, replies, internal notes, notification delivery.
9. Reporting: revenue, active subscriptions, churn/expiry, node health; aggregates only.
10. Audit & settings: immutable action log, admin settings, feature flags.

## 6. Core data model (logical)

- users, sessions, roles, permissions
- products, plans, plan_prices
- orders, order_items, coupons, coupon_redemptions
- payment_attempts, payment_events, invoices, refunds
- subscriptions, subscription_events, subscription_usage
- infrastructure_nodes, node_providers, node_health_snapshots
- provider_credentials (secret references only; never secret values in D1)
- support_tickets, support_replies, notifications
- audit_logs, system_settings, webhook_events

Use integer minor currency units with an explicit currency code; do not mix display-formatted toman strings with arithmetic. Store timestamps in UTC and format Jalali dates only in the UI.

## 7. API conventions

Base path: /api/v1

- /auth/* — register, login, logout, session, password reset
- /catalog/products and /catalog/plans — public catalog
- /customer/subscriptions — customer-owned subscriptions
- /customer/orders and /customer/payments — customer history
- /admin/products, /admin/plans, /admin/users
- /admin/orders, /admin/subscriptions, /admin/payments
- /admin/nodes and /admin/nodes/:id/health
- /admin/support and /admin/reports
- /webhooks/payments/:provider — verified provider callbacks
- /bot/* — bot-facing API protected by a dedicated server-side credential and scoped permissions

All endpoints enforce server-side authorization and ownership checks. Admin UI visibility is not an authorization boundary.

## 8. Security baseline

- HttpOnly, Secure, SameSite session cookies; hashed session tokens at rest.
- Password hashing using a maintained password-hashing implementation supported by the Worker runtime; never plaintext or reversible encryption.
- CSRF protection for cookie-authenticated state-changing requests.
- Strict CORS allow-list, request validation, rate limits, and generic auth error messages.
- Verify payment webhook signatures and deduplicate events.
- Idempotency keys for order creation, payment processing, and provider mutations.
- Audit all privileged actions; redact secrets and personal data from logs.
- Least-privilege roles: owner, admin, finance, support, infrastructure-operator, customer.
- Backups and tested restore procedure before production commerce data is accepted.

## 9. Existing repository fit

The current repository already contains a React/TypeScript/Vite/Tailwind frontend, public pages, customer/admin route shells, an API client, and a D1 schema oriented around projects/invoices/support. Keep these capabilities. Add the commerce domain as a separate module and migrate incrementally rather than replacing the existing project-management domain.

The current README identifies the Workers API and D1/R2 as planned production components. Treat UI preview data as demo-only; never interpret it as persisted production state.

## 10. Delivery sequence

### Phase 0 — Baseline and safety
- Inspect current routes, auth, schema, deployment bindings, and Worker implementation.
- Create staging resources and a migration/rollback plan.
- Confirm the current API origin and CORS policy.

### Phase 1 — Product foundation
- Define design tokens and navigation for admin/customer areas.
- Add commerce schema migrations and typed domain models.
- Implement real Worker health endpoint, auth/session, RBAC, and audit log.

### Phase 2 — Commerce
- Products/plans, orders, invoices, payment attempts, webhook verification.
- Customer subscription view and admin lifecycle controls.
- Initially support manual payment review if a verified gateway is not yet selected.

### Phase 3 — Infrastructure visibility
- Register the Netherlands node.
- Deploy read-only agent and show health, resource and service status.
- Add provider adapter only after the actual panel/core API is inspected.

### Phase 4 — Controlled provisioning
- Add typed, allow-listed subscription operations.
- Test idempotency, retries, revocation, failure handling, and rollback.
- Connect the ACCESS Telegram bot through scoped bot credentials.

### Phase 5 — Production readiness
- Load tests, security review, backup/restore drill, alerting, monitoring, and documented operator runbooks.

## 11. Acceptance criteria for v1

- Admin and customer roles are enforced by the API, not only the UI.
- No production action uses mock/demo data.
- Orders and payment webhooks are idempotent and auditable.
- Customer A cannot read or mutate Customer B's records.
- Node agent has no arbitrary shell-execution API.
- A node outage does not make the commerce database or customer order history unavailable.
- Existing ACCESS public pages and project workflows remain functional.
