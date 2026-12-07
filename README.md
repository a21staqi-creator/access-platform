# ACCESS — Engineering & Technology Platform

> **CONNECT • BUILD • BEYOND**

**ACCESS** is a Persian-first (RTL), futuristic technology platform built with **React**, **TypeScript**, **Vite**, and **Tailwind CSS**. It is engineered as a modular, long-term codebase with a clean separation between UI components, typed domain services, a Cloudflare Workers HTTP adapter, and a Cloudflare D1 relational schema.

---

## Core Architecture & Stack

- **Frontend Framework**: React 19 + TypeScript + Vite
- **Styling**: Tailwind CSS v4 (`@tailwindcss/vite`) with custom obsidian/navy/metallic-silver/neon-lime (`#C6F432`) design tokens
- **Routing**: `react-router-dom` organized across public pages and workspace dashboards
- **Typography**: `Vazirmatn` (Persian UI), `Outfit` (Display brand marks), `JetBrains Mono` (Tabular metrics & identifiers)
- **Backend foundation**: Cloudflare Worker (`worker/index.ts`) + Cloudflare D1 migrations (`migrations/`) + read-only Linux Node Agent (`agent/`)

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

## Infrastructure API Foundation

The repository now includes a first executable Worker foundation:
- Cookie-based login/session lookup/logout using PBKDF2 password verification and a D1-backed session table.
- Administrator-only node registration and one-time enrollment-token rotation.
- Read-only Agent heartbeat ingestion with bounded engine inventory and host metrics.
- D1 migrations for the application schema, node inventory, login throttling and persisted Easy Builder drafts.
- A visual infrastructure page that requests real inventory from the Worker and reports API failures instead of inventing online state.

The read-only Linux Agent is in `agent/`. It reports installed binaries, allowlisted service state and basic resource metrics. It does not accept remote commands or alter VPN services.

See `docs/ACCESS-API-DEPLOYMENT-RUNBOOK.md` before provisioning or deploying. The Worker is not deployed by a GitHub commit. Replace the D1 database ID and exact frontend origins in `wrangler.toml`, apply migrations, provision the first administrator, configure a same-site API hostname, and deploy explicitly.

Public registration, email verification, password reset, 2FA, payment processing, Telegram bot delivery, provider lifecycle adapters and production subscription creation are not yet complete. Do not treat the platform as production-ready until those modules and security tests are complete.

## Implemented Scope & Current Status

### Implemented (Frontend Multi-Page Platform & Backend Contracts)
- Complete Persian-first RTL multi-page glassmorphic platform across **33+ dedicated routes**:
  - **Public & Auth (13 routes)**: `/`, `/about`, `/services`, `/services/:slug`, `/portfolio`, `/portfolio/:slug`, `/contact`, `/request`, `/login`, `/register`, `/forgot-password`, `/reset-password`, `/verify-email`
  - **Customer Account Center (12 routes)**: `/dashboard` + `profile`, `projects`, `projects/:id`, `new-request`, `messages`, `notifications`, `invoices`, `payments`, `support`, `security`, `preferences`
  - **Administration Panel (10 routes)**: `/admin` + `users`, `projects`, `services`, `portfolio`, `invoices`, `support`, `notifications`, `analytics`, `settings`
- Clean separation between React views, `AuthContext` (in-memory session state), `PlatformStoreContext`, and `platformService` / `apiClient`.
- Canonical Cloudflare D1 schema (`src/db/schema.sql`) covering users, sessions, password resets, email verifications, services, portfolio, projects, milestones, R2 attachments, messages, invoices, payments, support tickets, notifications, preferences, and system settings.

### Remaining for Production Deployment
- **Cloudflare Workers Backend**: Implement and deploy the API endpoints listed in `src/services/apiClient.ts` (`WORKERS_ENDPOINTS`).
- **Cloudflare D1 & R2**: Provision D1 (apply `src/db/schema.sql` via Wrangler migrations) and bind an R2 bucket for verified binary uploads.
- **Real Server-Side Auth**: Implement password hashing (Argon2/scrypt/PBKDF2) and `HttpOnly` session cookies on Cloudflare Workers (the current frontend intentionally avoids fake production auth tokens and never persists tokens in `localStorage`).
- **Environment Binding**: Set `VITE_API_BASE_URL` in your deployment environment to point the frontend adapter to your live Workers domain.

---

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
