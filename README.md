# ACCESS — Engineering & Technology Platform

> **CONNECT • BUILD • BEYOND**

**ACCESS** is a Persian-first (RTL), futuristic technology platform built with **React**, **TypeScript**, **Vite**, and **Tailwind CSS**. It is engineered as a modular, long-term codebase with a clean separation between UI components, typed domain services, a Cloudflare Workers HTTP adapter, and a Cloudflare D1 relational schema.

---

## Core Architecture & Stack

- **Frontend Framework**: React 19 + TypeScript + Vite
- **Styling**: Tailwind CSS v4 (`@tailwindcss/vite`) with custom obsidian/navy/metallic-silver/neon-lime (`#C6F432`) design tokens
- **Routing**: `react-router-dom` organized across public pages and workspace dashboards
- **Typography**: `Vazirmatn` (Persian UI), `Outfit` (Display brand marks), `JetBrains Mono` (Tabular metrics & identifiers)
- **Backend foundation**: Cloudflare Worker (`worker/index.ts`) + Cloudflare D1 migrations (`migrations/`) + read-only Linux Node Agent (`agent/`) with native, read-only Xray and sing-box config validation

---

## Project Structure

```text
access-platform/
├── .env.example                     # Safe environment variable template (no secrets)
├── .gitignore                       # Excludes .env*, keys, Wrangler state, build outputs
├── index.html                       # RTL (dir="rtl", lang="fa") HTML entry & font links
├── metadata.json                    # App metadata
├── package.json                     # Dependencies and build scripts
├── tsconfig.json                    # Strict TypeScript configuration
├── vite.config.ts                   # Vite build and asset handling configuration
└── src/
    ├── App.tsx                      # Central BrowserRouter route definitions
    ├── index.css                    # Tailwind CSS v4 & ACCESS design tokens
    ├── main.tsx                     # React root mount
    ├── assets/images/               # Static local image assets
    ├── components/
    │   ├── auth/                    # Role-based ProtectedRoute guard
    │   ├── common/                  # Global CommandPalette (Ctrl+K / Cmd+K)
    │   ├── layout/                  # Navbar (with dropdowns), Footer, PublicLayout, DashboardLayout
    │   └── ui/                      # Button, MediaFrame, SectionHeader
    ├── context/
    │   ├── AuthContext.tsx          # In-memory session, Workers auth, & explicit UI-preview switcher
    │   └── PlatformStoreContext.tsx # Reactive store for public/customer/admin workflows
    ├── data/
    │   └── catalog.ts               # Persian domain catalog & structured UI preview datasets
    ├── db/
    │   └── schema.sql               # Canonical Cloudflare D1 (SQLite) relational schema
    ├── pages/
    │   ├── HomePage.tsx             # Landing page & animated architectural hero centerpiece
    │   ├── AboutPage.tsx            # Studio principles & engineering leadership
    │   ├── ServicesPage.tsx         # Filterable service catalog & engagement models
    │   ├── ServiceDetailPage.tsx    # Dedicated service specification & pricing page
    │   ├── PortfolioPage.tsx        # Searchable/filterable case studies
    │   ├── ProjectDetailPage.tsx    # Dedicated portfolio case study page
    │   ├── ContactPage.tsx          # Validated contact form
    │   ├── ProjectRequestPage.tsx   # Project scoping intake form & R2 safe attachment preview
    │   ├── LoginPage.tsx            # Standalone login page
    │   ├── RegisterPage.tsx         # Standalone registration page
    │   ├── ForgotPasswordPage.tsx   # Password recovery, reset, and email verification pages
    │   ├── customer/                # 12 Customer Account Center routes (/dashboard/*)
    │   └── admin/                   # 10 Admin Panel routes (/admin/*)
    ├── services/
    │   ├── apiClient.ts             # Cloudflare Workers HTTP adapter & safe R2 upload validator
    │   └── platformService.ts       # Domain service layer with UI-preview fallback
    └── types/
        └── domain.ts                # Shared TypeScript interfaces and enums
```

---

## Public install path (read-only node telemetry)

After the repository is made public and the ACCESS API is deployed, a Linux node can enroll with the interactive installer below. Run it on the target Debian/Ubuntu VPS (Termux users can SSH into the VPS first). The installer requires Node.js 20+, Git and systemd; it creates a dedicated unprivileged service account and stores the one-time token in a root-owned, service-readable file.

```bash
curl -fsSL https://raw.githubusercontent.com/a21staqi-creator/access-platform/main/scripts/install-readonly-agent.sh | sudo bash
```

The installer prompts for the API URL, node ID and token without echoing the token. Review the script before running it. It installs only the read-only telemetry Agent; it does not install or configure VPN engines, firewall rules, tunnels, or customer connectivity. This command is not a self-hosted installation of the Cloudflare Pages/Workers control plane.

---

## Infrastructure API Foundation

