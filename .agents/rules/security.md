---
trigger: model_decision
description: Enterprise security rules for zero-secret client bundles, XSS/sandbox isolation, Edge Function hardening, device-locked JWTs, and Capacitor Android release security.
globs:
  - "src/**"
  - "supabase/**"
  - "android/**"
  - "vercel.json"
---

# Enterprise Security Standards

1. **Zero Secrets in Client / APK:**
   - `GITHUB_CONTENT_PAT`, `SUPABASE_SERVICE_ROLE_KEY`, and the **ES256 Private Signing Key** MUST exist only in Supabase Edge Function Secrets.
   - Only `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`, and the **ES256 Public Key** may be bundled in the client.

2. **Edge Function Hardening (`supabase/functions/`):**
   - Validate every request payload with `zod` (reject unknown fields, enforce path allowlists in `content-proxy` to prevent path traversal like `../`).
   - Verify caller authentication (`Authorization: Bearer <jwt>`) and check `approval_status === 'approved'` and `device_id` match before serving content or accepting syncs.
   - Enforce per-user / per-`device_id` rate limits and strict CORS allowlists (Vercel production domain + Capacitor `capacitor://localhost` / `http://localhost`).

3. **XSS & Sandbox Isolation:**
   - HTML/CSS/JS student sandbox MUST use `<iframe sandbox="allow-scripts" srcdoc="...">` — **never** combine `allow-scripts` with `allow-same-origin`.
   - Validate `postMessage` origin/source from sandboxed iframes and Web Workers before processing console logs.
   - Never use `dangerouslySetInnerHTML` or `eval()` on untrusted or pack-sourced strings; KaTeX must render with `trust: false` and `strict: "warn"`.
   - Configure strict Content Security Policy (CSP) headers in `vercel.json` (`default-src 'self'`, `script-src 'self' 'wasm-unsafe-eval'`, `connect-src 'self' https://*.supabase.co`).

4. **Offline Auth & Device Lock:**
   - Verify ES256 JWT signature, `exp`, `iss`, `aud`, and `device_id` locally via `jose` on every app resume.
   - Reject expired or device-mismatched tokens immediately and lock lab routes.

5. **Android APK Hardening (`android/`):**
   - Set `android:usesCleartextTraffic="false"` and `android:allowBackup="false"` in `AndroidManifest.xml`.
   - Enable `minifyEnabled true` and `shrinkResources true` (R8/ProGuard) for release builds.
   - Ensure `WebView.setWebContentsDebuggingEnabled(false)` in release builds.
