# HISAB — Every Expense. One Simple Place.

[![Deploy HISAB to GitHub Pages](https://github.com/luciferanu/HISAB/actions/workflows/deploy.yml/badge.svg)](https://github.com/luciferanu/HISAB/actions/workflows/deploy.yml)

**Live App:** [https://luciferanu.github.io/HISAB/](https://luciferanu.github.io/HISAB/)  
**Repository:** [https://github.com/luciferanu/HISAB](https://github.com/luciferanu/HISAB)

HISAB is a local-first, mobile-friendly expense and record management web application built for tracking events, trips, household budgets, and custom projects with dynamic fields, analytics, and Excel (`.xlsx`) export.

---

## Key Features

- **Local-First, User-Scoped Storage:** All projects, custom fields, and records are persisted in browser `localStorage` scoped per user (`hisab_u_<normalized_email>_...`), surviving sign-out/sign-in.
- **Flexible Authentication:**
  - **Google Account Sign-In** (client-side Google Identity Services via `VITE_GOOGLE_CLIENT_ID`) with optional custom display name for greeting.
  - **Name + Email Sign-In** for offline/local-only use.
  - **Instant Demo Sign-In** in an isolated demo namespace (`demo_user_ramesh`) with pre-seeded sample projects.
- **Dynamic Project & Field Builder:** Create projects from templates or from scratch, and add/reorder/archive custom columns (`text`, `number`, `currency`, `date`, `select`, `checkbox`).
- **Desktop Table & Mobile Card Views:** Responsive UI with Indian Rupee (`₹`) formatting (`lakhs`/`crores`) and `tabular-nums` alignment.
- **Search, Filters & Analytics:** Real-time search, multi-field filtering, sorting, and summary analytics.
- **Preview & Share Excel (`.xlsx`):**
  - Interactive table preview with dynamic columns and auto-calculated totals.
  - Download `.xlsx` directly, or share via **WhatsApp** / **Email** (Web Share API file sharing with `wa.me` / `mailto:` fallbacks).
- **Three-Color Theme:**
  - **Dark Mode:** Black, White, & Neon Green (`#39FF14`)
  - **Light Mode:** White, Black, & Electric Violet (`#7C3AED`)
- **JSON Backup & Restore:** Export and import user-scoped data via `appStorage.exportUserBackup()` and `appStorage.importUserBackup()`.

---

## Tech Stack

- **Frontend (`@hisab/web`):** React, TypeScript, Vite, Tailwind CSS, Lucide Icons, SheetJS (`xlsx`)
- **Shared Contracts (`@hisab/shared`):** TypeScript interfaces & built-in project templates
- **Deployment:** GitHub Pages via GitHub Actions (`.github/workflows/deploy.yml`)

---

## Monorepo Structure

```text
Hissab/
├── .github/
│   └── workflows/
│       └── deploy.yml          # GitHub Pages CI/CD workflow
├── apps/
│   └── web/                    # @hisab/web (React + Vite + Tailwind)
│       ├── public/             # Static assets (logo.jpg)
│       └── src/
│           ├── components/     # UI primitives, auth, project, fields, records, modals
│           ├── hooks/          # useAuth, useProjects, useRecords
│           ├── lib/            # storage.ts (user-scoped localStorage + backup/restore), utils.ts
│           ├── pages/          # LandingPage, DashboardPage, ProjectWorkspacePage
│           ├── services/       # authApi.ts, exportExcel.ts
│           └── styles/         # index.css (Light & Dark 3-color theme tokens)
├── packages/
│   └── shared/                 # @hisab/shared (shared TypeScript types & templates)
├── package.json                # npm workspaces root
└── README.md
```

---

## Screenshots

> **Note:** Add your captured screenshots under `docs/screenshots/` using the filenames below.

| Landing & Sign-In | Dashboard |
| :---: | :---: |
| ![HISAB Landing and Sign-In](docs/screenshots/landing-login.png) | ![HISAB Dashboard](docs/screenshots/dashboard.png) |

| Project Workspace | Preview & Share Excel Modal |
| :---: | :---: |
| ![HISAB Project Workspace](docs/screenshots/project-workspace.png) | ![HISAB Preview and Share Excel Modal](docs/screenshots/excel-preview-share.png) |

### How to Capture & Save Screenshots

1. Start the app locally with `npm run dev` and open `http://localhost:5173`.
2. Create the folder `docs/screenshots/` at the repository root.
3. Capture each view (recommended width `1280×800` or mobile `390×844`):
   - `docs/screenshots/landing-login.png` — Landing page with the Sign-In card.
   - `docs/screenshots/dashboard.png` — Dashboard showing project cards (use **Try Instant Demo Sign-In** for sample data).
   - `docs/screenshots/project-workspace.png` — Inside a project showing the expense table, filters, and analytics.
   - `docs/screenshots/excel-preview-share.png` — Click **Export** in a project workspace to open the **Preview & Share Excel** modal.
4. Commit the `docs/screenshots/` folder to `main`.

---

## Local Development

### Prerequisites
- Node.js 20+
- npm 9+

### Install & Run
```bash
# Install all workspace dependencies
npm install

# Build shared types (required once or after editing packages/shared)
npm run build --workspace=@hisab/shared

# Start the Vite dev server
npm run dev
```

### Typecheck & Production Build
```bash
npm run build --workspace=@hisab/shared
npm run typecheck
npm run build
```

---

## GitHub Pages Deployment & Google Sign-In Setup

1. **Enable GitHub Pages:**
   - Open your repository **Settings → Pages**.
   - Under **Build and deployment → Source**, select **GitHub Actions**.

2. **Configure Google Sign-In (Optional):**
   - In [Google Cloud Console](https://console.cloud.google.com/), create an OAuth 2.0 Web Client ID.
   - Add `https://luciferanu.github.io` (and `http://localhost:5173` for local testing) to **Authorized JavaScript origins**.
   - In your GitHub repository **Settings → Secrets and variables → Actions**, add `VITE_GOOGLE_CLIENT_ID` with your Client ID.

3. **Deploy:**
   - Push to `main`. The [Deploy HISAB to GitHub Pages](.github/workflows/deploy.yml) workflow will typecheck, build with `VITE_BASE_PATH=/HISAB/`, generate `404.html` for SPA routing, and publish to `https://luciferanu.github.io/HISAB/`.

---

## Data Persistence & Backup/Restore

- **User Isolation:** Signing out only clears the active session (`hisab_active_user`). All projects, custom fields, and records remain saved under `hisab_u_<email>_...`.
- **JSON Backup & Restore:** `appStorage` in `apps/web/src/lib/storage.ts` provides `exportUserBackup()` and `importUserBackup(jsonString)` to export or restore a user's entire workspace as JSON.
