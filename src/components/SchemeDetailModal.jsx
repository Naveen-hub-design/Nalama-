import { useEffect, useRef, useState } from 'react';
import {
  X,
  CheckCircle2,
  ExternalLink,
  Info,
  ShieldCheck,
  CheckSquare,
  Square,
  AlertTriangle,
  AlertCircle,
  Lock,
  Printer,
  Share2,
  MessageCircle,
  ListChecks,
} from 'lucide-react';
import { openSchemePdfPrint } from '../utils/pdfGenerator';
import {
  buildSchemeShareText,
  buildChecklistShareText,
  buildBilingualSummaryText,
  buildWhatsAppUrl,
  shareNative,
  APP_URL,
} from '../utils/shareUtils';

const DOC_TYPE_STYLES = {
  mandatory: 'bg-red-50 text-red-700 border-red-200',
  conditional: 'bg-amber-50 text-amber-800 border-amber-200',
  confirm_with_department: 'bg-gray-100 text-gray-700 border-gray-200',
};

export default function SchemeDetailModal({
  evaluation,
  lang,
  t,
  checkedDocs,
  onToggleDoc,
  onClose,
}) {
  const closeBtnRef = useRef(null);
  const [includeProgress, setIncludeProgress] = useState(false);
  const [shareFeedback, setShareFeedback] = useState('');

  useEffect(() => {
    const previouslyFocused = document.activeElement;
    closeBtnRef.current?.focus();

    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = '';
      if (previouslyFocused && typeof previouslyFocused.focus === 'function') {
        previouslyFocused.focus();
      }
    };
  }, [onClose]);

  if (!evaluation) return null;

  const { scheme, eligibilityState, reasons, missingReasons } = evaluation;
  const docs = scheme.required_documents;
  const doneCount = docs.filter((d) => checkedDocs[d.id]).length;
  const hasCanDoc = docs.some((d) => d.needs_can) || scheme.eligibility_rules.requires_tn_certificate;

  const verStatus = scheme.verification_status || 'verified';
  const isConflict = verStatus === 'conflicting_sources';
  const isPending = verStatus === 'pending_verification';
  const canNativeShare =
    typeof navigator !== 'undefined' && typeof navigator.share === 'function';

  const shareLabels = t?.share || {};

  const handlePrintPdf = () => {
    const res = openSchemePdfPrint(scheme, lang);
    if (!res.ok) {
      setShareFeedback(shareLabels.pdfError || 'Could not open PDF export.');
      return;
    }
    if (res.method === 'android_print_manager') {
      setShareFeedback(shareLabels.pdfAndroidOpened || 'Opening Android Save-as-PDF / Print dialog…');
    } else if (res.method === 'print_window') {
      setShareFeedback(shareLabels.pdfOpened || 'A4 PDF print view opened.');
    } else {
      setShareFeedback(shareLabels.pdfFallback || 'Downloaded printable A4 file.');
    }
  };

  const handleNativeShare = async () => {
    const res = await shareNative({
      title: scheme.name[lang],
      text: buildSchemeShareText(scheme, lang),
      url: APP_URL,
    });
    if (res.shared) {
      setShareFeedback(shareLabels.sharedOk || 'Shared successfully.');
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 backdrop-blur-[2px] sm:items-center sm:p-4 animate-fade-in"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="scheme-modal-title"
    >
      <div
        className="animate-slide-up flex max-h-[90vh] w-full max-w-lg flex-col overflow-hidden rounded-t-3xl bg-[#FAF9F6] shadow-2xl sm:rounded-3xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Sheet Header */}
        <div className="flex items-start justify-between gap-3 border-b border-gray-200 bg-white px-5 py-4">
          <div className="min-w-0">
            <div className="mb-1 flex flex-wrap items-center gap-1.5">
              <span
                className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                  scheme.level === 'state'
                    ? 'bg-teal-100 text-[#0F5C5C]'
                    : 'bg-amber-100 text-amber-800'
                }`}
              >
                {scheme.level === 'state' ? t.stateLabel : t.centralLabel}
              </span>
              {isConflict ? (
                <span className="inline-flex items-center gap-1 rounded-full bg-red-100 px-2.5 py-0.5 text-[11px] font-bold text-red-800">
                  <AlertTriangle className="h-3 w-3" aria-hidden="true" />
                  {t.conflictBadge}
                </span>
              ) : isPending ? (
                <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2.5 py-0.5 text-[11px] font-bold text-amber-900">
                  <AlertCircle className="h-3 w-3" aria-hidden="true" />
                  {t.pendingBadge}
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700">
                  <ShieldCheck className="h-3 w-3" aria-hidden="true" />
                  {t.verifiedBadge}
                </span>
              )}
              <span className="text-[11px] font-medium text-gray-500">
                {t.modal.lastVerified.replace('{date}', scheme.last_verified)}
              </span>
            </div>
            <h2
              id="scheme-modal-title"
              className="break-words text-xl font-extrabold leading-snug text-gray-900"
            >
              {scheme.name[lang]}
            </h2>
          </div>

          <button
            ref={closeBtnRef}
            type="button"
            onClick={onClose}
            aria-label={t.modal.close}
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-gray-100 text-gray-700 transition hover:bg-gray-200"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 space-y-4 overflow-y-auto px-5 py-5">
          {/* Verification note / warning */}
          {scheme.verification_note && (
            <section
              className={`rounded-2xl border p-3.5 text-xs leading-relaxed ${
                isConflict
                  ? 'border-red-200 bg-red-50 text-red-950'
                  : isPending
                    ? 'border-amber-200 bg-amber-50 text-amber-950'
                    : 'border-emerald-200 bg-emerald-50/60 text-emerald-950'
              }`}
            >
              <div className="flex items-start gap-2">
                {isConflict || isPending ? (
                  <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                ) : (
                  <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700" aria-hidden="true" />
                )}
                <span>{scheme.verification_note[lang]}</span>
              </div>
            </section>
          )}

          {/* Benefit */}
          <section className="rounded-2xl border border-amber-200 bg-amber-50 p-4">
            <div className="text-xs font-bold uppercase tracking-wide text-amber-800">
              {t.modal.benefitTitle}
            </div>
            <p className="mt-1 text-base font-extrabold leading-snug text-amber-950">
              {scheme.benefit[lang]}
            </p>
            <p className="mt-1.5 text-sm leading-relaxed text-amber-900/90">
              {scheme.summary[lang]}
            </p>
          </section>

          {/* Department */}
          {scheme.department && (
            <section>
              <h3 className="mb-1 text-xs font-bold uppercase tracking-wide text-gray-500">
                {t.modal.departmentTitle}
              </h3>
              <p className="text-sm font-semibold text-gray-800">{scheme.department[lang]}</p>
            </section>
          )}

          {/* Preliminary Assessment Reasons */}
          {(evaluation.summaryExplanation?.[lang] ||
            reasons[lang].length > 0 ||
            missingReasons[lang].length > 0) && (
            <section>
              <h3 className="mb-2 text-xs font-bold uppercase tracking-wide text-[#0F5C5C]">
                {t.modal.whyYouQualifyTitle} · {t.states[eligibilityState]}
              </h3>
              <div className="space-y-2 rounded-2xl border border-teal-200 bg-teal-50/50 p-3.5">
                {evaluation.summaryExplanation?.[lang] && (
                  <p className="text-xs font-semibold leading-relaxed text-[#0F5C5C]">
                    {evaluation.summaryExplanation[lang]}
                  </p>
                )}
                <ul className="space-y-1.5">
                  {reasons[lang].map((reason, idx) => (
                    <li
                      key={`r-${idx}`}
                      className="flex items-start gap-2 text-sm font-medium text-emerald-950"
                    >
                      <CheckCircle2
                        className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600"
                        aria-hidden="true"
                      />
                      <span>{reason}</span>
                    </li>
                  ))}
                  {missingReasons[lang].map((msg, idx) => (
                    <li
                      key={`m-${idx}`}
                      className="flex items-start gap-2 text-sm font-medium text-amber-950"
                    >
                      <AlertCircle
                        className="mt-0.5 h-4 w-4 shrink-0 text-amber-600"
                        aria-hidden="true"
                      />
                      <span>{msg}</span>
                    </li>
                  ))}
                </ul>
                <p className="border-t border-teal-200/70 pt-2 text-[11px] font-medium text-gray-600">
                  {t.results.preliminaryNotice}
                </p>
              </div>
            </section>
          )}

          {/* Eligibility Notes */}
          <section>
            <h3 className="mb-1 text-xs font-bold uppercase tracking-wide text-gray-500">
              {t.modal.eligibilityTitle}
            </h3>
            <p className="text-sm leading-relaxed text-gray-700">
              {scheme.eligibility_notes[lang]}
            </p>
          </section>

          {/* Exclusions */}
          {scheme.exclusions?.[lang]?.length > 0 && (
            <section>
              <h3 className="mb-1.5 text-xs font-bold uppercase tracking-wide text-red-700">
                {t.modal.exclusionsTitle}
              </h3>
              <ul className="list-disc space-y-1 pl-5 text-sm leading-relaxed text-gray-700">
                {scheme.exclusions[lang].map((ex, idx) => (
                  <li key={idx}>{ex}</li>
                ))}
              </ul>
            </section>
          )}

          {/* Application Process */}
          {scheme.application_process && (
            <section>
              <h3 className="mb-1 text-xs font-bold uppercase tracking-wide text-gray-500">
                {t.modal.processTitle}
              </h3>
              <p className="text-sm leading-relaxed text-gray-700">
                {scheme.application_process[lang]}
              </p>
            </section>
          )}

          {/* Interactive Required Documents Checklist */}
          <section>
            <div className="mb-2.5 flex items-center justify-between">
              <h3 className="text-sm font-extrabold text-gray-900">
                {t.modal.checklistTitle}
              </h3>
              <span className="rounded-full bg-teal-100 px-2.5 py-0.5 text-xs font-bold text-[#0F5C5C]">
                {t.modal.checklistProgress
                  .replace('{done}', String(doneCount))
                  .replace('{total}', String(docs.length))}
              </span>
            </div>

            <div className="space-y-2">
              {docs.map((doc) => {
                const isChecked = Boolean(checkedDocs[doc.id]);
                const reqType = doc.requirement_type || 'mandatory';
                return (
                  <button
                    key={doc.id}
                    type="button"
                    onClick={() => onToggleDoc(scheme.id, doc.id)}
                    aria-pressed={isChecked}
                    className={`flex min-h-[52px] w-full items-start gap-3 rounded-xl border-2 px-3.5 py-3 text-left transition active:scale-[0.99] ${
                      isChecked
                        ? 'border-emerald-600 bg-emerald-50 text-emerald-950'
                        : 'border-gray-200 bg-white text-gray-800 hover:border-teal-500'
                    }`}
                  >
                    {isChecked ? (
                      <CheckSquare
                        className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600"
                        aria-hidden="true"
                      />
                    ) : (
                      <Square
                        className="mt-0.5 h-5 w-5 shrink-0 text-gray-400"
                        aria-hidden="true"
                      />
                    )}
                    <div className="min-w-0 flex-1">
                      <div
                        className={`text-sm font-semibold leading-snug ${
                          isChecked ? 'line-through decoration-emerald-600/60' : ''
                        }`}
                      >
                        {doc[lang]}
                      </div>
                      <div className="mt-1 flex flex-wrap gap-1.5">
                        <span
                          className={`inline-flex items-center rounded-md border px-2 py-0.5 text-[10px] font-bold ${DOC_TYPE_STYLES[reqType] || DOC_TYPE_STYLES.mandatory}`}
                        >
                          {t.modal.docTypes[reqType] || reqType}
                        </span>
                        {doc.needs_can && (
                          <span className="inline-flex items-center rounded-md bg-teal-100 px-2 py-0.5 text-[10px] font-bold text-[#0F5C5C]">
                            {t.modal.needsCanBadge}
                          </span>
                        )}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>

            <p className="mt-2.5 flex items-center gap-1.5 text-[11px] font-medium text-gray-500">
              <Lock className="h-3.5 w-3.5 shrink-0 text-[#0F5C5C]" aria-hidden="true" />
              <span>{t.modal.privacyReminder}</span>
            </p>
          </section>

          {/* Share, Print & PDF Export */}
          <section className="rounded-2xl border border-gray-200 bg-white p-4">
            <div className="mb-3 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={handlePrintPdf}
                className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-1.5 rounded-xl border border-[#0F5C5C] bg-teal-50 px-3 py-2 text-xs font-bold text-[#0F5C5C] transition hover:bg-teal-100 active:scale-95"
              >
                <Printer className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{shareLabels.downloadPdf || 'Print / PDF'}</span>
              </button>

              <a
                href={buildWhatsAppUrl(buildSchemeShareText(scheme, lang))}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-1.5 rounded-xl border border-emerald-700/30 bg-emerald-50 px-3 py-2 text-xs font-bold text-emerald-800 transition hover:bg-emerald-100 active:scale-95"
              >
                <MessageCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{shareLabels.whatsappBtn || 'WhatsApp'}</span>
              </a>

              {canNativeShare && (
                <button
                  type="button"
                  onClick={handleNativeShare}
                  className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border border-gray-300 bg-gray-50 px-3 py-2 text-xs font-bold text-gray-800 transition hover:bg-gray-100 active:scale-95"
                >
                  <Share2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{shareLabels.nativeShareBtn || 'Share'}</span>
                </button>
              )}
            </div>

            <div className="flex flex-wrap gap-2">
              <a
                href={buildWhatsAppUrl(buildBilingualSummaryText(scheme))}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-1.5 rounded-xl border border-amber-300 bg-amber-50 px-3 py-2 text-xs font-bold text-amber-900 transition hover:bg-amber-100 active:scale-95"
              >
                <MessageCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>{shareLabels.bilingualSummaryBtn || 'Bilingual Summary'}</span>
              </a>

              <a
                href={buildWhatsAppUrl(
                  buildChecklistShareText(scheme, lang, checkedDocs, includeProgress),
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-1.5 rounded-xl border border-gray-300 bg-white px-3 py-2 text-xs font-bold text-gray-800 transition hover:bg-gray-100 active:scale-95"
              >
                <ListChecks className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{shareLabels.shareChecklistBtn || 'Share Checklist'}</span>
              </a>
            </div>

            <label className="mt-3 flex min-h-[44px] cursor-pointer items-center gap-2 text-xs font-medium text-gray-700">
              <input
                type="checkbox"
                checked={includeProgress}
                onChange={(e) => setIncludeProgress(e.target.checked)}
                className="h-4 w-4 rounded border-gray-300 accent-[#0F5C5C]"
              />
              <span>{shareLabels.includeProgressLabel || 'Include checklist progress'}</span>
            </label>

            <p className="mt-1 text-[11px] text-gray-500">
              {shareLabels.shareNote || 'Text link only — no PDF file or private profile data is attached.'}
            </p>

            {shareFeedback && (
              <p
                role="status"
                aria-live="polite"
                className="mt-2 rounded-lg bg-teal-50 px-2.5 py-1.5 text-xs font-semibold text-[#0F5C5C]"
              >
                {shareFeedback}
              </p>
            )}
          </section>

          {/* CAN Number / e-Sevai Tip */}
          {hasCanDoc && (
            <section className="rounded-2xl border border-teal-200 bg-teal-50 p-4">
              <div className="flex items-start gap-2.5">
                <Info
                  className="mt-0.5 h-5 w-5 shrink-0 text-[#0F5C5C]"
                  aria-hidden="true"
                />
                <div className="text-sm leading-relaxed text-teal-950">
                  <div className="font-extrabold">{t.modal.canTitle}</div>
                  <p className="mt-1 text-teal-900">{t.modal.canBody}</p>
                  <a
                    href="https://www.tnesevai.tn.gov.in/Citizen"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-2 inline-flex items-center gap-1 font-bold text-[#0F5C5C] underline underline-offset-2 hover:text-[#0A4242]"
                  >
                    <span>{t.modal.canPortalBtn}</span>
                    <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                </div>
              </div>
            </section>
          )}

          {/* Evidence Link */}
          {scheme.evidence_url && scheme.evidence_url !== scheme.source_url && (
            <a
              href={scheme.evidence_url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0F5C5C] underline underline-offset-2"
            >
              <span>{t.modal.evidenceLink}</span>
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
          )}
        </div>

        {/* Sticky Bottom CTA */}
        <div className="border-t border-gray-200 bg-white px-5 pt-3.5 pb-[max(0.875rem,env(safe-area-inset-bottom,0px))]">
          <a
            href={scheme.source_url}
            target="_blank"
            rel="noopener noreferrer"
            className="flex min-h-[52px] w-full items-center justify-center gap-2 rounded-xl bg-[#0F5C5C] px-4 text-base font-bold text-white shadow-sm transition hover:bg-[#0A4242] active:scale-[0.99]"
          >
            <span>{scheme.portal_label[lang]}</span>
            <ExternalLink className="h-4.5 w-4.5" aria-hidden="true" />
          </a>
        </div>
      </div>
    </div>
  );
}
