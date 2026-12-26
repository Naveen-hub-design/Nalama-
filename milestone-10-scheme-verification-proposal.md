# Nalam AI — Milestone 10 (M10): Scheme Verification System
## Phase 2 — Research and Implementation Proposal

**Date:** `2026-12-26`
**Project Path:** `D:\projects\Nalam ai`
**Git Branch:** `main` (HEAD commit: `41fe188`)
**Repository:** `https://github.com/Naveen-hub-design/Nalama-`
**Live Website:** `https://nalama-ai.vercel.app/`
**Document Status:** **Research & Proposal Only** — zero application code, scheme data, translations, or verification statuses were modified; no commit, push, deployment, or Android APK build was performed.

---

## 1. Executive Summary

Nalam AI currently catalogues **19 entries** (**18 welfare schemes** + **1 administrative land-record service**) with a strong M1–M9 foundation: 23 structured fields per entry, 3 verification statuses (`verified`, `pending_verification`, `conflicting_sources`), 23 conditional follow-up evaluators, and bilingual English/Tamil explanations.

However, our Phase A codebase inspection and Phase B official-source check identified concrete verification-system gaps that a lightweight, repo-native **M10 Scheme Verification System** should close:

1. **No review scheduling or staleness detection:** Every entry has `last_verified` (`2026-12-25` or `2026-12-26`), but there is no `review_frequency`, `next_review_date`, or overdue-review flag.
2. **No automated official URL health checks:** Many entries link to bare root domains (`tn.gov.in`, `scd.tn.gov.in`, `bcmbcmw.tn.gov.in`) instead of deep-linked scheme/G.O. pages, and there is no `url_status` or `url_last_checked` field.
3. **One schema classification bug discovered (to fix in M10 Batch 1, not now):** `pmfby-crop-insurance` is currently tagged `benefit_type: "health_insurance"` instead of a dedicated crop-insurance type (e.g., `"crop_insurance"`).
4. **One application-vs-evidence route mismatch:** `tn-sc-st-post-matric-scholarship` sets `source_url` to NSP (`https://scholarships.gov.in`) while `evidence_url` points to `https://tnadw.tn.gov.in` (the primary Tamil Nadu route documented in M6).
5. **No field-level verification or evidence-tier classification:** A single `verification_status` masks partial uncertainty (e.g., verified base rules vs. unconfirmed 2026–27 G.O. PDFs or installment slabs).
6. **No machine-generated verification report:** Audit snapshots exist only as manual Markdown reports across M1, M6, M7, and M8.

This proposal recommends an **incremental, zero-dependency, offline-safe verification framework** layered directly onto the existing JSON schema and Node test tooling—with **no homepage redesign, no M9 engine rewrite, and no external backend service**.

---

## 2. Current Project Audit (`src/data/schemes.json` & Repo)

### 2.1 Actual Catalogue Counts (Computed Directly from `src/data/schemes.json`)
- **Total catalogue entries:** **`19`** (`18` welfare schemes + `1` administrative service: `tn-patta-chitta-eservices`)
- **Verification statuses:**
  - `verified`: **`15`** (`78.9%`)
  - `pending_verification`: **`3`** (`15.8%`) — `vetri-laptop-scheme`, `vetri-veedu-thittam`, `tn-old-age-pension`
  - `conflicting_sources`: **`1`** (`5.3%`) — `cmchis-tn`
- **Benefit types:**
  - `direct_financial`: `12`
  - `in_kind_asset`: `2` (`vetri-laptop-scheme`, `vetri-magalir-goat-rearing`)
  - `health_insurance`: `2` (`cmchis-tn`, and **misclassified** `pmfby-crop-insurance`)
  - `skill_and_conditional_financial`: `1` (`naan-mudhalvan`)
  - `credit_loan`: `1` (`mudra-loan`)
  - `administrative_service`: `1` (`tn-patta-chitta-eservices`)
