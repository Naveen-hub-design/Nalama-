# Nalam AI — Milestone 10, Batch 1 Final Independent Audit Report

**Audit Date:** `2026-12-26`
**Project Path:** `D:\projects\Nalam ai`
**Branch:** `main` (baseline commit: `41fe188`)
**Audit Mode:** **Strict Read-Only** — zero code, schema, validator, translation, or data files modified.

---

## 1. Overall Assessment

**Status: `APPROVED` (with non-blocking hardening recommendations for Batch 2)**

M10 Batch 1 delivers exactly what was scoped:
- Consistent additive `verification_meta` across all **19** catalogue entries.
- Clean, backward-compatible `pmfby-crop-insurance` `benefit_type` fix (`"health_insurance"` → `"crop_insurance"`).
- Deterministic, zero-dependency, read-only validator (`scripts/verify-schemes.mjs`).
- **Zero regressions** against commit `41fe188`, **`0` validator errors**, **`10/10` M10 Batch 1 tests PASS**, **`11/11` M9 tests PASS**.

No blocking defects or fabricated official evidence were found. The 8 minor/medium hardening items identified below should be addressed in Batch 2.

---

## 2. Review Scheduling Findings

| Check | Result | Concrete Evidence from Actual 19 Entries |
|---|---|---|
| Missing `last_verified` | **PASS** | All 19 entries have valid ISO `YYYY-MM-DD` dates (`10` on `2026-12-25`, `9` on `2026-12-26`). Validator flags missing/invalid dates as **errors**. |
| Missing `next_review_at` | **PASS** | All 19 entries have valid ISO future dates. Validator rejects missing/invalid values as **errors**. |
| Invalid date formats | **PASS** | Calendar-accurate check (`2026-02-30` fails via round-trip `toISOString().slice(0, 10)`). |
| Past / overdue review dates | **PASS** | Computed dynamically against `today`; currently **`0` overdue** (`4` monthly entries due `2027-01-25`/`2027-01-26`, `6` semi-annual + `2` seasonal due `2027-06-25`/`2027-06-26`, `7` annual due `2027-12-25`/`2027-12-26`). Overdue reviews emit **warnings** and never auto-mutate `verification_status`. |
| Future review date ≠ verified | **PASS** | `vetri-laptop-scheme`, `vetri-veedu-thittam`, `tn-old-age-pension` keep `pending_verification`, and `cmchis-tn` keeps `conflicting_sources` despite having future `next_review_at` dates. |
| **Gap — Frequency vs day-gap check** | **MEDIUM** | `validateSchemes()` checks `next_review_at >= last_verified`, but does **not** enforce max/min day windows per `review_frequency` (e.g., `monthly` set 10 years out currently passes with 0 errors). |
| **Gap — Seasonal schedule precision** | **LOW** | `vetri-magalir-goat-rearing` (`2027-06-25`) and `pmfby-crop-insurance` (`2027-06-26`) use `review_frequency: "seasonal"` with `182`-day gaps, matching `semi_annual` rather than explicit pre-Kharif/pre-Rabi windows (May/June and Oct/Nov). |

---

## 3. Evidence Traceability Findings

- **`published_or_revised` vs `accessed_on` separation:** **PASS.** Unknown publication dates are explicitly `null` (`15` of `19` entries), never invented. Only 4 entries with documented dates carry `published_or_revised`:
  - `mudra-loan`: `2024-10-24` (Tarun Plus effective date)
  - `tn-old-age-pension`: `2023-08-01` (Aug 2023 ₹1,200 revision)
  - `tn-disability-maintenance-allowance`: `2022-03-15` (G.O. Ms No. 4)
  - `pmay-u-2-0`: `2024-09-01` (PMAY-U 2.0 ISS loan cutoff)
