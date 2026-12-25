# Nalam AI — Milestone 2: Mobile QA, Responsive Design & Accessibility Report

**Date:** `2026-12-25`  
**Git Branch:** `milestone-2-mobile-qa`  
**Starting Commit (M1 Checkpoint):** `ccec7ff` (`feat: implement milestone 1 scheme verification and matching engine updates`)  
**Production URL (unchanged):** `https://nalama-ai.vercel.app/`  
**Deployment:** **NOT deployed** (per M2 rules).

> **Testing Environment Note:** Automated Node.js tests, static responsive/accessibility code audits, and Vite production builds were executed directly. Live Chrome/DevTools rendering was **NOT TESTED** in this environment because Chrome remote debugging (`DevToolsActivePort`) is unavailable (`False`). Results below explicitly distinguish automated checks from manual/device checks.

---

## 1. Responsive Viewport Matrix

| Device Category | Viewport | Code / CSS Audit | Live Browser Render |
|---|---|---|---|
| Small mobile | `320 × 568` | **PASS** (hardened) | **NOT TESTED** (Chrome unavailable) |
| Standard mobile | `360 × 800` | **PASS** | **NOT TESTED** (Chrome unavailable) |
| Modern mobile | `390 × 844` | **PASS** | **NOT TESTED** (Chrome unavailable) |
| Large mobile | `430 × 932` | **PASS** | **NOT TESTED** (Chrome unavailable) |
| Tablet | `768 × 1024` | **PASS** (`max-w-lg mx-auto`) | **NOT TESTED** (Chrome unavailable) |
| Laptop | `1366 × 768` | **PASS** | **NOT TESTED** (Chrome unavailable) |
| Desktop | `1920 × 1080` | **PASS** | **NOT TESTED** (Chrome unavailable) |

---

## 2. Tamil & English Verification

| Check | Status | Method / Notes |
|---|---|---|
| Deep translation key parity (`en` vs `ta`) | **PASS** | Automated recursive key-path test |
| Tamil Unicode (`U+0B80–U+0BFF`) in all 10 schemes & docs | **PASS** | Automated regex check |
| Tamil Unicode in all 14 M1 follow-up questions & options | **PASS** | Automated regex check |
| `Noto Sans Tamil` configured for `html[lang="ta"]` + `line-height: 1.7` | **PASS** | Static CSS & `index.html` check |
| Long Tamil text wrapping on narrow (`320px`) cards & header | **PARTIALLY VERIFIED** | Hardened with `truncate`, `min-w-0`, `flex-wrap`, `break-words`; live screenshot check pending |

---

## 3. Accessibility Audit (Target: WCAG 2.2 AA)

*Not claiming full WCAG 2.2 AA certification without screen-reader/live browser testing.*

| Criterion | Status | Finding / Fix |
|---|---|---|
| Touch targets (`>= 44×44px`) | **PASS** | Fixed 4 undersized targets: `Header` lang toggle (`42→44px`), `FollowUpPanel` chips (`38→44px`), `SchemeCard` portal icon (`min-w-[44px]`), `SchemeDetailModal` close button (`40→44px`). |
| Reduced motion (`prefers-reduced-motion: reduce`) | **PASS** | Added `@media (prefers-reduced-motion: reduce)` in `src/index.css` disabling animations/smooth scroll. |
| Modal focus management & Escape close | **PASS** | Added `useRef` focus-on-open + focus restoration on close in `SchemeDetailModal.jsx`; Escape handler preserved. |
| Form labels & validation semantics | **PASS** | Added `sr-only` `<label>`, `aria-invalid`, and `aria-describedby` on age input; `role="progressbar"` with `aria-valuenow/min/max`; `aria-pressed` on Gender & Income buttons. |
| Keyboard focus visibility | **PASS** | Added global `:focus-visible` outline (`#0f5c5c`, `2px`, offset `2px`). |
| Follow-up question groups & status announcements | **PASS** | Added `role="group" aria-labelledby` per follow-up; `role="status" aria-live="polite"` on results summary; `aria-expanded` on ineligible accordion. |
| Dynamic bilingual language toggle label | **PASS** | Updated `Header` toggle `aria-label` to announce English/Tamil appropriately. |
| Screen-reader manual testing (NVDA / TalkBack / VoiceOver) | **NOT TESTED** | Requires real device / assistive tech testing. |
| Automated contrast/axe browser scan | **NOT TESTED** | Chrome remote debugging unavailable. |

