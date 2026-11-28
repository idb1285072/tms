# Master Cottage App — Jira Task Board

> **Project:** Master Cottage EdTech App
> **Stack:** React + TypeScript + Vite + Tailwind CSS + Capacitor + Supabase + GitHub Content Store
> **Target:** Offline-first Web + Android APK for Bangladeshi HSC students

---

## Epic Overview

| Epic | Key | Status |
|---|---|---|
| Phase 1 — Project Setup & Context Engineering | `MC-P1` | ✅ Done |
| Phase 2 — Requirements & Architecture Specs | `MC-P2` | 🔲 To Do |
| Phase 3 — UI Shell & Component Scaffolding | `MC-P3` | 🔲 To Do |
| Phase 4 — Feature Implementation (Slices) | `MC-P4` | 🔲 To Do |
| Phase 5 — Agent Skills & Content Tooling | `MC-P5` | 🔲 To Do |
| Phase 6 — QA & Offline Verification | `MC-P6` | 🔲 To Do |
| Phase 7 — Packaging, Release & Distribution | `MC-P7` | 🔲 To Do |

---

## Phase 1 — Project Setup & Context Engineering ✅

| ID | Task | Priority | Status |
|---|---|---|---|
| MC-101 | Create workspace root & `docs/` + `.agents/` folders | P0 | ✅ Done |
| MC-102 | Write root `AGENTS.md` with tech stack & core constraints | P0 | ✅ Done |
| MC-103 | Write `.agents/rules/offline-storage.md` scoped rule | P0 | ✅ Done |
| MC-104 | Write `.agents/rules/database.md` scoped rule | P0 | ✅ Done |
| MC-105 | Write `.agents/rules/mobile-ui.md` scoped rule | P0 | ✅ Done |
| MC-106 | Write `.agents/rules/offline-labs.md` scoped rule | P0 | ✅ Done |
| MC-107 | Write `.agents/rules/content-store.md` scoped rule | P0 | ✅ Done |
| MC-108 | Create `docs/README.md` document index | P1 | ✅ Done |

---

## Phase 2 — Requirements & Architecture Specs 🔲

| ID | Task | Priority | Status | Notes |
|---|---|---|---|---|
| MC-201 | Draft `docs/PRD.md` — Product Requirements Document | P0 | 🔲 To Do | Roles, offline auth, batch mgmt, all 4 modules |
| MC-202 | Define user roles — Admin/Teacher, Pending Student, Approved Student | P0 | 🔲 To Do | |
| MC-203 | Define offline device-locked JWT auth flow | P0 | 🔲 To Do | ES256 signed by Supabase Edge Function |
| MC-204 | Define batch management rules | P1 | 🔲 To Do | Teacher assigns students to batches |
| MC-205 | Define HSC ICT module spec | P0 | 🔲 To Do | HTML/CSS/JS sandbox + Python WASM |
| MC-206 | Define Grammar module spec | P0 | 🔲 To Do | Transformation drills, fill-in rules |
| MC-207 | Define Math module spec | P0 | 🔲 To Do | KaTeX hints, step-by-step unlocks |
| MC-208 | Define Exam/Quiz module spec | P1 | 🔲 To Do | MCQ + offline queue |
| MC-209 | Draft `docs/ARCHITECTURE.md` — System architecture | P0 | 🔲 To Do | |
| MC-210 | Architecture: GitHub → Supabase proxy → local storage flow | P0 | 🔲 To Do | |
| MC-211 | Architecture: Capacitor Android build & distribution pipeline | P0 | 🔲 To Do | |
| MC-212 | Architecture: Offline sync queue conflict resolution strategy | P1 | 🔲 To Do | |
| MC-213 | Architecture: MicroPython WASM & `input()` async bridge | P0 | 🔲 To Do | |
| MC-214 | Draft `docs/SCHEMA.sql` — Supabase PostgreSQL schema | P0 | 🔲 To Do | |
| MC-215 | Schema: `profiles` table with `device_id`, `approval_status`, `expires_at` | P0 | 🔲 To Do | |
| MC-216 | Schema: `batches` table | P0 | 🔲 To Do | |
| MC-217 | Schema: `student_progress` table | P0 | 🔲 To Do | |
| MC-218 | Schema: `sync_queue` table | P0 | 🔲 To Do | |
| MC-219 | Schema: Row-Level Security (RLS) policies for all tables | P0 | 🔲 To Do | |
| MC-220 | Review & freeze all Phase 2 spec documents | P0 | 🔲 To Do | Manual review before coding begins |