- **Official source vs application portal distinction:** **PASS** at schema level (`source_url` = application portal, `evidence_url` = evidence/dept URL). Known route exception for `tn-sc-st-post-matric-scholarship` (`source_url` points to NSP `scholarships.gov.in`) is explicitly surfaced as a validator warning.
- **Missing evidence handling:** **PASS.** Empty `evidence_references[]` emits a warning and never marks a scheme verified.
- **Observation — `accessed_on` newer than `last_verified` on 4 entries:** `vetri-laptop-scheme`, `cmchis-tn`, `vetri-veedu-thittam`, and `mudra-loan` record `accessed_on: "2026-12-26"` (the M10 Phase B search lookup date) while top-level `last_verified` remains `"2026-12-25"`. This accurately avoided overwriting `last_verified`, but Batch 2 docs/validator should clarify that `accessed_on` reflects individual source re-check while `last_verified` reflects the full scheme audit date.

---

## 4. Field Verification Findings

- **Supported states:** Currently allows `verified`, `pending_verification`, and `conflicting_sources`.
- **Conflict propagation:** **PASS.** Validator enforces that any `conflicting_sources` field forces top-level `verification_status === "conflicting_sources"`.
- **Gap 1 — Missing `not_applicable` state (LOW):** `tn-patta-chitta-eservices` (`benefit_type: "administrative_service"`) currently has `field_verification.benefit_amount: "verified"` even though it is not a cash benefit. Adding `"not_applicable"` would improve semantic precision.
- **Gap 2 — Partial-verification warning missing (LOW):** `tn-sc-st-post-matric-scholarship` has top-level `verification_status: "verified"` while `field_verification.benefit_amount` is `"pending_verification"` (Group I–IV maintenance allowance slabs unconfirmed). This accurately reflects M6 status, but the validator does not emit an informational warning when a `verified` scheme has any `pending_verification` sub-field.

---

## 5. Validator Robustness Findings (`scripts/verify-schemes.mjs`)

- **Confirmed Strengths:**
  - Deterministic, read-only, zero dependencies, zero network calls.
  - Proper JSON array check, duplicate ID detection, required field checks, calendar-accurate ISO date validation, URL protocol/syntax validation, official-domain allowlist check, clear error vs warning separation, and non-zero exit code on errors.
  - Actual CLI run exited `0` with `0` errors and `1` warning.
- **False Negatives / Hardening Opportunities:**
  1. Does not check that `next_review_at - last_verified` falls within a sensible window for `review_frequency` (`monthly`: ≤45d, `seasonal`/`semi_annual`: ≤200d, `annual`: ≤370d).
  2. Does not check `published_or_revised <= accessed_on` (a future publication date passes silently).
  3. Does not warn when a `verified` scheme has `pending_verification` in `field_verification`.
  4. `tn-sc-st-post-matric-scholarship` NSP warning is hard-coded by ID rather than a reusable policy rule.
  5. Note on `evidence_references[].url` checking: duplicates `scheme.evidence_url` in Batch 1; fine for now, ready to hold multiple G.O. PDFs in Batch 2/4.

---

## 6. PMFBY Compatibility Audit

- **`benefit_type`:** Updated from `"health_insurance"` to `"crop_insurance"`. Matches project `snake_case` naming convention (`direct_financial`, `in_kind_asset`, `health_insurance`, `credit_loan`, `administrative_service`).
- **Consumer scan across `src/`:** Only `HomePage.jsx:124,127` and `SchemeCard.jsx:46` read `benefit_type`, and all three test solely for `'administrative_service'`.
- **Eligibility rules, premium rates, documents, and `verification_status`:** 100% unchanged vs `HEAD`.

---

## 7. Regression Results (vs Committed M9 Baseline `41fe188`)

