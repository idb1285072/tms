# Product Requirements Document (PRD) — Master Cottage App

**Document Status:** Draft (Phase 2 — Pending Freeze `MC-220`)
**Version:** 1.0.0
**Target Platforms:** Web (Vercel static) & Android APK (Capacitor, `360x800px` budget Android)
**Jira Coverage:** `MC-201` (`SCRUM-19`) through `MC-208` (`SCRUM-26`)

---

## 1. Product Vision & Goals (`MC-201`)

Master Cottage App is a **100% offline-first EdTech application** built for Bangladeshi HSC & secondary students. Once a student's device is approved and chapter packs are downloaded, all practice labs—**HSC ICT** (HTML/CSS/JS sandbox & Python WASM), **English Grammar**, **Math**, and **Exams**—must run in complete Airplane Mode with zero external CDN or runtime network dependencies.

### Core Success Metrics
- **Zero-network runtime:** 100% of downloaded practice labs, KaTeX rendering, Python WASM execution, and HTML/CSS/JS previews work in Airplane Mode.
- **Budget Android performance:** Smooth 60fps UI on `360x800px`, 1–2 GB RAM Android devices.
- **Free hosting footprint:** Minimal Supabase PostgreSQL usage (identity, batch, approval, progress/sync only); all educational content stored in a private GitHub repository (`master-cottage-content`) and cached locally.

---

## 2. User Roles & Permissions (`MC-202`)

| Role | Description | Capabilities |
|---|---|---|
| **Admin / Teacher** | Desktop-first educator & batch manager | View `pending` students, approve/suspend accounts, assign students to `batches`, reset mismatched `device_id`, mint offline JWTs, view batch progress. |
| **Pending Student** | Newly signed-up student awaiting approval | Can sign up (capturing `device_id`), view `PendingApproval` screen, and check approval status when online. **Cannot** access practice labs or download packs. |
| **Approved Student** | Verified student with valid device-locked JWT | Can download assigned chapter packs when online, run all 6 student tabs (`Home`, `ICT Lab`, `Grammar`, `Math`, `Exams`, `Profile/Sync`) 100% offline, and sync results when online. |

---

## 3. Offline Device-Locked JWT Auth Flow (`MC-203`)

1. **Sign-Up & Device Binding:**
   - Student registers via Supabase Auth (email + password + full name).
   - App captures a persistent `device_id` (`@capacitor/device` on Android, persistent fingerprint on Web) and stores it in `profiles` with `approval_status = 'pending'`.
2. **Teacher Approval & JWT Minting:**
   - Teacher reviews pending students in the Teacher Dashboard and clicks **Approve** (assigning a `batch_id` and `expires_at`).
   - A Supabase Edge Function mints an **ES256-signed JWT** containing:
     - `sub` (user UUID)
     - `device_id`
     - `batch_id`
     - `role` (`student`)
     - `exp` (expiration timestamp)
3. **Offline Verification:**
   - Client stores the signed JWT in Capacitor Preferences / `localStorage`.
   - On every app launch (online or offline), the client verifies the JWT signature using the **bundled ES256 public key** (`jose`), checks `exp > now`, and asserts `jwt.device_id === currentDeviceId`.
   - Mismatched `device_id` or expired `exp` locks the labs until re-verified/reset by a teacher.

---

## 4. Batch Management Rules (`MC-204`)

- Teachers can create and manage `batches` (e.g., `HSC-2026-ICT-A`, `SSC-Grammar-B`).
- Each approved student belongs to one active `batch_id`.
- Content packs in `manifest.json` can target specific batches or subjects; students only download packs permitted for their `batch_id` / enrollment.
- Teachers can reassign a student's batch or suspend access (`approval_status = 'suspended'`), which blocks future syncs and content-proxy downloads.

---

## 5. Learning & Practice Modules

### 5.1 HSC ICT Module (`MC-205`)
- **Two Lab Modes in `ICT Lab` tab:**
  1. **HTML/CSS/JS Sandbox:**
     - Lightweight **CodeMirror 6** editor in a top/bottom split pane (editor top, live preview + console bottom).
     - Sandboxed `<iframe sandbox="allow-scripts" srcdoc="...">` with `console.log`/`warn`/`error` interception.
     - Bundled local sample assets (e.g., `/assets/logo.png`) so `<img>` exercises work offline.
     - HSC HTML Table Tag Validator (`<table>`, `<tr>`, `<th>`, `<td>`, `colspan`, `rowspan`).
  2. **Python WASM Runner:**
     - Locally bundled **MicroPython WASM** (~300 KB in `public/wasm/`), lazy-loaded on first Python tab open.
     - Non-blocking `input()` modal bridge (async JS ↔ WASM; never `window.prompt()`), supporting loops (`for`/`while`) cleanly on Android WebView.
     - Pre-loaded HSC ICT Python program templates from local content packs.
- **Sticky Coding Symbol Toolbar:** Above-keyboard bar with `< > / = " ' : ; ( ) { } [ ] Tab`.

### 5.2 English Grammar Module (`MC-206`)
- Dedicated **`Grammar`** tab in the 6-tab bottom navigation bar.
- Supports **Fill-in-the-blank** drills (tenses, prepositions, articles, connectors) and **Sentence Transformation** drills (voice, narration, degree, simple/complex/compound).
- Rule explanations and instant local feedback loaded from IndexedDB/SQLite.
- Tracks per-drill completion and score locally and queues progress to `sync_queue`.

### 5.3 Math Module (`MC-207`)
- Dedicated **`Math`** tab in the 6-tab bottom navigation bar.
- Renders mathematical formulas using locally bundled **KaTeX** (CSS + fonts, zero CDN).
- **Sequential Step-by-Step Hint Unlocks:** Students can reveal one hint step at a time before viewing the final answer/solution.
- Tracks hint usage and problem completion locally.

### 5.4 Exam / Quiz Module (`MC-208`)
- Dedicated **`Exams`** tab in the 6-tab bottom navigation bar.
- Timed MCQ exams loaded from downloaded chapter packs.
- Upon submission (online or offline), the attempt is immediately persisted to the local `sync_queue` with an idempotency key (`UUID`), `device_id`, and timestamp.
- Displays an immediate local results summary screen; syncs to Supabase `student_progress` / `sync_queue` automatically when online.

---

## 6. Navigation & Non-Functional Requirements
- **Student Bottom Navigation (6 Tabs):** `Home`, `ICT Lab`, `Grammar`, `Math`, `Exams`, `Profile/Sync`.
- **Teacher Dashboard:** Desktop-friendly layout for approvals, batch assignment, and progress overview.
- **Offline Status Indicator:** Calm `OfflineStatusPill` showing Online / Offline / Syncing states.
- **Target Viewport:** Verified at `360x800px` with `>= 44x44px` tap targets and `safe-area-inset-bottom` support.
