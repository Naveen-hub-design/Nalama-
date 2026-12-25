# Nalam AI — Milestone 6: Expanded Welfare Scheme Coverage & Official Evidence Audit Report

**Date:** `2026-12-26`  
**Branch:** `main` (single-branch workflow preserved; no new branch created)  
**Starting Commit:** `0e8a741` (`fix Android PDF export and native back navigation`)  
**Git Actions:** **NOT committed, NOT pushed, NOT deployed** (awaiting review).

---

## 1. Summary Counts (Post Official-Evidence Audit)

- **Original schemes preserved:** `10` (unchanged from M1–M5)
- **New official schemes/services added:** **`6`**
- **Total entries in `src/data/schemes.json`:** **`16`**
  - **`verified`:** `12` (7 original + 5 new: Disability Allowance, SC/ST PMS, BC/MBC/DNC PMS, PMAY-U 2.0, Patta Service)
  - **`pending_verification`:** `3` (`vetri-laptop-scheme`, `vetri-veedu-thittam`, **`tn-old-age-pension`** — downgraded pending direct G.O. PDF & asset/income table confirmation)
  - **`conflicting_sources`:** `1` (`cmchis-tn`)
- **Total conditional follow-up checks in `matchingEngine.js`:** **`20`**

---

## 2. M6 Review — Corrections Made & Official Evidence

### 1. Old Age Pension (`tn-old-age-pension`) — Downgraded to `pending_verification`
- **Correction:** Distinguished **IGNOAPS (NSAP Central + TN State matching grant for BPL 60–79 / 80+)** from **TN State Destitute OAP** (60+, no independent income/adult support). Noted ₹1,200/month revision effective **Aug 1, 2023** (July 2023 TN Cabinet decision).
- **Why downgraded:** Direct G.O. number/PDF and unified asset/income disqualification table between IGNOAPS and State OAP could not be confirmed online from one authoritative G.O. document — confirm at Taluk Special Tahsildar (SSS).
- **Evidence URLs:** `https://www.tnesevai.tn.gov.in/Citizen`, `https://www.tn.gov.in` (`last_verified: 2026-12-26`).

### 2. TN Disability Maintenance Allowance (`tn-disability-maintenance-allowance`) — Reconciled to `₹2,000/mo`
- **Correction:** Reconciled old `₹1,500` vs current `₹2,000` using **`G.O. (Ms) No. 4, Welfare of Differently Abled Persons Dept., dt. 15.03.2022`** (enhanced `₹1,500 → ₹2,000/month` via ECS; upheld in 2025–26 policy notes).
- **Category separation (never applied uniformly):**
  - Intellectual Disability: **40%+**
  - Muscular Dystrophy: **40%+**
  - Severely Affected locomotor/physical disabilities (unable to be rehabilitated): **75%+**
  - Parkinson's Disease, Spinal Cord Injury, Multiple Sclerosis & Leprosy-affected: **40%+** (special provisions)
- **UDID:** Explicitly requires valid UDID / National Identity Card; exact tier confirmed by DDAWO.
- **Evidence URL:** `https://scd.tn.gov.in` (`last_verified: 2026-12-26`).

### 3. SC/ST Post-Matric Scholarship (`tn-sc-st-post-matric-scholarship`) — Route & Benefits Separated
- **Correction:** Separated (1) **compulsory non-refundable tuition/academic fee reimbursement** from (2) **course-group maintenance allowance (Groups I–IV, hosteller vs day scholar)**.
- **Application route corrected:** Primary TN student route is **TNSSP / Adi Dravidar & Tribal Welfare Dept. (`tnadw.tn.gov.in`)** via college nodal officer; NSP (`scholarships.gov.in`) is for central tracking/specific components, NOT proof of every TN-specific rule.
- **Income ceiling:** Unified **₹2.50 lakh/year** for SC, SCA, ST, and SCC (TN State Special PMS).
- **Evidence URLs:** `https://tnadw.tn.gov.in`, `https://scholarships.gov.in` (`last_verified: 2026-12-26`).