---

## Phase 3 — UI Shell & Component Scaffolding 🔲

| ID | Task | Priority | Status | Notes |
|---|---|---|---|---|
| MC-301 | Scaffold Vite + React + TypeScript project | P0 | 🔲 To Do | `npm create vite@latest` |
| MC-302 | Install & configure Tailwind CSS | P0 | 🔲 To Do | |
| MC-303 | Install `lucide-react`, `@fontsource/*` fonts locally | P0 | 🔲 To Do | Zero CDN — all bundled |
| MC-304 | Install & configure Capacitor for Android | P0 | 🔲 To Do | `npx cap add android` |
| MC-305 | Set up React Router with lazy-loaded routes | P0 | 🔲 To Do | Code-split each tab |
| MC-306 | Build Student bottom navigation bar (6 tabs) | P0 | 🔲 To Do | Home, ICT Lab, Grammar, Math, Exams, Profile/Sync |
| MC-307 | Build Teacher/Admin dashboard shell layout | P0 | 🔲 To Do | Desktop-friendly |
| MC-308 | Build `AppShell` layout with `safe-area-inset-bottom` | P1 | 🔲 To Do | For notched Android phones |
| MC-309 | Build `OfflineStatusPill` component | P1 | 🔲 To Do | Shows online/offline/syncing state |
| MC-310 | Build sticky above-keyboard coding symbol toolbar | P0 | 🔲 To Do | `< > / = " ' : ; ( ) { } [ ] Tab` |
| MC-311 | Verify Student layout at 360×800px in browser preview | P0 | 🔲 To Do | Check tap targets, no overflow |
| MC-312 | Verify Teacher dashboard at desktop viewport | P1 | 🔲 To Do | |
| MC-313 | Build `LoadingScreen` and `ErrorBoundary` components | P1 | 🔲 To Do | |
| MC-314 | Set up global Tailwind design tokens (colors, spacing, radii) | P1 | 🔲 To Do | Premium simple aesthetic |

---

## Phase 4 — Feature Implementation (Vertical Slices) 🔲

### Slice 1 — Auth, Device Lock & Teacher Approval

| ID | Task | Priority | Status | Notes |
|---|---|---|---|---|
| MC-401 | Device fingerprint capture (`@capacitor/device` + web fallback) | P0 | 🔲 To Do | |
| MC-402 | Student sign-up screen (captures `device_id`) | P0 | 🔲 To Do | |
| MC-403 | Student login screen | P0 | 🔲 To Do | |
| MC-404 | `PendingApproval` screen shown after sign-up | P0 | 🔲 To Do | |
| MC-405 | Supabase Auth (email/password) | P0 | 🔲 To Do | |
| MC-406 | Teacher Approval table UI (approve / suspend students) | P0 | 🔲 To Do | |
| MC-407 | Supabase Edge Function: approve student & mint ES256 offline JWT | P0 | 🔲 To Do | |
| MC-408 | Local JWT verification (bundled public key, offline) | P0 | 🔲 To Do | `jose` library |
| MC-409 | JWT + `device_id` mismatch rejection | P0 | 🔲 To Do | |
| MC-410 | Teacher: assign student to batch | P1 | 🔲 To Do | |
| MC-411 | `Profile/Sync` tab — approval status & sync button | P0 | 🔲 To Do | |