- **Levels:** State (`15` entries), Central (`4` entries: `pm-kisan`, `mudra-loan`, `pmay-u-2-0`, `pmfby-crop-insurance`)
- **Last verified dates:**
  - `2026-12-25`: `10` entries (original M1 set)
  - `2026-12-26`: `9` entries (M6 + M8 Batch A set)
- **Follow-up questions (`src/utils/matchingEngine.js`):** **`23`** recognised evaluators in `FOLLOW_UP_QUESTIONS`

### 2.2 Existing Schema Keys (23 Top-Level Keys)
`applicable_year`, `application_process`, `benefit`, `benefit_type`, `category`, `department`, `eligibility_notes`, `eligibility_rules`, `evidence_url`, `exclusions`, `id`, `last_verified`, `level`, `name`, `official_name`, `operational_status`, `portal_label`, `required_documents`, `source_url`, `summary`, `verification_note`, `verification_status`.

### 2.3 What Already Exists vs. What Is Genuinely Missing

| Capability | Current Status in Repo | Gap Identified |
|---|---|---|
| Verification status enum | Exists (`verified`, `pending_verification`, `conflicting_sources`) | No `needs_review` / overdue computed state |
| Official application URL (`source_url`) | Exists on all 19 entries | Several root-only URLs; SC/ST `source_url` points to NSP rather than TN route |
| Evidence URL (`evidence_url`) | Exists on all 19 entries | Single URL string only (cannot store multiple G.O.s + portal links) |
| Last verified date (`last_verified`) | Exists on all 19 entries | No `next_review_date` or `review_frequency` |
| Human-readable note (`verification_note`) | Exists on all 19 entries | No structured `open_questions[]` or `field_verification{}` |
| Document requirement tiers | Exists (`mandatory`, `conditional`, `confirm_with_department`) | Strong—preserve as-is |
| Audit history & change log | Exists only in git commits & Markdown reports | No structured per-scheme `change_log[]` / reviewer sign-off metadata |
| Automated link checking | Missing | No script checks HTTP status, redirects, or soft-404s |
| Automated verification report | Missing | No single CLI script computes counts, gaps, overdue reviews, and URL health |

---

## 3. Review of All 19 Catalogue Entries

**Access Date for Official-Source Re-check:** `2026-12-26` (via live web search prioritizing `.gov.in`, `.tn.gov.in`, and official portals; direct HTTP crawling of portals was not performed during this read-only research phase).

