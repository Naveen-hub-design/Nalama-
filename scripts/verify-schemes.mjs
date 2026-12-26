import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const ALLOWED_BENEFIT_TYPES = new Set([
  'direct_financial',
  'skill_and_conditional_financial',
  'in_kind_asset',
  'health_insurance',
  'crop_insurance',
  'credit_loan',
  'administrative_service',
]);

export const ALLOWED_VERIFICATION_STATUSES = new Set([
  'verified',
  'pending_verification',
  'conflicting_sources',
]);

export const ALLOWED_REVIEW_FREQUENCIES = new Set([
  'monthly',
  'seasonal',
  'semi_annual',
  'annual',
]);

export const ALLOWED_SOURCE_TIERS = new Set([
  'tier_1_central',
  'tier_2_state_dept',
  'tier_3_official_portal',
]);

export const ALLOWED_URL_CHECK_STATUSES = new Set([
  'unchecked',
  'ok',
  'redirect',
  'broken',
  'timeout',
]);

export const ALLOWED_EVIDENCE_TYPES = new Set([
  'government_order',
  'official_portal',
  'policy_note',
  'circular',
]);

export const ALLOWED_OFFICIAL_HOST_SUFFIXES = [
  '.gov.in',
  '.nic.in',
  '.tn.gov.in',
];

export const ALLOWED_OFFICIAL_EXACT_HOSTS = new Set([
  'cmchistn.com',
  'www.cmchistn.com',
  'tnuhdb.org.in',
  'www.tnuhdb.org.in',
  'jansamarth.in',
  'www.jansamarth.in',
  'elcot.in',
  'www.elcot.in',
  'naanmudhalvan.in',
  'www.naanmudhalvan.in',
]);

const REQUIRED_SCHEME_FIELDS = [
  'id',
  'name',
  'official_name',
  'department',
  'level',
  'category',
  'benefit_type',
  'operational_status',
  'applicable_year',
  'eligibility_rules',
  'required_documents',
  'source_url',
  'evidence_url',
  'last_verified',
  'verification_status',
  'verification_note',
  'verification_meta',
];

const REQUIRED_FIELD_VERIFICATION_KEYS = [
  'benefit_amount',
  'eligibility_rules',
  'exclusions',
  'required_documents',
  'application_url',
];

const ISO_DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

function isValidIsoDate(value) {
  if (typeof value !== 'string' || !ISO_DATE_RE.test(value)) return false;
  const parsed = new Date(`${value}T00:00:00Z`);
  if (Number.isNaN(parsed.getTime())) return false;
  return parsed.toISOString().slice(0, 10) === value;
}

function validateUrl(urlValue) {
  if (typeof urlValue !== 'string' || urlValue.trim() === '') {
    return { valid: false, official: false, reason: 'missing or empty URL' };
  }
  try {
    const parsed = new URL(urlValue);
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
      return { valid: false, official: false, reason: `unsupported protocol ${parsed.protocol}` };
    }
    const host = parsed.hostname.toLowerCase();
    const isOfficial =
      ALLOWED_OFFICIAL_EXACT_HOSTS.has(host) ||
      ALLOWED_OFFICIAL_HOST_SUFFIXES.some((suffix) => host.endsWith(suffix));
    return { valid: true, official: isOfficial, host };
  } catch {
    return { valid: false, official: false, reason: 'malformed URL' };
  }
}

