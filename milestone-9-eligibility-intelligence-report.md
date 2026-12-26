# Nalam AI — Milestone 9: Eligibility Intelligence & Explanation Report

**Date:** `2026-12-26`
**Branch:** `main` (starting commit `e1719fa` — M8 Batch A committed)
**Git & Deployment Actions:** **NOT committed, NOT pushed, NOT deployed, no Android APK built** (per M9 rules).

---

## 1. Existing Problems Identified in `src/utils/matchingEngine.js`
1. **Missing base profile fields treated as failed (`appears_ineligible`):**
   - Empty `age` (`''`) evaluated `NaN >= min_age` → `false`.
   - Empty `gender` (`''`) evaluated `genders.includes('')` → `false`.
   - Empty `occupations` (`[]`) evaluated `false`.
   - Empty/unknown `income` (`''`) defaulted to `INCOME_ORDER[income] ?? 4` (`above_5l`), falsely disqualifying low-income schemes instead of returning `more_info_required`.
2. **Follow-ups skipped when a base condition failed:** Users did not see full transparency on which follow-up conditions matched or failed.
3. **No synthesized plain-language explanation:** Cards showed isolated bullets without a clear summary explaining matched + failed + missing conditions together.
4. **No explicit separation of `pendingFollowUpIds` vs `answeredFollowUpIds`:** `matchSchemes()` only returned a combined `activeFollowUpIds` array.

---

## 2. Improvements Implemented
- **Strict 3-value base evaluation (`pass` / `fail` / `missing`):** Missing or unknown `age`, `gender`, `occupations`, or `income` now produce `more_info_required` — **never** falsely disqualified or treated as passed.
- **Un-overridable mandatory failures:** Follow-ups are evaluated consistently; a failed mandatory base condition or follow-up always produces `appears_ineligible` regardless of other passed conditions.
- **Deterministic plain-language `summaryExplanation` (`en` / `ta`):** Added `buildSummaryExplanation()` generating citizen-friendly bilingual summaries for all 3 states (`likely_eligible`, `more_info_required`, `appears_ineligible`) plus explicit conflict warnings (`cmchis-tn`).
- **Improved follow-up tracking:** Added `pendingFollowUpIds` and `answeredFollowUpIds` alongside backward-compatible `activeFollowUpIds`.
- **Structured `conditions` output:** Exposed `{ matched, failed, missing }` alongside existing `reasons`, `gaps`, `missingReasons` for full backward compatibility.
- **UI integration (zero redesign):** Added `summaryExplanation` display in `SchemeCard.jsx` and `SchemeDetailModal.jsx` plus explicit preliminary guidance footer (`preliminaryNotice`).

---

## 3. Files Modified & Created
- **Modified:**
  - `src/utils/matchingEngine.js`
  - `src/data/translations.js` (`+explanationLabel`, `+preliminaryNotice` in EN & TA)
  - `src/components/SchemeCard.jsx`
  - `src/components/SchemeDetailModal.jsx`
- **Created:**
  - `milestone-9-eligibility-intelligence-report.md`

---

## 4. English & Tamil Translation Changes
- Added `results.explanationLabel` (`Eligibility Summary` / `தகுதி விளக்கம்`) and `results.preliminaryNotice`.
- Deep EN/TA key parity verified (`PASS`).
- All 19 schemes generate valid English and Tamil Unicode (`U+0B80–U+0BFF`) `summaryExplanation` strings.

---

## 5. Automated Test Results (`9 passed, 0 failed`)
- **[PASS]** All mandatory conditions satisfied → `likely_eligible` + bilingual `summaryExplanation`
- **[PASS]** Failed mandatory condition overrides passed follow-ups → `appears_ineligible`
- **[PASS]** Missing `age` / `gender` / `occupation` / `income` → `more_info_required`
- **[PASS]** Age exact boundaries (`OAP 60`, `KMUT 21`, `Vetri Goat 60`, `MUDRA 65`)
- **[PASS]** Income exact max (`SC/ST 1l_to_2_5l`) & above max (`2_5l_to_5l`)
- **[PASS]** `cmchis-tn` conflicting sources stays `more_info_required` with conflict explanation
- **[PASS]** `matchSchemes` separates `pendingFollowUpIds` vs `answeredFollowUpIds`
- **[PASS]** All 19 entries intact + deep EN/TA parity + Tamil PDF & WhatsApp helpers
- **[PASS]** M8 Batch A (`MRMBS`, `PMFBY`, `TN Unemployment Assistance`) + M1–M8 regressions (`Vetri Laptop` Class 12 guard, `MUDRA Tarun Plus` guard)

