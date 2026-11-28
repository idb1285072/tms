# Master Cottage App — Progress Tracker

> Last Updated: 2026-11-28
> Update status and date when each task is completed.

---

## Overall Progress

| Phase | Total | ✅ Done | 🔲 Remaining |
|---|---|---|---|
| P1 — Setup & Context Engineering | 8 | 8 | 0 |
| P2 — Requirements & Architecture | 20 | 0 | 20 |
| P3 — UI Shell & Scaffolding | 14 | 0 | 14 |
| P4 — Auth Slice | 11 | 0 | 11 |
| P4 — Storage Slice | 9 | 0 | 9 |
| P4 — HTML/JS Lab Slice | 8 | 0 | 8 |
| P4 — Python WASM Slice | 7 | 0 | 7 |
| P4 — Grammar Slice | 6 | 0 | 6 |
| P4 — Math Slice | 5 | 0 | 5 |
| P4 — Exams Slice | 5 | 0 | 5 |
| P5 — Agent Skills | 3 | 0 | 3 |
| P6 — QA & Offline Audit | 10 | 0 | 10 |
| P7 — Packaging & Release | 8 | 0 | 8 |
| **TOTAL** | **114** | **8 (7%)** | **106** |

---

## Phase 1 — Project Setup & Context Engineering ✅ COMPLETE

| ID | Task | Status | Completed |
|---|---|---|---|
| MC-101 | Workspace root + `docs/` + `.agents/` folders | ✅ Done | 2026-11-28 |
| MC-102 | Root `AGENTS.md` | ✅ Done | 2026-11-28 |
| MC-103 | `.agents/rules/offline-storage.md` | ✅ Done | 2026-11-28 |
| MC-104 | `.agents/rules/database.md` | ✅ Done | 2026-11-28 |
| MC-105 | `.agents/rules/mobile-ui.md` | ✅ Done | 2026-11-28 |
| MC-106 | `.agents/rules/offline-labs.md` | ✅ Done | 2026-11-28 |
| MC-107 | `.agents/rules/content-store.md` | ✅ Done | 2026-11-28 |
| MC-108 | `docs/README.md` document index | ✅ Done | 2026-11-28 |

---

## Phase 2 — Requirements & Architecture Specs 🔲

| ID | Task | Status | Completed |
|---|---|---|---|
| MC-201 | `docs/PRD.md` — Product Requirements Document | 🔲 To Do | — |
| MC-202 | User roles in PRD | 🔲 To Do | — |
| MC-203 | Offline device-locked JWT auth flow in PRD | 🔲 To Do | — |
| MC-204 | Batch management rules in PRD | 🔲 To Do | — |
| MC-205 | HSC ICT module spec | 🔲 To Do | — |
| MC-206 | Grammar module spec | 🔲 To Do | — |
| MC-207 | Math module spec | 🔲 To Do | — |
| MC-208 | Exam/Quiz module spec | 🔲 To Do | — |
| MC-209 | `docs/ARCHITECTURE.md` — System architecture | 🔲 To Do | — |
| MC-210 | Architecture: GitHub → Supabase proxy → local storage flow | 🔲 To Do | — |
| MC-211 | Architecture: Capacitor Android build pipeline | 🔲 To Do | — |
| MC-212 | Architecture: Offline sync queue conflict resolution | 🔲 To Do | — |
| MC-213 | Architecture: MicroPython WASM & `input()` async bridge | 🔲 To Do | — |
| MC-214 | `docs/SCHEMA.sql` — Supabase PostgreSQL schema | 🔲 To Do | — |
| MC-215 | Schema: `profiles` table | 🔲 To Do | — |
| MC-216 | Schema: `batches` table | 🔲 To Do | — |
| MC-217 | Schema: `student_progress` table | 🔲 To Do | — |
| MC-218 | Schema: `sync_queue` table | 🔲 To Do | — |
| MC-219 | Schema: RLS policies for all tables | 🔲 To Do | — |
| MC-220 | Review & freeze all Phase 2 spec documents | 🔲 To Do | — |

---

## Phase 3 — UI Shell & Component Scaffolding 🔲

