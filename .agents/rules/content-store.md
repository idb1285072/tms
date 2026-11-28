---
trigger: model_decision
description: Rules for structuring, versioning, and consuming the private GitHub content repository (quiz packs, grammar drills, math question sets, Python templates).
globs:
  - "supabase/functions/content-proxy/**"
  - "src/services/content*"
  - "src/sync/**"
---

# GitHub Content Store Rules

## 1. Repository
- All educational content lives in a **separate private GitHub repository** (`master-cottage-content`).
- The main app repository (`master-cottage-app`) MUST NOT contain question/pack JSON files.

## 2. File Structure & Naming
```
master-cottage-content/
├── manifest.json                       ← master index of all packs
├── packs/
│   ├── ict/
│   │   ├── chapter-01-html-basics.json
│   │   ├── chapter-02-css.json
│   │   └── chapter-03-python.json
│   ├── grammar/
│   │   ├── tense-drills.json
│   │   └── transformation-rules.json
│   └── math/
│       ├── algebra-hints.json
│       └── trigonometry-steps.json
└── templates/
    └── python-templates.json
```

## 3. manifest.json Schema
```json
{
  "version": 1,
  "packs": [
    {
      "id": "ict-ch01-html",
      "path": "packs/ict/chapter-01-html-basics.json",
      "subject": "ict",
      "chapter": 1,
      "title": "HTML Basics",
      "version": "1.0.2",
      "sha256": "<hash>",
      "size_bytes": 24000
    }
  ]
}
```

## 4. Pack JSON Schema
Each pack file MUST follow the agreed schema (defined in `docs/ARCHITECTURE.md`), including:
- `id`, `subject`, `chapter`, `title`, `version`
- `questions[]` with `type` (`mcq` | `fill` | `code` | `math`), `prompt`, `options`, `answer`, `hints[]`, `tags[]`

## 5. Access Pattern (Never Expose the PAT)
- **Client → Supabase Edge Function (`/content-proxy`) → GitHub API → returns file JSON**
- The GitHub PAT is a Supabase secret. It MUST never appear in app source code, `.env` files committed to the app repo, or the APK bundle.
- The Edge Function validates the student's JWT before fetching any content.

## 6. Offline-First Download Rule
- After a successful content-proxy fetch, the app immediately saves the pack to local IndexedDB/SQLite.
- Future reads ALWAYS come from local storage — the proxy is only called during "Sync" when online.
