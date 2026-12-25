# Nalam AI — Milestone 1: Scheme Verification Report

**Date:** `2026-12-25`  
**Branch:** `milestone-1-audit` (checkpoint from `main` @ `ad15166`)  
**Workspace:** `D:\projects\Nalam ai`  
**Production URL (unchanged):** `https://nalama-ai.vercel.app/`  
**Deployment:** **NOT deployed** (per Milestone 1 rules).

---

## 1. Summary of All 10 Scheme Audits

| # | Scheme | Official Department | Status | Applicable Year | Verification Status | Key Official Source / Evidence |
|---|---|---|---|---|---|---|
| 1 | **Kalaignar Magalir Urimai Thogai (KMUT)** | Social Welfare & Women Empowerment / Special Programme Implementation, TN | Active | 2026–27 | `verified` | `https://kmut.tn.gov.in` / `https://www.tnsocialwelfare.tn.gov.in` |
| 2 | **Pudhumai Penn** | Social Welfare & Women Empowerment Dept., TN | Active | 2026–27 | `verified` | `https://penkalvi.tn.gov.in/index.php` |
| 3 | **Tamil Pudhalvan** | Social Welfare & Women Empowerment Dept., TN | Active | 2026–27 | `verified` | `https://www.tnsocialwelfare.tn.gov.in` |
| 4 | **Naan Mudhalvan** | Tamil Nadu Skill Development Corporation (TNSDC) | Active | 2026–27 | `verified` | `https://naanmudhalvan.tn.gov.in` |
| 5 | **Vetri Laptop Scheme** | Higher Education Dept. / ELCOT, TN | Phased rollout | 2026–27 | `pending_verification` | `https://elcot.in` / `https://www.tn.gov.in` |
| 6 | **CMCHIS** | Health & Family Welfare Dept. / TNHSP, TN | Active | 2026–27 | `conflicting_sources` | `https://www.cmchistn.com` |
| 7 | **Vetri Magalir Goat Rearing Scheme (VMGRS)** | Animal Husbandry Dept., TN | Active | 2026–27 | `verified` | `https://tnahschemes.tn.gov.in` |
| 8 | **Vetri Veedu Thittam** | Rural Development & Panchayat Raj Dept., TN | Pending G.O. confirmation | 2026–27 | `pending_verification` | `https://tnrd.tn.gov.in/` |
| 9 | **PM-KISAN Samman Nidhi** | Ministry of Agriculture & Farmers Welfare, GoI | Active | 2026–27 | `verified` | `https://pmkisan.gov.in` |
| 10 | **PMMY — MUDRA Loan** | Dept. of Financial Services, Ministry of Finance, GoI | Active | 2026–27 | `verified` | `https://www.jansamarth.in` / `https://financialservices.gov.in` |

---

## 2. Corrected Eligibility Rules (Key Changes)

1. **KMUT:** Updated portal to `https://kmut.tn.gov.in`. Added official exclusions: income > ₹2.5L or tax payers, wetland > 5 acres / dryland > 10 acres, domestic electricity > 3,600 units/year, personal 4-wheelers, regular govt/PSU/bank employees, elected representatives (except panchayat ward members), and overlapping social security pensions. Added `other` (transgender woman) support and follow-up check `kmut_exclusions`.
2. **Pudhumai Penn:** Added continuous Classes 6–12 **TN Govt / Govt-Aided (Tamil medium)** school requirement and regular (non-distance) course check (`school_history_6_12`, `course_mode`). Removed `needs_can` mandatory assumption on Community Certificate.
3. **Tamil Pudhalvan:** Aligned corresponding Classes 6–12 **TN Govt / Govt-Aided (Tamil medium)** school history and regular course checks; excluded distance/Open University courses.
4. **Naan Mudhalvan:** Clearly distinguished **free skill-development / career guidance (non-cash)** from the **conditional UPSC Prelims / AICSCC scholarship (₹7,500/month)** requiring a screening test and graduation.
5. **Vetri Laptop Scheme (2026–27):**
   - **Removed** unsupported Class 12 school-student eligibility and unsupported income cap.
   - Corrected target cohort: **1st & 2nd year UG/Diploma** in TN Govt / Govt-Aided colleges (plus missed 3rd/4th yr professional-course students).
   - Corrected process: **no open citizen self-apply portal**; routed via college Nodal Officer / UMIS (ELCOT helpline `1800 5999 000`).
   - Marked `pending_verification` pending final 2026–27 phase-wise G.O.
6. **CMCHIS:**
   - **Flagged conflicting thresholds (`conflicting_sources`):** legacy ₹72,000 → **G.O. (Ms) No. 560 (Dec 16, 2021) ₹1.20 lakh** → **later reported ₹2.50 lakh income ceiling & up to ₹25 lakh cover via Corpus Fund**.
   - Engine intentionally holds CMCHIS in **`more_info_required`** rather than falsely promising eligibility.