| ID | Task | Status | Completed |
|---|---|---|---|
| MC-301 | Scaffold Vite + React + TypeScript project | 🔲 To Do | — |
| MC-302 | Tailwind CSS setup | 🔲 To Do | — |
| MC-303 | `lucide-react` + `@fontsource/*` locally bundled | 🔲 To Do | — |
| MC-304 | Capacitor Android setup | 🔲 To Do | — |
| MC-305 | React Router with lazy-loaded routes | 🔲 To Do | — |
| MC-306 | Student bottom navigation bar (6 tabs) | 🔲 To Do | — |
| MC-307 | Teacher/Admin dashboard shell | 🔲 To Do | — |
| MC-308 | `AppShell` with `safe-area-inset-bottom` | 🔲 To Do | — |
| MC-309 | `OfflineStatusPill` component | 🔲 To Do | — |
| MC-310 | Sticky above-keyboard coding symbol toolbar | 🔲 To Do | — |
| MC-311 | Verify Student layout at 360×800px | 🔲 To Do | — |
| MC-312 | Verify Teacher dashboard at desktop | 🔲 To Do | — |
| MC-313 | `LoadingScreen` + `ErrorBoundary` components | 🔲 To Do | — |
| MC-314 | Global Tailwind design tokens | 🔲 To Do | — |

---

## Phase 4 — Feature Implementation 🔲

### Slice 1 — Auth, Device Lock & Teacher Approval

| ID | Task | Status | Completed |
|---|---|---|---|
| MC-401 | Device fingerprint (`@capacitor/device` + web fallback) | 🔲 To Do | — |
| MC-402 | Student sign-up screen | 🔲 To Do | — |
| MC-403 | Student login screen | 🔲 To Do | — |
| MC-404 | `PendingApproval` screen | 🔲 To Do | — |
| MC-405 | Supabase Auth (email/password) | 🔲 To Do | — |
| MC-406 | Teacher Approval table UI | 🔲 To Do | — |
| MC-407 | Edge Function: approve student & mint ES256 JWT | 🔲 To Do | — |
| MC-408 | Local JWT verification (bundled public key) | 🔲 To Do | — |
| MC-409 | JWT + `device_id` mismatch rejection | 🔲 To Do | — |
| MC-410 | Teacher: assign student to batch | 🔲 To Do | — |
| MC-411 | `Profile/Sync` tab — approval status & sync button | 🔲 To Do | — |

### Slice 2 — Content Proxy & Offline Storage

| ID | Task | Status | Completed |
|---|---|---|---|
| MC-421 | Edge Function: `content-proxy` (GitHub PAT server-side) | 🔲 To Do | — |
| MC-422 | Create GitHub content repo `master-cottage-content` | 🔲 To Do | — |
| MC-423 | Add sample packs (1 ICT, 1 Grammar, 1 Math) | 🔲 To Do | — |
| MC-424 | Unified `StorageAdapter` (IndexedDB + SQLite) | 🔲 To Do | — |
| MC-425 | `manifest.json` fetcher (version + SHA256 compare) | 🔲 To Do | — |
| MC-426 | Pack downloader (diff only, saves locally) | 🔲 To Do | — |
| MC-427 | `sync_queue` local writer | 🔲 To Do | — |
| MC-428 | Background sync uploader (idempotent) | 🔲 To Do | — |
| MC-429 | `SyncScreen` UI | 🔲 To Do | — |

### Slice 3 — ICT Lab: HTML/CSS/JS Sandbox

| ID | Task | Status | Completed |
|---|---|---|---|
| MC-431 | ICT Lab screen layout (split pane) | 🔲 To Do | — |
| MC-432 | CodeMirror 6 editor (HTML/CSS/JS modes) | 🔲 To Do | — |
| MC-433 | Sandboxed `<iframe srcdoc>` runner | 🔲 To Do | — |
| MC-434 | `console.log/warn/error` interceptor → output pane | 🔲 To Do | — |
| MC-435 | Bundle local sample assets in `public/` | 🔲 To Do | — |
| MC-436 | HSC HTML table tag validator | 🔲 To Do | — |
| MC-437 | Load ICT packs from local storage with templates | 🔲 To Do | — |
| MC-438 | Wire symbol toolbar to CodeMirror cursor | 🔲 To Do | — |

### Slice 4 — ICT Lab: Python WASM Runner

| ID | Task | Status | Completed |
|---|---|---|---|
| MC-441 | Bundle MicroPython WASM in `public/wasm/` | 🔲 To Do | — |
| MC-442 | Python WASM loader (lazy, cached) | 🔲 To Do | — |
| MC-443 | Non-blocking `input()` modal bridge | 🔲 To Do | — |
| MC-444 | Python output pane (stdout + stderr) | 🔲 To Do | — |
| MC-445 | HSC ICT pre-loaded Python templates | 🔲 To Do | — |
| MC-446 | Wire Python tab in ICT Lab to WASM runner | 🔲 To Do | — |
| MC-447 | Test Python `input()` loops on Android WebView | 🔲 To Do | — |

### Slice 5 — Grammar Module

