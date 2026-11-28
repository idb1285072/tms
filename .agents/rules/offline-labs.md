---
trigger: model_decision
description: Implementation rules for 100% offline student practice engines (HTML/CSS/JS sandbox, Python WASM runner, KaTeX Math hints, Grammar drills).
globs:
  - "src/labs/**"
  - "src/engines/**"
  - "public/wasm/**"
---

# Offline Practice Labs Rules

1. **Zero Network Dependency:**
   - All lab engines MUST execute cleanly in Airplane Mode with zero external requests.
2. **HTML/CSS/JS Mobile Sandbox:**
   - Execute student code inside a local sandboxed `<iframe>` (`sandbox="allow-scripts"`).
   - Intercept `console.log`, `console.warn`, and `console.error` to display output in a mobile-friendly console pane.
   - Bundle local sample assets (e.g., `logo.png`) in `public/` so HSC HTML `<img>` exercises work offline.
   - Include an HSC HTML table tag validator (`<table>`, `<tr>`, `<th>`, `<td>`, `colspan`, `rowspan`).
3. **Python WASM Runner:**
   - Store MicroPython/Pyodide WASM assets locally under `public/wasm/`.
   - Wire `input()` to a **non-blocking pop-up modal** (never `window.prompt()`) so loops and interactive HSC ICT programs work smoothly on Android WebView.
   - Include pre-loaded HSC ICT program templates.
4. **Grammar & Math Engines:**
   - Render math expressions using locally bundled KaTeX CSS/fonts.
   - Support sequential step-by-step hint unlocks for Math and rule-based transformation drills for English Grammar.
