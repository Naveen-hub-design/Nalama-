import { escapeHtml, sanitizeText, APP_URL } from './shareUtils.js';

const VER_LABELS = {
  verified: { en: 'Verified Government Information', ta: 'சரிபார்க்கப்பட்ட அரசு தகவல்' },
  pending_verification: { en: 'Pending Verification', ta: 'சரிபார்ப்பு நிலுவையில்' },
  conflicting_sources: { en: 'Conflicting Published Sources', ta: 'தகவல் வேறுபாடு உள்ளது' },
};

const DOC_GROUP_LABELS = {
  mandatory: { en: 'Mandatory Documents', ta: 'கட்டாய ஆவணங்கள்' },
  conditional: { en: 'Conditional Documents', ta: 'நிபந்தனைக்குட்பட்ட ஆவணங்கள்' },
  confirm_with_department: {
    en: 'Confirm with Department',
    ta: 'துறையில் உறுதிப்படுத்த வேண்டியவை',
  },
};

/**
 * Generates a self-contained A4 HTML document styled with Temple Teal (#0F5C5C),
 * Turmeric Gold (#C88A1E), and Warm Ivory (#FAF9F6).
 * Uses the browser's native HarfBuzz text shaper for 100% accurate Tamil Unicode
 * conjunct rendering (no broken jsPDF glyph reordering).
 */
