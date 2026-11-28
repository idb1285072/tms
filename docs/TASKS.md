# Master Cottage App — Jira Task Board

> **Project:** Master Cottage EdTech App (`SCRUM` on `mastercottage007.atlassian.net`)
> **Repository:** `https://github.com/idb1285072/tms`
> **Stack:** React + TypeScript + Vite + Tailwind CSS + Capacitor + Supabase + GitHub Content Store
> **Target:** Enterprise-grade, 100% offline-first Web + Android APK (`360x800px` budget Android)

---

## Epic Overview

| Epic | Jira Key | Status |
|---|---|---|
| Phase 1 — Project Setup & Context Engineering | `SCRUM-4` | ✅ Done |
| Phase 2 — Requirements & Architecture Specs | `SCRUM-5` | 🔄 19/20 Done (Pending Freeze `SCRUM-38`) |
| Phase 3 — UI Shell & Component Scaffolding | `SCRUM-6` | 🔲 To Do |
| Phase 4 — Feature Implementation (Slices) | `SCRUM-7` | 🔲 To Do |
| Phase 5 — Agent Skills & Content Tooling | `SCRUM-8` | 🔲 To Do |
| Phase 6 — QA & Offline Verification | `SCRUM-9` | 🔲 To Do |
| Phase 7 — Packaging, Release & Distribution | `SCRUM-10` | 🔲 To Do |

---

## Phase 1 — Project Setup & Context Engineering ✅

| ID | Jira | Task | Priority | Status |
|---|---|---|---|---|
| MC-101 | SCRUM-11 | Create workspace root & `docs/` + `.agents/` folders | P0 | ✅ Done |
| MC-102 | SCRUM-12 | Write root `AGENTS.md` with tech stack & core constraints | P0 | ✅ Done |
| MC-103 | SCRUM-13 | Write `.agents/rules/offline-storage.md` scoped rule | P0 | ✅ Done |
| MC-104 | SCRUM-14 | Write `.agents/rules/database.md` scoped rule | P0 | ✅ Done |
| MC-105 | SCRUM-15 | Write `.agents/rules/mobile-ui.md` scoped rule | P0 | ✅ Done |
| MC-106 | SCRUM-16 | Write `.agents/rules/offline-labs.md` scoped rule | P0 | ✅ Done |
| MC-107 | SCRUM-17 | Write `.agents/rules/content-store.md` scoped rule | P0 | ✅ Done |
| MC-108 | SCRUM-18 | Create `docs/README.md` document index | P1 | ✅ Done |
| MC-109 | SCRUM-125 | Write `.agents/rules/code-quality.md` (strict TS, Zod, layered arch, pre-PR gate) | P0 | ✅ Done |
| MC-110 | SCRUM-126 | Write `.agents/rules/security.md` (zero secrets, CSP, iframe sandbox, Android R8) | P0 | ✅ Done |

---

## Phase 2 — Requirements & Architecture Specs 🔄

### Epic: `SCRUM-5` — Specifications