export function validateSchemes(schemes, options = {}) {
  const { expectedCount = 19, today = new Date().toISOString().slice(0, 10) } = options;
  const errors = [];
  const warnings = [];
  const seenIds = new Set();

  if (!Array.isArray(schemes)) {
    return {
      errors: [{ schemeId: '<root>', field: 'schemes', message: 'schemes.json must be a JSON array' }],
      warnings: [],
      summary: {},
    };
  }

  if (expectedCount !== null && schemes.length !== expectedCount) {
    errors.push({
      schemeId: '<root>',
      field: 'length',
      message: `Expected ${expectedCount} entries, found ${schemes.length}`,
    });
  }

  const statusCounts = {
    verified: 0,
    pending_verification: 0,
    conflicting_sources: 0,
  };
  let overdueCount = 0;

  for (const scheme of schemes) {
    const id = scheme?.id || '<missing-id>';

    if (typeof scheme?.id !== 'string' || scheme.id.trim() === '') {
      errors.push({ schemeId: id, field: 'id', message: 'Missing or empty scheme id' });
      continue;
    }
    if (seenIds.has(scheme.id)) {
      errors.push({ schemeId: id, field: 'id', message: 'Duplicate scheme id' });
    }
    seenIds.add(scheme.id);

    for (const field of REQUIRED_SCHEME_FIELDS) {
      if (scheme[field] === undefined || scheme[field] === null) {
        errors.push({ schemeId: id, field, message: `Missing required field "${field}"` });
      }
    }

    if (!ALLOWED_BENEFIT_TYPES.has(scheme.benefit_type)) {
      errors.push({
        schemeId: id,
        field: 'benefit_type',
        message: `Invalid benefit_type "${scheme.benefit_type}"`,
      });
    }

    if (!ALLOWED_VERIFICATION_STATUSES.has(scheme.verification_status)) {
      errors.push({
        schemeId: id,
        field: 'verification_status',
        message: `Invalid verification_status "${scheme.verification_status}"`,
      });
    } else {
      statusCounts[scheme.verification_status] =
        (statusCounts[scheme.verification_status] || 0) + 1;
    }

    const lastVerifiedValid = isValidIsoDate(scheme.last_verified);
    if (!lastVerifiedValid) {
      errors.push({
        schemeId: id,
        field: 'last_verified',
        message: `Invalid ISO date "${scheme.last_verified}" (expected YYYY-MM-DD)`,
      });
    }

    for (const urlField of ['source_url', 'evidence_url']) {
      const check = validateUrl(scheme[urlField]);
      if (!check.valid) {
        errors.push({
          schemeId: id,
          field: urlField,
          message: `Invalid ${urlField}: ${check.reason}`,
        });
      } else if (!check.official) {
        warnings.push({
          schemeId: id,
          field: urlField,
          message: `Host "${check.host}" is not on the official government domain allowlist`,
        });
      }
    }

    const meta = scheme.verification_meta;
    if (!meta || typeof meta !== 'object' || Array.isArray(meta)) {
      errors.push({
        schemeId: id,
        field: 'verification_meta',
        message: 'verification_meta must be a non-null object',
      });
      continue;
    }

    if (!ALLOWED_SOURCE_TIERS.has(meta.source_tier)) {
      errors.push({
        schemeId: id,
        field: 'verification_meta.source_tier',
        message: `Invalid source_tier "${meta.source_tier}"`,
      });
    }

    if (!ALLOWED_REVIEW_FREQUENCIES.has(meta.review_frequency)) {
      errors.push({
        schemeId: id,
        field: 'verification_meta.review_frequency',
        message: `Invalid review_frequency "${meta.review_frequency}"`,
      });
    }

    if (!isValidIsoDate(meta.next_review_at)) {
      errors.push({
        schemeId: id,
        field: 'verification_meta.next_review_at',
        message: `Invalid ISO date "${meta.next_review_at}" (expected YYYY-MM-DD)`,
      });
    } else if (lastVerifiedValid && meta.next_review_at < scheme.last_verified) {
      errors.push({
        schemeId: id,
        field: 'verification_meta.next_review_at',
        message: `next_review_at (${meta.next_review_at}) precedes last_verified (${scheme.last_verified})`,
      });
    } else if (isValidIsoDate(today) && today > meta.next_review_at) {
      overdueCount += 1;
      warnings.push({
        schemeId: id,
        field: 'verification_meta.next_review_at',
        message: `Review overdue (next_review_at=${meta.next_review_at}, today=${today})`,
      });
    }

    if (typeof meta.verification_method !== 'string' || meta.verification_method.trim() === '') {
      errors.push({
        schemeId: id,
        field: 'verification_meta.verification_method',
        message: 'Missing verification_method',
      });
    }

    if (!meta.url_check || typeof meta.url_check !== 'object') {
      errors.push({
        schemeId: id,
        field: 'verification_meta.url_check',
        message: 'Missing url_check object',
      });
    } else {
      for (const key of ['source_url_status', 'evidence_url_status']) {
        if (!ALLOWED_URL_CHECK_STATUSES.has(meta.url_check[key])) {
          errors.push({
            schemeId: id,
            field: `verification_meta.url_check.${key}`,
            message: `Invalid URL check status "${meta.url_check[key]}"`,
          });
        }
      }
      if (meta.url_check.last_checked_at !== null && !isValidIsoDate(meta.url_check.last_checked_at)) {
        errors.push({
          schemeId: id,
          field: 'verification_meta.url_check.last_checked_at',
          message: `last_checked_at must be null or YYYY-MM-DD, got "${meta.url_check.last_checked_at}"`,
        });
      }
    }

    if (!meta.field_verification || typeof meta.field_verification !== 'object') {
      errors.push({
        schemeId: id,
        field: 'verification_meta.field_verification',
        message: 'Missing field_verification object',
      });
    } else {
      let hasFieldConflict = false;
      for (const fvKey of REQUIRED_FIELD_VERIFICATION_KEYS) {
        const val = meta.field_verification[fvKey];
        if (!ALLOWED_VERIFICATION_STATUSES.has(val)) {
          errors.push({
            schemeId: id,
            field: `verification_meta.field_verification.${fvKey}`,
            message: `Invalid field verification status "${val}"`,
          });
        }
        if (val === 'conflicting_sources') hasFieldConflict = true;
      }
      if (hasFieldConflict && scheme.verification_status !== 'conflicting_sources') {
        errors.push({
          schemeId: id,
          field: 'verification_status',
          message: 'At least one field_verification entry is conflicting_sources, so top-level verification_status must also be conflicting_sources',
        });
      }
    }

    if (!Array.isArray(meta.evidence_references)) {
      errors.push({
        schemeId: id,
        field: 'verification_meta.evidence_references',
        message: 'evidence_references must be an array',
      });
    } else if (meta.evidence_references.length === 0) {
      warnings.push({
        schemeId: id,
        field: 'verification_meta.evidence_references',
        message: 'No evidence references recorded (cannot be treated as newly verified)',
      });
    } else {
      meta.evidence_references.forEach((ref, idx) => {
        if (!ref || typeof ref !== 'object') {
          errors.push({
            schemeId: id,
            field: `verification_meta.evidence_references[${idx}]`,
            message: 'Evidence reference must be an object',
          });
          return;
        }
        if (typeof ref.label !== 'string' || ref.label.trim() === '') {
          errors.push({
            schemeId: id,
            field: `verification_meta.evidence_references[${idx}].label`,
            message: 'Evidence reference missing label',
          });
        }
        const refUrlCheck = validateUrl(ref.url);
        if (!refUrlCheck.valid) {
          errors.push({
            schemeId: id,
            field: `verification_meta.evidence_references[${idx}].url`,
            message: `Invalid evidence URL: ${refUrlCheck.reason}`,
          });
        } else if (!refUrlCheck.official) {
          warnings.push({
            schemeId: id,
            field: `verification_meta.evidence_references[${idx}].url`,
            message: `Evidence host "${refUrlCheck.host}" is not on the official domain allowlist`,
          });
        }
        if (!ALLOWED_EVIDENCE_TYPES.has(ref.type)) {
          errors.push({
            schemeId: id,
            field: `verification_meta.evidence_references[${idx}].type`,
            message: `Invalid evidence type "${ref.type}"`,
          });
        }
        if (ref.published_or_revised !== null && !isValidIsoDate(ref.published_or_revised)) {
          errors.push({
            schemeId: id,
            field: `verification_meta.evidence_references[${idx}].published_or_revised`,
            message: `published_or_revised must be null or YYYY-MM-DD, got "${ref.published_or_revised}"`,
          });
        }
        if (!isValidIsoDate(ref.accessed_on)) {
          errors.push({
            schemeId: id,
            field: `verification_meta.evidence_references[${idx}].accessed_on`,
            message: `Invalid accessed_on date "${ref.accessed_on}" (expected YYYY-MM-DD)`,
          });
        }
      });
    }

    if (!Array.isArray(meta.open_questions)) {
      errors.push({
        schemeId: id,
        field: 'verification_meta.open_questions',
        message: 'open_questions must be an array',
      });
    }
    if (typeof meta.review_notes !== 'string') {
      errors.push({
        schemeId: id,
        field: 'verification_meta.review_notes',
        message: 'review_notes must be a string',
      });
    }

    // Informational warning for known route mismatch without modifying data
    if (
      scheme.id === 'tn-sc-st-post-matric-scholarship' &&
      scheme.source_url === 'https://scholarships.gov.in'
    ) {
      warnings.push({
        schemeId: id,
        field: 'source_url',
        message: 'Points to NSP (scholarships.gov.in); verify whether TNSSP/TNADW should be primary application URL in Batch 2',
      });
    }
  }

  return {
    errors,
    warnings,
    summary: {
      total: schemes.length,
      administrativeServices: schemes.filter((s) => s.benefit_type === 'administrative_service').length,
      welfareSchemes: schemes.filter((s) => s.benefit_type !== 'administrative_service').length,
      statusCounts,
      overdueCount,
      errorCount: errors.length,
      warningCount: warnings.length,
    },
  };
}