- **Changed existing fields in `src/data/schemes.json`:** **EXACTLY ONE** — `pmfby-crop-insurance.benefit_type` (`"health_insurance"` → `"crop_insurance"`).
- **Added field:** `verification_meta` on all 19 entries (no other extra keys).
- **Scheme IDs & order:** Exact match (`19/19`).
- **Verification statuses:** Exact match (`15 verified`, `3 pending_verification`, `1 conflicting_sources`).
- **Eligibility rules, benefits, exclusions, required documents, URLs, `last_verified`:** Exact match (`19/19`).
- **Untouched files:** `src/utils/matchingEngine.js`, `src/data/translations.js`, `src/components/HomePage.jsx`, `src/components/SchemeCard.jsx`, `src/components/SchemeDetailModal.jsx`, `src/utils/pdfGenerator.js`, `src/utils/shareUtils.js`, `package.json`, `android/`.
- **Automated runs executed during this audit:**
  - `node scripts/verify-schemes.mjs`: **PASS** (`0` errors, `1` warning)
  - `test_m10_batch1.mjs`: **10/10 PASS**
  - `test_m9_audit.mjs`: **11/11 PASS**

*(Note — pre-existing M1–M9 UI observation, NOT introduced by Batch 1: `SchemeCard.jsx:20`, `SchemeDetailModal.jsx:71`, and `pdfGenerator.js:37` still default missing status via `scheme.verification_status || 'verified'`. Recommend changing that fallback to `'pending_verification'` in a future UI batch.)*

---

## 8. Exact Issues Requiring Correction (None Blocking Commit)

| ID | Severity | Location | Issue |
|---|---|---|---|
| A1 | Medium | `scripts/verify-schemes.mjs` | No day-window validation linking `review_frequency` to `next_review_at - last_verified`. |
| A2 | Low | `scripts/verify-schemes.mjs` | No check that `published_or_revised <= accessed_on`. |
| A3 | Low | `scripts/verify-schemes.mjs` | No informational warning when top-level `verified` contains a `pending_verification` `field_verification` sub-field (e.g., `tn-sc-st-post-matric-scholarship`). |
| A4 | Low | `src/data/schemes.json` (`tn-patta-chitta-eservices`) | `field_verification.benefit_amount` uses `"verified"` instead of `"not_applicable"`. |
| A5 | Low | `src/data/schemes.json` (4 entries) | `evidence_references[0].accessed_on` (`2026-12-26`) is 1 day newer than top-level `last_verified` (`2026-12-25`); document distinction clearly. |
| A6 | Low | `scripts/verify-schemes.mjs` | Hard-coded ID-specific NSP warning for `tn-sc-st-post-matric-scholarship`. |
| A7 | Low | `src/data/schemes.json` (`pmfby-crop-insurance`, `vetri-magalir-goat-rearing`) | `seasonal` review dates are flat `+182` days instead of pre-Kharif/pre-Rabi calendar months. |
| A8 | Low *(pre-existing)* | `SchemeCard.jsx:20`, `SchemeDetailModal.jsx:71`, `pdfGenerator.js:37` | Fallback `scheme.verification_status || 'verified'` should default to `'pending_verification'` in a future UI pass. |

---

## 9. Recommended Corrections in Priority Order (for Batch 2)
1. **A1 & A2:** Add `review_frequency` day-window bounds and `published_or_revised <= accessed_on` checks to `scripts/verify-schemes.mjs`.
2. **A3:** Emit an informational warning when a `verified` scheme has any `pending_verification` sub-field.
3. **A4:** Add `"not_applicable"` to `ALLOWED_FIELD_VERIFICATION_STATUSES` and apply it to `tn-patta-chitta-eservices.verification_meta.field_verification.benefit_amount`.
4. **A5 & A7:** Clarify `accessed_on` vs `last_verified` semantics in docs and align seasonal `next_review_at` dates with actual pre-Kharif/pre-Rabi windows.
5. **A8:** Change pre-existing `|| 'verified'` UI fallbacks to `|| 'pending_verification'` in Batch 3 (UI polish).

---

## 10. Final Approval Status

**`APPROVED` (Ready to commit M10 Batch 1; address A1–A8 in Batch 2/3)**

No files other than this audit report were created or modified. No commit, push, deployment, or Android build was performed.