---

## 4. Functional Regression Results

| Feature / Scenario | Status | Notes |
|---|---|---|
| English / Tamil key parity & Unicode | **PASS** | Automated check passed |
| 4-step wizard (`age`, `gender`, `occupations`, `income`) | **PASS** | Code audit + validation preserved |
| 3-state matching (`likely_eligible`, `more_info_required`, `appears_ineligible`) | **PASS** | Automated test passed |
| No premature `likely_eligible` without follow-ups | **PASS** | Automated test passed |
| CMCHIS conflicting-source guard (`more_info_required`) | **PASS** | Automated test passed |
| Vetri Laptop excludes Class 12 school students | **PASS** | Automated test passed |
| MUDRA Tarun Plus requires prior repaid Tarun loan | **PASS** | Automated test passed |
| Farmer PM-KISAN & Homemaker KMUT scenarios | **PASS** | Automated tests passed |
| Document checklist & `localStorage` persistence | **PARTIALLY VERIFIED** | Logic preserved untouched; live refresh test pending browser |
| Official portal links & CAN / e-Sevai tip | **PARTIALLY VERIFIED** | Verified intact in JSX & `schemes.json`; live click test pending browser |

---

## 5. Browser Console & Performance Observations

- **Console errors / React warnings / network requests:** **NOT TESTED** (Chrome remote debugging unavailable).
- **Production build (`npm run build`):** **PASS** in `2.44s` (`vite v6.4.6`).
  - `dist/index.html` — `1.36 kB` (`gzip: 0.65 kB`)
  - `dist/assets/index-eEbl_Muq.css` — `31.45 kB` (`gzip: 6.69 kB`)
  - `dist/assets/index-CG7D_JSH.js` — `368.67 kB` (`gzip: 102.04 kB`)
- **Screenshots:** None captured (live browser unavailable).

---

## 6. Issues Discovered & Fixes Implemented

| Priority | File | Issue Found | Fix Applied |
|---|---|---|---|
| High (a11y/mobile) | `Header.jsx` | Lang toggle `min-h-[42px]`, potential `320px` overflow with long Tamil tagline, static `aria-label` | Bumped to `min-h-[44px] min-w-[44px] shrink-0`, added `min-w-0 truncate`, dynamic bilingual `aria-label` |
| High (a11y/mobile) | `FollowUpPanel.jsx` | Option chips `min-h-[38px]` (<44px), missing group semantics | Bumped to `min-h-[44px]`, added `role="group" aria-labelledby` & `break-words` |
| High (a11y) | `SchemeDetailModal.jsx` | Close button `40×40px`, no focus move on open or focus restore on close | Bumped to `h-11 w-11` (`44×44px`), added `closeBtnRef` focus-on-open & restore-on-close, `break-words` title |
| High (a11y) | `StepWizard.jsx` | Age input lacked `<label>`, `aria-invalid`, `aria-describedby`; missing progressbar ARIA & `aria-pressed` on Gender/Income | Added `sr-only` label, `aria-invalid`, `aria-describedby`, `role="progressbar"`, `aria-pressed` |
| Medium (a11y) | `src/index.css` | Missing `prefers-reduced-motion: reduce`, global `:focus-visible`, and `overflow-x: clip` safeguard | Added all three cleanly |
| Medium (mobile) | `SchemeCard.jsx` | Portal icon link width potentially `<44px`; long Tamil title wrap | Added `min-w-[44px] shrink-0`, `flex-wrap` badge row, `break-words` title |
| Low (a11y) | `App.jsx` | Missing `aria-live` on match count and `aria-expanded` on accordion | Added `role="status" aria-live="polite"` and `aria-expanded={showOtherSchemes}` |

---

## 7. Known Limitations

1. **Live Chrome / real-device QA not completed** in this environment (`DevToolsActivePort` missing). Complete a quick visual pass on Android/iOS or Chrome DevTools (`320×568` and `390×844`) in both English and Tamil before merging.
2. **Screen-reader testing** (TalkBack / VoiceOver) and **automated axe contrast scan** remain manual follow-ups.
3. **No deployment performed** — `main` and `https://nalama-ai.vercel.app/` remain untouched.