| # | Scheme ID | Level | Benefit Type | Operational Status | Current Verification Status | Last Verified | Special Review Flag |
|---|---|---|---|---|---|---|---|
| 1 | `kalaignar-magalir-urimai-thogai` | State | `direct_financial` | `active` | `verified` | `2026-12-25` | Stable core rules; confirm any annual budget revision |
| 2 | `pudhumai-penn` | State | `direct_financial` | `active` | `verified` | `2026-12-25` | Check govt-aided TM expansion G.O. deep link |
| 3 | `tamil-pudhalvan` | State | `direct_financial` | `active` | `verified` | `2026-12-25` | Root-domain `source_url`; seek dedicated scheme page |
| 4 | `naan-mudhalvan` | State | `skill_and_conditional_financial` | `active` | `verified` | `2026-12-25` | Dual domains (`tn.gov.in` vs `.in`)—verify active canonical |
| 5 | `vetri-laptop-scheme` | State | `in_kind_asset` | `rolled_out_phased` | `pending_verification` | `2026-12-25` | **URGENT:** Confirm 2026–27 phase-wise G.O. & batch eligibility |
| 6 | `cmchis-tn` | State | `health_insurance` | `active` | `conflicting_sources` | `2026-12-25` | **URGENT CONFLICT:** `₹1.20L` (G.O. Ms No. 560) vs `₹2.50L` expansion |
| 7 | `vetri-magalir-goat-rearing` | State | `in_kind_asset` | `active` | `verified` | `2026-12-25` | District-level enrollment windows change frequently |
| 8 | `vetri-veedu-thittam` | State | `direct_financial` | `pending_go_confirmation` | `pending_verification` | `2026-12-25` | **URGENT:** Confirm 2026–27 G.O. PDF & distinguish from *Kalaignarin Kanavu Illam* |
| 9 | `pm-kisan` | Central | `direct_financial` | `active` | `verified` | `2026-12-25` | Stable central portal; verify e-KYC updates periodically |
| 10 | `mudra-loan` | Central | `credit_loan` | `active` | `verified` | `2026-12-25` | Confirmed Tarun Plus `₹10L–₹20L` effective `2024-10-24` |
| 11 | `tn-old-age-pension` | State | `direct_financial` | `active` | `pending_verification` | `2026-12-26` | **URGENT:** Missing direct G.O. PDF number for `₹1,200` Aug 2023 hike |
| 12 | `tn-disability-maintenance-allowance` | State | `direct_financial` | `active` | `verified` | `2026-12-26` | Confirmed `G.O. (Ms) No. 4 (15.03.2022)` `₹2,000/mo` |
| 13 | `tn-sc-st-post-matric-scholarship` | State | `direct_financial` | `active` | `verified` | `2026-12-26` | `source_url` points to NSP; TNSSP/TNADW route + Group I–IV slabs need deep link |
| 14 | `tn-bc-mbc-dnc-scholarship` | State | `direct_financial` | `active` | `verified` | `2026-12-26` | Keep `₹4,000/yr` hostel vs `₹2,00,000/yr` premier separate; confirm `₹2L` vs `₹2.5L` sub-scheme caps |
| 15 | `pmay-u-2-0` | Central | `direct_financial` | `active` | `verified` | `2026-12-26` | Confirmed BLC/AHP/ISS & `₹1.80L` max ISS; TNUHDB state top-up varies by project |
| 16 | `tn-patta-chitta-eservices` | State | `administrative_service` | `active` | `verified` | `2026-12-26` | Stable administrative land service (not cash) |
| 17 | `tn-mrmbs-maternity-benefit` | State | `direct_financial` | `active` | `verified` | `2026-12-26` | Confirmed `₹18,000` total (`₹14,000` cash + `₹4,000` kits); confirm exact installment grouping G.O. |
| 18 | `pmfby-crop-insurance` | Central | `health_insurance` *(misclassified)* | `active` | `verified` | `2026-12-26` | Confirmed `2%` Kharif / `1.5%` Rabi / `5%` Commercial; **seasonal** cut-offs vary |
| 19 | `tn-unemployment-assistance` | State | `direct_financial` | `active` | `verified` | `2026-12-26` | Confirmed slabs (`₹200/300/400/600`), 5-yr register, `₹72,000/yr` income cap |

---

## 4. Official Source Evidence Table (Researched `2026-12-26`)

> **Important Source Note:** Direct HTTP status checks (200/301/404) were **not** executed during this research-only pass; URLs below reflect the exact official domains stored in `schemes.json` and/or confirmed via search snippets on `2026-12-26`.

