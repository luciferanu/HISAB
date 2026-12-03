<div align="center">

<img src="https://capsule-render.vercel.app/api?type=waving&color=0:7C3AED,100:39FF14&height=190&section=header&text=HISAB&fontSize=72&fontColor=ffffff&animation=fadeIn&fontAlignY=38&desc=Every%20expense.%20One%20simple%20place.&descSize=20&descAlignY=60" width="100%" alt="HISAB wave header" />

<a href="https://luciferanu.github.io/HISAB/">
  <img src="https://readme-typing-svg.demolab.com?font=Fira+Code&weight=500&size=20&duration=3200&pause=900&color=7C3AED&center=true&vCenter=true&width=620&lines=Track+trips%2C+events+%26+shared+budgets;Your+data+stays+in+your+browser;Preview+the+Excel+before+you+share+it" alt="Animated tagline: track trips, events and shared budgets; your data stays in your browser; preview the Excel before you share it" />
</a>

<br/>

**[🚀 Live Demo](https://luciferanu.github.io/HISAB/)** &nbsp;·&nbsp; **[🐞 Report an Issue](https://github.com/luciferanu/HISAB/issues)**

[![Deploy HISAB to GitHub Pages](https://github.com/luciferanu/HISAB/actions/workflows/deploy.yml/badge.svg)](https://github.com/luciferanu/HISAB/actions/workflows/deploy.yml)
![TypeScript](https://img.shields.io/badge/TypeScript-5.x-3178C6?style=flat-square&logo=typescript&logoColor=white)
![React](https://img.shields.io/badge/React-19-20232A?style=flat-square&logo=react&logoColor=61DAFB)
![Vite](https://img.shields.io/badge/Vite-6-646CFF?style=flat-square&logo=vite&logoColor=white)
![Tailwind](https://img.shields.io/badge/Tailwind-3-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white)
![Local-first](https://img.shields.io/badge/Local--first-7C3AED?style=flat-square)

</div>

---

## ✨ What is HISAB?

**HISAB** (*hisab* = "account, reckoning") is a local-first expense and record manager for trips, events, shared budgets and everyday tracking. No server owns your numbers; your browser does.

- 🧼 **A clean start.** Real accounts begin empty. Sample projects live in an isolated demo mode, so they never leak into your real data.
- 💾 **Storage that sticks.** Projects, columns and records are scoped per user and persist across sign-outs. Export or restore everything with a JSON backup.
- 🧩 **Columns your way.** Add custom columns to any project, so a road trip and a wedding budget don't need to look alike.
- 📊 **See it before you send it.** A live Excel preview shows your columns and totals, then you download the `.xlsx` or share it over **WhatsApp** or **Email**.

---

## 📸 Screenshot Showcase

<table>
  <tr>
    <td align="center" width="50%">
      <img src="docs/screenshots/landing.png" alt="HISAB landing page with sign-in and demo mode" width="100%" /><br/>
      <sub><b>Landing</b> · sign in or try the demo</sub>
    </td>
    <td align="center" width="50%">
      <img src="docs/screenshots/dashboard.png" alt="HISAB dashboard showing recent projects and template catalog" width="100%" /><br/>
      <sub><b>Dashboard</b> · recent projects &amp; templates</sub>
    </td>
  </tr>
  <tr>
    <td align="center" width="50%">
      <img src="docs/screenshots/project-workspace.png" alt="HISAB project workspace with records table, filters and custom columns" width="100%" /><br/>
      <sub><b>Project workspace</b> · records, filters, custom columns</sub>
    </td>
    <td align="center" width="50%">
      <img src="docs/screenshots/excel-preview-share.png" alt="HISAB Excel preview and share modal with WhatsApp and Email options" width="100%" /><br/>
      <sub><b>Excel preview &amp; share</b> · check, download, send</sub>
    </td>
  </tr>
</table>

<details>
<summary>📁 Adding your own screenshots</summary>

<br/>

Save PNGs in [`docs/screenshots/`](docs/screenshots/) with these exact names and they will render automatically:

| File | Capture |
| --- | --- |
| `landing.png` | Signed-out landing / login screen |
| `dashboard.png` | Dashboard with recent projects and templates |
| `project-workspace.png` | An open project with records and custom columns |
| `excel-preview-share.png` | Preview &amp; Share Excel modal |

Tip: use ~1440×900 for desktop shots, then commit and push to `main`.

</details>

---

## 🏗️ Architecture

An npm-workspaces monorepo: shared domain contracts, a web client, and a one-file CI/CD pipeline.

```text
HISAB/
├── packages/
│   └── shared/                  @hisab/shared
│       └── src/                 types + project templates (built first)
├── apps/
│   └── web/                     @hisab/web
│       └── src/                 React 19 + Vite + Tailwind UI
│           ├── components/      dashboard · project · fields · wizard · auth
│           ├── hooks/           useAuth · useProjects · useRecords · useTheme
│           └── services/        exportExcel (xlsx) · authApi
└── .github/workflows/
    └── deploy.yml               build → typecheck → GitHub Pages
```

```mermaid
flowchart LR
    S["@hisab/shared<br/>types + templates"] --> W["@hisab/web<br/>React + Vite + Tailwind"]
    E["Build-time env<br/>VITE_BASE_PATH<br/>VITE_GOOGLE_CLIENT_ID"] --> W
    W --> D["Static bundle<br/>GitHub Pages"]
    D --> B["Browser"]
    B <--> L[("User-scoped<br/>local storage")]
    L <-->|"export / import"| J["JSON backup"]
    B --> X["Excel preview"]
    X --> O["⬇ .xlsx · WhatsApp · Email"]
```

**How the pieces fit:** On every push to `main`, [`deploy.yml`](.github/workflows/deploy.yml) installs dependencies, builds `@hisab/shared`, typechecks, then builds the web app. Vite bakes `VITE_BASE_PATH` (set to your repo name) and the optional `VITE_GOOGLE_CLIENT_ID` secret into the static bundle, adds an SPA `404.html` fallback, and publishes to GitHub Pages. At runtime there is no backend: everything is stored in the browser under the signed-in user's scope, and the JSON backup is your portable copy.

---

## 🍴 Run After Forking

```bash
# 1. Fork on GitHub, then clone your fork
git clone https://github.com/<your-username>/HISAB.git
cd HISAB

# 2. Install all workspaces (Node 22 recommended)
npm install

# 3. Build the shared package first
npm run build --workspace=@hisab/shared

# 4. Start the dev server
npm run dev
```

**Optional: Google sign-in locally.** Create `apps/web/.env.local`:

```env
VITE_GOOGLE_CLIENT_ID=your-google-oauth-client-id
```

**Optional: deploy your own copy.**

1. In your fork go to **Settings → Pages** and set **Source** to **GitHub Actions**.
2. For Google sign-in, add a repository secret named `VITE_GOOGLE_CLIENT_ID` under **Settings → Secrets and variables → Actions**, and add your Pages URL (`https://<your-username>.github.io/HISAB/`) as an authorized JavaScript origin in Google Cloud.
3. Push to `main` (or run the workflow manually). Your app goes live at `https://<your-username>.github.io/<repo-name>/`.

Handy checks: `npm run typecheck` · `npm run build`

---

<div align="center">

Built for people who just want to know where the money went. 💜

<img src="https://capsule-render.vercel.app/api?type=waving&color=0:39FF14,100:7C3AED&height=90&section=footer" width="100%" alt="HISAB wave footer" />

</div>
