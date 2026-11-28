---
trigger: model_decision
description: High-performance, premium, simple mobile-first UI/UX guidelines for budget Android screens (360x800px), navigation layout, and the custom coding symbol toolbar.
globs:
  - "src/components/**"
  - "src/pages/**"
  - "src/layouts/**"
  - "src/styles/**"
---

# Mobile UI, Performance & Signature Design Rules

## 1. Super Performance (60fps on Budget Android)
- **Framework & Styling:** Use **React + TypeScript + Vite** with **Tailwind CSS** (build-time purged CSS, zero runtime CSS-in-JS).
- **Lazy-Load Heavy Engines:** Code-split routes and heavy modules (`CodeMirror 6`, `MicroPython WASM`, `KaTeX`) with `React.lazy` so the `Home` screen boots instantaneously.
- **Offline-First Rendering:** Read from IndexedDB/SQLite immediately; never block UI transitions on network checks.
- **GPU-Friendly Motion:** Animate only `transform` and `opacity`. Avoid `backdrop-blur` and heavy shadows on scrollable lists to prevent frame drops on low-RAM Android WebViews.
- **Local Fonts Only:** Bundle fonts locally (e.g., `@fontsource/plus-jakarta-sans`, `@fontsource/hind-siliguri` for Bengali/English, `@fontsource/jetbrains-mono` for code) with `font-display: swap`. Zero external font CDNs.

## 2. Premium, Simple & User-Friendly UI
- **Clarity Over Clutter:** Generous whitespace, crisp `1px` borders, subtle surface elevation, and a single primary action per card/screen so students reach any lab or drill in 1–2 taps.
- **Accessible Touch & Typography:** Design for `360x800px` viewports with `>= 44x44px` tap targets, high-contrast readable typography, and subtle tactile press feedback (`active:scale-[0.98]`).
- **Calm Offline Status:** Show sync/offline state with a clean status pill rather than intrusive error banners.

## 3. Navigation & Editor Layout
- **Student View:** Bottom navigation bar with 6 tabs: `Home`, `ICT Lab`, `Grammar`, `Math`, `Exams`, `Profile/Sync` (using bundled `lucide-react` icons, short labels, and `env(safe-area-inset-bottom)` padding).
- **Teacher View:** Clean, desktop-friendly dashboard for approving `pending` students, assigning batches, and uploading JSON question packs.
- **Coding Editor UX (ICT Lab):** Lightweight **CodeMirror 6** editor in a top/bottom split pane (editor + live preview/output) with a sticky above-keyboard custom coding symbol toolbar: `< > / = " ' : ; ( ) { } [ ] Tab`.