| Scheme ID | Official Source / Evidence URL(s) | Source Tier | Confirmed Facts (`2026-12-26`) | Unresolved / Needs Direct G.O. |
|---|---|---|---|---|
| `tn-old-age-pension` | `https://www.tnesevai.tn.gov.in/Citizen`, `https://www.tn.gov.in`, `https://www.tnsocialwelfare.tn.gov.in` | Tier 2/3 (TN Portals) | Enhancement from `₹1,000` to `₹1,200/month` effective **Aug 2023** (July 2023 Cabinet decision). IGNOAPS central share (`₹200` for 60–79, `₹300` for 80+) topped up by TN State. | **Direct G.O. number/PDF** not located in search results; unified asset/income disqualification table across IGNOAPS vs State Destitute OAP remains unconfirmed. |
| `tn-disability-maintenance-allowance` | `https://scd.tn.gov.in` | Tier 2 (TN Dept.) | **`G.O. (Ms) No. 4, Welfare of Differently Abled Persons (DAP-2) Dept., dt. 15.03.2022`** raised allowance `₹1,500 → ₹2,000/month` via ECS. Category thresholds: `75%+` severe, `40%+` intellectual disability, muscular dystrophy, leprosy-affected, plus spinal cord/Parkinson's/MS. | Deep-linked URL to the exact G.O. PDF and any 2026–27 amendment check. |
| `tn-sc-st-post-matric-scholarship` | `https://tnadw.tn.gov.in`, `https://scholarships.gov.in` | Tier 2/3 (TN & Central) | Unified **`₹2.50 lakh/yr`** parental income ceiling for SC/SCA/ST/SCC. Covers compulsory non-refundable fee reimbursement + maintenance allowance. Processed via TN State Scholarship Portal (`ssp.tn.gov.in`) / college nodal officer. | Exact **2026–27 Group I–IV** rupee maintenance allowance table (hosteller vs day scholar). Fix `source_url` to prioritise TN portal over NSP. |
| `tn-bc-mbc-dnc-scholarship` | `https://bcmbcmw.tn.gov.in` | Tier 2 (TN Dept.) | Regular Post-Matric hostel allowance **`₹4,000/yr`** (`₹400/mo × 10 mo`). Premier Central Institutions (IIT/IIM/NIT/IIIT/Central Univ) up to **`₹2,00,000/yr`** for eligible low-income students. First-Graduate concession is a separate DTE/TNEA scheme. | Verify exact sub-scheme income ceilings (`₹2.00L` historical vs `₹2.50L` updated) per sub-scheme G.O. |
| `pmay-u-2-0` | `https://pmay-urban.gov.in`, `https://pmaymis.gov.in`, `https://tnuhdb.org.in` | Tier 1/2 (MoHUA & TNUHDB) | Income bands: **EWS ≤₹3L**, **LIG ₹3L–₹6L**, **MIG ₹6L–₹9L**. **BLC/AHP** target EWS (`30–45 sqm`). **ISS** offers `4.0%` interest subsidy on first `₹8L` loan (up to 12 yrs), max **`₹1.80L`** (`NPV ₹1.50L`), loans ≤`₹25L`, property ≤`₹35L`, carpet area ≤`120 sqm`, sanctioned on/after `2024-09-01`. | Project-specific Tamil Nadu / TNUHDB state-share top-up varies by district/project; confirm live link on `tnuhdb.org.in`. |
| `cmchis-tn` | `https://www.cmchistn.com` | Tier 2/3 (TN Scheme Portal) | Legacy order cited: **`G.O. (Ms) No. 560`** (`₹1.20L/yr`). Later expansion announcement reported **`₹2.50L/yr`** income cap. | **Unresolved official conflict:** Retrieve exact amending G.O. number/PDF from `cmchistn.com` Government Orders section before changing status from `conflicting_sources`. |
| `vetri-laptop-scheme` | `https://elcot.in`, `https://www.tn.gov.in` | Tier 2 (ELCOT / TN) | `₹2,000 crore` outlay; toll-free helpline **`1800 5999 000`**; institutional verification via UMIS/TNeGA (no direct public student portal). Targets Govt/Govt-Aided college/polytechnic/ITI/professional students. | **Final 2026–27 phase-wise G.O.** confirming exact eligible year cohorts per stream. |
| `vetri-veedu-thittam` | `https://tnrd.tn.gov.in/`, `https://financedept.tn.gov.in` | Tier 2 (TNRD / Finance) | `2026–27` Revised Budget framework targets rural kutcha/hut families with unit cost scaled up to `₹5 lakh`. Predecessor/parallel **Kalaignarin Kanavu Illam** uses Grama Sabha/BDO survey lists on `tnrd.tn.gov.in` (`₹3.10L–₹3.50L` baseline). | **Direct G.O. PDF** on `tnrd.tn.gov.in` separating Vetri Veedu Thittam from Kalaignarin Kanavu Illam and confirming official eligibility/survey criteria. Avoid unofficial lookalike domain `vetriveeduthittam.in`. |
| `mudra-loan` | `https://financialservices.gov.in`, `https://www.jansamarth.in`, `https://pib.gov.in` | Tier 1 (DFS / GoI) | **Tarun Plus** (`₹10L–₹20L`) effective **`2024-10-24`** for repeat borrowers who repaid prior Tarun loan. Backed by CGFMU; collateral-free. Standard tiers: Shishu (≤₹50k), Kishor (₹50k–₹5L), Tarun (₹5L–₹10L). | Routine annual check only. |
| `tn-mrmbs-maternity-benefit` | `https://picme3.tn.gov.in/`, `https://picme.tn.gov.in/` | Tier 2/3 (DPH&PM / PICME) | Total **`₹18,000`** (`₹14,000` DBT cash + 2 nutrition kits worth `₹4,000`), integrated with PMMVY. Age `19+`, first two live births, PICME registration (12-digit RCH ID) before 12th week, institutional delivery. Helpdesk: `picmehelpdesk.dophpm@tn.gov.in`. | Confirm exact milestone-by-milestone cash installment grouping under latest state G.O. (reports vary between `₹2,000–₹6,000` first installment). |
| `pmfby-crop-insurance` | `https://pmfby.gov.in`, `https://pib.gov.in` | Tier 1 (MoA&FW / GoI) | Uniform farmer premium caps: **Kharif `2%`**, **Rabi `1.5%`**, **Annual Commercial/Horticultural `5%`**. Balance subsidized 50:50 (Centre:State in TN). | Seasonal enrollment cut-off dates & district-notified crop lists change every Kharif/Rabi cycle. Fix `benefit_type` metadata (`health_insurance` → `crop_insurance`). |
| `tn-unemployment-assistance` | `https://www.tnvelaivaaippu.gov.in`, `https://www.umang.gov.in` | Tier 2/3 (DET / UMANG) | General monthly slabs: 10th Fail `₹200`, 10th Pass `₹300`, 12th Pass `₹400`, Degree `₹600`. Active live register **≥5 years**, family income **≤₹72,000/yr**, max age **40 (General) / 45 (BC/MBC/SC/ST)**, not employed/regular student. Differently-abled: `₹600–₹1,000`, ≥1 yr register. | Confirm exact current age-limit relaxation wording on `tnvelaivaaippu.gov.in` (note: UMANG lists `45` for BC/MBC/SC/ST; repo M8 note highlighted SC/ST ≤ 45—verify BC/MBC inclusion before changing engine!). |
| Remaining 7 entries (`KMUT`, `Pudhumai Penn`, `Tamil Pudhalvan`, `Naan Mudhalvan`, `Vetri Goat`, `PM-KISAN`, `Patta/Chitta`) | Existing `schemes.json` URLs | Tier 2/3 (State & Central) | Not individually re-searched in this proposal turn; retained at existing M1–M6 `verified` status (`last_verified: 2026-12-25` or `2026-12-26`). | Upgrade bare root domains to deep links and run HTTP health check in M10 Batch 2. |

