import {
  CheckCircle2,
  ChevronRight,
  ShieldCheck,
  AlertCircle,
  AlertTriangle,
  HelpCircle,
  ExternalLink,
  Share2,
} from 'lucide-react';
import { buildSchemeShareText, buildWhatsAppUrl } from '../utils/shareUtils';

export default function SchemeCard({ evaluation, lang, t, onOpen, checkedCount }) {
  const { scheme, eligibilityState, reasons, gaps, missingReasons } = evaluation;
  const totalDocs = scheme.required_documents.length;

  const isLikely = eligibilityState === 'likely_eligible';
  const isMoreInfo = eligibilityState === 'more_info_required';

  const verStatus = scheme.verification_status || 'verified';
  const isConflict = verStatus === 'conflicting_sources';
  const isPending = verStatus === 'pending_verification';

  return (
    <article
      className={`rounded-2xl border p-4 shadow-xs transition ${
        isLikely
          ? 'border-emerald-700/25 bg-white hover:border-[#0F5C5C]/40'
          : isMoreInfo
            ? 'border-amber-400/60 bg-white hover:border-amber-500'
            : 'border-gray-200 bg-gray-50/90'
      }`}
    >
      {/* Top badges: Level + Govt Verification Status + Date */}
      <div className="mb-2 flex flex-wrap items-center gap-1.5">
        <span
          className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
            scheme.level === 'state'
              ? 'bg-teal-100 text-[#0F5C5C]'
              : 'bg-amber-100 text-amber-800'
          }`}
        >
          {scheme.level === 'state' ? t.stateLabel : t.centralLabel}
        </span>

        {scheme.benefit_type === 'administrative_service' && (
          <span className="inline-flex items-center rounded-full bg-indigo-50 px-2.5 py-0.5 text-[11px] font-bold text-indigo-800 border border-indigo-200">
            {t.adminServiceBadge}
          </span>
        )}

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

        <span className="ml-auto text-[10px] font-semibold text-gray-500">
          {scheme.last_verified}
        </span>
      </div>

      {/* Preliminary Eligibility State Badge */}
      <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
        <span
          className={`inline-flex items-center gap-1 rounded-lg px-2 py-0.5 text-[11px] font-extrabold ${
            isLikely
              ? 'bg-emerald-100 text-emerald-800'
              : isMoreInfo
                ? 'bg-amber-100 text-amber-900'
                : 'bg-gray-200 text-gray-700'
          }`}
        >
          {isLikely && <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />}
          {isMoreInfo && <HelpCircle className="h-3.5 w-3.5" aria-hidden="true" />}
          {!isLikely && !isMoreInfo && <AlertCircle className="h-3.5 w-3.5" aria-hidden="true" />}
          <span>
            {t.preliminaryBadge}: {t.states[eligibilityState]}
          </span>
        </span>
        {checkedCount > 0 && (
          <span className="text-[11px] font-bold text-[#0F5C5C]">
            {t.modal.checklistProgress
              .replace('{done}', String(checkedCount))
              .replace('{total}', String(totalDocs))}
          </span>
        )}
      </div>

      {/* Title */}
      <h3 className="break-words text-lg font-extrabold leading-snug text-gray-900">
        {scheme.name[lang]}
      </h3>

      {/* Benefit Highlight */}
      <div
        className={`mt-2 rounded-xl px-3 py-2 text-sm font-bold leading-snug ${
          isLikely
            ? 'border border-amber-200/70 bg-amber-50 text-amber-950'
            : 'border border-gray-200 bg-[#FAF9F6] text-gray-800'
        }`}
      >
        {scheme.benefit[lang]}
      </div>

      {/* Verification warning for pending or conflicting schemes */}
      {(isConflict || isPending) && scheme.verification_note && (
        <div
          className={`mt-2.5 flex items-start gap-2 rounded-xl border p-2.5 text-xs leading-snug ${
            isConflict
              ? 'border-red-200 bg-red-50 text-red-900'
              : 'border-amber-200 bg-amber-50 text-amber-950'
          }`}
        >
          <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>{scheme.verification_note[lang]}</span>
        </div>
      )}

      {/* Plain-language Summary Explanation */}
      {evaluation.summaryExplanation?.[lang] && (
        <p className="mt-2.5 text-xs leading-relaxed text-gray-700">
          <strong className="text-gray-900">{t.results.explanationLabel}:</strong>{' '}
          {evaluation.summaryExplanation[lang]}
        </p>
      )}

      {/* Explanations */}
      {isLikely && (
        <div className="mt-3">
          <div className="mb-1.5 text-xs font-bold uppercase tracking-wide text-emerald-700">
            {t.results.whyQualify}
          </div>
          <ul className="space-y-1">
            {reasons[lang].map((reason, idx) => (
              <li key={idx} className="flex items-start gap-2 text-sm leading-snug text-gray-700">
                <CheckCircle2
                  className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600"
                  aria-hidden="true"
                />
                <span>{reason}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {isMoreInfo && (
        <div className="mt-3">
          <div className="mb-1.5 text-xs font-bold uppercase tracking-wide text-amber-800">
            {t.results.neededInfo}
          </div>
          <ul className="space-y-1">
            {missingReasons[lang].map((msg, idx) => (
              <li key={idx} className="flex items-start gap-2 text-sm leading-snug text-gray-700">
                <HelpCircle
                  className="mt-0.5 h-4 w-4 shrink-0 text-amber-600"
                  aria-hidden="true"
                />
                <span>{msg}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {!isLikely && !isMoreInfo && (
        <div className="mt-3 flex items-start gap-2 text-sm leading-snug text-gray-600">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" aria-hidden="true" />
          <span>
            <strong className="text-gray-800">{t.results.notMatchedPrefix}</strong>{' '}
            {gaps[lang].join(' · ')}
          </span>
        </div>
      )}

      {/* Actions */}
      <div className="mt-4 flex gap-2">
        <button
          type="button"
          onClick={() => onOpen(evaluation)}
          className={`flex min-h-[46px] flex-1 items-center justify-center gap-1.5 rounded-xl px-3 text-sm font-bold transition active:scale-[0.99] ${
            isLikely
              ? 'bg-[#0F5C5C] text-white hover:bg-[#0A4242]'
              : 'border border-gray-300 bg-white text-gray-800 hover:bg-gray-100'
          }`}
        >
          <span>{t.results.viewChecklist}</span>
          <ChevronRight className="h-4 w-4" aria-hidden="true" />
        </button>

        <a
          href={buildWhatsAppUrl(buildSchemeShareText(scheme, lang))}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`${t?.share?.whatsappBtn || 'WhatsApp'}: ${scheme.name[lang]}`}
          title={t?.share?.whatsappBtn || 'WhatsApp'}
          className="flex min-h-[46px] min-w-[44px] shrink-0 items-center justify-center rounded-xl border border-emerald-700/25 bg-emerald-50 px-3 text-emerald-700 transition hover:bg-emerald-100"
        >
          <Share2 className="h-4 w-4" aria-hidden="true" />
        </a>

        <a
          href={scheme.source_url}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={scheme.portal_label[lang]}
          className="flex min-h-[46px] min-w-[44px] shrink-0 items-center justify-center rounded-xl border border-teal-800/25 bg-teal-50 px-3 text-[#0F5C5C] transition hover:bg-teal-100"
        >
          <ExternalLink className="h-4 w-4" aria-hidden="true" />
        </a>
      </div>
    </article>
  );
}
