import { CheckCircle2, ChevronRight, ShieldCheck, AlertCircle } from 'lucide-react';

export default function SchemeCard({ evaluation, lang, t, onOpen, checkedCount }) {
  const { scheme, eligible, reasons, gaps } = evaluation;
  const totalDocs = scheme.required_documents.length;

  return (
    <article
      className={`rounded-2xl border p-4 shadow-xs transition ${
        eligible
          ? 'border-teal-900/15 bg-white hover:border-[#0F5C5C]/40'
          : 'border-gray-200 bg-gray-50/90'
      }`}
    >
      {/* Top badges */}
      <div className="mb-2.5 flex flex-wrap items-center gap-1.5">
        <span
          className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
            scheme.level === 'state'
              ? 'bg-teal-100 text-[#0F5C5C]'
              : 'bg-amber-100 text-amber-800'
          }`}
        >
          {scheme.level === 'state' ? t.stateLabel : t.centralLabel}
        </span>
        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700">
          <ShieldCheck className="h-3 w-3" aria-hidden="true" />
          {t.verifiedBadge}
        </span>
        {eligible && checkedCount > 0 && (
          <span className="ml-auto text-[11px] font-bold text-[#0F5C5C]">
            {t.modal.checklistProgress
              .replace('{done}', String(checkedCount))
              .replace('{total}', String(totalDocs))}
          </span>
        )}
      </div>

      {/* Title */}
      <h3 className="text-lg font-extrabold leading-snug text-gray-900">
        {scheme.name[lang]}
      </h3>

      {/* Benefit Highlight */}
      <div
        className={`mt-2 rounded-xl px-3 py-2 text-sm font-bold leading-snug ${
          eligible ? 'bg-amber-50 text-amber-900 border border-amber-200/70' : 'bg-white text-gray-700 border border-gray-200'
        }`}
      >
        {scheme.benefit[lang]}
      </div>

      {/* Explanation: Why you qualify OR Why not matched */}
      {eligible ? (
        <div className="mt-3">
          <div className="mb-1.5 text-xs font-bold uppercase tracking-wide text-emerald-700">
            {t.results.whyQualify}
          </div>
          <ul className="space-y-1">
            {reasons[lang].map((reason, idx) => (
              <li
                key={idx}
                className="flex items-start gap-2 text-sm leading-snug text-gray-700"
              >
                <CheckCircle2
                  className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600"
                  aria-hidden="true"
                />
                <span>{reason}</span>
              </li>
            ))}
          </ul>
        </div>
      ) : (
        <div className="mt-3 flex items-start gap-2 text-sm leading-snug text-gray-600">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" aria-hidden="true" />
          <span>
            <strong className="text-gray-800">{t.results.notMatchedPrefix}</strong>{' '}
            {gaps[lang].join(' · ')}
          </span>
        </div>
      )}

      {/* Action CTA */}
      <button
        type="button"
        onClick={() => onOpen(evaluation)}
        className={`mt-4 flex min-h-[48px] w-full items-center justify-center gap-1.5 rounded-xl px-4 text-sm font-bold transition active:scale-[0.99] ${
          eligible
            ? 'bg-[#0F5C5C] text-white hover:bg-[#0A4242]'
            : 'border border-gray-300 bg-white text-gray-800 hover:bg-gray-100'
        }`}
      >
        <span>{t.results.viewChecklist}</span>
        <ChevronRight className="h-4 w-4" aria-hidden="true" />
      </button>
    </article>
  );
}