---

## 5. Verification Status Assessment

| Status | Count | Entries | Policy |
|---|---|---|---|
| `verified` | `15` | KMUT, Pudhumai Penn, Tamil Pudhalvan, Naan Mudhalvan, Vetri Goat, PM-KISAN, MUDRA, Disability Allowance, SC/ST PMS, BC/MBC/DNC PMS, PMAY-U 2.0, Patta/Chitta, MRMBS, PMFBY, TN Unemployment | Retain `verified`; attach `next_review_date` & deep-link citations in M10 implementation. |
| `pending_verification` | `3` | `vetri-laptop-scheme`, `vetri-veedu-thittam`, `tn-old-age-pension` | Keep `pending_verification` until direct G.O. PDFs and eligibility tables are linked. |
| `conflicting_sources` | `1` | `cmchis-tn` | Keep `conflicting_sources` until the amending G.O. reconciling `₹1.20L` vs `₹2.50L` is verified directly from `cmchistn.com`. |

---

## 6. Identified Information Gaps & Conflicts

1. **Direct G.O. PDF Gap (`tn-old-age-pension`, `vetri-laptop-scheme`, `vetri-veedu-thittam`):** All three need exact Government Order numbers, publication dates, and PDF links.
2. **Authoritative Income Conflict (`cmchis-tn`):** `₹1.20L` (`G.O. Ms No. 560`) vs `₹2.50L` later expansion announcement—must never auto-resolve without inspecting the amending G.O.
3. **Age-Limit Scope Detail (`tn-unemployment-assistance`):** Live UMANG search snippet indicates max age `45` covers **BC, MBC, SC, and ST**, whereas M8 notes mentioned SC/ST `≤45`. Verify directly on `tnvelaivaaippu.gov.in` before updating any eligibility note or rule.
4. **Sub-Scheme Granularity (`tn-sc-st-post-matric-scholarship`, `tn-bc-mbc-dnc-scholarship`, `tn-mrmbs-maternity-benefit`):** Course-group maintenance allowance slabs (SC/ST), BC/MBC sub-scheme income caps (`₹2.0L` vs `₹2.5L`), and MRMBS installment grouping need field-level verification markers.
5. **Lookalike / Unofficial Domain Risk:** Search surfaced third-party lookalike sites (e.g., `vetriveeduthittam.in`) for Vetri Veedu Thittam. The verification system must enforce an **official-domain allowlist** (`.gov.in`, `.nic.in`, `.tn.gov.in`, approved official portals like `cmchistn.com`, `tnuhdb.org.in`, `jansamarth.in`, `elcot.in`, `naanmudhalvan.in`).
6. **Metadata Misclassification (`pmfby-crop-insurance`):** `benefit_type` is currently `"health_insurance"` instead of `"crop_insurance"`.

