# Master Cottage App — Project Invariants

This is an offline-first EdTech application (Web + Capacitor Android APK) for Bangladeshi students covering **English Grammar**, **HSC ICT** (HTML/CSS/JS sandbox & Python WASM), and **Math**.

## Tech Stack
- **Frontend:** React + TypeScript + Vite + Tailwind CSS
- **Icons:** `lucide-react` (bundled locally, zero CDN)
- **Fonts:** `@fontsource/plus-jakarta-sans`, `@fontsource/hind-siliguri`, `@fontsource/jetbrains-mono` (all local, zero CDN)
- **Mobile Wrapper:** Capacitor (Android APK)
- **Backend & Auth:** Supabase (PostgreSQL, Auth, Edge Functions, Row-Level Security)
- **Content Store:** Private GitHub repository (`master-cottage-content`) — quiz packs, grammar drills, math question sets, Python templates stored as JSON/MD files
- **Content Proxy:** Supabase Edge Function (server-side GitHub PAT, never exposed to client)
- **Offline Storage:** IndexedDB (Web) via `idb` / Capacitor SQLite via `@capacitor-community/sqlite` (Android)
- **Offline Engines:** Local WASM (`MicroPython` ~300 KB) in `public/wasm/`, sandboxed `<iframe>` for HTML/CSS/JS, KaTeX (bundled locally) for Math
- **Web Hosting:** Vercel (free tier — static Vite build)
- **APK Distribution:** GitHub Releases (free)

## Data Architecture — What Lives Where
| Data | Storage |
|---|---|
| `profiles`, `batches`, `approval_status`, `device_id`, `expires_at` | Supabase PostgreSQL |
| `sync_queue` (offline attempts awaiting upload) | Supabase PostgreSQL + local SQLite/IndexedDB |
| Quiz packs, Grammar drills, Math questions, Python templates | **Private GitHub repo (JSON/MD)** |
| Downloaded & cached content packs (offline use) | Local IndexedDB / SQLite |
| Device-locked signed JWT | Local device storage / Capacitor Preferences |

## Non-Negotiable Core Constraints
1. **100% Offline Practice Labs:** Once a content pack is downloaded, all student practice labs (Python WASM, HTML/CSS/JS sandbox, Math hints, Grammar drills) MUST work 100% offline with **zero external CDN or GitHub dependencies at runtime**.
2. **GitHub PAT Never in Client:** The GitHub Personal Access Token for the private content repo MUST only exist server-side in a Supabase Edge Function. The client app never holds the PAT.
3. **Budget Android Optimization:** UI must be designed mobile-first for `360x800px` budget Android screens with generous touch targets and a sticky above-keyboard custom coding symbol toolbar (`< > / = " ' : ; ( ) { } [ ] Tab`).
4. **Offline Device-Locked Auth:** Student access relies on a teacher-approved, device-locked signed JWT (ES256) verified locally without internet connectivity.
5. **Enterprise Quality, Security & Performance:** Zero `any` in TypeScript, Zod validation at all boundaries, zero secrets in client/APK, sandboxed `<iframe>` without `allow-same-origin`, R8/ProGuard + `usesCleartextTraffic="false"` on Android, and strict route-level code splitting for 60fps on budget Androids.
6. **Source of Truth:** Once created and frozen in Phase 2, `docs/PRD.md`, `docs/ARCHITECTURE.md`, and `docs/SCHEMA.sql` are the single source of truth for all implementation phases.

## Working Conventions
- Build in isolated vertical slices (1 feature per focused task/thread).
- Never introduce external network calls inside student lab components.
- Content is always read from local IndexedDB/SQLite — never fetched from GitHub at runtime.
- Keep `AGENTS.md` lean; follow scoped rules in `.agents/rules/` (`code-quality.md`, `security.md`, `offline-storage.md`, `database.md`, `mobile-ui.md`, `offline-labs.md`, `content-store.md`).
