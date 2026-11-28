---
trigger: model_decision
description: Enterprise-grade TypeScript, React, testing, and clean-architecture coding standards applied across all application and backend code.
globs:
  - "src/**"
  - "supabase/**"
  - "tests/**"
---

# Enterprise Code Quality & Best Practices

1. **Strict TypeScript Everywhere:**
   - Enable `"strict": true`, `"noUncheckedIndexedAccess": true`, `"noImplicitOverride": true`, and `"exactOptionalPropertyTypes": true` in `tsconfig.json`.
   - **Zero `any`:** Never use `any` or `@ts-ignore`. Use `unknown` + runtime schema validation (e.g., `zod`) at all external boundaries (Supabase responses, GitHub proxy JSON, `localStorage`/SQLite reads, `postMessage` from iframe/worker).

2. **Clean Layered Architecture:**
   - **UI (`src/components/`, `src/pages/`):** Pure presentation and user interaction; zero direct `fetch`, Supabase, or SQLite calls.
   - **State / Hooks (`src/hooks/`):** Orchestrate async state, optimistic UI, and error states.
   - **Services (`src/services/`):** Domain logic (Auth/JWT verification, Pack Sync, Lab Runners, Scoring).
   - **Adapters (`src/storage/`):** Platform-specific persistence (`idb` for Web, `@capacitor-community/sqlite` for Android) behind a single interface.

3. **Functions, Modularity & Error Handling:**
   - Keep functions small, single-purpose, and shallowly nested using early returns.
   - Never duplicate logic—extract shared utilities or parameterize variants.
   - Never swallow errors in empty `catch` blocks. Use typed domain errors (`AppError` with error codes) and surface safe, actionable messages to the UI without leaking internal stack traces or tokens.
   - Provide React `ErrorBoundary` around each major tab/lab so a crash in one lab never breaks the rest of the app.

4. **Pre-PR Verification Gate:**
   - Before every PR merge: `tsc --noEmit`, ESLint (zero warnings), and `vitest run` must all pass.
   - Every critical service (JWT verification, `sync_queue`, checksum pack downloader, HTML table validator) must have unit tests.