---

## 7. Proposed Verification Framework (Zero External Dependencies)

Extend `src/data/schemes.json` **additively** (preserving all 23 existing keys and all M1–M9 behavior) with one optional `verification_meta` object per scheme:

```json
"verification_meta": {
  "source_tier": "tier_1_central | tier_2_state_dept | tier_3_official_portal",
  "primary_evidence_refs": [
    {
      "label": "G.O. (Ms) No. 4 (15.03.2022)",
      "url": "https://scd.tn.gov.in",
      "published_or_revised": "2022-03-15",
      "accessed_on": "2026-12-26",
      "type": "government_order | official_portal | policy_note | circular"
    }
  ],
  "review_frequency": "seasonal | quarterly | semi_annual | annual | on_go_update",
  "next_review_date": "2027-03-31",
  "url_check": {
    "source_url_status": "unchecked | ok | redirect | broken | timeout",
    "evidence_url_status": "unchecked | ok | redirect | broken | timeout",
    "last_checked": null
  },
  "field_verification": {
    "benefit_amount": "verified | pending_verification | conflicting_sources",
    "eligibility_rules": "verified | pending_verification | conflicting_sources",
    "exclusions": "verified | pending_verification | conflicting_sources",
    "required_documents": "verified | pending_verification | conflicting_sources",
    "application_url": "verified | pending_verification | conflicting_sources"
  },
  "open_questions": [],
  "reviewer": "manual-maintainer",
  "last_change_summary": "M6 audit: reconciled ₹2,000/mo under G.O. (Ms) No. 4"
}
```