export function buildSchemePdfHtml(scheme, lang = 'en') {
  const isTa = lang === 'ta';
  const name = escapeHtml(scheme.official_name?.[lang] || scheme.name?.[lang] || scheme.name?.en);
  const dept = escapeHtml(scheme.department?.[lang] || scheme.department?.en || '');
  const summary = escapeHtml(scheme.summary?.[lang] || scheme.summary?.en || '');
  const benefit = escapeHtml(scheme.benefit?.[lang] || scheme.benefit?.en || '');
  const eligibility = escapeHtml(scheme.eligibility_notes?.[lang] || scheme.eligibility_notes?.en || '');
  const processText = escapeHtml(
    scheme.application_process?.[lang] || scheme.application_process?.en || '',
  );
  const verNote = escapeHtml(
    scheme.verification_note?.[lang] || scheme.verification_note?.en || '',
  );
  const verStatus = scheme.verification_status || 'verified';
  const verBadge = escapeHtml(VER_LABELS[verStatus]?.[lang] || VER_LABELS.verified[lang]);
  const lastVerified = escapeHtml(scheme.last_verified || '');
  const sourceUrl = escapeHtml(scheme.source_url || '');
  const evidenceUrl = escapeHtml(scheme.evidence_url || '');

  const exclusions = Array.isArray(scheme.exclusions?.[lang]) ? scheme.exclusions[lang] : [];
  const docs = Array.isArray(scheme.required_documents) ? scheme.required_documents : [];

  const grouped = {
    mandatory: docs.filter((d) => (d.requirement_type || 'mandatory') === 'mandatory'),
    conditional: docs.filter((d) => d.requirement_type === 'conditional'),
    confirm_with_department: docs.filter((d) => d.requirement_type === 'confirm_with_department'),
  };

  const renderDocList = (key) => {
    const items = grouped[key];
    if (!items || items.length === 0) return '';
    return `
      <h3>${escapeHtml(DOC_GROUP_LABELS[key][lang])}</h3>
      <ul>
        ${items
          .map((d) => {
            const canTag = d.needs_can
              ? ` <span class="badge-can">${isTa ? 'CAN / இ-சேவை' : 'CAN / e-Sevai'}</span>`
              : '';
            return `<li>${escapeHtml(d[lang] || d.en)}${canTag}</li>`;
          })
          .join('\n')}
      </ul>
    `;
  };

  const isWarn = verStatus === 'conflicting_sources' || verStatus === 'pending_verification';

  return `<!doctype html>
<html lang="${isTa ? 'ta' : 'en'}">
<head>
  <meta charset="UTF-8" />
  <title>${name} — Nalam AI</title>
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;600;700;800&family=Noto+Sans+Tamil:wght@400;600;700;800&display=swap" rel="stylesheet" />
  <style>
    @page { size: A4; margin: 14mm; }
    * { box-sizing: border-box; }
    body {
      margin: 0;
      padding: 20px;
      background: #FAF9F6;
      color: #111827;
      font-family: ${isTa ? '"Noto Sans Tamil", "Inter"' : '"Inter", "Noto Sans Tamil"'}, system-ui, sans-serif;
      font-size: 13px;
      line-height: ${isTa ? '1.75' : '1.55'};
    }
    .sheet {
      max-width: 794px;
      margin: 0 auto;
      background: #FFFFFF;
      border: 1px solid #D1D5DB;
      border-top: 6px solid #0F5C5C;
      padding: 24px 28px;
    }
    .brand {
      display: flex;
      justify-content: space-between;
      align-items: center;
      border-bottom: 2px solid #C88A1E;
      padding-bottom: 10px;
      margin-bottom: 16px;
    }
    .brand-title { font-size: 18px; font-weight: 800; color: #0F5C5C; }
    .brand-sub { font-size: 11px; color: #4B5563; }
    .status-pill {
      display: inline-block;
      padding: 3px 10px;
      border-radius: 999px;
      font-size: 11px;
      font-weight: 700;
      background: ${isWarn ? '#FEF3C7' : '#D1FAE5'};
      color: ${isWarn ? '#92400E' : '#065F46'};
    }
    h1 { margin: 8px 0 6px; font-size: 20px; color: #0F5C5C; line-height: 1.35; }
    h2 {
      margin: 16px 0 6px;
      font-size: 13px;
      text-transform: uppercase;
      letter-spacing: 0.03em;
      color: #0F5C5C;
      border-bottom: 1px solid #E5E7EB;
      padding-bottom: 3px;
      page-break-after: avoid;
    }
    h3 { margin: 10px 0 4px; font-size: 12px; color: #374151; }
    p, li { margin: 4px 0; }
    ul { margin: 4px 0 8px; padding-left: 18px; }
    .benefit-box {
      background: #FFFBEB;
      border: 1px solid #FCD34D;
      border-left: 4px solid #C88A1E;
      padding: 10px 12px;
      margin: 10px 0;
      font-weight: 700;
    }
    .warn-box {
      background: ${verStatus === 'conflicting_sources' ? '#FEF2F2' : '#FFFBEB'};
      border: 1px solid ${verStatus === 'conflicting_sources' ? '#FCA5A5' : '#FCD34D'};
      padding: 10px 12px;
      margin: 10px 0;
      font-size: 12px;
    }
    .badge-can {
      display: inline-block;
      font-size: 10px;
      font-weight: 700;
      background: #CCFBF1;
      color: #0F5C5C;
      padding: 1px 6px;
      border-radius: 4px;
    }
    a { color: #0F5C5C; word-break: break-all; }
    .footer {
      margin-top: 20px;
      padding-top: 10px;
      border-top: 1px solid #D1D5DB;
      font-size: 11px;
      color: #4B5563;
    }
    .print-bar { text-align: right; margin-bottom: 12px; }
    .print-btn {
      background: #0F5C5C;
      color: #fff;
      border: none;
      padding: 8px 16px;
      border-radius: 8px;
      font-weight: 700;
      cursor: pointer;
    }
    @media print {
      body { background: #fff; padding: 0; }
      .sheet { border: none; padding: 0; }
      .print-bar { display: none; }
    }
  </style>
</head>
<body>
  <div class="sheet">
    <div class="print-bar">
      <button class="print-btn" onclick="window.print()">${isTa ? 'PDF ஆக சேமி / அச்சிடு' : 'Print / Save as A4 PDF'}</button>
    </div>

    <div class="brand">
      <div>
        <div class="brand-title">${isTa ? 'நலம் AI' : 'Nalam AI'}</div>
        <div class="brand-sub">${isTa ? 'தமிழ்நாடு அரசு நலத்திட்ட வழிகாட்டி · 2026–27' : 'Tamil Nadu Welfare Scheme Navigator · 2026–27'}</div>
      </div>
      <span class="status-pill">${verBadge}</span>
    </div>

    <h1>${name}</h1>
    <p><strong>${isTa ? 'பொறுப்புத் துறை:' : 'Department:'}</strong> ${dept}</p>
    <p>${summary}</p>

    <div class="benefit-box">${isTa ? 'திட்டப் பலன்: ' : 'Benefit: '}${benefit}</div>

    ${verNote ? `<div class="warn-box">${verNote}</div>` : ''}

    <h2>${isTa ? 'தகுதி விதிகள்' : 'Eligibility Conditions'}</h2>
    <p>${eligibility}</p>

    ${
      exclusions.length > 0
        ? `<h2>${isTa ? 'விலக்கு விதிகள் & எச்சரிக்கைகள்' : 'Exclusions & Warnings'}</h2>
           <ul>${exclusions.map((ex) => `<li>${escapeHtml(ex)}</li>`).join('\n')}</ul>`
        : ''
    }

    <h2>${isTa ? 'தேவையான ஆவணங்கள்' : 'Required Documents'}</h2>
    ${renderDocList('mandatory')}
    ${renderDocList('conditional')}
    ${renderDocList('confirm_with_department')}

    <h2>${isTa ? 'விண்ணப்பிக்கும் முறை' : 'Application Procedure'}</h2>
    <p>${processText}</p>

    <h2>${isTa ? 'அதிகாரப்பூர்வ இணைப்புகள்' : 'Official Sources'}</h2>
    <p><strong>${isTa ? 'விண்ணப்ப தளம்:' : 'Application Portal:'}</strong> <a href="${sourceUrl}">${sourceUrl}</a></p>
    ${evidenceUrl && evidenceUrl !== sourceUrl ? `<p><strong>${isTa ? 'ஆதாரத் தளம்:' : 'Official Evidence:'}</strong> <a href="${evidenceUrl}">${evidenceUrl}</a></p>` : ''}
    <p><strong>${isTa ? 'கடைசியாகச் சரிபார்க்கப்பட்டது:' : 'Last Verified:'}</strong> ${lastVerified}</p>

    <div class="footer">
      <p>${
        isTa
          ? 'குறிப்பு: இது முதற்கட்ட வழிகாட்டுதலுக்கு மட்டுமே. இறுதித் தகுதி மற்றும் ஒப்புதலை சம்பந்தப்பட்ட தமிழ்நாடு / மத்திய அரசுத் துறையே முடிவு செய்யும்.'
          : 'Disclaimer: Preliminary guidance only. Final eligibility and approval are determined solely by the relevant Tamil Nadu / Central government department.'
      }</p>
      <p>Nalam AI · <a href="${escapeHtml(APP_URL)}">${escapeHtml(APP_URL)}</a></p>
    </div>
  </div>
</body>
</html>`;
}

