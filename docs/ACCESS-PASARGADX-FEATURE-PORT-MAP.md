# ACCESS × PasargadX Feature Port Map

## Objective

Use `a21staqi-creator/access-panelvpn` (PasargadX) only as a UX and feature-inventory reference. ACCESS is a fully independent VPN control platform with its own API, database, node agent, provider adapters, account lifecycle, and security model. It must not call, authenticate against, import from, or require PasargadX or PasarGuard at runtime. Reimplement desired capabilities natively in ACCESS; do not copy unsafe implementation details.

Reference repository reviewed:
- `src/App.tsx`
- `src/components/*View.tsx`
- `src/data/initialState.ts`
- `src/i18n/translations.ts`
- `src/types/vpn.ts`
- `src/utils/configGenerators.ts`
- `server.ts`
- `src/server/store.ts`
- `src/server/telegramBot.ts`

## Feature inventory and ACCESS destination

| Reference capability | ACCESS destination | Required production behavior | State |
|---|---|---|---|
| Dashboard and live metrics | Admin overview + Infrastructure Center | Metrics must come from authenticated node heartbeats; stale/missing telemetry is unknown, never fabricated | Partial |
| Users | Customer/service management | D1-backed CRUD, server-side RBAC, pagination, audit events, lifecycle adapter required for actual provisioning | Partial |
| Cores / engines | Infrastructure provider catalog | Per-provider adapter contract, capability discovery and verified health; planned engines remain disabled | Catalog only |
| Nodes | Infrastructure live panel | Enrollment, authenticated heartbeat, token rotation, online/offline freshness, resource telemetry | Foundation |
| Inbounds | Provider-specific configuration workspace | Validate against the installed provider/version; stage, diff, explicit approval, apply, verify, rollback | Not implemented |
| Easy Wizard | Easy Builder | Persist validated drafts; provisioning only after adapter, node health, approval and idempotency are in place | Draft only |
| Resellers | Commerce / reseller center | Immutable commission ledger, role-scoped customer access, reconciliation and audit | Not implemented |
| Telegram Bot | Telegram Bot Center | Secret storage outside D1/browser/logs, webhook secret validation, idempotent order handling and delivery adapter | Not implemented |
| Subscription studio | Customer subscription portal | Signed/unguessable tokens, revocation, provider-backed config generation and format validation | Not implemented |
| Specialized profiles | Routing/profile templates | Typed, provider-aware templates; never claim a profile is active until applied and verified | Not implemented |
| API and logs | Audit / operations center | Append-only server-side audit, redaction, filters, retention policy and access checks | Partial |
| Settings | Organization and platform settings | RBAC, schema validation, encrypted secrets, change history | Partial |
| Topology map | Infrastructure topology | Render only discovered nodes/links; distinguish live, stale and configured-only data | UI concept |
| Localization | Shared ACCESS i18n | Persian RTL plus English, Arabic RTL, Turkish and German; no mixed-language fallback in production | Partial |

## Non-negotiable corrections from the reference implementation

The reference is useful for workflows and UI, but its implementation must not be copied as-is:

1. Its Express API routes shown in `server.ts` do not establish an authentication/RBAC middleware boundary before sensitive mutations.
2. `src/server/store.ts` persists the whole state to a local JSON file. ACCESS must use D1 migrations, parameterized queries, transactions where needed, and durable audit events.
3. Bulk replacement endpoints accept whole arrays from request bodies. ACCESS must use resource-scoped mutations, ownership checks, validation, concurrency control and idempotency.
4. Telegram token configuration must not be stored as ordinary settings or returned to the browser. Keep credentials in Worker secrets or a dedicated secret manager; store only non-secret references/metadata.
5. The reference webhook needs an unguessable secret path/header validation, request-size limits, replay/idempotency handling and rate limits.
6. Simulated order/test endpoints and seeded sample users must be visibly marked as demo-only and excluded from production.
7. Config generators contain placeholder key material, synthetic certificates and hard-coded example addressing. Such output must never be delivered as a valid client profile. Production configs require provider-issued credentials and validation with the actual client/core version.
8. The generated installer installs multiple stacks and changes firewall/sysctl state. ACCESS must not run this automatically. Use read-only discovery first, one provider at a time, explicit approval, pre-change backup, resource checks and rollback.
9. Node metrics must be timestamped and freshness-aware. A configured node is not an online node; a detected binary is not a running healthy provider.
10. No panel operation may execute arbitrary shell commands supplied by a browser or API caller.

## Required shared provider contract

Each provider adapter must implement a narrow typed interface with:
- `discover(node)`: read-only detection and version/capability report.
- `health(node)`: provider-specific health plus observation timestamp.
- `validateDraft(node, draft)`: schema and compatibility validation without applying changes.
- `planChange(node, draft)`: deterministic change plan and rollback metadata.
- `applyChange(node, approvedPlan)`: unavailable until explicit approval and secure adapter transport exist.
- `provisionUser(node, service)`, `revokeUser(node, service)`, `readUsage(node, service)`: unavailable until provider-specific implementation and integration tests exist.

A provider is production-enabled only after integration tests on a disposable node, compatibility tests against pinned versions, quota/account lifecycle tests, rollback tests, security review and resource budget validation. Do not mark a provider active based only on catalog presence or config text generation.

## Delivery sequence

### Phase 1 — UX parity without false functionality
- Align navigation and page hierarchy with the reference.
- Bring over the dashboard, user, node, engine, inbound, reseller, bot, subscription studio, specialized profile, API/log and settings workflows.
- Preserve ACCESS dark/navy + neon-lime identity and responsive mobile layouts.
- Clearly label unavailable integrations and demo-only previews.

### Phase 2 — Secure domain and persistence
- Define D1 schemas and API contracts for customers, services, nodes, providers, plans, orders, wallets, resellers, bot connections, subscription tokens and audit events.
- Add server-side RBAC to every mutation and resource read.
- Add validation, pagination, rate limits, idempotency keys, concurrency protection and audit coverage.
- Keep secrets out of D1 plaintext, browser state, logs, URLs and Git.

### Phase 3 — Real infrastructure lifecycle
- ACCESS owns its provider lifecycle and has no runtime dependency on PasarGuard or any external VPN panel.
- Start with read-only node inventory and verified provider discovery through the ACCESS Node Agent.
- Implement a native Xray adapter first, with pinned versions, explicit capability checks and integration tests.
- Implement sing-box as a separate native adapter after the Xray lifecycle is proven; add other providers individually. Do not install every engine on a constrained VPS.
- Require backup, explicit approval, staged plan, post-change verification and rollback.

### Phase 4 — Commerce and customer delivery
- Implement immutable wallet ledger, orders, payment adapter contracts, reseller commissions and reconciliation.
- Implement Telegram webhook security, order state machine, provisioning handoff and customer delivery.
- Implement signed subscription access, revocation and valid provider-generated client profiles.

### Phase 5 — Release gates
- Typecheck, lint, production build, migration tests and API contract tests.
- Unit, integration, browser E2E, authorization matrix, secret-leak and webhook replay tests.
- Mobile and desktop responsive checks, RTL and all locale checks.
- Provider integration tests and backup/restore drill.
- Deploy to staging first; production deployment requires explicit approval.

## Current truthfulness rule

A UI form, saved draft, provider catalog entry, generated sample string or configured node is not proof of a working VPN service. ACCESS must expose operational status only when backed by fresh, authenticated observations and successful provider-side verification.
