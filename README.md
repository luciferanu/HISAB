<div align="center">

# HISAB

**Every expense. One simple place.**

[![Deploy HISAB to GitHub Pages](https://github.com/luciferanu/HISAB/actions/workflows/deploy.yml/badge.svg)](https://github.com/luciferanu/HISAB/actions/workflows/deploy.yml)
![TypeScript](https://img.shields.io/badge/TypeScript-Local--First-7C3AED?style=flat-square)
![React](https://img.shields.io/badge/React-Vite-39FF14?style=flat-square&labelColor=111111)
![GitHub Pages](https://img.shields.io/badge/Hosted-GitHub%20Pages-181717?style=flat-square)

<img src="https://capsule-render.vercel.app/api?type=wave&color=7C3AED&height=90&section=footer" width="100%" alt="HISAB wave banner" />

**[Live Demo](https://luciferanu.github.io/HISAB/)** · **[Report an Issue](https://github.com/luciferanu/HISAB/issues)**

</div>

---

## What is HISAB?

**HISAB** is a local-first expense and record workspace built for trips, events, shared budgets, and everyday tracking—without forcing your data onto a central server first[cite: 8].

* **Zero clutter on day one:** Real accounts start clean with no fake sample projects; a dedicated demo mode keeps sample data isolated[cite: 8].
* **Data that stays put:** Projects, dynamic columns, and records are scoped per user in browser storage so signing out never wipes your work, backed by JSON export/import[cite: 8, 9, 13].
* **Preview before you share:** Inspect dynamic columns and totals in a live table preview before downloading `.xlsx` or sharing via WhatsApp or Email[cite: 9].

---

## Architecture

HISAB is structured as an `npm` monorepo separating shared domain contracts from the web client and CI/CD pipeline[cite: 8, 9, 10]:

```text
HISAB/
├── packages/
│   └── shared/          # @hisab/shared — TypeScript types & project templates
├── apps/
│   └── web/             # @hisab/web — React + Vite + Tailwind UI
│       ├── src/
│       │   ├── pages/       # Landing, Dashboard, Project Workspace
│       │   ├── hooks/       # Auth, project, and record state hooks
│       │   ├── lib/         # User-scoped local storage & JSON backup/restore
│       │   └── services/    # Google auth & Excel (.xlsx) preview/export
└── .github/workflows/
    └── deploy.yml       # Typecheck, build with base path & client ID, deploy to Pages
```[cite: 8, 9, 10, 13]

* **`@hisab/shared` builds first** so types and templates stay in sync across the workspace[cite: 9, 10, 12].
* **`@hisab/web` is local-first**, keying storage by normalized user identity (`hisab_u_<email>_...`) and injecting `VITE_GOOGLE_CLIENT_ID` at build time when Google Sign-In is enabled[cite: 8, 9, 13].

---

## Run After Forking

1. **Fork & clone** your copy of `HISAB` and install dependencies:
   ```bash
   git clone [https://github.com/](https://github.com/)<your-username>/HISAB.git
   cd HISAB
   npm install