### Slice 2 — Content Proxy & Offline Storage

| ID | Task | Priority | Status | Notes |
|---|---|---|---|---|
| MC-421 | Supabase Edge Function: `content-proxy` (GitHub PAT server-side) | P0 | 🔲 To Do | Validates JWT before serving content |
| MC-422 | Create GitHub content repo `master-cottage-content` | P0 | 🔲 To Do | With `manifest.json` |
| MC-423 | Add sample packs (1 ICT, 1 Grammar, 1 Math chapter) | P1 | 🔲 To Do | For development testing |
| MC-424 | Unified `StorageAdapter` (IndexedDB + SQLite) | P0 | 🔲 To Do | |
| MC-425 | `manifest.json` fetcher (version + SHA256 compare) | P0 | 🔲 To Do | |
| MC-426 | Pack downloader (diff only, saves locally) | P0 | 🔲 To Do | |
| MC-427 | `sync_queue` local writer | P0 | 🔲 To Do | |
| MC-428 | Background sync uploader (idempotent) | P1 | 🔲 To Do | |
| MC-429 | `SyncScreen` UI | P1 | 🔲 To Do | |

### Slice 3 — ICT Lab: Offline HTML/CSS/JS Sandbox

| ID | Task | Priority | Status | Notes |
|---|---|---|---|---|
| MC-431 | ICT Lab screen layout (split pane: editor top, output bottom) | P0 | 🔲 To Do | |
| MC-432 | CodeMirror 6 editor (HTML/CSS/JS modes) | P0 | 🔲 To Do | Lightweight, mobile-friendly |
| MC-433 | Sandboxed `<iframe srcdoc>` runner | P0 | 🔲 To Do | `sandbox="allow-scripts"` |
| MC-434 | `console.log/warn/error` interceptor → mobile output pane | P0 | 🔲 To Do | |
| MC-435 | Bundle local sample assets (`logo.png`, etc.) in `public/` | P1 | 🔲 To Do | |
| MC-436 | HSC HTML table tag validator | P1 | 🔲 To Do | |
| MC-437 | Load ICT packs from local storage with templates | P0 | 🔲 To Do | |
| MC-438 | Wire symbol toolbar to CodeMirror cursor | P0 | 🔲 To Do | |

### Slice 4 — ICT Lab: Offline Python WASM Runner

| ID | Task | Priority | Status | Notes |
|---|---|---|---|---|
| MC-441 | Bundle MicroPython WASM (~300 KB) in `public/wasm/` | P0 | 🔲 To Do | |
| MC-442 | Python WASM loader (lazy, cached after first load) | P0 | 🔲 To Do | |
| MC-443 | Non-blocking `input()` modal bridge (async JS ↔ WASM) | P0 | 🔲 To Do | No `window.prompt()` |
| MC-444 | Python output pane (stdout + stderr display) | P0 | 🔲 To Do | |
| MC-445 | HSC ICT pre-loaded Python program templates | P1 | 🔲 To Do | From local content pack |
| MC-446 | Wire Python tab in ICT Lab to WASM runner | P0 | 🔲 To Do | |
| MC-447 | Test Python `input()` loops on Android WebView (Capacitor) | P0 | 🔲 To Do | |

### Slice 5 — Grammar Module

| ID | Task | Priority | Status | Notes |
|---|---|---|---|---|
| MC-451 | Grammar module screen | P0 | 🔲 To Do | |
| MC-452 | Fill-in-the-blank drill component | P0 | 🔲 To Do | |
| MC-453 | Sentence transformation drill component | P0 | 🔲 To Do | |
| MC-454 | Load grammar packs from local storage | P0 | 🔲 To Do | |
| MC-455 | Per-drill completion tracking locally | P1 | 🔲 To Do | |
| MC-456 | Drill progress bar + result screen | P1 | 🔲 To Do | |

### Slice 6 — Math Module