The Worker currently provides cookie-session login/me/logout, admin-only node registration and token rotation, authenticated read-only Agent heartbeats, infrastructure inventory, and persisted Easy Builder drafts. Draft idempotency keys are bound to a normalized payload hash; reusing a key with changed values is rejected. The Linux Agent is read-only: it reports bounded host/engine inventory and metrics and performs native read-only Xray/sing-box configuration checks. It does not install software, accept remote shell commands, or modify VPN services.

**Important production boundary:** Easy Builder saves a draft only. No Xray, sing-box, OpenVPN, WireGuard, or other provider currently has a verified customer provisioning lifecycle in this branch. Engine detection/config validation is not user provisioning. Keep customer provisioning and VPN sales disabled until each provider passes the release gates in [`docs/ACCESS-PRODUCTION-RELEASE-GATE.md`](docs/ACCESS-PRODUCTION-RELEASE-GATE.md).

## Implemented Scope & Current Status

### Implemented (Frontend Multi-Page Platform & Backend Contracts)
- Complete Persian-first RTL multi-page glassmorphic platform across **33+ dedicated routes**:
  - **Public & Auth (13 routes)**: `/`, `/about`, `/services`, `/services/:slug`, `/portfolio`, `/portfolio/:slug`, `/contact`, `/request`, `/login`, `/register`, `/forgot-password`, `/reset-password`, `/verify-email`
  - **Customer Account Center (12 routes)**: `/dashboard` + `profile`, `projects`, `projects/:id`, `new-request`, `messages`, `notifications`, `invoices`, `payments`, `support`, `security`, `preferences`
  - **Administration Panel (10 routes)**: `/admin` + `users`, `projects`, `services`, `portfolio`, `invoices`, `support`, `notifications`, `analytics`, `settings`
- Clean separation between React views, `AuthContext` (in-memory session state), `PlatformStoreContext`, and `platformService` / `apiClient`.
- Canonical Cloudflare D1 schema (`src/db/schema.sql`) covering users, sessions, password resets, email verifications, services, portfolio, projects, milestones, R2 attachments, messages, invoices, payments, support tickets, notifications, preferences, and system settings.

### Remaining for Production Deployment
- **Remaining backend integration**: Several frontend customer/admin workflows still use preview or domain-store behavior and are not backed by production API endpoints.
- **Cloudflare D1 & R2**: Provision and bind only the services required by the deployed features; verify upload validation and access policies before enabling customer uploads.
- **Auth hardening**: The Worker has a basic PBKDF2/session foundation, but production security review, email verification, password reset, MFA and end-to-end RBAC verification remain release blockers.
- **Environment binding**: Set `VITE_API_BASE_URL` to the deployed HTTPS Worker origin and pass the release preflight.

---

## Installation & Release

See [`docs/ACCESS-INSTALLATION-AND-RELEASE-RUNBOOK.md`](docs/ACCESS-INSTALLATION-AND-RELEASE-RUNBOOK.md) for the deployment sequence for Cloudflare Pages, Workers, D1 and the read-only Linux Agent. It includes prerequisites, migrations, secret handling, node enrollment, release gates and rollback.

## Production Release Preflight

Before publishing the web/API shell, configure the real D1 database ID and exact HTTPS origins in `wrangler.toml`, then set `VITE_API_BASE_URL` to the deployed Worker origin. Run `VITE_API_BASE_URL=https://api.example.com npm run check:release` with your actual API origin. The check fails closed while required deployment values are placeholders. It does not deploy the Worker or certify VPN provider lifecycle readiness. See [`docs/ACCESS-PRODUCTION-RELEASE-GATE.md`](docs/ACCESS-PRODUCTION-RELEASE-GATE.md).

## Local Development

### Prerequisites
- Node.js `>= 20`

### Setup & Commands

```bash
# 1. Install dependencies
npm install

# 2. Create local environment file from template (optional for UI preview)
cp .env.example .env

# 3. Start development server on port 3000
npm run dev

# 4. Type-check TypeScript
npm run lint

# 5. Build for production
npm run build
```

---

## Security & Secret Management

- **Never commit `.env`, `.dev.vars`, API keys, tokens, or certificates.**
- Client-side `VITE_*` variables are bundled publicly into the browser build and must never contain secrets.
- Server secrets (e.g., `GEMINI_API_KEY`, session signing keys, database credentials) belong exclusively in server-side runtime secrets (such as Cloudflare Workers Secrets via `wrangler secret put`).

---

## Private GitHub Sync (`access-platform`)

If initializing and pushing to a private GitHub repository (`access-platform`) from a local workstation after authenticating with GitHub:

```bash
git init -b main
git add .
git status   # Verify no .env or secret files are staged
git commit -m "chore: initial ACCESS platform frontend and Cloudflare D1/Workers contracts"
git remote add origin git@github.com:<YOUR_GITHUB_USERNAME>/access-platform.git
git push -u origin main
```
