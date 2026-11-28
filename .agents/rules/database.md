---
trigger: model_decision
description: Supabase PostgreSQL schema conventions, Row-Level Security (RLS) policies, device-locked JWT issuance, GitHub content proxy Edge Function, and batch management rules.
globs:
  - "supabase/**"
  - "docs/SCHEMA.sql"
  - "src/services/supabase*"
  - "src/auth/**"
---

# Database, Supabase & Content Proxy Rules

## 1. What Supabase Stores (Minimal DB Footprint)
Only relational identity, approval, and progress data lives in Supabase PostgreSQL:
- `profiles` — `id`, `device_id`, `approval_status`, `batch_id`, `role`, `expires_at`
- `batches` — batch groups teachers manage
- `student_progress` — per-student pack completion records (not the pack content itself)
- `sync_queue` — offline quiz attempts uploaded from the device

**Question packs, grammar drills, math questions, and Python templates are NOT stored in Supabase — they live in the private GitHub content repo.**

## 2. Row-Level Security (RLS) Everywhere
- Every table MUST have RLS enabled with no public access fallback.
- Students can only read/write their own `student_progress` and `sync_queue` rows, and only when `approval_status = 'approved'`.
- Teachers/Admins have scoped management access: approve `pending` students, assign `batches`.

## 3. Device Lock & Offline JWT
- `profiles` tracks `device_id`, `approval_status` (`pending` | `approved` | `suspended`), and `expires_at`.
- Teacher approval triggers a Supabase Edge Function that mints a signed **ES256 JWT** containing `sub`, `device_id`, `batch_id`, `role`, and `exp`.
- The client verifies the JWT locally using the **bundled ES256 public key** — 100% offline, no server round-trip.
- Mismatched `device_id` on login or sync MUST be rejected unless reset by a teacher.

## 4. GitHub Content Proxy Edge Function
- One Supabase Edge Function (`/functions/v1/content-proxy`) holds the **GitHub PAT as a secret environment variable** (never in client code or the app bundle).
- It accepts `{ path: "packs/ict/chapter-01-html.json" }` and returns the file content from the private GitHub repo.
- It MUST validate the student's offline JWT before serving any content.
- Rate-limit proxy calls per `device_id` to prevent abuse.

## 5. Schema Alignment
- Keep all migrations and TypeScript types strictly aligned with `docs/SCHEMA.sql`.
- Use `supabase gen types typescript` to regenerate types after any migration.
