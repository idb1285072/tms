# Deployment & Release Runbook — Master Cottage App

## 1. Generate Offline ES256 Signing Keys (One-Time)
Run:
```powershell
node scripts/generate-es256-keys.mjs
```
- Copy the **Public JWK** into `VITE_OFFLINE_JWT_PUBLIC_KEY` (`.env` / Vercel).
- Copy the **Private JWK** into Supabase Edge Function secret `OFFLINE_JWT_PRIVATE_KEY` (never commit or expose in client).

---

## 2. Supabase Setup (`docs/SCHEMA.sql` + Edge Functions)
1. Open your Supabase project → **SQL Editor** → paste and run [docs/SCHEMA.sql](SCHEMA.sql).
2. Set Edge Function secrets:
   ```powershell
   npx supabase secrets set OFFLINE_JWT_PRIVATE_KEY='<private-jwk-json>'
   npx supabase secrets set GITHUB_CONTENT_PAT='<pat-with-repo-read>'
   npx supabase secrets set GITHUB_CONTENT_REPO='idb1285072/master-cottage-content'
   ```
3. Deploy both Edge Functions:
   ```powershell
   npx supabase functions deploy approve-student
   npx supabase functions deploy content-proxy
   ```
4. Seed your first Teacher/Admin profile in Supabase (`role = 'teacher'`, `approval_status = 'approved'`).

---

## 3. Web Hosting on Vercel (`SCRUM-121`)
1. Import `https://github.com/idb1285072/tms` in Vercel.
2. Framework preset: **Vite** (`npm run build`, output `dist`).
3. Add Environment Variables:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
   - `VITE_OFFLINE_JWT_PUBLIC_KEY`
4. Deploy — `vercel.json` automatically applies strict CSP & security headers.

---

## 4. Android Release APK (`SCRUM-117`, `SCRUM-119`, `SCRUM-120`)
Requires **JDK 17+** and **Android SDK** installed locally:
1. Generate keystore outside repo (`keytool -genkey ...`).
2. Copy `android/keystore.properties.example` → `android/keystore.properties` and fill in your keystore path/passwords.
3. Build & sync:
   ```powershell
   npm run typecheck
   npm run lint
   npm test
   npm run build
   npm run audit:enterprise
   npx cap sync android
   cd android
   .\gradlew assembleRelease
   ```
4. Upload `android/app/build/outputs/apk/release/app-release.apk` to GitHub Releases (`v1.0.0`).
5. Complete [docs/AIRPLANE_MODE_AUDIT.md](AIRPLANE_MODE_AUDIT.md) on a real budget Android device (`SCRUM-111`..`SCRUM-115`).