| ID | Jira | Task | Priority | Status | Notes |
|---|---|---|---|---|---|
| MC-201 | SCRUM-19 | Draft `docs/PRD.md` — Product Requirements Document | P0 | ✅ Done | PR #1 |
| MC-202 | SCRUM-20 | Define user roles — Admin/Teacher, Pending Student, Approved Student | P0 | ✅ Done | PR #1 |
| MC-203 | SCRUM-21 | Define offline device-locked JWT auth flow in PRD | P0 | ✅ Done | PR #1 |
| MC-204 | SCRUM-22 | Define batch management rules in PRD | P1 | ✅ Done | PR #1 |
| MC-205 | SCRUM-23 | Define HSC ICT module spec (HTML/CSS/JS sandbox + Python WASM) | P0 | ✅ Done | PR #1 |
| MC-206 | SCRUM-24 | Define Grammar module spec (transformation drills, fill-in rules) | P0 | ✅ Done | PR #1 |
| MC-207 | SCRUM-25 | Define Math module spec (KaTeX hints, step-by-step unlocks) | P0 | ✅ Done | PR #1 |
| MC-208 | SCRUM-26 | Define Exam/Quiz module spec (MCQ + offline queue) | P1 | ✅ Done | PR #1 |
| MC-209 | SCRUM-27 | Draft `docs/ARCHITECTURE.md` — System architecture | P0 | ✅ Done | PR #2 & PR #4 |
| MC-210 | SCRUM-28 | Architecture: GitHub content repo → Supabase proxy → local storage flow | P0 | ✅ Done | PR #2 |
| MC-211 | SCRUM-29 | Architecture: Capacitor Android build & distribution pipeline | P0 | ✅ Done | PR #2 |
| MC-212 | SCRUM-30 | Architecture: Offline sync queue conflict resolution strategy | P1 | ✅ Done | PR #2 |
| MC-213 | SCRUM-31 | Architecture: MicroPython WASM & `input()` async bridge | P0 | ✅ Done | PR #2 |
| MC-214 | SCRUM-32 | Draft `docs/SCHEMA.sql` — Supabase PostgreSQL schema | P0 | ✅ Done | PR #3 |
| MC-215 | SCRUM-33 | Schema: `profiles` table with `device_id`, `approval_status`, `expires_at` | P0 | ✅ Done | PR #3 |
| MC-216 | SCRUM-34 | Schema: `batches` table | P0 | ✅ Done | PR #3 |
| MC-217 | SCRUM-35 | Schema: `student_progress` table | P0 | ✅ Done | PR #3 |
| MC-218 | SCRUM-36 | Schema: `sync_queue` table | P0 | ✅ Done | PR #3 |
| MC-219 | SCRUM-37 | Schema: Row-Level Security (RLS) policies for all tables | P0 | ✅ Done | PR #3 |
| MC-220 | SCRUM-38 | Review & freeze all Phase 2 spec documents | P0 | 🔲 To Do | Manual review gate |

---

## Phase 3 — UI Shell & Component Scaffolding 🔲

### Epic: `SCRUM-6` — UI Foundation & Hardening

| ID | Jira | Task | Priority | Status | Notes |
|---|---|---|---|---|---|
| MC-301 | SCRUM-39 | Scaffold Vite + React + TypeScript project | P0 | 🔲 To Do | `npm create vite@latest` |
| MC-315 | SCRUM-127 | Configure strict `tsconfig.json`, ESLint zero-warning gate, and Vitest runner | P0 | 🔲 To Do | Zero `any`, `noUncheckedIndexedAccess` |
| MC-302 | SCRUM-40 | Install & configure Tailwind CSS | P0 | 🔲 To Do | Zero runtime CSS-in-JS |
| MC-303 | SCRUM-41 | Install `lucide-react`, `@fontsource/*` fonts locally | P0 | 🔲 To Do | Zero CDN — all bundled |
| MC-304 | SCRUM-42 | Install & configure Capacitor for Android | P0 | 🔲 To Do | `npx cap add android` |
| MC-316 | SCRUM-128 | Configure `vercel.json` with strict CSP & security headers | P0 | 🔲 To Do | `script-src 'self' 'wasm-unsafe-eval'` |
| MC-317 | SCRUM-129 | Harden `AndroidManifest.xml` (`usesCleartextTraffic=false`, `allowBackup=false`) & R8/ProGuard | P0 | 🔲 To Do | Release build security |
| MC-305 | SCRUM-43 | Set up React Router with lazy-loaded routes | P0 | 🔲 To Do | Initial JS bundle `< 120 KB` gzipped |
| MC-306 | SCRUM-44 | Build Student bottom navigation bar (6 tabs) | P0 | 🔲 To Do | Home, ICT Lab, Grammar, Math, Exams, Profile/Sync |
| MC-307 | SCRUM-45 | Build Teacher/Admin dashboard shell layout | P0 | 🔲 To Do | Desktop-friendly |
| MC-308 | SCRUM-46 | Build `AppShell` layout with `safe-area-inset-bottom` | P1 | 🔲 To Do | For notched Android phones |
| MC-309 | SCRUM-47 | Build `OfflineStatusPill` component | P1 | 🔲 To Do | Online/Offline/Syncing state |
| MC-310 | SCRUM-48 | Build sticky above-keyboard coding symbol toolbar | P0 | 🔲 To Do | `< > / = " ' : ; ( ) { } [ ] Tab` |
| MC-311 | SCRUM-49 | Verify Student layout at 360×800px in browser preview | P0 | 🔲 To Do | `>= 44x44px` tap targets, no overflow |
| MC-312 | SCRUM-50 | Verify Teacher dashboard at desktop viewport | P1 | 🔲 To Do | |
| MC-313 | SCRUM-51 | Build `LoadingScreen` and `ErrorBoundary` components | P1 | 🔲 To Do | Per-tab error isolation |
| MC-314 | SCRUM-52 | Set up global Tailwind design tokens (colors, spacing, radii) | P1 | 🔲 To Do | Premium simple aesthetic |

