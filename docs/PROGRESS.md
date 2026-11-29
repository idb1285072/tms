# Master Cottage App — Progress Tracker

> Last Updated: 2026-11-28
> Repository: `https://github.com/idb1285072/tms`

---

## Overall Progress

| Phase | Total | ✅ Done | 🔲 Remaining |
|---|---|---|---|
| P1 — Setup & Context Engineering | 10 | 10 | 0 |
| P2 — Requirements & Architecture | 20 | 20 | 0 |
| P3 — UI Shell & Scaffolding | 17 | 17 | 0 |
| P4 — Auth Slice | 11 | 11 | 0 |
| P4 — Storage Slice | 9 | 9 | 0 |
| P4 — HTML/JS Lab Slice | 8 | 8 | 0 |
| P4 — Python WASM Slice | 7 | 7 | 0 |
| P4 — Grammar Slice | 6 | 6 | 0 |
| P4 — Math Slice | 5 | 5 | 0 |
| P4 — Exams Slice | 5 | 5 | 0 |
| P5 — Agent Skills | 3 | 3 | 0 |
| P6 — QA & Offline Audit | 11 | 0 | 11 |
| P7 — Packaging & Release | 8 | 0 | 8 |
| **TOTAL** | **120** | **101 (84%)** | **19** |

---

## Phase 1 — Project Setup & Context Engineering ✅ COMPLETE

| ID | Jira | Task | Status | Completed |
|---|---|---|---|---|
| MC-101 | SCRUM-11 | Workspace root + `docs/` + `.agents/` folders | ✅ Done | 2026-11-28 |
| MC-102 | SCRUM-12 | Root `AGENTS.md` | ✅ Done | 2026-11-28 |
| MC-103 | SCRUM-13 | `.agents/rules/offline-storage.md` | ✅ Done | 2026-11-28 |
| MC-104 | SCRUM-14 | `.agents/rules/database.md` | ✅ Done | 2026-11-28 |
| MC-105 | SCRUM-15 | `.agents/rules/mobile-ui.md` | ✅ Done | 2026-11-28 |
| MC-106 | SCRUM-16 | `.agents/rules/offline-labs.md` | ✅ Done | 2026-11-28 |
| MC-107 | SCRUM-17 | `.agents/rules/content-store.md` | ✅ Done | 2026-11-28 |
| MC-108 | SCRUM-18 | `docs/README.md` document index | ✅ Done | 2026-11-28 |
| MC-109 | SCRUM-125 | `.agents/rules/code-quality.md` (enterprise TS/React standards) | ✅ Done | 2026-11-28 |
| MC-110 | SCRUM-126 | `.agents/rules/security.md` (enterprise security & hardening) | ✅ Done | 2026-11-28 |

---

## Phase 2 — Requirements & Architecture Specs ✅ COMPLETE (Frozen v1.0.0)

| ID | Jira | Task | Status | Completed |
|---|---|---|---|---|
| MC-201..MC-208 | SCRUM-19..26 | `docs/PRD.md` (PR #1) | ✅ Done | 2026-11-28 |
| MC-209..MC-213 | SCRUM-27..31 | `docs/ARCHITECTURE.md` (PR #2 & PR #4) | ✅ Done | 2026-11-28 |
| MC-214..MC-219 | SCRUM-32..37 | `docs/SCHEMA.sql` (PR #3) | ✅ Done | 2026-11-28 |
| MC-220 | SCRUM-38 | Review & freeze all Phase 2 spec documents | ✅ Done | 2026-11-28 |

---

## Decisions & Notes Log

| Date | Decision | Rationale |
|---|---|---|
| 2026-11-28 | React + TypeScript + Vite (not Next.js / Angular) | Capacitor needs static output; Vite is fastest for offline APK builds |
| 2026-11-28 | MicroPython WASM (~300 KB) over Pyodide (~10 MB) | Budget Android memory constraints |
| 2026-11-28 | GitHub private repo for all educational content | Free hosting, keeps DB minimal, content versioned via Git |
| 2026-11-28 | Supabase Edge Function as GitHub content proxy | Keeps GitHub PAT server-side, never in APK bundle |
| 2026-11-28 | ES256 offline JWT for device-locked auth | Verifiable locally without internet using bundled public key |
| 2026-11-28 | Separate Grammar and Math tabs (6 total) | Better UX clarity and navigation for students |
| 2026-11-28 | CodeMirror 6 for ICT Lab editor | Lightest mobile-friendly code editor; works well on Android WebView |
| 2026-11-28 | Enterprise Quality & Security Rules (`code-quality.md`, `security.md`) | Strict TS (zero `any`), Zod boundaries, CSP/sandbox hardening, Android R8/ProGuard, `< 120 KB` initial JS budget |