---

## 6. Production Build Results
- **[PASS]** `npm run build` (`vite v6.4.6` + `PWA v2.0.0`): **`9.68s`**, precached **`15 entries (578.80 KiB)`** (`dist/assets/index-BX7J4MKT.js` `530.08 kB`, gzip `139.20 kB`; CSS `43.09 kB`, gzip `8.28 kB`).

---

## 7. M9 Final Audit Corrections
1. **`hasFollowUpAnswer()` across all follow-up evaluators (`src/utils/matchingEngine.js`):**
   - Replaced truthy `if (!answer)` checks in all 23 `FOLLOW_UP_QUESTIONS.*.evaluate()` handlers with `if (!hasFollowUpAnswer(answer))` so valid `false`, `true`, `0`, and non-empty strings are treated as answered rather than missing.
   - `undefined`, `null`, empty strings, and whitespace-only strings remain treated as missing.
2. **Disjoint `answeredFollowUpIds` and `pendingFollowUpIds` (`matchSchemes`):**
   - `pendingFollowUpIds` filters to only unanswered IDs (`!hasFollowUpAnswer(followUps?.[qId])`) genuinely needed by `more_info_required` schemes.
   - `answeredFollowUpIds` checks `relevantFollowUpIds` (union of `activeFollowUpIds` and `Object.keys(followUps || {})`) using `hasFollowUpAnswer(followUps?.[qId])`, so valid `false`, `true`, or `0` answers are counted as answered even if they caused a scheme to be classified as `appears_ineligible`.
   - `activeFollowUpIds` behavior is preserved unchanged for backward compatibility.
3. **Whitespace-only age normalization (`evaluateScheme`):**
   - `ageProvided` explicitly rejects empty strings, whitespace-only strings (`isBlankString`), `null`, `undefined`, booleans, and non-numeric values so they evaluate to `more_info_required` instead of `0`.
4. **Focused Regression Verification (`10/10 PASS`):**
   - `[PASS]` 1. Boolean `true` follow-up answer counted as answered.
   - `[PASS]` 2. Boolean `false` follow-up answer counted as answered (not missing).
   - `[PASS]` 3. Missing follow-ups (`undefined`, `null`, `''`, `'   '`) stay pending; numeric `0` counted as answered.
   - `[PASS]` 4. Multiple answered and pending follow-up IDs are accurate and disjoint.
   - `[PASS]` 5. Previously answered questions are not re-requested in `pendingFollowUpIds`.
   - `[PASS]` 6. Whitespace-only age (`'   \t\n '`) treated as missing, never `0`.
   - `[PASS]` 7. Empty, `null`, `undefined`, boolean, and non-numeric (`'abc'`, `NaN`) age treated as missing.
   - `[PASS]` 8. Valid age min/max boundaries (`OAP 59/60`, `KMUT 20/21`, `Vetri Goat 60/61`).
   - `[PASS]` 9. M8 Batch A follow-ups (`MRMBS`, `PMFBY`, `TN Unemployment Assistance`).
   - `[PASS]` 10. All 19 catalogue entries intact (`1` `administrative_service`), deep EN/TA translation parity, `cmchis-tn` conflict guard, `MUDRA Tarun Plus` guard, and Tamil Unicode (`U+0B80–U+0BFF`) `summaryExplanation` checks.

---

## 8. Security, Data Integrity & Remaining Limitations
- No changes made to `src/data/schemes.json` — all 19 entries, official URLs, audit fields, and verification statuses preserved identically.
- No external AI APIs or dependencies introduced; engine remains 100% deterministic and offline-capable.
- Homepage design, navigation, PWA, and Android Back-button handling left untouched.
- Exact `npm test` script does not exist in `package.json` — automated verification runs via Node ESM script.
- Live browser screenshot inspection and physical Android APK rebuild were intentionally **not** run per M9 rules.