---

## Phase 4 — Feature Implementation (Vertical Slices) 🔲

### Slice 1 — Auth, Device Lock & Teacher Approval (`SCRUM-7`)

| ID | Jira | Task | Priority | Status | Notes |
|---|---|---|---|---|---|
| MC-401 | SCRUM-53 | Device fingerprint capture (`@capacitor/device` + web fallback) | P0 | 🔲 To Do | |
| MC-402 | SCRUM-54 | Build Student sign-up screen (captures `device_id`) | P0 | 🔲 To Do | Zod form validation |
| MC-403 | SCRUM-55 | Build Student login screen | P0 | 🔲 To Do | |
| MC-404 | SCRUM-56 | Build `PendingApproval` screen shown after sign-up | P0 | 🔲 To Do | |
| MC-405 | SCRUM-57 | Implement Supabase Auth (email/password) | P0 | 🔲 To Do | |
| MC-406 | SCRUM-58 | Build Teacher Approval table UI (approve / suspend students) | P0 | 🔲 To Do | |
| MC-407 | SCRUM-59 | Supabase Edge Function: approve student & mint ES256 offline JWT | P0 | 🔲 To Do | Zod validation, caller role check |
| MC-408 | SCRUM-60 | Local JWT verification (bundled public key, offline `jose`) | P0 | 🔲 To Do | Verify `exp`, `iss`, `aud`, `device_id` |
| MC-409 | SCRUM-61 | Implement JWT + `device_id` mismatch rejection | P0 | 🔲 To Do | Locks lab routes immediately |
| MC-410 | SCRUM-62 | Teacher: assign student to batch | P1 | 🔲 To Do | |
| MC-411 | SCRUM-63 | Build `Profile/Sync` tab — approval status & sync button | P0 | 🔲 To Do | |

### Slice 2 — Content Proxy, Pack Downloader & Offline Storage

| ID | Jira | Task | Priority | Status | Notes |
|---|---|---|---|---|---|
| MC-421 | SCRUM-64 | Supabase Edge Function: `content-proxy` (GitHub PAT server-side) | P0 | 🔲 To Do | Zod, path allowlist, JWT + rate limit |
| MC-422 | SCRUM-65 | Create private GitHub content repo `master-cottage-content` | P0 | 🔲 To Do | With `manifest.json` |
| MC-423 | SCRUM-66 | Add sample packs (1 ICT, 1 Grammar, 1 Math chapter) | P1 | 🔲 To Do | |
| MC-424 | SCRUM-67 | Build unified `StorageAdapter` (IndexedDB + SQLite) | P0 | 🔲 To Do | Zod-validated reads, typed `AppError` |
| MC-425 | SCRUM-68 | Build `manifest.json` fetcher (version + SHA256 compare) | P0 | 🔲 To Do | |
| MC-426 | SCRUM-69 | Build pack downloader (fetches diff only, saves locally) | P0 | 🔲 To Do | |
| MC-427 | SCRUM-70 | Build `sync_queue` local writer (queues offline attempts) | P0 | 🔲 To Do | Client UUID `idempotency_key` |
| MC-428 | SCRUM-71 | Build background sync uploader (idempotent, conflict-safe) | P1 | 🔲 To Do | |
| MC-429 | SCRUM-72 | Build `SyncScreen` UI — downloaded packs & sync progress | P1 | 🔲 To Do | |

### Slice 3 — ICT Lab: Offline HTML/CSS/JS Sandbox

