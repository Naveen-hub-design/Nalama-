import { useEffect, useMemo, useRef, useState } from 'react';
import { Capacitor } from '@capacitor/core';
import { App as CapApp } from '@capacitor/app';
import {
  RotateCcw,
  SlidersHorizontal,
  ChevronDown,
  ChevronUp,
  CheckCircle2,
  HelpCircle,
  SearchX,
  ArrowLeft,
} from 'lucide-react';
import schemesData from './data/schemes.json';
import { translations } from './data/translations';
import { matchSchemes } from './utils/matchingEngine';
import Header from './components/Header';
import HomePage from './components/HomePage';
import ExploreSchemes from './components/ExploreSchemes';
import StepWizard from './components/StepWizard';
import FollowUpPanel from './components/FollowUpPanel';
import SchemeCard from './components/SchemeCard';
import SchemeDetailModal from './components/SchemeDetailModal';
import PwaStatusBar from './components/PwaStatusBar';
import Footer from './components/Footer';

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

  // Views: 'home' | 'wizard' | 'explore' | 'results'
  const [view, setView] = useState('home');
  const [step, setStep] = useState(0);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [profile, setProfile] = useState(DEFAULT_PROFILE);
  const [followUps, setFollowUps] = useState({});
  const [selectedEvaluation, setSelectedEvaluation] = useState(null);
  const [showOtherSchemes, setShowOtherSchemes] = useState(false);
  const [exitToastVisible, setExitToastVisible] = useState(false);

  const navRef = useRef({ selectedEvaluation: null, view: 'home', step: 0 });
  const lastBackTimeRef = useRef(0);
  const exitTimerRef = useRef(null);

  useEffect(() => {
    navRef.current = { selectedEvaluation, view, step };
  }, [selectedEvaluation, view, step]);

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

  // Native Android Back Button (via @capacitor/app) vs Web Browser history.
  useEffect(() => {
    const goBackOneLevel = () => {
      const cur = navRef.current;
      if (cur.selectedEvaluation) {
        setSelectedEvaluation(null);
        return true;
      }
      if (cur.view === 'results') {
        setView('wizard');
        return true;
      }
      if (cur.view === 'wizard' && cur.step > 0) {
        setStep((prev) => Math.max(0, prev - 1));
        return true;
      }
      if (cur.view === 'wizard' || cur.view === 'explore') {
        setView('home');
        return true;
      }
      return false;
    };

    if (Capacitor.isNativePlatform()) {
      let listenerHandle = null;
      let cancelled = false;

      CapApp.addListener('backButton', () => {
        if (goBackOneLevel()) return;
        const now = Date.now();
        if (now - lastBackTimeRef.current < 2200) {
          CapApp.exitApp();
        } else {
          lastBackTimeRef.current = now;
          setExitToastVisible(true);
          if (exitTimerRef.current) clearTimeout(exitTimerRef.current);
          exitTimerRef.current = setTimeout(() => setExitToastVisible(false), 2200);
        }
      }).then((handle) => {
        if (cancelled) {
          handle.remove();
        } else {
          listenerHandle = handle;
        }
      });

      return () => {
        cancelled = true;
        if (listenerHandle) listenerHandle.remove();
        if (exitTimerRef.current) clearTimeout(exitTimerRef.current);
      };
    }

    const handlePopState = () => {
      goBackOneLevel();
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  useEffect(() => {
    if (Capacitor.isNativePlatform()) return;
    if (selectedEvaluation || view !== 'home' || step > 0) {
      const stateKey = `${view}-${step}-${Boolean(selectedEvaluation)}`;
      if (window.history.state?.nalamDepth !== stateKey) {
        window.history.pushState({ nalamDepth: stateKey }, '');
      }
    }
  }, [selectedEvaluation, view, step]);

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

  const scrollToTop = () => window.scrollTo({ top: 0, behavior: 'smooth' });

  const handleNavigate = (target) => {
    if (target === 'home') {
      setView('home');
      scrollToTop();
      return;
    }
    if (target === 'explore') {
      setSelectedCategory('all');
      setView('explore');
      scrollToTop();
      return;
    }
    if (target === 'wizard') {
      setView('wizard');
      scrollToTop();
      return;
    }
    if (target === 'how-it-works' || target === 'about' || target === 'faq') {
      setView('home');
      setTimeout(() => {
        document.getElementById(target)?.scrollIntoView({ behavior: 'smooth' });
      }, 60);
    }
  };

  const handleSelectCategory = (catKey) => {
    setSelectedCategory(catKey);
    setView('explore');
    scrollToTop();
  };

  const handleReset = () => {
    setProfile(DEFAULT_PROFILE);
    setFollowUps({});
    setStep(0);
    setView('wizard');
    setSelectedEvaluation(null);
    setShowOtherSchemes(false);
    scrollToTop();
  };

  const handleEditAnswers = () => {
    setView('wizard');
    setStep(0);
    scrollToTop();
  };

  return (
    <div className="flex min-h-screen flex-col bg-[#FAF9F6] text-gray-900">
      <Header
        lang={lang}
        onToggleLang={handleToggleLang}
        t={t}
        onNavigate={handleNavigate}
        activeView={view}
      />

      <PwaStatusBar t={t} />

      <main className="flex-1">
        {view === 'home' && (
          <HomePage
            schemes={schemesData}
            lang={lang}
            t={t}
            onStartWizard={() => handleNavigate('wizard')}
            onExplore={() => handleNavigate('explore')}
            onSelectCategory={handleSelectCategory}
          />
        )}

        {view === 'explore' && (
          <ExploreSchemes
            schemes={schemesData}
            lang={lang}
            t={t}
            selectedCategory={selectedCategory}
            onSelectCategory={setSelectedCategory}
            onStartWizard={() => handleNavigate('wizard')}
            onBackHome={() => handleNavigate('home')}
            getCheckedCount={getCheckedCount}
            onOpenScheme={setSelectedEvaluation}
          />
        )}

        {view === 'wizard' && (
          <div className="mx-auto max-w-lg px-4 pb-12 pt-5">
            <button
              type="button"
              onClick={() => handleNavigate('home')}
              className="mb-3 inline-flex min-h-[38px] items-center gap-1.5 text-xs font-bold text-[#0F5C5C] hover:underline"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{t.explore.backHome}</span>
            </button>
            <StepWizard
              step={step}
              setStep={setStep}
              profile={profile}
              setProfile={setProfile}
              onComplete={() => {
                setView('results');
                scrollToTop();
              }}
              t={t}
            />
          </div>
        )}

        {view === 'results' && (
          <div className="mx-auto max-w-2xl space-y-5 px-4 pb-12 pt-5 animate-fade-in">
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
      </main>

      <Footer t={t} onNavigate={handleNavigate} />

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

      {/* Deliberate exit toast on Android initial screen */}
      {exitToastVisible && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-6 left-1/2 z-50 -translate-x-1/2 rounded-full bg-gray-900/90 px-4 py-2.5 text-xs font-semibold text-white shadow-lg"
        >
          {t.share.pressBackAgain}
        </div>
      )}
    </div>
  );
}
