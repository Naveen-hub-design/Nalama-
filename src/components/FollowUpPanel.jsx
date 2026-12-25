import { ClipboardCheck, Lock } from 'lucide-react';
import { FOLLOW_UP_QUESTIONS } from '../utils/matchingEngine';

export default function FollowUpPanel({
  activeFollowUpIds,
  followUps,
  onChange,
  lang,
  t,
}) {
  if (!activeFollowUpIds || activeFollowUpIds.length === 0) return null;

  return (
    <section className="rounded-2xl border border-teal-900/15 bg-white p-4 shadow-xs">
      <div className="mb-3 flex items-start gap-2.5">
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-teal-50 text-[#0F5C5C]">
          <ClipboardCheck className="h-4.5 w-4.5" aria-hidden="true" />
        </div>
        <div>
          <h2 className="text-base font-extrabold leading-snug text-gray-900">
            {t.followUp.title}
          </h2>
          <p className="mt-0.5 text-xs leading-relaxed text-gray-600">
            {t.followUp.subtitle}
          </p>
        </div>
      </div>

      <div className="space-y-3.5">
        {activeFollowUpIds.map((qId) => {
          const q = FOLLOW_UP_QUESTIONS[qId];
          if (!q) return null;
          const current = followUps[qId] || '';
          return (
            <div
              key={qId}
              role="group"
              aria-labelledby={`followup-label-${qId}`}
              className="rounded-xl border border-gray-200 bg-[#FAF9F6] p-3"
            >
              <div
                id={`followup-label-${qId}`}
                className="mb-2 text-xs font-bold leading-snug text-gray-800 break-words"
              >
                {q.label[lang]}
              </div>
              <div className="flex flex-wrap gap-2">
                {q.options.map((opt) => {
                  const selected = current === opt.value;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => onChange(qId, selected ? '' : opt.value)}
                      aria-pressed={selected}
                      className={`min-h-[44px] rounded-lg border px-3.5 py-2 text-xs font-bold transition active:scale-95 ${
                        selected
                          ? 'border-[#0F5C5C] bg-[#0F5C5C] text-white'
                          : 'border-gray-300 bg-white text-gray-700 hover:border-teal-600'
                      }`}
                    >
                      {opt[lang]}
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>

      <p className="mt-3 flex items-center gap-1.5 text-[11px] font-medium text-gray-500">
        <Lock className="h-3.5 w-3.5 shrink-0 text-[#0F5C5C]" aria-hidden="true" />
        <span>{t.followUp.privacyNote}</span>
      </p>
    </section>
  );
}