| ID | Jira | Task | Priority | Status | Notes |
|---|---|---|---|---|---|
| MC-431 | SCRUM-73 | Build ICT Lab screen layout (split pane: editor top, output bottom) | P0 | 🔲 To Do | Lazy-loaded route |
| MC-432 | SCRUM-74 | Integrate CodeMirror 6 editor (HTML/CSS/JS modes) | P0 | 🔲 To Do | |
| MC-433 | SCRUM-75 | Build sandboxed `<iframe srcdoc>` runner | P0 | 🔲 To Do | `sandbox="allow-scripts"` only |
| MC-434 | SCRUM-76 | Build `console.log/warn/error` interceptor → mobile output pane | P0 | 🔲 To Do | Validate `postMessage` source/schema |
| MC-435 | SCRUM-77 | Bundle local sample assets (`logo.png`, etc.) in `public/` | P1 | 🔲 To Do | |
| MC-436 | SCRUM-78 | Build HSC HTML table tag validator (`<table>`, colspan, rowspan) | P1 | 🔲 To Do | |
| MC-437 | SCRUM-79 | Load ICT question packs from local storage with templates | P0 | 🔲 To Do | |
| MC-438 | SCRUM-80 | Wire sticky symbol toolbar to CodeMirror 6 editor cursor | P0 | 🔲 To Do | |

### Slice 4 — ICT Lab: Offline Python WASM Runner

| ID | Jira | Task | Priority | Status | Notes |
|---|---|---|---|---|---|
| MC-441 | SCRUM-81 | Bundle MicroPython WASM (~300 KB) in `public/wasm/` | P0 | 🔲 To Do | |
| MC-442 | SCRUM-82 | Build Python WASM loader (lazy, cached after first load) | P0 | 🔲 To Do | |
| MC-443 | SCRUM-83 | Build non-blocking `input()` modal bridge (async JS ↔ WASM) | P0 | 🔲 To Do | No `window.prompt()` |
| MC-444 | SCRUM-84 | Build Python output pane (stdout + stderr display) | P0 | 🔲 To Do | |
| MC-445 | SCRUM-85 | Add HSC ICT pre-loaded Python program templates | P1 | 🔲 To Do | |
| MC-446 | SCRUM-86 | Wire Python tab in ICT Lab to WASM runner | P0 | 🔲 To Do | |
| MC-447 | SCRUM-87 | Test Python `input()` loops on Android WebView (Capacitor) | P0 | 🔲 To Do | |

### Slice 5 — Grammar Module

| ID | Jira | Task | Priority | Status | Notes |
|---|---|---|---|---|---|
| MC-451 | SCRUM-88 | Build Grammar module screen | P0 | 🔲 To Do | |
| MC-452 | SCRUM-89 | Build fill-in-the-blank drill component | P0 | 🔲 To Do | |
| MC-453 | SCRUM-90 | Build sentence transformation drill component | P0 | 🔲 To Do | |
| MC-454 | SCRUM-91 | Load grammar packs from local SQLite/IndexedDB | P0 | 🔲 To Do | |
| MC-455 | SCRUM-92 | Track per-drill completion and score locally | P1 | 🔲 To Do | |
| MC-456 | SCRUM-93 | Add drill progress bar and result screen | P1 | 🔲 To Do | |

### Slice 6 — Math Module

| ID | Jira | Task | Priority | Status | Notes |
|---|---|---|---|---|---|
| MC-461 | SCRUM-94 | Bundle KaTeX CSS + fonts locally via npm | P0 | 🔲 To Do | |
| MC-462 | SCRUM-95 | Build Math module screen with KaTeX rendering | P0 | 🔲 To Do | `trust: false` |
| MC-463 | SCRUM-96 | Build step-by-step hint unlock component | P0 | 🔲 To Do | |
| MC-464 | SCRUM-97 | Load math question packs from local storage | P0 | 🔲 To Do | |
| MC-465 | SCRUM-98 | Track hint usage and completion per question locally | P1 | 🔲 To Do | |

### Slice 7 — Exams Module

