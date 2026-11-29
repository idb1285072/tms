---
name: build-android-apk
description: Runbook for building, syncing, and signing a production R8-hardened Android APK for Master Cottage App.
---

# Build Android APK Skill

## 1. Pre-Build Verification Gate
Always verify the web bundle before syncing to Capacitor:
```powershell
npm run typecheck
npm run lint
npm test
npm run build
```

## 2. Sync Web Assets to Android
```powershell
npx cap sync android
```
Verify `android/app/src/main/assets/public/` contains `index.html`, `assets/`, and `wasm/micropython.wasm`.

## 3. Release Keystore (First Time Only — Never Commit)
Store outside the repository (e.g., `C:\Users\HP\keystores\master-cottage-release.jks`):
```powershell
keytool -genkey -v -keystore master-cottage-release.jks -keyalg RSA -keysize 2048 -validity 10000 -alias master-cottage
```

## 4. Build Release APK (with R8/ProGuard)
```powershell
cd android
.\gradlew assembleRelease
```
Output APK: `android/app/build/outputs/apk/release/app-release-unsigned.apk` (or signed `app-release.apk` once signingConfigs are configured in `keystore.properties`).

## 5. Security Checklist
- `android:usesCleartextTraffic="false"` and `android:allowBackup="false"` in `AndroidManifest.xml`.
- `minifyEnabled true` and `shrinkResources true` in `android/app/build.gradle`.
- `webContentsDebuggingEnabled: false` in `capacitor.config.ts`.
- Zero secrets (`GITHUB_CONTENT_PAT`, `OFFLINE_JWT_PRIVATE_KEY`, `SUPABASE_SERVICE_ROLE_KEY`) in `dist/` or APK.
