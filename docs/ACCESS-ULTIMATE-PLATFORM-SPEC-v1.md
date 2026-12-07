# ACCESS VPN Provider & Engine Matrix v1

## Scope

ACCESS is a management and commerce control plane. It integrates mature VPN software; it does not invent cryptographic protocols or claim one universal "core" can operate every technology. Each integration is a provider adapter with its own capabilities, lifecycle, telemetry and compatibility contract.

## Required first-class integrations

| Technology | Category | ACCESS adapter | Management model | Status target |
|---|---|---|---|---|
| Xray | Multi-protocol proxy engine | Xray adapter | Versioned API/provider integration | First compatibility target |
| sing-box | Universal proxy platform | sing-box adapter | Supported management API/config provider | First-class |
| OpenVPN Community / Access Server | VPN server platform | OpenVPN adapter | Official management interface/provider-specific integration | First-class |
| WireGuard | VPN protocol and kernel interface tooling | WireGuard adapter | Provider-managed peer lifecycle and status | First-class |
| Shadowsocks | Encrypted proxy protocol/server implementations | Shadowsocks adapter | Supported implementation-specific provider | Optional first-class |
| Hysteria 2 | QUIC-based proxy protocol | Hysteria adapter | Supported server implementation/provider | Optional |
| TUIC | QUIC-based proxy protocol | TUIC adapter | Supported server implementation/provider | Optional |
| strongSwan / IPsec | IPsec VPN implementation | IPsec adapter | Official/provider management interface | Optional |
| OpenConnect / ocserv | SSL VPN server implementation | OpenConnect adapter | Provider management interface | Optional |

"First-class" means the product architecture has a dedicated adapter contract and UI capability entry. It does not mean every adapter is already implemented, installed on the current VPS, or verified for production.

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

The UI must derive available actions from the adapter capability response, not from hard-coded assumptions. Never present unsupported metrics or lifecycle controls as available.

## Important implementation distinctions

- Xray and sing-box are software platforms with different inbound/outbound and management models.
- OpenVPN is a separate VPN server ecosystem and requires its own lifecycle, authentication and client profile handling.
- WireGuard uses peer/key lifecycle and interface state; it is not managed as an Xray inbound.
- Shadowsocks, Hysteria 2 and TUIC may be implemented by different server software; the adapter must name the actual implementation and version.
- strongSwan/IPsec and OpenConnect are separate optional integrations with their own networking and client compatibility constraints.

Do not force all technologies into a generic "inbound" table. Use a normalized service abstraction plus provider-specific metadata stored in versioned, validated JSON schemas. Secrets and private keys must remain in a dedicated secret store and never be returned to the browser.

## Easy Builder behavior

1. Ask what the operator wants to create: a customer subscription or a product template. Do not expose server provisioning to customer accounts.
2. Select a node, then fetch its live verified adapter capabilities.
3. Show only compatible integrations that are installed, healthy and verified on that node.
4. Offer a recommended choice with plain-language explanation. Explain tradeoffs neutrally and do not claim a universal fastest option.
5. Present only settings supported by the selected adapter, using friendly labels and safe presets.
6. Review customer, plan, quota, expiry, node, technology and price before confirmation.
7. Provision through a queued, idempotent backend job with permission checks, audit event and rollback/compensation strategy.
8. On success, deliver the correct client-specific profile/QR or connection instructions through an authorized customer channel. Never expose private keys or admin credentials.
9. On failure, preserve the draft, explain the issue in plain language and offer a safe retry or support escalation.

## Current VPS strategy

The current Netherlands VPS has limited resources (reported 2 vCPU and approximately 1.9 GB RAM). ACCESS must not attempt to install and run every server platform simultaneously on this host. The initial release should:
- build and operate ACCESS's own provider lifecycle independently; existing third-party VPN panels are not runtime dependencies and must not be queried, authenticated against, or required by ACCESS.
- integrate the currently installed provider read-only first;
- benchmark resource usage and compatibility before enabling any additional server implementation;
- enable only a deliberately selected, verified set of integrations on this node;
- allow the UI to list all supported technologies in the product catalog while clearly marking per-node availability.

Do not migrate, overwrite firewall rules, replace the current panel, rotate credentials or install a second VPN stack automatically. Such changes require explicit operator confirmation, backup, maintenance plan and rollback.

## Security requirements

- Never accept arbitrary shell commands from the web UI or bot.
- The node agent exposes typed allow-listed operations only.
- Node agent authentication uses short-lived credentials, request signatures, expiry, replay protection and rotation.
- Apply least privilege and isolate each adapter's permissions.
- Protect WireGuard private keys, OpenVPN credentials/certificates and proxy secrets in a server-side secret store.
- Redact secrets from logs, audit events, crash reports and API errors.
- Enforce per-customer ownership and tenant isolation for every subscription/profile operation.
- Keep an append-only audit trail for create, update, suspend, revoke, key rotation and export events.

## Release gates per adapter

An adapter cannot be marked "Verified" until:
1. Supported implementation and version are identified.
2. Health checks and service state are accurate.
3. Lifecycle operations pass integration tests.
4. Quota/usage accounting is measured and reconciled, or explicitly marked unsupported.
5. Client compatibility is tested on supported platforms.
6. Restart/reboot recovery is tested.
7. Secret handling and authorization pass security review.
8. Failure, timeout, duplicate request and rollback paths are tested.
9. Resource use is benchmarked on the target VPS.
10. Operator documentation and a recovery runbook exist.

## UI statuses

- Planned — in product roadmap, not implemented.
- Available — adapter implemented, not yet verified on this node.
- Detected — software found, compatibility not yet verified.
- Verified — all release gates passed for this node/version.
- Degraded — installed but health or required capability checks are failing.
- Disabled — deliberately disabled by an authorized operator.

Never label a technology "active" just because it appears in the list.


---

## Platform-wide technology coverage

See [ACCESS VPN Provider & Engine Matrix](./ACCESS-VPN-PROVIDER-MATRIX-v1.md) for the full Xray, sing-box, OpenVPN, WireGuard, Shadowsocks, Hysteria 2, TUIC, strongSwan/IPsec and OpenConnect integration strategy, per-node availability states, Easy Builder behavior and release gates.