### Key Safeguards
- **Official-domain allowlist check:** Automated validator rejects any non-official primary `source_url` / `evidence_url` unless explicitly annotated as exception.
- **No silent auto-verification:** Updating `next_review_date` or getting HTTP `200 OK` **never** flips `verification_status` to `verified`. Only explicit manual reviewer sign-off changes status.
- **Conflict protection:** If any `field_verification.*` value is `conflicting_sources`, validator enforces that top-level `verification_status` must also be `conflicting_sources`.
- **Historical evidence retention:** Superseded G.O.s stay in `primary_evidence_refs` (marked with `superseded_by` if applicable) or in git history—never silently deleted.

---

## 8. Review Scheduling Strategy

| Category | Frequency | Target Schemes | Trigger / Cadence |
|---|---|---|---|
| **Conflicting / Pending G.O.** | **Monthly (30 days)** | `cmchis-tn`, `vetri-laptop-scheme`, `vetri-veedu-thittam`, `tn-old-age-pension` | Check for new G.O. PDFs every 30 days until resolved |
| **Seasonal Schemes** | **Seasonal (Pre-Kharif & Pre-Rabi)** | `pmfby-crop-insurance`, `vetri-magalir-goat-rearing` | May/June (Kharif) & Oct/Nov (Rabi) + district notification checks |
| **Annual Academic / Budget Schemes** | **Annual (Pre-academic / Post-TN Budget)** | `pudhumai-penn`, `tamil-pudhalvan`, `naan-mudhalvan`, `tn-sc-st-post-matric-scholarship`, `tn-bc-mbc-dnc-scholarship`, `tn-mrmbs-maternity-benefit` | March/April (post-State Budget) & July (admissions) |
| **Benefit / Subsidy-Rate Schemes** | **Semi-Annual (180 days)** | `kalaignar-magalir-urimai-thogai`, `tn-disability-maintenance-allowance`, `tn-unemployment-assistance`, `pm-kisan`, `mudra-loan`, `pmay-u-2-0` | Every 6 months for slab, ceiling, or portal-rule updates |
| **Stable Administrative Services** | **Annual (365 days)** | `tn-patta-chitta-eservices` | Once per year + quarterly URL health check |

**Overdue Flag Rule:** A CLI script computes `isOverdue = today > next_review_date` dynamically (read-only). It **never** overwrites `verification_status` automatically; it simply marks the scheme **`review_overdue`** in the verification report.

---

## 9. Verification Report Design

A zero-dependency Node script (`scripts/verify-schemes.mjs`) will read `src/data/schemes.json` and print/export `reports/scheme-verification-status.md` (and optional JSON summary).

### Sample Output Structure (Current Real Counts as of `2026-12-26`)
```text
Nalam AI — Scheme Verification Summary (2026-12-26)
---------------------------------------------------
Total Catalogue Entries : 19 (18 welfare schemes + 1 administrative service)
Verified                : 15 (78.9%)
Pending Verification    : 3  (15.8%)  [vetri-laptop-scheme, vetri-veedu-thittam, tn-old-age-pension]
Conflicting Sources     : 1  (5.3%)   [cmchis-tn]
Overdue Reviews         : 0  (next_review_date not yet populated; add in M10 Batch 1)
URL Health Checked      : 0/19 (automated HTTP check planned in M10 Batch 2)
Metadata Alerts         : 1  (pmfby-crop-insurance: benefit_type="health_insurance")
                          1  (tn-sc-st-post-matric-scholarship: source_url points to NSP)
```

---

## 10. Implementation Batches