### 4. BC / MBC / DNC Scholarship (`tn-bc-mbc-dnc-scholarship`) — Sub-Schemes Separated
- **Correction:** Explicitly separated:
  - **(A) Regular Post-Matric Scholarship:** Eligible tuition/exam fee concessions + **₹4,000/year** hostel boarding/lodging allowance (`₹400/mo × 10 mo`).
  - **(B) Premier Central Institutions Scholarship (IIT/IIM/NIT/IIIT/Central Univ):** Actual compulsory fees OR **up to ₹2,00,000/year** (whichever is less), **₹2.50 lakh/yr** parental income cap.
- **First-Graduate Clarification:** Explicitly noted that the **First-Graduate Tuition Fee Concession** is a **SEPARATE Higher Education (DTE/TNEA) scheme**, not bundled inside BC/MBC/DNC scholarships.
- **Evidence URL:** `https://bcmbcmw.tn.gov.in` (`last_verified: 2026-12-26`).

### 5. PMAY-Urban 2.0 (`pmay-u-2-0`) — Verticals & Subsidy Clarified
- **Correction:** Separated **BLC**, **AHP**, and **ISS** verticals, distinguished Central vs TN State/TNUHDB share, and clarified **ISS max ₹1.80L is an interest subsidy on home loans (NOT a guaranteed direct cash grant)**.
  - **BLC:** EWS (`≤₹3L`), own plot — Central up to `₹2.50L` (+ TN State/TNUHDB share)
  - **AHP:** EWS/LIG multi-storey flats via agencies like **TNUHDB** (`tnuhdb.org.in`)
  - **ISS:** EWS (`≤₹3L`), LIG (`₹3L–₹6L`), MIG (`₹6L–₹9L`) — `4%` p.a. on first `₹8L` loan (up to 12 yrs), max **`₹1.80L`** subsidy
- **Evidence URLs:** `https://pmay-urban.gov.in`, `https://tnuhdb.org.in` (`last_verified: 2026-12-26`).

### 6. TN Patta Transfer & Chitta Service (`tn-patta-chitta-eservices`) — Preserved
- Preserved `benefit_type: "administrative_service"` (`Admin Service (Not Cash)` badge). Never shown as a cash grant; separate from financial welfare benefits.
- **Evidence URL:** `https://eservices.tn.gov.in` (`last_verified: 2026-12-26`).

---

## 3. Unresolved Uncertainties
- **OAP (`tn-old-age-pension`):** Direct G.O. number/PDF for the Aug 2023 ₹1,200 revision and exact asset/income disqualification table across IGNOAPS vs State Destitute OAP.
- **SC/ST PMS:** Exact rupee maintenance allowance table per course group (Groups I–IV) for 2026–27 academic year.
- **PMAY-U 2.0 TN Share:** Project-specific TN State / TNUHDB top-up amounts vary by district/project.

---

## 4. Verification & Build Results
- **[PASS]** All 10 original schemes preserved + 6 audited new entries = **16 total**
- **[PASS]** All 13 M1 audit fields, doc `requirement_type`, Tamil Unicode, PDF/WA helpers, deep EN/TA translation parity, zero broken `t.*` paths
- **[PASS]** M1–M6 regressions (3-state guard, CMCHIS conflict guard, Vetri Laptop Class 12 guard, MUDRA Tarun Plus guard, OAP, Disability, SC/ST, BC/MBC/DNC, PMAY-U 2.0, Patta `administrative_service`)
- **[PASS]** `npm run build` (`vite v6.4.6` + `PWA v2.0.0`): **`15.62s`**, precached **`15 entries (496.53 KiB)`** (`dist/assets/index-D94cZxkE.js` `455.61 kB`, gzip `124.00 kB`).
