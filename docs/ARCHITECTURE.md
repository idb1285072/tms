# System Architecture — Master Cottage App

**Document Status:** Draft (Phase 2 — Pending Freeze `MC-220`)
**Version:** 1.0.0
**Jira Coverage:** `MC-209` (`SCRUM-27`) through `MC-213` (`SCRUM-31`)

---

## 1. High-Level System Overview (`MC-209`)

```
+-------------------------------------------------------------------+
|                   Client App (React + Vite + TS)                  |
|   Web (Vercel Static)   <--->   Android APK (Capacitor WebView)   |
|                                                                   |
|  +------------------+  +------------------+  +-----------------+  |
|  | Local Auth Guard |  | StorageAdapter   |  | Offline Labs    |  |
|  | (ES256 PubKey)   |  | IndexedDB/SQLite |  | HTML/WASM/KaTeX |  |
|  +------------------+  +------------------+  +-----------------+  |
+---------------------------------+---------------------------------+
                                  | (Online Sync Only)
                                  v
+-------------------------------------------------------------------+
|                        Supabase Backend                           |
|  Auth + PostgreSQL (RLS)  |  Edge Functions:                      |
|  profiles, batches,       |   1. approve-student (mints ES256 JWT)|
|  student_progress,        |   2. content-proxy (GitHub PAT secret)|
|  sync_queue               |   3. sync-attempts (idempotent upsert)|
+---------------------------------+---------------------------------+
                                  | (Server-side PAT)
                                  v
+-------------------------------------------------------------------+
|          Private GitHub Repo (master-cottage-content)             |
|   manifest.json  |  packs/ict/*.json  |  packs/grammar/*.json     |
|   packs/math/*.json  |  templates/python-templates.json           |
+-------------------------------------------------------------------+
```

---

## 2. GitHub Content Repo → Supabase Proxy → Local Storage Flow (`MC-210`)

1. **Private Content Repo (`master-cottage-content`):**
   - Stores `manifest.json` (pack ID, path, subject, chapter, `version`, `sha256`, `size_bytes`) and all chapter JSON/MD packs.
   - Zero educational content is stored in Supabase PostgreSQL.
2. **Supabase Edge Function (`content-proxy`):**
   - Holds `GITHUB_CONTENT_PAT` as a server-side Supabase Secret (never in client code or APK).
   - Verifies the student's ES256 JWT and checks `approval_status === 'approved'`.
   - Fetches the requested path from GitHub Contents/Raw API and returns JSON to the client.
3. **Client `StorageAdapter` (IndexedDB via `idb` on Web / `@capacitor-community/sqlite` on Android):**
   - On sync: fetches `manifest.json` -> compares `version` & `sha256` against local metadata -> downloads **only missing or updated packs**.
   - At runtime: all labs, drills, and exams read **exclusively from local IndexedDB/SQLite**.

---

## 3. Capacitor Android Build & Distribution Pipeline (`MC-211`)

- **Build Pipeline:**
  1. `npm run build` -> Vite compiles React + TypeScript + Tailwind + local `@fontsource` fonts + KaTeX assets + `public/wasm/` into `dist/`.
  2. `npx cap sync android` -> Copies `dist/` into `android/app/src/main/assets/public/` and updates Capacitor plugins (`@capacitor/device`, `@capacitor-community/sqlite`, `@capacitor/preferences`).
  3. `./gradlew assembleRelease` -> Produces signed `.apk` using release keystore (stored outside VCS).
- **Distribution:**
  - **Web:** Static `dist/` deployed to Vercel (free tier).
  - **Android APK:** Uploaded to GitHub Releases (`vX.Y.Z`) and distributed directly to batches.

---

## 4. Offline Sync Queue & Conflict Resolution Strategy (`MC-212`)

- **Write-Ahead Local Queue:**
  - Every offline quiz submission, grammar drill completion, or lab milestone writes immediately to local `sync_queue` with:
    - `id` (client-generated UUID v4 — `idempotency_key`)
    - `user_id`, `device_id`, `pack_id`, `event_type`, `payload` (JSONB), `created_at` (ISO-8601)
- **Idempotent Upload & Conflict Resolution:**
  - When online, client batches pending `sync_queue` rows to Supabase.
  - Server enforces `UNIQUE (idempotency_key)` so retries never create duplicate attempts.
  - **Conflict Rule:**
    - `sync_queue` is append-only (all attempts preserved).
    - `student_progress` uses **monotonic / highest-score + latest-completed_at merge** (`GREATEST(existing.score, incoming.score)` and union of completed item IDs), ensuring offline progress is never overwritten by stale state.

---

## 5. MicroPython WASM & Async `input()` Bridge (`MC-213`)

- **Asset Bundling:**
  - MicroPython WASM (~300 KB) + JS glue live in `public/wasm/` and are lazy-loaded only when the student opens the Python tab in `ICT Lab`.
- **Non-Blocking `input()` Modal Bridge:**
  - `window.prompt()` is unreliable/blocking in Android WebView and breaks loops.
  - Python `input(prompt_text)` is intercepted via an async JS bridge (Web Worker + `Atomics.wait` with `SharedArrayBuffer`, or async coroutine suspension / pre-execution prompt queue fallback when `SharedArrayBuffer` is unavailable).
  - When `input()` is called, the UI opens a clean non-blocking modal dialog; submitting the value resolves the pending input promise/buffer and resumes Python execution seamlessly—including inside `for` and `while` loops.
- **Output Capture:**
  - `stdout` and `stderr` stream into the mobile bottom output pane with a `Clear` and `Stop` (worker terminate) control.

---

## 6. Enterprise Security & Performance Hardening

### Security Controls
- **Edge Function Boundary:** All Supabase Edge Functions validate inputs with `zod`, verify JWT + `approval_status` + `device_id`, and enforce path allowlists in `content-proxy` (`^(packs|templates)/[a-z0-9/_-]+\.json$`) to prevent path traversal.
- **Zero-Secret Client:** `GITHUB_CONTENT_PAT`, `SUPABASE_SERVICE_ROLE_KEY`, and ES256 private key live strictly in Supabase Secrets.
- **Sandbox & CSP:** HTML/CSS/JS lab uses `<iframe sandbox="allow-scripts">` (never `allow-same-origin`). KaTeX runs with `trust: false`. Vercel serves strict CSP headers (`script-src 'self' 'wasm-unsafe-eval'`).
- **Android Release:** `usesCleartextTraffic="false"`, `allowBackup="false"`, R8/ProGuard enabled (`minifyEnabled true`), and WebView debugging disabled in release builds.

### Performance Budgets (Budget Android `360x800px`)
- **Initial JS Bundle (Home route):** `< 120 KB` gzipped (CodeMirror 6, MicroPython WASM, and KaTeX are lazy-loaded per tab).
- **Cold Boot to Interactive:** `< 1.5s` on mid/low-end Android WebView (reading exclusively from local SQLite/IndexedDB).
- **UI Rendering:** 60fps scroll/transitions (GPU-composited `transform`/`opacity` only; no `backdrop-blur` on scrolling lists).
