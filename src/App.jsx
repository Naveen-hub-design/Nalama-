import { useEffect, useMemo, useState } from 'react';
import {
  RotateCcw,
  SlidersHorizontal,
  ChevronDown,
  ChevronUp,
  CheckCircle2,
  HelpCircle,
  SearchX,
} from 'lucide-react';
import schemesData from './data/schemes.json';
import { translations } from './data/translations';
import { matchSchemes } from './utils/matchingEngine';
import Header from './components/Header';
import StepWizard from './components/StepWizard';
import FollowUpPanel from './components/FollowUpPanel';
import SchemeCard from './components/SchemeCard';
import SchemeDetailModal from './components/SchemeDetailModal';
import PwaStatusBar from './components/PwaStatusBar';

const STORAGE_KEY_LANG = 'nalam_ai_lang';
const STORAGE_KEY_DOCS = 'nalam_ai_docs_v1';

const DEFAULT_PROFILE = {
  age: '',
  gender: '',
  occupations: [],
  income: '',
};

export default function App() {
  const [lang, setLang] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_LANG);
      return saved === 'ta' ? 'ta' : 'en';
    } catch {
      return 'en';
    }
  });

  const [step, setStep] = useState(0);
  const [showResults, setShowResults] = useState(false);
  const [profile, setProfile] = useState(DEFAULT_PROFILE);
  const [followUps, setFollowUps] = useState({});
  const [selectedEvaluation, setSelectedEvaluation] = useState(null);
  const [showOtherSchemes, setShowOtherSchemes] = useState(false);

  const [checkedDocsByScheme, setCheckedDocsByScheme] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_DOCS);
      return saved ? JSON.parse(saved) : {};
    } catch {
      return {};
    }
  });

  const t = translations[lang];

  useEffect(() => {
    document.documentElement.lang = lang;
    try {
      localStorage.setItem(STORAGE_KEY_LANG, lang);
    } catch {
      // ignore storage errors
    }
  }, [lang]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_DOCS, JSON.stringify(checkedDocsByScheme));
    } catch {
      // ignore storage errors
    }
  }, [checkedDocsByScheme]);

  // Android / browser hardware back-button support:
  // Closes open modal first, then returns from Results -> Wizard -> previous step.
  useEffect(() => {
    const handlePopState = () => {
      if (selectedEvaluation) {
        setSelectedEvaluation(null);
      } else if (showResults) {
        setShowResults(false);
      } else if (step > 0) {
        setStep((prev) => Math.max(0, prev - 1));
      }
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, [selectedEvaluation, showResults, step]);

  useEffect(() => {
    if (selectedEvaluation || showResults || step > 0) {
      if (window.history.state?.nalamDepth !== `${step}-${showResults}-${Boolean(selectedEvaluation)}`) {
        window.history.pushState(
          { nalamDepth: `${step}-${showResults}-${Boolean(selectedEvaluation)}` },
          '',
        );
      }
    }
  }, [selectedEvaluation, showResults, step]);

  const { likelyEligible, moreInfo, ineligible, activeFollowUpIds } = useMemo(
    () => matchSchemes(schemesData, profile, followUps),
    [profile, followUps],
  );

  const handleToggleLang = () => setLang((prev) => (prev === 'en' ? 'ta' : 'en'));

  const handleFollowUpChange = (qId, value) => {
    setFollowUps((prev) => ({ ...prev, [qId]: value }));
  };

  const handleToggleDoc = (schemeId, docId) => {
    setCheckedDocsByScheme((prev) => {
      const schemeDocs = prev[schemeId] || {};
      return {
        ...prev,
        [schemeId]: {
          ...schemeDocs,
          [docId]: !schemeDocs[docId],
        },
      };
    });
  };

  const getCheckedCount = (schemeId) => {
    const schemeDocs = checkedDocsByScheme[schemeId] || {};
    return Object.values(schemeDocs).filter(Boolean).length;
  };

  const handleReset = () => {
    setProfile(DEFAULT_PROFILE);
    setFollowUps({});
    setStep(0);
    setShowResults(false);
    setSelectedEvaluation(null);
    setShowOtherSchemes(false);
  };

  const handleEditAnswers = () => {
    setShowResults(false);
    setStep(0);
  };

  return (
    <div className="min-h-screen bg-[#FAF9F6] text-gray-900">
      <Header
        lang={lang}
        onToggleLang={handleToggleLang}
        t={t}
        onGoHome={() => {
          if (showResults) setShowResults(false);
        }}
      />

      <PwaStatusBar t={t} />

      <main className="mx-auto max-w-lg px-4 pb-12 pt-3">
        {!showResults ? (
          <StepWizard
            step={step}
            setStep={setStep}
            profile={profile}
            setProfile={setProfile}
            onComplete={() => {
              setShowResults(true);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            t={t}
          />
        ) : (
          <div className="space-y-5 animate-fade-in">
            {/* Results Summary Banner */}
            <section className="rounded-2xl bg-gradient-to-br from-[#0F5C5C] to-[#0A4242] p-5 text-white shadow-sm">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h1 className="text-2xl font-extrabold leading-tight">
                    {t.results.title}
                  </h1>
                  <p
                    role="status"
                    aria-live="polite"
                    className="mt-1 flex items-center gap-1.5 text-sm font-semibold text-amber-200"
                  >
                    <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>
                      {t.results.matchedCount
                        .replace('{likely}', String(likelyEligible.length))
                        .replace('{pending}', String(moreInfo.length))}
                    </span>
                  </p>
                </div>
              </div>

              {/* Compact profile chips */}
              <div className="mt-3.5 flex flex-wrap gap-1.5 text-xs font-semibold">
                <span className="rounded-full bg-white/15 px-2.5 py-1">
                  {profile.age} {t.steps.age.yearsLabel}
                </span>
                <span className="rounded-full bg-white/15 px-2.5 py-1">
                  {t.steps.gender.options[profile.gender]}
                </span>
                {profile.occupations.map((occ) => (
                  <span key={occ} className="rounded-full bg-white/15 px-2.5 py-1">
                    {t.steps.occupation.options[occ]}
                  </span>
                ))}
                <span className="rounded-full bg-white/15 px-2.5 py-1">
                  {t.steps.income.options[profile.income]}
                </span>
              </div>

              {/* Actions */}
              <div className="mt-4 flex gap-2.5">
                <button
                  type="button"
                  onClick={handleEditAnswers}
                  className="flex min-h-[44px] flex-1 items-center justify-center gap-1.5 rounded-xl bg-white px-3 text-sm font-bold text-[#0F5C5C] transition hover:bg-teal-50 active:scale-95"
                >
                  <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
                  <span>{t.editAnswers}</span>
                </button>
                <button
                  type="button"
                  onClick={handleReset}
                  className="flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border border-white/30 bg-white/10 px-4 text-sm font-bold text-white transition hover:bg-white/20 active:scale-95"
                >
                  <RotateCcw className="h-4 w-4" aria-hidden="true" />
                  <span>{t.startOver}</span>
                </button>
              </div>
            </section>

            {/* Conditional Follow-up Questions */}
            <FollowUpPanel
              activeFollowUpIds={activeFollowUpIds}
              followUps={followUps}
              onChange={handleFollowUpChange}
              lang={lang}
              t={t}
            />

            {/* Section 1: Likely Eligible */}
            {likelyEligible.length > 0 && (
              <section className="space-y-3.5" aria-label={t.results.likelySectionTitle}>
                <h2 className="flex items-center gap-2 text-base font-extrabold text-emerald-800">
                  <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
                  <span>
                    {t.results.likelySectionTitle} ({likelyEligible.length})
                  </span>
                </h2>
                {likelyEligible.map((evaluation) => (
                  <SchemeCard
                    key={evaluation.scheme.id}
                    evaluation={evaluation}
                    lang={lang}
                    t={t}
                    checkedCount={getCheckedCount(evaluation.scheme.id)}
                    onOpen={setSelectedEvaluation}
                  />
                ))}
              </section>
            )}

            {/* Section 2: More Information Required */}
            {moreInfo.length > 0 && (
              <section className="space-y-3.5" aria-label={t.results.moreInfoSectionTitle}>
                <h2 className="flex items-center gap-2 text-base font-extrabold text-amber-800">
                  <HelpCircle className="h-5 w-5" aria-hidden="true" />
                  <span>
                    {t.results.moreInfoSectionTitle} ({moreInfo.length})
                  </span>
                </h2>
                {moreInfo.map((evaluation) => (
                  <SchemeCard
                    key={evaluation.scheme.id}
                    evaluation={evaluation}
                    lang={lang}
                    t={t}
                    checkedCount={getCheckedCount(evaluation.scheme.id)}
                    onOpen={setSelectedEvaluation}
                  />
                ))}
              </section>
            )}

            {/* Empty state only when both likely and more-info are empty */}
            {likelyEligible.length === 0 && moreInfo.length === 0 && (
              <section className="rounded-2xl border border-gray-200 bg-white p-6 text-center shadow-xs">
                <SearchX className="mx-auto h-10 w-10 text-gray-400" aria-hidden="true" />
                <h2 className="mt-3 text-lg font-bold text-gray-900">
                  {t.results.noMatchesTitle}
                </h2>
                <p className="mt-1 text-sm text-gray-600">{t.results.noMatchesBody}</p>
              </section>
            )}

            {/* Section 3: Appears Ineligible Accordion */}
            {ineligible.length > 0 && (
              <section className="pt-2">
                <button
                  type="button"
                  onClick={() => setShowOtherSchemes((prev) => !prev)}
                  aria-expanded={showOtherSchemes}
                  className="flex min-h-[52px] w-full items-center justify-between gap-2 rounded-2xl border border-gray-200 bg-white px-4 py-3 text-left shadow-xs transition hover:bg-gray-50"
                >
                  <div>
                    <div className="text-sm font-extrabold text-gray-800">
                      {t.results.otherSchemesTitle} ({ineligible.length})
                    </div>
                    <div className="text-xs text-gray-500">
                      {t.results.otherSchemesSubtitle}
                    </div>
                  </div>
                  {showOtherSchemes ? (
                    <ChevronUp className="h-5 w-5 shrink-0 text-gray-500" aria-hidden="true" />
                  ) : (
                    <ChevronDown className="h-5 w-5 shrink-0 text-gray-500" aria-hidden="true" />
                  )}
                </button>

                {showOtherSchemes && (
                  <div className="mt-3 space-y-3">
                    {ineligible.map((evaluation) => (
                      <SchemeCard
                        key={evaluation.scheme.id}
                        evaluation={evaluation}
                        lang={lang}
                        t={t}
                        checkedCount={getCheckedCount(evaluation.scheme.id)}
                        onOpen={setSelectedEvaluation}
                      />
                    ))}
                  </div>
                )}
              </section>
            )}
          </div>
        )}

        {/* Footer Disclaimer */}
        <footer className="mt-8 border-t border-gray-200 pt-4 text-center text-xs leading-relaxed text-gray-500">
          {t.disclaimer}
        </footer>
      </main>

      {/* Scheme Detail & Checklist Modal */}
      {selectedEvaluation && (
        <SchemeDetailModal
          evaluation={selectedEvaluation}
          lang={lang}
          t={t}
          checkedDocs={checkedDocsByScheme[selectedEvaluation.scheme.id] || {}}
          onToggleDoc={handleToggleDoc}
          onClose={() => setSelectedEvaluation(null)}
        />
      )}
    </div>
  );
}
