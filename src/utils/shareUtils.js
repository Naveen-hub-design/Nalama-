export const APP_URL = 'https://nalama-ai.vercel.app/';

export function sanitizeText(value) {
  if (value === null || value === undefined) return '';
  return String(value).replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '').trim();
}

export function escapeHtml(value) {
  return sanitizeText(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

const DOC_TYPE_LABELS = {
  mandatory: { en: 'Mandatory', ta: 'கட்டாயம்' },
  conditional: { en: 'Conditional', ta: 'நிபந்தனைக்குட்பட்டது' },
  confirm_with_department: { en: 'Confirm w/ Dept', ta: 'துறையில் உறுதிப்படுத்தவும்' },
};

/**
 * Builds a clean WhatsApp/native-share message for a scheme.
 * Never includes private user profile data (age, gender, occupation, income).
 */
export function buildSchemeShareText(scheme, lang = 'en') {
  const isTa = lang === 'ta';
  const name = sanitizeText(scheme.name?.[lang] || scheme.name?.en);
  const summary = sanitizeText(scheme.summary?.[lang] || scheme.summary?.en);
  const benefit = sanitizeText(scheme.benefit?.[lang] || scheme.benefit?.en);
  const eligibility = sanitizeText(
    scheme.eligibility_notes?.[lang] || scheme.eligibility_notes?.en,
  );
  const sourceUrl = sanitizeText(scheme.source_url);
  const verDate = sanitizeText(scheme.last_verified);

  const lines = isTa
    ? [
        `🏛️ *${name}*`,
        summary,
        '',
        `💰 *பலன்:* ${benefit}`,
        `✅ *முக்கிய தகுதி:* ${eligibility}`,
        `🔗 *அதிகாரப்பூர்வ தளம்:* ${sourceUrl}`,
        `📅 *சரிபார்க்கப்பட்டது:* ${verDate}`,
        '',
        `ℹ️ இறுதித் தகுதியை சம்பந்தப்பட்ட அரசுத் துறையே முடிவு செய்யும்.`,
        `🌐 Nalam AI: ${APP_URL}`,
      ]
    : [
        `🏛️ *${name}*`,
        summary,
        '',
        `💰 *Benefit:* ${benefit}`,
        `✅ *Key Eligibility:* ${eligibility}`,
        `🔗 *Official Portal:* ${sourceUrl}`,
        `📅 *Last Verified:* ${verDate}`,
        '',
        `ℹ️ Final eligibility is determined by the official government department.`,
        `🌐 Nalam AI: ${APP_URL}`,
      ];

  return lines.join('\n');
}

/**
 * Builds a shareable document checklist message preserving exact requirement types.
 * Completion state ([✓]/[ ]) is included ONLY if includeProgress === true.
 */
export function buildChecklistShareText(
  scheme,
  lang = 'en',
  checkedDocs = {},
  includeProgress = false,
) {
  const isTa = lang === 'ta';
  const name = sanitizeText(scheme.name?.[lang] || scheme.name?.en);
  const docs = Array.isArray(scheme.required_documents) ? scheme.required_documents : [];

  const header = isTa
    ? `📋 *${name} — தேவையான ஆவணங்கள் பட்டியல்*`
    : `📋 *${name} — Required Documents Checklist*`;

  const lines = [header, ''];

  for (const doc of docs) {
    const type = doc.requirement_type || 'mandatory';
    const typeLabel = DOC_TYPE_LABELS[type]?.[lang] || DOC_TYPE_LABELS.mandatory[lang];
    const docText = sanitizeText(doc[lang] || doc.en);
    const prefix = includeProgress ? (checkedDocs[doc.id] ? '✅ ' : '⬜ ') : '• ';
    const canSuffix = doc.needs_can ? (isTa ? ' [CAN / இ-சேவை]' : ' [CAN / e-Sevai]') : '';
    lines.push(`${prefix}${docText} (${typeLabel})${canSuffix}`);
  }

  lines.push('');
  lines.push(
    isTa
      ? `🔗 அதிகாரப்பூர்வ தளம்: ${sanitizeText(scheme.source_url)}`
      : `🔗 Official Portal: ${sanitizeText(scheme.source_url)}`,
  );
  lines.push(`🌐 Nalam AI: ${APP_URL}`);

  return lines.join('\n');
}

/**
 * Builds a concise bilingual (English + Tamil) scheme summary.
 */
export function buildBilingualSummaryText(scheme) {
  const nameEn = sanitizeText(scheme.name?.en);
  const nameTa = sanitizeText(scheme.name?.ta);
  const benefitEn = sanitizeText(scheme.benefit?.en);
  const benefitTa = sanitizeText(scheme.benefit?.ta);
  const sourceUrl = sanitizeText(scheme.source_url);

  return [
    `🏛️ *${nameEn}*`,
    `*${nameTa}*`,
    '',
    `💰 ${benefitEn}`,
    `💰 ${benefitTa}`,
    '',
    `🔗 Official Portal / அதிகாரப்பூர்வ தளம்: ${sourceUrl}`,
    `🌐 Nalam AI: ${APP_URL}`,
  ].join('\n');
}

export function buildWhatsAppUrl(text) {
  return `https://wa.me/?text=${encodeURIComponent(sanitizeText(text))}`;
}

export async function shareNative({ title, text, url }) {
  if (typeof navigator === 'undefined' || typeof navigator.share !== 'function') {
    return { shared: false, method: 'unsupported' };
  }
  try {
    await navigator.share({
      title: sanitizeText(title),
      text: sanitizeText(text),
      ...(url ? { url: sanitizeText(url) } : {}),
    });
    return { shared: true, method: 'web_share' };
  } catch (err) {
    if (err?.name === 'AbortError') {
      return { shared: false, method: 'cancelled' };
    }
    return { shared: false, method: 'error' };
  }
}
