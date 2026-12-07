# ACCESS VPN Provider & Engine Matrix v1

## Scope and independence

ACCESS is a standalone VPN management and commerce control plane. It owns its API, database, node agent, provider adapters, customer services, subscriptions and delivery workflows.

The `access-panelvpn` repository is a UX and feature-inventory reference only. ACCESS must not call, authenticate against, import, install, or require PasargadX, PasarGuard, 3X-UI or any other third-party VPN control panel at runtime. Existing software on a VPS is not an ACCESS dependency; any future migration or coexistence work requires a separately approved plan and must not silently transfer control to an external panel.

ACCESS integrates mature VPN software; it does not invent cryptographic protocols or claim one universal "core" can operate every technology. Each integration is a provider adapter with its own capabilities, lifecycle, telemetry and compatibility contract.

## Required first-class integrations

| Technology | Category | ACCESS adapter | Management model | Status target |
|---|---|---|---|---|
| Xray | Multi-protocol proxy engine | Native ACCESS Xray adapter | Versioned provider API and controlled node-agent operations | First implementation target |
| sing-box | Universal proxy platform | Native ACCESS sing-box adapter | Independent versioned provider API/config lifecycle | First-class |
| OpenVPN Community / Access Server | VPN server platform | OpenVPN adapter | Official management interface/provider-specific integration | First-class |
| WireGuard | VPN protocol and kernel interface tooling | WireGuard adapter | Provider-managed peer lifecycle and status | First-class |
| Shadowsocks | Encrypted proxy protocol/server implementations | Implementation-specific adapter | Supported implementation-specific provider | Optional first-class |
| Hysteria 2 | QUIC-based proxy protocol | Hysteria adapter | Supported server implementation/provider | Optional |
| TUIC | QUIC-based proxy protocol | TUIC adapter | Supported server implementation/provider | Optional |
| strongSwan / IPsec | IPsec VPN implementation | IPsec adapter | Official/provider management interface | Optional |
| OpenConnect / ocserv | SSL VPN server implementation | OpenConnect adapter | Provider management interface | Optional |

"First-class" means the product architecture has a dedicated adapter contract and UI capability entry. It does not mean every adapter is already implemented, installed on a node, or verified for production.

## Adapter contract

Every adapter must expose explicit, testable capabilities:
- identify implementation, version and supported OS;
- report service health and last successful check;
- report supported lifecycle operations;
- create, inspect, update, suspend and revoke managed resources only where safely supported;
- return normalized usage/expiry metrics only when the provider can measure them;
- expose client/profile delivery format without leaking server secrets;
- detect drift and unsupported manual changes;
- support idempotency, audit actor, structured errors and safe rollback/compensation where possible.

The UI must derive available actions from the adapter capability response, not from hard-coded assumptions. Never present unsupported metrics or lifecycle controls as available. An adapter must return "unsupported" rather than simulate a successful operation.

## Current implementation state (honest release status)

- The ACCESS Node Agent can detect an installed Xray binary and report its version using fixed executable lookup paths.
- The Agent performs Xray's native read-only `run -test -config` validation and sing-box's native read-only `check -c` validation against short, fixed lists of conventional config paths. It reports only bounded status values; raw configuration and provider diagnostics are never returned.
- These checks do not create or modify users, inbounds, routing, keys, or provider configuration. They do not measure per-customer traffic and are not provisioning adapters.
- The typed provider contract defines the future adapter boundary and explicit approval shape. It is not yet wired to a persistent approval/job system.
- Therefore Xray remains **Adapter development**, and sing-box plus all other engines remain **Planned**. No provider is currently certified for customer provisioning.

## Important implementation distinctions

- Xray and sing-box are separate software platforms with different configuration, API and lifecycle models. Neither adapter may delegate to the other.
- OpenVPN is a separate VPN server ecosystem and requires its own lifecycle, authentication and client profile handling.
- WireGuard uses peer/key lifecycle and interface state; it is not managed as an Xray inbound.
- Shadowsocks, Hysteria 2 and TUIC may be implemented by different server software; the adapter must name the actual implementation and version.
- strongSwan/IPsec and OpenConnect are separate optional integrations with their own networking and client compatibility constraints.

Do not force all technologies into a generic "inbound" table. Use a normalized service abstraction plus provider-specific metadata stored in versioned, validated JSON schemas. Secrets and private keys must remain in a dedicated secret store and never be returned to the browser.

## Easy Builder behavior

1. Ask what the operator wants to create: a customer subscription or a product template. Do not expose server provisioning to customer accounts.
2. Select a node, then fetch its live verified adapter capabilities from ACCESS.
3. Show only compatible integrations that are installed, healthy and verified on that node.
4. Offer a recommended choice with plain-language explanation. Explain tradeoffs neutrally and do not claim a universal fastest option.
5. Present only settings supported by the selected adapter, using friendly labels and safe presets.
6. Review customer, plan, quota, expiry, node, technology and price before confirmation.
7. Provision through a queued, idempotent backend job with permission checks, explicit operator approval, audit event and rollback/compensation strategy.
8. On success, deliver the correct client-specific profile/QR or connection instructions through an authorized customer channel. Never expose private keys or admin credentials.
9. On failure, preserve the draft, explain the issue in plain language and offer a safe retry or support escalation.

## Node and deployment strategy

ACCESS communicates with its own authenticated Node Agent. The agent exposes typed, allow-listed operations only; it must never accept arbitrary shell commands from the web UI, bot, or API. The initial agent remains read-only until an individual provider operation has passed security review and integration tests.

Do not automatically install multiple VPN stacks, change firewall rules, replace existing software, rotate credentials, or migrate a VPS. Before enabling a provider, identify the implementation and version, check available resources, back up relevant configuration, run a compatibility check, require explicit operator approval, and provide a tested rollback path. Existing third-party panels are neither required nor called by ACCESS.

## Security requirements

- Node-agent authentication uses scoped credentials, expiry, replay protection and rotation.
- Apply least privilege and isolate each adapter's permissions.
- Protect WireGuard private keys, OpenVPN credentials/certificates and proxy secrets in a server-side secret store.
- Redact secrets from logs, audit events, crash reports and API errors.
- Enforce per-customer ownership and tenant isolation for every subscription/profile operation.
- Keep an append-only audit trail for create, update, suspend, revoke, key rotation and export events.
- Require a unique idempotency key for every mutating provider operation.
- Verify expected provider version and current resource revision before applying changes.
- Never mark a draft as provisioned until the provider confirms the resulting state.

## Release gates per adapter

An adapter cannot be marked "Verified" until:
1. Supported implementation and version are identified.
2. Health checks and service state are accurate.
3. Lifecycle operations pass integration tests against the real provider.
4. Quota/usage accounting is measured and reconciled, or explicitly marked unsupported.
5. Client compatibility is tested on supported platforms.
6. Restart/reboot recovery is tested.
7. Secret handling and authorization pass security review.
8. Failure, timeout, duplicate request and rollback paths are tested.
9. Resource use is benchmarked on the target node.
10. Operator documentation and a recovery runbook exist.

## UI statuses

- Planned — in product roadmap, not implemented.
- Adapter development — contract or implementation work is in progress; not available for provisioning.
- Available — adapter implemented, not yet verified on this node.
- Detected — software found, compatibility not yet verified.
- Verified — all release gates passed for this node/version.
- Degraded — installed but health or required capability checks are failing.
- Disabled — deliberately disabled by an authorized operator.

Never label a technology "active" just because it appears in the list.