/**
 * Exports a properly formatted A4 PDF via:
 *  - Native Android PrintManager bridge (window.NalamAndroidPdf) inside Capacitor APK,
 *    guaranteeing crisp Tamil Unicode HarfBuzz shaping & native Save-as-PDF / Share dialog.
 *  - Browser A4 Print window on desktop/mobile web (falls back to .html download if blocked).
 * Never silently fails; always returns { ok, method, error? }.
 */
export function openSchemePdfPrint(scheme, lang = 'en') {
  try {
    const html = buildSchemePdfHtml(scheme, lang);
    const safeSlug = sanitizeText(scheme.id || 'scheme').replace(/[^a-z0-9-_]/gi, '-');
    const jobName = `Nalam-AI-${safeSlug}-${lang}`;

    // 1. Native Android WebView PrintManager bridge
    if (
      typeof window !== 'undefined' &&
      window.NalamAndroidPdf &&
      typeof window.NalamAndroidPdf.printHtml === 'function'
    ) {
      const started = window.NalamAndroidPdf.printHtml(jobName, html);
      if (started) {
        return { ok: true, method: 'android_print_manager' };
      }
      return { ok: false, method: 'android_print_error', error: 'Native print dialog failed to start.' };
    }

    // 2. Desktop / Mobile Web browser A4 Print preview
    const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
    const blobUrl = URL.createObjectURL(blob);

    const popup = window.open(blobUrl, '_blank', 'noopener,noreferrer');
    if (popup) {
      setTimeout(() => URL.revokeObjectURL(blobUrl), 60000);
      return { ok: true, method: 'print_window' };
    }

    // 3. Fallback when popup blocked: download self-contained A4 HTML document
    const link = document.createElement('a');
    link.href = blobUrl;
    link.download = `${jobName}.html`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setTimeout(() => URL.revokeObjectURL(blobUrl), 5000);
    return { ok: true, method: 'download_fallback' };
  } catch (err) {
    return {
      ok: false,
      method: 'error',
      error: err?.message || 'Unable to generate PDF.',
    };
  }
}