| ID | Task | Priority | Status | Notes |
|---|---|---|---|---|
| MC-461 | Bundle KaTeX CSS + fonts locally | P0 | 🔲 To Do | |
| MC-462 | Math module screen with KaTeX rendering | P0 | 🔲 To Do | |
| MC-463 | Step-by-step hint unlock component | P0 | 🔲 To Do | |
| MC-464 | Load math question packs from local storage | P0 | 🔲 To Do | |
| MC-465 | Hint usage & completion tracking locally | P1 | 🔲 To Do | |

### Slice 7 — Exams Module

| ID | Task | Priority | Status | Notes |
|---|---|---|---|---|
| MC-471 | Exam/Quiz screen (MCQ format) | P0 | 🔲 To Do | |
| MC-472 | Exam timer component | P1 | 🔲 To Do | |
| MC-473 | Write exam attempt to local `sync_queue` immediately | P0 | 🔲 To Do | |
| MC-474 | Exam results summary screen | P1 | 🔲 To Do | |
| MC-475 | Sync completed exam results to Supabase when online | P1 | 🔲 To Do | |

---

## Phase 5 — Agent Skills & Content Tooling 🔲

| ID | Task | Priority | Status | Notes |
|---|---|---|---|---|
| MC-501 | `.agents/skills/digitize-board-questions/SKILL.md` | P1 | 🔲 To Do | JSON schema + LaTeX rules for HSC past papers |
| MC-502 | `.agents/skills/build-android-apk/SKILL.md` | P1 | 🔲 To Do | Full APK build & sign commands |
| MC-503 | `.agents/skills/add-content-pack/SKILL.md` | P2 | 🔲 To Do | How to add a new chapter pack to GitHub repo |

---

## Phase 6 — QA & Offline Verification 🔲

| ID | Task | Priority | Status | Notes |
|---|---|---|---|---|
| MC-601 | Vitest unit tests — JWT verification (valid, expired, wrong device) | P0 | 🔲 To Do | |
| MC-602 | Vitest unit tests — sync queue (write, flush, idempotency) | P0 | 🔲 To Do | |
| MC-603 | Vitest unit tests — pack downloader (checksum match, skip unchanged) | P1 | 🔲 To Do | |
| MC-604 | Playwright integration tests — login → approval → pack download flow | P1 | 🔲 To Do | |
| MC-605 | Airplane Mode audit on real budget Android device | P0 | 🔲 To Do | |
| MC-606 | Airplane Mode: Grammar & Math from local storage | P0 | 🔲 To Do | |
| MC-607 | Airplane Mode: Python WASM `input()` loops | P0 | 🔲 To Do | |
| MC-608 | Airplane Mode: HTML/CSS/JS sandbox with local images | P0 | 🔲 To Do | |
| MC-609 | Airplane Mode: KaTeX math rendering | P0 | 🔲 To Do | |
| MC-610 | Performance audit — 360×800px, 60fps scroll & transitions | P1 | 🔲 To Do | |

---

## Phase 7 — Packaging, Release & Distribution 🔲

| ID | Task | Priority | Status | Notes |
|---|---|---|---|---|
| MC-701 | Generate Android release keystore | P0 | 🔲 To Do | Store securely, never commit to repo |
| MC-702 | Configure `build.gradle` for release signing | P0 | 🔲 To Do | |
| MC-703 | Build & sign release APK (`./gradlew assembleRelease`) | P0 | 🔲 To Do | |
| MC-704 | Upload signed APK to GitHub Releases (v1.0.0) | P0 | 🔲 To Do | |
| MC-705 | Deploy web app to Vercel (free tier, static Vite build) | P0 | 🔲 To Do | |
| MC-706 | Distribute APK to test batch (WhatsApp / batch portal) | P1 | 🔲 To Do | |
| MC-707 | Collect student feedback | P1 | 🔲 To Do | |
| MC-708 | Google Play Store listing (optional) | P2 | 🔲 To Do | |