7. **Vetri Magalir Goat Rearing (VMGRS):** Updated portal to `https://tnahschemes.tn.gov.in`. Added official benefit details (**5 goats/sheep at 100% subsidy, 2-yr insurance, ₹2,500 feed/transport, ₹2,000 1-yr incentive**), rural Village Panchayat residency, landless / no-major-livestock restrictions, no prior goat-scheme benefit, and 30% SC/ST reservation.
8. **Vetri Veedu Thittam (2026–27):** Updated portal to `https://tnrd.tn.gov.in/` and benefit (**₹5 lakh/house**, ~70,000 target). Corrected process: **no open online portal** — identified via Village Panchayat / BDO local surveys. Warned against unofficial third-party sites. Marked `pending_verification`.
9. **PM-KISAN:** Added full higher-economic-status exclusion list (institutional landholders, income tax payers, regular govt/PSU employees except MTS/Class IV/Group D, pensioners ≥ ₹10,000/mo except MTS/Group D, constitutional/political post holders, registered practicing professionals) and mandatory e-KYC.
10. **PMMY — MUDRA:** Updated maximum loan limit from **₹10 lakh → ₹20 lakh** across **Shishu (≤₹50k), Kishore (₹50k–₹5L), Tarun (₹5L–₹10L), and Tarun Plus (₹10L–₹20L)**. Added strict rule that Tarun Plus requires a **previously availed & repaid Tarun loan**, plus lender assessment disclaimer.

---

## 3. Unresolved Questions (Flagged in UI)

- **CMCHIS:** Which exact G.O. date and operational cutoff is currently enforced at each district enrollment center for families earning between **₹1.20 lakh and ₹2.50 lakh**?
- **Vetri Laptop Scheme (2026–27):** Exact district/college-wise phase rollout schedule and eligibility of specific aided/professional cohorts for the 2026–27 academic cycle.
- **Vetri Veedu Thittam (2026–27):** Final published G.O. clauses covering exact income ceiling, prior-housing-assistance cooldown period, and land-patta exceptions.

---

## 4. Files Modified / Added

- `src/data/schemes.json` — Full 13-field audit metadata, corrected rules, exclusions, application process, `verification_status`, `evidence_url`, `requirement_type` on documents, and `follow_up_ids`.
- `src/utils/matchingEngine.js` — Upgraded to **3-state engine** (`likely_eligible`, `more_info_required`, `appears_ineligible`) with `FOLLOW_UP_QUESTIONS` (14 conditional checks). Never outputs definitive approval.
- `src/data/translations.js` — Added full bilingual (`en`/`ta`) keys for 3 states, verification badges, follow-up panel, exclusions, department, process, document types, and privacy reminders.
- `src/components/FollowUpPanel.jsx` — *New* minimal panel rendering conditional follow-up questions only when relevant.
- `src/components/SchemeCard.jsx` — Added verification badges (`Verified Govt Info`, `Pending Verification`, `Conflicting Sources`), `last_verified` date, preliminary state badge, warning box, and direct portal icon link.
- `src/components/SchemeDetailModal.jsx` — Added department, exclusions, application process, `Mandatory` / `Conditional` / `Confirm w/ Dept` doc badges, evidence link, and privacy reminder.
- `src/App.jsx` — Integrated `followUps` state and 3-section results view while preserving the exact 4-step initial onboarding flow and `localStorage` checklist persistence.
- `reports/milestone-1-scheme-verification.md` — This report.

---

## 5. Tests Performed & Results

- **[PASS]** JSON schema validation (all 10 schemes, all 13 audit fields, bilingual strings, valid `verification_status` & `requirement_type`, valid `follow_up_ids`).
- **[PASS]** Deep recursive translation key parity (`en` vs `ta`).
- **[PASS]** No premature `likely_eligible` classification without answering conditional follow-ups.
- **[PASS]** Student scenario (`20F College, ₹1L–₹2.5L` with follow-ups): `pudhumai-penn`, `naan-mudhalvan`, `vetri-laptop-scheme` → `likely_eligible`; `cmchis-tn` held in `more_info_required`.
- **[PASS]** Vetri Laptop excludes Class 12 school students.
- **[PASS]** Farmer scenario: PM-KISAN accepts recorded land with no exclusions; rejects when tax/govt exclusion applies.
- **[PASS]** Homemaker scenario (`35F, <₹1L` rural): `kalaignar-magalir-urimai-thogai`, `vetri-magalir-goat-rearing`, `vetri-veedu-thittam` → `likely_eligible`.
- **[PASS]** Business scenario: MUDRA Tarun Plus (`₹10L–₹20L`) allows repaid Tarun, rejects without prior repaid Tarun.
- **[PASS]** Tamil Pudhalvan excludes distance/Open University education.
- **[PASS]** All 10 scheme regression checks completed.
- **[PASS]** `npm run build` (`vite build`) passed in `2.63s` (`dist/assets/index-CDoGzCTv.js` `367.77 kB`, gzip `101.74 kB`; CSS `31.43 kB`, gzip `6.55 kB`).
- **[SKIPPED / Manual Required]** Automated Chrome `/browser` mobile viewport UI test remains unavailable because Chrome remote debugging (`DevToolsActivePort`) is disabled in this environment.

---

## 6. Remaining Risks & Recommendations

1. **Dynamic G.O. Updates:** Three schemes (`vetri-laptop-scheme`, `vetri-veedu-thittam`, `cmchis-tn`) require periodic manual checks against official `tn.gov.in` G.O. releases before removing warning badges.
2. **No Automated Visual QA Yet:** Verify the updated `FollowUpPanel`, 3-state cards, and Tamil text wrapping on a real phone or Android Studio emulator (and run `npm run build:mobile` when ready to sync to `android/`).
3. **Production Deployment Held:** `https://nalama-ai.vercel.app/` still serves the pre-Milestone 1 commit (`ad15166`). Merge `milestone-1-audit` → `main` only after your review.