// CLI execution
const isMain = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMain) {
  const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
  const schemesPath = path.join(rootDir, 'src', 'data', 'schemes.json');
  const schemes = JSON.parse(fs.readFileSync(schemesPath, 'utf8'));
  const result = validateSchemes(schemes, { expectedCount: 19 });

  console.log('Nalam AI — Scheme Verification Validator');
  console.log('----------------------------------------');
  console.log(`Total entries       : ${result.summary.total} (${result.summary.welfareSchemes} schemes + ${result.summary.administrativeServices} admin service)`);
  console.log(`Verified            : ${result.summary.statusCounts.verified}`);
  console.log(`Pending verification: ${result.summary.statusCounts.pending_verification}`);
  console.log(`Conflicting sources : ${result.summary.statusCounts.conflicting_sources}`);
  console.log(`Overdue reviews     : ${result.summary.overdueCount}`);
  console.log(`Errors              : ${result.summary.errorCount}`);
  console.log(`Warnings            : ${result.summary.warningCount}`);

  if (result.warnings.length > 0) {
    console.log('\nWARNINGS:');
    for (const w of result.warnings) {
      console.log(`  [WARN] ${w.schemeId} (${w.field}): ${w.message}`);
    }
  }
  if (result.errors.length > 0) {
    console.error('\nERRORS:');
    for (const e of result.errors) {
      console.error(`  [ERROR] ${e.schemeId} (${e.field}): ${e.message}`);
    }
    process.exit(1);
  }
  console.log('\nValidation PASSED (0 errors).');
}