| Batch | Objective | Files Likely to Change | Data / UI Changes | Tests Required | Risks & Mitigations | Completion Criteria |
|---|---|---|---|---|---|---|
| **Batch 1 — Schema & Metadata Hygiene** | Add additive `verification_meta` to all 19 entries + fix `pmfby-crop-insurance` `benefit_type` + clarify SC/ST TN route | `src/data/schemes.json`, `scripts/verify-schemes.mjs` *(new)* | Metadata only; **zero** homepage redesign or M9 rule edits | Schema validator, official-domain allowlist check, M9 `11/11` regression, `npm run build` | Risk of breaking UI expecting `health_insurance` badge → check `SchemeCard` / filters first | All 19 entries have valid `verification_meta`, `review_frequency`, `next_review_date`; validator exits `0` |
| **Batch 2 — Offline/Online Link & Report Tooling** | Add `scripts/check-scheme-urls.mjs` *(manual opt-in, no runtime deps)* + generate `reports/scheme-verification-status.md` | `scripts/check-scheme-urls.mjs` *(new)*, `reports/scheme-verification-status.md` *(new)* | None to app bundle | Dry-run unit tests with mocked `200`/`301`/`404`/timeout responses | Gov portals may block bots or geo-filter → treat timeouts as `needs_manual_check`, never `broken` blindly | Script produces accurate Markdown report distinguishing `ok`, `redirect`, `timeout`, `broken` |
| **Batch 3 — Minimal Trust UI Polish (Optional)** | Surface `next_review_date` / `open_questions` only inside `SchemeDetailModal.jsx` (keep `SchemeCard` clean) | `src/components/SchemeDetailModal.jsx`, `src/data/translations.js` | Minimal bilingual labels only | EN/TA key parity, mobile `320px–430px` check, M9 `11/11`, `npm run build` | UI clutter → keep inside collapsible "Verification Details" block | No homepage changes; EN/TA parity & build pass |
| **Batch 4 — Urgent G.O. Resolution Pass** | Manually resolve the 4 flagged entries (`cmchis-tn`, `tn-old-age-pension`, `vetri-laptop-scheme`, `vetri-veedu-thittam`) + verify `tn-unemployment-assistance` BC/MBC age wording | `src/data/schemes.json`, `milestone-10-verification-report.md` | Evidence-backed updates only | Full M1–M9 regressions + `verify-schemes.mjs` | Never downgrade safeguards without direct G.O. PDF | All 4 entries have direct G.O. refs or documented reason to stay flagged |

---

## 11. Testing Strategy
1. **Schema & Allowlist Tests:** Verify all 19 IDs unique, all 23 existing keys intact, `verification_meta` structure valid, official domain allowlist enforced, and `conflicting_sources` field-level propagation rule passes.
2. **Existing M9 Engine Regression:** Re-run `11/11` M9 eligibility intelligence tests unchanged.
3. **Translation Parity:** Deep EN/TA key equality check whenever Batch 3 adds labels.
4. **URL Checker Mock Tests:** Verify `200`, `301`/`302`, `404`, and `AbortError` timeout classifications without hitting live sites in CI.
5. **Build & Bundle Check:** `npm run build` must succeed with PWA precache intact and no unnecessary bundle bloat (verification scripts live in `scripts/`, excluded from `dist/`).

---

## 12. Risks and Safeguards
- **Risk — Unofficial lookalike sites:** Mitigated by strict official-domain allowlist (`.gov.in`, `.nic.in`, `.tn.gov.in`, verified portals).
- **Risk — False-positive broken links:** Government portals frequently use bot filtering, temporary downtime, or TLS quirks; `timeout` / `403` must trigger **manual review**, never automatic deletion or status downgrade.
- **Risk — Bundle size growth:** `dist/assets/index-*.js` is already `530.13 kB` (`139.20 kB` gzip). Keep `verification_meta` concise or strip internal reviewer logs from the runtime bundle via a Vite build plugin if it grows noticeably.
- **Risk — Over-claiming verification:** Preserves existing M1–M9 disclaimers that Nalam AI provides preliminary guidance only; final approval belongs to the relevant government department.

---

## 13. Final Recommendation

Approve **M10 Batch 1** (additive `verification_meta`, `pmfby-crop-insurance` `benefit_type` fix, and zero-dependency `scripts/verify-schemes.mjs`) followed by **Batch 2** (opt-in URL checker + automated report). Keep **Batch 3** (modal-only metadata display) minimal and strictly preserve the accepted homepage design, M9 eligibility logic, and all existing `pending_verification` / `conflicting_sources` safeguards until direct Government Orders are obtained in **Batch 4**.
