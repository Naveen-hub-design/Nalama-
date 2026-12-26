# Nalam AI — Milestone 10, Batch 1 Implementation Report
## Verification Metadata & Automated Scheme Validation

**Date:** `2026-12-26`
**Branch:** `main` (HEAD commit: `41fe188`)
**Git / Deployment Actions:** **NOT committed, NOT pushed, NOT deployed, no Capacitor sync, no Android APK built.**

---

## 1. Changes Made
1. **Added consistent `verification_meta` object to all 19 entries** in `src/data/schemes.json` without removing, altering, or duplicating existing audit fields (`last_verified`, `verification_status`, `verification_note`, `source_url`, `evidence_url`).
2. **Corrected `pmfby-crop-insurance` `benefit_type`** from `"health_insurance"` to `"crop_insurance"`.
3. **Created zero-dependency automated validator** `scripts/verify-schemes.mjs` exporting `validateSchemes()` for reusable unit testing and CLI validation.

---

## 2. Metadata Schema (`verification_meta`)

To avoid duplicating the existing top-level `last_verified` field (which could cause drift), `verification_meta` treats top-level `last_verified` as the single source of truth for the last check date.

| Field | Type / Values | Purpose |
|---|---|---|
| `source_tier` | `tier_1_central` \| `tier_2_state_dept` \| `tier_3_official_portal` | Classifies authority level of primary source |
| `review_frequency` | `monthly` \| `seasonal` \| `semi_annual` \| `annual` | Sets review cadence based on volatility |
| `next_review_at` | `YYYY-MM-DD` | Scheduled next review date (derived from `last_verified` + cadence) |
| `verification_method` | `string` (`"manual_official_source_review"`) | Documents how the entry was checked |
| `url_check` | `{ source_url_status, evidence_url_status, last_checked_at }` | Prepared for Batch 2 link checks (`"unchecked"` / `null` until run) |
| `field_verification` | `{ benefit_amount, eligibility_rules, exclusions, required_documents, application_url }` | Field-level verification status (`verified` / `pending_verification` / `conflicting_sources`) |
| `evidence_references[]` | `{ label, url, type, published_or_revised, accessed_on }` | Distinguishes official publication date (`null` when unknown) from reviewer access date |
| `open_questions[]` | `string[]` | Tracks unresolved evidence items |
| `review_notes` | `string` | Short audit trail note |

---

## 3. PMFBY Benefit-Type Correction & Compatibility
- **Search across `src/`:** Only `HomePage.jsx` (`benefit_type !== 'administrative_service'` / `=== 'administrative_service'`) and `SchemeCard.jsx` (`=== 'administrative_service'`) consume `benefit_type`.
- **No UI or translation changes required:** No component switches on `"health_insurance"`, so changing `pmfby-crop-insurance` to `"crop_insurance"` is 100% backward-compatible.
- **Unchanged:** PMFBY eligibility rules, premium rates (`2%` Kharif / `1.5%` Rabi / `5%` Commercial), benefit text, and `verification_status: "verified"` remain untouched.

---

## 4. Validation Script (`scripts/verify-schemes.mjs`)
- Read-only, deterministic, zero external dependencies, no network calls.
- Validates: unique IDs (expected `19`), required fields, `benefit_type`, `verification_status`, ISO dates, `next_review_at >= last_verified`, `review_frequency`, `source_tier`, `url_check`, `field_verification` conflict propagation, `evidence_references`, malformed URLs, and official-domain allowlist.
- Distinguishes **errors** (non-zero exit code) from **warnings** (informational).
- **Actual run output:** `19` entries (`18` schemes + `1` admin service), `15 verified`, `3 pending_verification`, `1 conflicting_sources`, `0` overdue reviews, **`0` errors**, **`1` warning**:
  - `[WARN] tn-sc-st-post-matric-scholarship (source_url): Points to NSP (scholarships.gov.in); verify whether TNSSP/TNADW should be primary application URL in Batch 2`

---

## 5. Tests Executed & Results
- **`node scripts/verify-schemes.mjs`:** **PASS** (`0` errors, `1` warning)
- **M10 Batch 1 Test Suite (`test_m10_batch1.mjs`):** **10/10 PASS**
  - Consistent metadata on all 19 entries, unique IDs matching `HEAD`, invalid dates caught, invalid review schedules caught, unknown statuses caught, missing evidence warning + conflict propagation error, invalid `benefit_type` caught, PMFBY `crop_insurance`, 100% unchanged eligibility rules/statuses/documents/benefits vs `HEAD`, EN/TA translation parity.
- **M9 Audit Correction Suite (`test_m9_audit.mjs`):** **11/11 PASS**
- **`npm run build`:** **PASS** in `2.36s` (`PWA v2.0.0`, precached `15 entries (594.75 KiB)`, `dist/assets/index-BqCXYOLp.js` `546.39 kB` / gzip `141.60 kB`).
- **`git diff --check`:** **PASS** (zero whitespace errors).

---

## 6. Files Changed / Created
- **Modified:** `src/data/schemes.json` (`+858 / -58`, additive `verification_meta` + PMFBY `benefit_type`)
- **Created:** `scripts/verify-schemes.mjs`
- **Created:** `milestone-10-batch-1-implementation-report.md`
- **Already untracked from M10 Phase 2:** `milestone-10-scheme-verification-proposal.md`
- **Untouched:** Homepage, all React components, `src/utils/matchingEngine.js`, `src/data/translations.js`, `package.json`, `android/`.

---

## 7. Remaining Gaps & Known Limitations
- **4 urgent G.O. gaps unchanged (by design):** `cmchis-tn` (`₹1.20L` vs `₹2.50L`), `tn-old-age-pension` (direct G.O. PDF & asset table), `vetri-laptop-scheme` (final 2026–27 phase G.O.), `vetri-veedu-thittam` (direct G.O. separating from *Kalaignarin Kanavu Illam*).
- **Route warning:** `tn-sc-st-post-matric-scholarship` `source_url` still points to NSP (`scholarships.gov.in`).
- **Age-limit note:** `tn-unemployment-assistance` needs direct check on `tnvelaivaaippu.gov.in` regarding BC/MBC max age `45`.
- **Bundle advisory:** Adding `verification_meta` increased the uncompressed JS chunk from `530.13 kB` (`139.20 kB` gzip) to `546.39 kB` (`141.60 kB` gzip); consider stripping internal-only verification metadata from the production bundle in a later optimization pass if needed.

---

## 8. Recommended Batch 2 Work
1. Create `scripts/check-scheme-urls.mjs` (manual opt-in HTTP health checker distinguishing `ok`, `redirect`, `timeout`, `broken`).
2. Generate `reports/scheme-verification-status.md` automatically from `schemes.json` + link-check results.
3. Verify and upgrade root-domain URLs (including `tn-sc-st-post-matric-scholarship` primary TN portal link).