| ID | Jira | Task | Priority | Status | Notes |
|---|---|---|---|---|---|
| MC-471 | SCRUM-99 | Build Exam/Quiz screen (MCQ format) | P0 | 🔲 To Do | |
| MC-472 | SCRUM-100 | Build exam timer component | P1 | 🔲 To Do | |
| MC-473 | SCRUM-101 | Write exam attempt to local `sync_queue` immediately | P0 | 🔲 To Do | |
| MC-474 | SCRUM-102 | Build exam results summary screen | P1 | 🔲 To Do | |
| MC-475 | SCRUM-103 | Sync completed exam results to Supabase when online | P1 | 🔲 To Do | |

---

## Phase 5 — Agent Skills & Content Tooling 🔲

| ID | Jira | Task | Priority | Status | Notes |
|---|---|---|---|---|---|
| MC-501 | SCRUM-104 | Write `.agents/skills/digitize-board-questions/SKILL.md` | P1 | 🔲 To Do | JSON schema + LaTeX rules |
| MC-502 | SCRUM-105 | Write `.agents/skills/build-android-apk/SKILL.md` | P1 | 🔲 To Do | Full APK build & R8 sign commands |
| MC-503 | SCRUM-106 | Write `.agents/skills/add-content-pack/SKILL.md` | P2 | 🔲 To Do | |

---

## Phase 6 — QA & Offline Verification 🔲

| ID | Jira | Task | Priority | Status | Notes |
|---|---|---|---|---|---|
| MC-601 | SCRUM-107 | Vitest unit tests — JWT verification (valid, expired, wrong device) | P0 | 🔲 To Do | |
| MC-602 | SCRUM-108 | Vitest unit tests — sync queue (write, flush, idempotency) | P0 | 🔲 To Do | |
| MC-603 | SCRUM-109 | Vitest unit tests — pack downloader (checksum match, skip unchanged) | P1 | 🔲 To Do | |
| MC-604 | SCRUM-110 | Playwright integration tests — login → approval → pack download | P1 | 🔲 To Do | |
| MC-605 | SCRUM-111 | Airplane Mode audit — install APK on real budget Android device | P0 | 🔲 To Do | |
| MC-606 | SCRUM-112 | Airplane Mode: verify Grammar & Math drills load from local storage | P0 | 🔲 To Do | |
| MC-607 | SCRUM-113 | Airplane Mode: verify Python WASM `input()` loops run offline | P0 | 🔲 To Do | |
| MC-608 | SCRUM-114 | Airplane Mode: verify HTML/CSS/JS sandbox renders with local images | P0 | 🔲 To Do | |
| MC-609 | SCRUM-115 | Airplane Mode: verify KaTeX math renders without network | P0 | 🔲 To Do | |
| MC-610 | SCRUM-116 | Performance audit — 360×800px viewport, 60fps scroll & transitions | P1 | 🔲 To Do | `< 1.5s` cold boot |
| MC-611 | SCRUM-130 | Enterprise security & bundle-budget audit (`< 120 KB` initial JS, zero secrets, CSP/sandbox) | P0 | 🔲 To Do | Pre-release gate |

---

## Phase 7 — Packaging, Release & Distribution 🔲

| ID | Jira | Task | Priority | Status | Notes |
|---|---|---|---|---|---|
| MC-701 | SCRUM-117 | Generate Android release keystore (never commit to repo) | P0 | 🔲 To Do | |
| MC-702 | SCRUM-118 | Configure `build.gradle` for release signing + R8/ProGuard | P0 | 🔲 To Do | |
| MC-703 | SCRUM-119 | Build & sign release APK (`./gradlew assembleRelease`) | P0 | 🔲 To Do | |
| MC-704 | SCRUM-120 | Upload signed APK to GitHub Releases (v1.0.0) | P0 | 🔲 To Do | |
| MC-705 | SCRUM-121 | Deploy web app to Vercel (free tier, static Vite build) | P0 | 🔲 To Do | |
| MC-706 | SCRUM-122 | Distribute APK to test batch (WhatsApp / batch portal) | P1 | 🔲 To Do | |
| MC-707 | SCRUM-123 | Collect student feedback (keyboard, missing questions, UI friction) | P1 | 🔲 To Do | |
| MC-708 | SCRUM-124 | Prepare Google Play Store listing (optional) | P2 | 🔲 To Do | |
