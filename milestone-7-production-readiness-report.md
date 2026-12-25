# Nalam AI — Milestone 7: Production Readiness & Release Validation Report

**Date:** `2026-12-26`  
**Branch:** `main` (single-branch workflow preserved; no branches created)  
**Starting Commit (M6):** `4d199bd` (`feat: expand welfare scheme coverage with verified benefits`)  
**Production URL (unchanged):** `https://nalama-ai.vercel.app/`  
**Git Actions:** **NOT committed, NOT pushed, NOT deployed** (awaiting review).

---

## 1. Executive Summary
Nalam AI (16 bilingual Tamil & English schemes/services, 3-state preliminary matching engine, 20 conditional follow-ups, offline PWA, A4 PDF PrintManager bridge, WhatsApp sharing, and Capacitor Android APK) passed **`14/14`** automated production-readiness tests, **`0` runtime dependency vulnerabilities**, a clean **`npm run build`** (`3.07s`), a clean **`npx cap sync android`** (`0.122s`), a clean **`gradlew assembleDebug`** (`21s`), and clean install/launch with **zero ADB errors** on connected Android device `1362389133001AM`.

**Final Release-Readiness Assessment:** **`READY WITH DOCUMENTED LIMITATIONS`**

---

## 2. Git Pre-Flight Results
- Branch: **`main`** (`PASS`)
- Working tree before M7: **Clean** (`PASS`)
- Latest commit: **`4d199bd`** — M6 committed (`PASS`)
- All 6 prior milestone reports (`M1`–`M6`) confirmed present (`PASS`)
- Connected Android phone: **`1362389133001AM`** (`device`)

---

## 3. Project Structure Inspected
- `src/data/schemes.json`, `src/data/translations.js`
- `src/utils/matchingEngine.js`, `src/utils/pdfGenerator.js`, `src/utils/shareUtils.js`
- `src/App.jsx`, `src/main.jsx`, `src/index.css`
- `src/components/Header.jsx`, `StepWizard.jsx`, `FollowUpPanel.jsx`, `SchemeCard.jsx`, `SchemeDetailModal.jsx`, `PwaStatusBar.jsx`, `ErrorBoundary.jsx`
- `vite.config.js`, `index.html`, `capacitor.config.json`, `public/manifest.webmanifest`, `public/icons/*`
- `android/app/build.gradle`, `android/app/src/main/AndroidManifest.xml`, `android/app/src/main/java/com/nalamai/app/MainActivity.java`
- All 6 previous milestone reports (`M1`–`M6`).

---

## 4. Scheme Data Audit Results (`src/data/schemes.json`)
| Check | Status | Method |
|---|---|---|
| 16 unique scheme IDs (10 original + 6 M6) | **PASS** | Automated test |
| All 13 audit fields, HTTPS URLs, valid statuses & doc types | **PASS** | Automated test |
| All `follow_up_ids` point to existing `FOLLOW_UP_QUESTIONS` | **PASS** | Automated test |
| OAP (`tn-old-age-pension`) kept `pending_verification`, IGNOAPS vs State OAP distinguished | **PASS** / **NEEDS OFFICIAL VERIFICATION** | Automated + M6 audit |
| Disability Maintenance preserves `G.O. Ms No. 4` (`₹2,000/mo`) & category-specific thresholds | **PASS** | Automated + M6 audit |
| SC/ST PMS separates fee reimbursement vs maintenance allowance & uses `tnadw.tn.gov.in` | **PASS** | Automated + M6 audit |
| BC/MBC/DNC PMS separates regular (`₹4,000/yr` hostel) vs premier inst. (`₹2L/yr`) & First-Graduate | **PASS** | Automated + M6 audit |
| PMAY-U 2.0 separates BLC/AHP/ISS & clarifies ISS `₹1.80L` is NOT a direct cash grant | **PASS** | Automated + M6 audit |
| Patta Service kept `administrative_service` (NOT cash) | **PASS** | Automated test |
| `cmchis-tn` kept `conflicting_sources`, `vetri-laptop-scheme` & `vetri-veedu-thittam` kept `pending_verification` | **PASS** / **NEEDS OFFICIAL VERIFICATION** | Automated + M6 audit |

