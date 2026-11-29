# Airplane Mode Physical Device Audit Checklist (`SCRUM-111`..`SCRUM-115`)

Run this checklist on a real budget Android device (`360x800px`, 1–2 GB RAM) before distributing the v1.0.0 APK:

1. **Install & Online Setup (`MC-605` / `SCRUM-111`):**
   - [ ] Install signed release APK (`./gradlew assembleRelease`).
   - [ ] Sign up as a student on the device, approve the account from Teacher Dashboard, and tap **Download Packs** in `Profile`.
2. **Enable Airplane Mode** (disable Wi-Fi & mobile data).
3. **Cold Boot & Auth (`MC-605`):**
   - [ ] Force-close and reopen the app in Airplane Mode; verify `Offline` pill appears and labs remain unlocked via ES256 local JWT verification.
4. **Grammar & Math (`MC-606`, `MC-609` / `SCRUM-112`, `SCRUM-115`):**
   - [ ] Open `Grammar` tab and complete a fill-in-the-blank + transformation drill.
   - [ ] Open `Math` tab, verify KaTeX formulas render cleanly with zero network errors, and unlock sequential hints.
5. **ICT Lab — HTML/CSS/JS & Python WASM (`MC-607`, `MC-608` / `SCRUM-113`, `SCRUM-114`):**
   - [ ] Run the `Local Image & CSS` template and verify `/assets/logo.svg` renders offline.
   - [ ] Switch to `Python WASM`, run `Sum of N Numbers (input loop)`, and complete 3 loop iterations via the non-blocking `input()` modal.
6. **Reconnect & Sync:**
   - [ ] Turn off Airplane Mode, open `Profile`, and tap **Upload Progress** to verify queued attempts sync to Supabase.
