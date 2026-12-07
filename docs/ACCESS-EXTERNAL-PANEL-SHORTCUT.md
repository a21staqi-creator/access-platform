# ACCESS ↔ External Panel Shortcut (Read-only boundary)

## Purpose

ACCESS remains the primary administration workspace. An existing external panel can be opened from the ACCESS infrastructure page without replacing it or changing its database.

The first integration stage is intentionally a **navigation shortcut only**. It does not claim API connectivity, synchronize accounts, read customer data, or perform provider actions.

## Configure the shortcut

Set the following public build-time variable in the Cloudflare Pages project for both Preview and Production, then rebuild and deploy:

```text
VITE_PASARGUARD_PANEL_URL=https://your-panel.example
```

Requirements:
- Use the exact HTTPS URL of the existing panel.
- Do not put usernames, passwords, API tokens, cookies, or other credentials in the URL.
- Do not use an HTTP URL. The UI rejects non-HTTPS values.
- The value is a destination URL, not a secret. Do not use it to carry authentication material.

When configured, the admin infrastructure page displays a button that opens the external panel in a new tab with `noopener noreferrer`. If it is absent or invalid, the page displays an unconfigured state.

## Separation guarantees

- ACCESS authentication and D1 data remain independent.
- The external panel's database and service lifecycle are not modified.
- ACCESS does not proxy panel requests or store panel credentials.
- No engine installation, configuration, customer provisioning, or service mutation is performed by this shortcut.

## Future integration gate

Any future machine-to-machine integration must be separately reviewed against the external panel's documented API and the required authorization model. It must use server-side secrets, narrow read-only scopes, explicit timeouts, audit logging, and verified response schemas. Never expose provider credentials in Vite variables or browser code. Do not infer API compatibility from a panel URL or an open web port.