---

## 5. Matching Engine Test Results
- Three-state model (`likely_eligible`, `more_info_required`, `appears_ineligible`): **PASS** (automated)
- Age boundaries (`OAP 59 vs 60`, `KMUT 20 vs 21`): **PASS** (automated)
- Income boundaries (`SC/ST ≤ ₹2.5L` pass vs `₹2.5L–₹5L` fail): **PASS** (automated)
- Gender-specific (`Pudhumai Penn` vs `Tamil Pudhalvan`): **PASS** (automated)
- Empty profile never yields `likely_eligible`: **PASS** (automated)
- Initial 4 inputs alone never yield premature `likely_eligible`: **PASS** (automated)
- Unknown follow-up ID handled gracefully: **PASS** (automated)
- CMCHIS conflicting-source guard stays `more_info_required`: **PASS** (automated)

---

## 6. Full Application QA Results
- Static inspection of all 7 components & `ErrorBoundary`: **PASS**
- Interactive browser walkthrough / Lighthouse audit: **NOT TESTED** (Chrome remote debugging unavailable in this environment)

---

## 7. English & Tamil Translation Audit
- Deep recursive `en`/`ta` key parity: **PASS** (automated)
- Static `t.*` path audit across all 7 components (zero `t.pwa.share` regressions, zero undefined paths): **PASS** (automated)
- Tamil Unicode (`U+0B80–U+0BFF`) across all 16 schemes, documents & 20 follow-ups: **PASS** (automated)
- Tamil rendering inside PDF HTML (`Noto Sans Tamil`) & WhatsApp share text: **PASS** (automated)

---

## 8. Android Build Results
- `capacitor.config.json`: `appId: "com.nalamai.app"`, `webDir: "dist"` (**PASS**)
- `android/app/src/main/AndroidManifest.xml`: portrait lock, `adjustResize`, minimal `INTERNET` permission only (**PASS**)
- `MainActivity.java`: Native `NalamAndroidPdf` `PrintManager` (`ISO_A4`) bridge + `EdgeToEdge` preserved (**PASS**)
- `@capacitor/app@9.0.3` native Back button handler preserved (**PASS**)
- `npx cap sync android`: **PASS** (`0.122s`)
- `.\gradlew.bat assembleDebug --no-daemon`: **PASS** (`BUILD SUCCESSFUL in 21s`, 90 tasks)
- **APK:** `D:\projects\Nalam ai\android\app\build\outputs\apk\debug\app-debug.apk`
  - Size: **`4,954,903 bytes` (`4.73 MB`)**
  - `applicationId`: **`com.nalamai.app`**
  - `versionName` / `versionCode`: **`1.0.0` / `1`**
  - `minSdkVersionForDexing`: **`26`**
  - `variantName`: **`debug`**

---

## 9. Physical Android Device Testing (`1362389133001AM`)
- `adb install -r app-debug.apk`: **PASS** (`Success`)
- Launch `com.nalamai.app/.MainActivity`: **PASS**
- Fresh ADB logcat (`NalamNative`, `Capacitor/Console`, `TypeError`, `whatsappBtn`, `FATAL EXCEPTION`): **PASS** (0 errors)
- Full manual UI tap-through (PDF Save-as-PDF sheet, Back steps, WhatsApp intent, offline toggle, checklist refresh): **NOT TESTED** interactively in this automated run (requires manual user tap on phone).

---

## 10. PWA & Offline Audit
- `dist/manifest.webmanifest` (`0.59 kB`): valid standalone manifest, `#0F5C5C`, `#FAF9F6`, `192`, `512`, `512 maskable` (**PASS**)
- `dist/sw.js` & `dist/workbox-cc9187f6.js`: `precacheAndRoute` (`15 entries`, **`496.53 KiB`**), `cleanupOutdatedCaches`, offline fallback, zero govt portal caching (**PASS**)
- Live browser offline refresh test: **NOT TESTED** (Chrome remote debugging unavailable)

---

