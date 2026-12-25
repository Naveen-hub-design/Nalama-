# Nalam AI — Milestone 3: Offline PWA, Installability & Update Report

**Date:** `2026-12-25`  
**Starting Branch & Commit:** `milestone-2-mobile-qa` @ `0faf930`  
**Current Branch:** `milestone-3-offline-pwa`  
**Production URL (unchanged):** `https://nalama-ai.vercel.app/`  
**Deployment:** **NOT deployed** (per M3 rules).

> **Testing Environment Note:** Production bundle artifacts (`dist/sw.js`, `dist/workbox-*.js`, `dist/manifest.webmanifest`, PNG icons), automated Node.js PWA validations, and M1/M2 regressions were executed against the **production build** (not Vite dev server). Live browser offline simulation and install-prompt UI flows are marked **NOT TESTED** because Chrome remote debugging (`DevToolsActivePort`) is unavailable in this environment.

---

## 1. PWA Architecture Selected

- **Plugin:** `vite-plugin-pwa` (`generateSW` mode with Workbox `v2.0.0`).
- **Update Strategy:** `registerType: 'prompt'` via `useRegisterSW` (`virtual:pwa-register/react`) so updates **never** silently interrupt an active eligibility session.
- **Dev Service Worker:** Disabled (`devOptions.enabled: false`) to prevent caching stale dev assets.

---

## 2. Files Created & Modified

### Created
- `public/icons/icon.svg` — Original vector icon (Temple Teal `#0F5C5C` shield, Turmeric Gold `#C88A1E` border, Warm Ivory `#FAF9F6` checkmark).
- `public/icons/pwa-192x192.png` — Verified `192×192` PNG icon.
- `public/icons/pwa-512x512.png` — Verified `512×512` PNG icon.
- `public/icons/pwa-maskable-512x512.png` — Verified `512×512` maskable PNG icon (safe-zone padding).
- `src/components/PwaStatusBar.jsx` — Accessible bilingual connectivity badge/banner, `beforeinstallprompt` install button, and safe `Update Now` banner.
- `milestone-3-pwa-report.md` — This report.

### Modified
- `package.json` / `package-lock.json` — Added `vite-plugin-pwa` (`devDependencies`).
- `vite.config.js` — Configured `VitePWA` manifest, Workbox precaching, cache cleanup, offline navigation fallback, and font-only runtime caching.
- `index.html` — Removed duplicate manual `<link rel="manifest">` (plugin injects canonical manifest) and added `icon.svg` + `apple-touch-icon`.
- `public/manifest.webmanifest` — Synced icon references and `scope`.
- `src/data/translations.js` — Added bilingual `pwa.*` strings (`en` & `ta` with 100% key parity).
- `src/App.jsx` — Mounted `<PwaStatusBar t={t} />` below `<Header />` without redesigning existing UI.

---

## 3. Manifest Validation (`dist/manifest.webmanifest`)

| Field | Value | Status |
|---|---|---|
| `name` / `short_name` | `Nalam AI` | **PASS** |
| `start_url` / `scope` | `/` / `/` | **PASS** |
| `display` / `orientation` | `standalone` / `portrait` | **PASS** |
| `theme_color` / `background_color` | `#0F5C5C` / `#FAF9F6` | **PASS** |
| Icons (`192×192`, `512×512`, `512×512 maskable`) | Present in `dist/icons/` with exact verified pixel dimensions | **PASS** |

---

## 4. Service Worker & Caching Strategies (`dist/sw.js`)

| Rule / Strategy | Target | Status |
|---|---|---|
| **Precache (`precacheAndRoute`)** | `14 entries (418.53 KiB)`: HTML shell, JS/CSS bundles, bundled `schemes.json` inside JS bundle, SVG/PNG icons, manifest | **PASS** |
| **Obsolete Cache Cleanup** | `cleanupOutdatedCaches: true` | **PASS** |
| **Offline Navigation Fallback** | `navigateFallback: '/index.html'` (denies `/api/`) | **PASS** |
| **Runtime: Google Fonts CSS** | `StaleWhileRevalidate` (`nalam-google-fonts-css`, max 10 entries, 30 days) | **PASS** |
| **Runtime: Google Fonts `woff2`** | `CacheFirst` (`nalam-google-fonts-woff2`, max 20 entries, 365 days) | **PASS** |
| **External Govt Portals / APIs** | **Explicitly NOT cached** (verified absent from `dist/sw.js`) | **PASS** |

---

## 5. Testing Results

| Category | Test | Status | Evidence |
|---|---|---|---|
| **Build** | `npm run build` | **PASS** | Built in `2.73s`; generated `dist/sw.js` & `dist/workbox-cc9187f6.js` |
| **Manifest** | Required fields, colors, icons | **PASS** | Automated Node validation on `dist/manifest.webmanifest` |
| **SW Config** | Precache, cleanup, no govt caching | **PASS** | Automated inspection of `dist/sw.js` |
| **Icons** | Exact PNG dimensions (`192`, `512`, `512 maskable`) | **PASS** | Automated IHDR header check on `dist/icons/*.png` |
| **i18n** | Deep key parity incl. `pwa.*` | **PASS** | Automated recursive check |
| **M1/M2 Regression** | 3-state, CMCHIS, Vetri Laptop, MUDRA Tarun Plus | **PASS** | Automated Node tests |
| **Offline UI Flow** | First load → go offline → refresh → wizard → checklist | **NOT TESTED** | Live Chrome/Playwright browser unavailable in this environment |
| **Installability Prompt** | `beforeinstallprompt` & `appinstalled` | **PARTIALLY VERIFIED** | Implemented in `PwaStatusBar.jsx`; live browser prompt **NOT TESTED** |
| **Update Lifecycle** | Install v1 → deploy v2 → `needRefresh` → accept update | **PARTIALLY VERIFIED** | Configured with `registerType: 'prompt'`; live multi-version SW test **NOT TESTED** |

---

## 6. Storage & Privacy Review

- Existing `localStorage` keys (`nalam_ai_lang`, `nalam_ai_docs_v1`) are **preserved untouched** across SW updates.
- No sensitive personal profile data (age, gender, occupation, income) is persisted in `localStorage`.
- No accounts, analytics, cloud sync, or backend services added.
- Storage read/write errors and SW registration errors are caught gracefully.
- Connectivity banner does **not** treat `navigator.onLine` as proof that external government portals are reachable.

---

## 7. Browser Compatibility & Known Limitations

- **Automatic Install Prompt (`beforeinstallprompt`):** Supported on Chromium browsers (Android Chrome, Edge, Desktop Chrome); **not supported on iOS Safari** (users install manually via *Share → Add to Home Screen*).
- **Live Offline & Update Testing:** Must be verified in Chrome DevTools (*Application → Service Workers → Offline / Update on reload*) using `npm run preview` before merging to `main`.
- **NPM audit note:** `vite-plugin-pwa` pulled transitive dev dependencies (`glob@11` warning, 4 moderate dev-only advisories; not included in client runtime bundle).
- **External portals:** Require active internet connectivity and cannot work offline.
