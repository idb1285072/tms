---
trigger: model_decision
description: Conventions for local offline storage (IndexedDB / Capacitor SQLite), GitHub-sourced content pack download & caching, offline sync queue, and background sync.
globs:
  - "src/storage/**"
  - "src/sync/**"
  - "src/db/**"
  - "src/content/**"
---

# Offline Storage & Sync Rules

1. **Unified Storage Abstraction:**
   - Wrap IndexedDB (`idb` on web) and Capacitor SQLite (`@capacitor-community/sqlite` on Android) behind a single async repository interface. Feature code MUST never call browser or native storage APIs directly.

2. **Content Pack Download Flow (GitHub → Local):**
   - On sync, fetch `manifest.json` first from the Supabase Edge Function proxy (which reads from the private GitHub content repo).
   - Compare each pack's `version` and `sha256` checksum against the locally cached version.
   - Download only updated or missing packs — never re-download unchanged packs.
   - Save downloaded pack JSON/MD to local IndexedDB/SQLite immediately.
   - **At runtime, the app ALWAYS reads content from local storage — never from GitHub directly.**

3. **GitHub Content Repo Structure:**
   ```
   master-cottage-content/ (private GitHub repo)
   ├── manifest.json               ← all packs with version + sha256
   ├── packs/
   │   ├── ict/chapter-01-html.json
   │   ├── ict/chapter-02-css.json
   │   ├── ict/chapter-03-python.json
   │   ├── grammar/tense-drills.json
   │   ├── grammar/transformation-rules.json
   │   ├── math/algebra-hints.json
   │   └── math/trigonometry-steps.json
   └── templates/python-templates.json
   ```

4. **Offline Sync Queue:**
   - Every offline quiz attempt, code lab completion, or progress update MUST be written to a persistent local `sync_queue` immediately.
   - Queue items must include a client-generated UUID (`idempotency_key`), `device_id`, and `created_at` timestamp.
   - Background sync must be idempotent and handle partial failures and conflict resolution without losing local student data.

5. **Token Persistence:**
   - Store the offline-verifiable device-locked JWT securely in Capacitor Preferences (Android) / `localStorage` (web) and validate signature + `expires_at` + `device_id` locally (using bundled public key) before unlocking any student lab.