## 11. Security & Privacy Findings
- Static scan (`dangerouslySetInnerHTML`, `innerHTML`, `eval`, `new Function`, hardcoded API keys/secrets): **PASS** (0 findings)
- XSS escaping (`escapeHtml`) on generated PDF HTML: **PASS** (automated)
- Privacy: WhatsApp links exclude age/gender/occupation/income; checklist progress is opt-in only; `localStorage` stores only `nalam_ai_lang` and `nalam_ai_docs_v1`; zero analytics/tracking (**PASS**)
- Android permissions: `INTERNET` only (**PASS**)

---

## 12. Dependency Audit (`npm audit`)
- **Production runtime (`npm audit --omit=dev`):** **PASS — `0 vulnerabilities`**
- **Full audit (incl. devDependencies):** **`4 moderate`**, **`0 high`**, **`0 critical`**
  - All 4 moderate advisories are build-time only inside `vite-plugin-pwa` → `workbox-build` → `glob` / `minimatch` (not included in the shipped client bundle). `npm audit fix --force` was intentionally **not** run because it downgrades to breaking `vite-plugin-pwa@1.1.0`.

---

## 13. Performance Findings
- `dist/assets/index-D94cZxkE.js`: `455.61 kB` (**`124.00 kB` gzip**)
- `dist/assets/index-B4hCZTCj.css`: `33.31 kB` (**`7.00 kB` gzip**)
- `dist/assets/workbox-window.prod.es5-BBnX5xw4.js`: `5.75 kB` (**`2.36 kB` gzip**)
- Total PWA precache: **`496.53 KiB`** across 15 entries — lightweight and fast for mobile networks.
- Lighthouse score: **NOT TESTED** (tool unavailable in environment).

---

## 14. Accessibility Findings
- `>= 44×44px` touch targets, `prefers-reduced-motion: reduce`, global `:focus-visible`, modal focus-on-open/restore-on-close, `sr-only` labels, `aria-invalid`/`aria-describedby`, `role="progressbar"`, `role="status" aria-live="polite"`, `aria-expanded`, `ErrorBoundary`: **PASS** (static audit preserved from M2)
- Live screen-reader (TalkBack / VoiceOver) & automated axe contrast scan: **NOT TESTED**

---

## 15. Fixes Made & Files Modified
- **Defects discovered requiring code edits:** **None** (all 14/14 automated audits, builds, and device install/launch passed with zero runtime errors).
- **Files created:** `milestone-7-production-readiness-report.md`
- **Source files modified:** **None**

---

## 16. Automated Test Totals & Build Output
- Automated M7 suite: **`14 passed, 0 failed`**
- `npm run build` (`vite v6.4.6` + `PWA v2.0.0`): **PASS** (`3.07s`, `15 entries / 496.53 KiB`)
- `npx cap sync android`: **PASS** (`0.122s`)
- `.\gradlew.bat assembleDebug --no-daemon`: **PASS** (`21s`, 90 tasks)

---

## 17. Known Limitations & Unresolved Risks
1. **3 schemes need periodic official G.O. checks:** `cmchis-tn` (`conflicting_sources`), `vetri-laptop-scheme` (`pending_verification`), `vetri-veedu-thittam` (`pending_verification`), plus `tn-old-age-pension` (`pending_verification`).
2. **Manual device & browser QA recommended before public launch:** Complete one quick manual tap-through on `1362389133001AM` (PDF Save-as-PDF in EN & TA, Back steps, WhatsApp intent, offline checklist refresh).
3. **Play Store release requires a signed release keystore** (current APK is `debug`-signed for testing/sideloading).
4. **iOS Xcode build** requires macOS / cloud CI macOS runner (`npx cap sync ios && npx cap open ios`).
5. **Dev-only npm audit advisories:** 4 moderate build-time advisories inside `vite-plugin-pwa`/`workbox-build` (`0` runtime vulnerabilities).

---

## 18. Final Release-Readiness Assessment
**`READY WITH DOCUMENTED LIMITATIONS`**

Safe for internal testing, community preview, and web/PWA release after a quick manual phone walkthrough of the newly added M6 schemes & PDF print sheet. Do **not** submit the `debug` APK to Google Play; generate a properly signed release `.aab` when ready.