| ID | Task | Status | Completed |
|---|---|---|---|
| MC-451 | Grammar module screen | 🔲 To Do | — |
| MC-452 | Fill-in-the-blank drill component | 🔲 To Do | — |
| MC-453 | Sentence transformation drill component | 🔲 To Do | — |
| MC-454 | Load grammar packs from local storage | 🔲 To Do | — |
| MC-455 | Per-drill completion tracking | 🔲 To Do | — |
| MC-456 | Drill progress bar + result screen | 🔲 To Do | — |

### Slice 6 — Math Module

| ID | Task | Status | Completed |
|---|---|---|---|
| MC-461 | Bundle KaTeX CSS + fonts locally | 🔲 To Do | — |
| MC-462 | Math module screen with KaTeX rendering | 🔲 To Do | — |
| MC-463 | Step-by-step hint unlock component | 🔲 To Do | — |
| MC-464 | Load math question packs from local storage | 🔲 To Do | — |
| MC-465 | Hint usage & completion tracking locally | 🔲 To Do | — |

### Slice 7 — Exams Module

| ID | Task | Status | Completed |
|---|---|---|---|
| MC-471 | Exam/Quiz screen (MCQ format) | 🔲 To Do | — |
| MC-472 | Exam timer component | 🔲 To Do | — |
| MC-473 | Write exam attempt to local `sync_queue` | 🔲 To Do | — |
| MC-474 | Exam results summary screen | 🔲 To Do | — |
| MC-475 | Sync exam results to Supabase when online | 🔲 To Do | — |

---

## Phase 5 — Agent Skills & Content Tooling 🔲

| ID | Task | Status | Completed |
|---|---|---|---|
| MC-501 | `.agents/skills/digitize-board-questions/SKILL.md` | 🔲 To Do | — |
| MC-502 | `.agents/skills/build-android-apk/SKILL.md` | 🔲 To Do | — |
| MC-503 | `.agents/skills/add-content-pack/SKILL.md` | 🔲 To Do | — |

---

## Phase 6 — QA & Offline Verification 🔲

| ID | Task | Status | Completed |
|---|---|---|---|
| MC-601 | Vitest: JWT verification tests | 🔲 To Do | — |
| MC-602 | Vitest: sync queue tests | 🔲 To Do | — |
| MC-603 | Vitest: pack downloader tests | 🔲 To Do | — |
| MC-604 | Playwright: login → approval → pack download flow | 🔲 To Do | — |
| MC-605 | Airplane Mode audit on real budget Android | 🔲 To Do | — |
| MC-606 | Airplane Mode: Grammar & Math from local storage | 🔲 To Do | — |
| MC-607 | Airplane Mode: Python WASM `input()` loops | 🔲 To Do | — |
| MC-608 | Airplane Mode: HTML/CSS/JS sandbox with local images | 🔲 To Do | — |
| MC-609 | Airplane Mode: KaTeX math rendering | 🔲 To Do | — |
| MC-610 | Performance audit: 360×800px, 60fps | 🔲 To Do | — |

---

## Phase 7 — Packaging, Release & Distribution 🔲

| ID | Task | Status | Completed |
|---|---|---|---|
| MC-701 | Generate Android release keystore | 🔲 To Do | — |
| MC-702 | Configure `build.gradle` for release signing | 🔲 To Do | — |
| MC-703 | Build & sign release APK | 🔲 To Do | — |
| MC-704 | Upload APK to GitHub Releases (v1.0.0) | 🔲 To Do | — |
| MC-705 | Deploy web app to Vercel | 🔲 To Do | — |
| MC-706 | Distribute APK to test batch | 🔲 To Do | — |
| MC-707 | Collect student feedback | 🔲 To Do | — |
| MC-708 | Google Play Store listing | 🔲 To Do | — |

---

## Decisions & Notes Log

| Date | Decision | Rationale |
|---|---|---|
| 2026-11-28 | React + TypeScript + Vite (not Next.js / Angular) | Capacitor needs static output; Vite is fastest for offline APK builds |
| 2026-11-28 | MicroPython WASM (~300 KB) over Pyodide (~10 MB) | Budget Android memory constraints |
| 2026-11-28 | GitHub private repo for all educational content | Free hosting, keeps DB minimal, content versioned via Git |
| 2026-11-28 | Supabase Edge Function as GitHub content proxy | Keeps GitHub PAT server-side, never in APK bundle |
| 2026-11-28 | ES256 offline JWT for device-locked auth | Verifiable locally without internet using bundled public key |
| 2026-11-28 | Separate Grammar and Math tabs (6 total) | Better UX clarity for students |
| 2026-11-28 | CodeMirror 6 for ICT Lab editor | Lightest mobile-friendly code editor; works well on Android WebView |
| 2026-11-28 | Vercel (web) + GitHub Releases (APK) for distribution | 100% free, no server required |
