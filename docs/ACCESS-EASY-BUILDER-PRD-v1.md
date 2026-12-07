# ACCESS Easy Builder — Product Requirements v1

## Goal

Provide a guided, beginner-friendly workflow so an operator with no protocol or server knowledge can create and manage a service using a few plain-language choices. The Easy Builder is a simplified experience over the same secure backend and provider adapters; it must not bypass validation, permissions, audit logs or safety checks.

## Entry points

- Admin navigation: "Easy Builder" as a primary item.
- Optional customer-facing guided purchase flow uses a separate restricted workflow and never exposes infrastructure configuration.
- Beginner mode is the default for authorized operators; Advanced mode is available only as an explicit opt-in.

## Guided wizard

### Step 1 — What are you creating?
- A customer subscription
- A product/plan template
- A server-side service profile (authorized infrastructure operator only)

Explain each option in plain language with examples.

### Step 2 — Choose a compatible engine
- Show only engines actually supported and verified on the selected node.
- Explain choices in one sentence, e.g. "Recommended: best fit for this server's verified setup."
- Offer "Recommended automatically" as the default.
- Never imply that selecting a client export format installs or runs that engine on the server.
- If an engine is unavailable, show why and a safe next step; do not offer a dead selection.

### Step 3 — Choose a server/location
- Show friendly country/city labels, real online/maintenance state, and last health-check time.
- Hide nodes that are offline or incompatible unless the user explicitly opens diagnostics.
- With only one node, select it automatically and explain that only one location is currently configured.

### Step 4 — Choose plan details
- Friendly name, quota, validity period, optional device limit and price.
- Use presets (e.g. starter, standard, plus) configured by the administrator.
- Explain quota and expiry in plain language.
- Validate plan limits and pricing server-side.

### Step 5 — Review
- Show a human-readable summary: customer, plan, node, verified engine, quota, expiry and price.
- Clearly state any irreversible or billable action.
- Require confirmation before provisioning or charging.
- Prevent duplicate creation with an idempotency key.

### Step 6 — Create and show result
- Show progress with meaningful stages and timeout/retry behavior.
- On success, show subscription status and customer-safe share/copy action.
- Never expose server credentials, private keys, bot tokens or internal node addresses.
- On failure, show a plain-language explanation, preserve entered choices and provide a safe retry path.

## Beginner UX requirements

- Persian-first, fully localized in all supported locales; correct RTL/LTR.
- One main decision per screen; minimal jargon.
- Tooltips and "What's this?" explanations.
- Defaults chosen from verified compatibility and policy.
- Smart validation before submission.
- Mobile-first, accessible controls, keyboard navigation and reduced motion.
- Save draft and resume later.
- Empty, loading, success, partial failure and offline states.
- Do not display fake live values or pretend a task succeeded.

## Advanced mode

Advanced settings are collapsed by default and permission-gated. They may expose provider-specific options only when the adapter advertises them. Every field has schema validation and a safe range. No arbitrary shell commands or free-form remote command execution.

## Backend contract

- The wizard calls typed, versioned APIs; UI never connects directly to the node agent.
- Backend re-checks actor permissions, customer ownership, node health, adapter capability, plan limits and current inventory at submit time.
- Provisioning runs as an asynchronous job with status polling/events, idempotency, audit actor and rollback/compensation where supported.
- Agent accepts only typed allow-listed operations, authenticated with short-lived credentials and replay protection.
- Secret material remains server-side and is never returned to the browser.
- Usage/expiry state is sourced from the provider adapter; unsupported measurements are labeled unavailable, not guessed.

## Acceptance criteria

1. A first-time operator can create a valid subscription without knowing protocol terminology.
2. Only verified engines and compatible healthy nodes can be selected.
3. The workflow works in Persian RTL and English LTR at mobile and desktop widths.
4. Invalid quota, expiry, price or permissions are rejected server-side.
5. Double-click/retry cannot create duplicate subscriptions.
6. Failure leaves a clear explanation and safe recovery path.
7. Every successful and failed privileged operation is auditable.
8. No credentials or internal infrastructure secrets appear in browser responses or logs.
9. Automated tests cover the wizard, authorization, compatibility filtering, idempotency and provider failures.
