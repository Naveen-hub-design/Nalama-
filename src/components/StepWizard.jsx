import { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Sparkles,
  User,
  Briefcase,
  Wallet,
  Calendar,
  GraduationCap,
  Sprout,
  Home,
  Store,
  Search,
  Hammer,
  Building2,
} from 'lucide-react';

const QUICK_AGES = [18, 21, 25, 35, 50, 65];

const OCCUPATION_ITEMS = [
  { key: 'student_school', Icon: GraduationCap },
  { key: 'student_college', Icon: GraduationCap },
  { key: 'homemaker', Icon: Home },
  { key: 'farmer', Icon: Sprout },
  { key: 'rural_worker', Icon: Hammer },
  { key: 'self_employed', Icon: Store },
  { key: 'salaried', Icon: Building2 },
  { key: 'unemployed', Icon: Search },
];

const INCOME_KEYS = ['below_1l', '1l_to_2_5l', '2_5l_to_5l', 'above_5l'];

const STEP_ICONS = [Calendar, User, Briefcase, Wallet];

export default function StepWizard({ step, setStep, profile, setProfile, onComplete, t }) {
  const [ageError, setAgeError] = useState(false);

  const totalSteps = 4;
  const progressPercent = ((step + 1) / totalSteps) * 100;
  const CurrentIcon = STEP_ICONS[step];

  const handleAgeChange = (val) => {
    setProfile((prev) => ({ ...prev, age: val }));
    if (ageError) setAgeError(false);
  };

  const toggleOccupation = (occKey) => {
    setProfile((prev) => {
      const exists = prev.occupations.includes(occKey);
      const next = exists
        ? prev.occupations.filter((k) => k !== occKey)
        : [...prev.occupations, occKey];
      return { ...prev, occupations: next };
    });
  };

  const canProceed = () => {
    if (step === 0) {
      const num = Number(profile.age);
      return Number.isFinite(num) && num >= 15 && num <= 100;
    }
    if (step === 1) return Boolean(profile.gender);
    if (step === 2) return profile.occupations.length > 0;
    if (step === 3) return Boolean(profile.income);
    return false;
  };

  const handleNext = () => {
    if (step === 0) {
      const num = Number(profile.age);
      if (!Number.isFinite(num) || num < 15 || num > 100) {
        setAgeError(true);
        return;
      }
    }
    if (!canProceed()) return;
    if (step < totalSteps - 1) {
      setStep(step + 1);
    } else {
      onComplete();
    }
  };

  const handleBack = () => {
    if (step > 0) setStep(step - 1);
  };

  return (
    <div className="animate-fade-in">
      {/* Compact Hero Intro on Step 1 */}
      {step === 0 && (
        <div className="mb-5 rounded-2xl bg-gradient-to-br from-[#0F5C5C] to-[#0A4242] p-5 text-white shadow-sm">
          <div className="mb-2 inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold text-amber-200">
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            <span>2026–27 · {t.verifiedBadge}</span>
          </div>
          <h1 className="text-2xl font-extrabold leading-snug tracking-tight">
            {t.heroTitle}
          </h1>
          <p className="mt-1.5 text-sm leading-relaxed text-teal-50">
            {t.heroSubtitle}
          </p>
        </div>
      )}

      {/* Progress bar */}
      <div className="mb-5">
        <div className="mb-2 flex items-center justify-between text-xs font-bold uppercase tracking-wide text-[#0F5C5C]">
          <span>
            {t.stepOf
              .replace('{current}', String(step + 1))
              .replace('{total}', String(totalSteps))}
          </span>
          <span className="text-gray-500">{Math.round(progressPercent)}%</span>
        </div>
        <div
          className="h-2.5 w-full overflow-hidden rounded-full bg-teal-900/10"
          role="progressbar"
          aria-valuenow={step + 1}
          aria-valuemin={1}
          aria-valuemax={totalSteps}
          aria-label={t.stepOf
            .replace('{current}', String(step + 1))
            .replace('{total}', String(totalSteps))}
        >
          <div
            className="h-full rounded-full bg-[#C88A1E] transition-all duration-300 ease-out"
            style={{ width: `${progressPercent}%` }}
          />
        </div>
      </div>

      {/* Step Card */}
      <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
        <div className="mb-4 flex items-start gap-3">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-teal-50 text-[#0F5C5C]">
            <CurrentIcon className="h-5 w-5" aria-hidden="true" />
          </div>
          <div>
            <h2 className="text-xl font-bold leading-snug text-gray-900">
              {step === 0 && t.steps.age.title}
              {step === 1 && t.steps.gender.title}
              {step === 2 && t.steps.occupation.title}
              {step === 3 && t.steps.income.title}
            </h2>
            <p className="mt-1 text-sm leading-relaxed text-gray-600">
              {step === 0 && t.steps.age.subtitle}
              {step === 1 && t.steps.gender.subtitle}
              {step === 2 && t.steps.occupation.subtitle}
              {step === 3 && t.steps.income.subtitle}
            </p>
          </div>
        </div>

        {/* Step 1: Age */}
        {step === 0 && (
          <div className="space-y-4">
            <div className="relative">
              <label htmlFor="wizard-age-input" className="sr-only">
                {t.steps.age.title}
              </label>
              <input
                id="wizard-age-input"
                type="number"
                inputMode="numeric"
                min="15"
                max="100"
                value={profile.age}
                onChange={(e) => handleAgeChange(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleNext()}
                aria-invalid={ageError}
                aria-describedby={ageError ? 'wizard-age-error' : undefined}
                placeholder={t.steps.age.placeholder}
                className="min-h-[58px] w-full rounded-xl border-2 border-gray-300 bg-gray-50 px-4 text-2xl font-bold text-gray-900 outline-none transition focus:border-[#0F5C5C] focus:bg-white focus:ring-2 focus:ring-teal-100"
              />
              {profile.age && (
                <span className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-sm font-semibold text-gray-500">
                  {t.steps.age.yearsLabel}
                </span>
              )}
            </div>

            {ageError && (
              <p id="wizard-age-error" className="text-sm font-semibold text-red-600" role="alert">
                {t.steps.age.error}
              </p>
            )}

            <div>
              <div className="mb-2 text-xs font-semibold uppercase tracking-wide text-gray-500">
                {t.steps.age.quickPick}
              </div>
              <div className="grid grid-cols-3 gap-2.5 sm:grid-cols-6">
                {QUICK_AGES.map((a) => {
                  const selected = Number(profile.age) === a;
                  return (
                    <button
                      key={a}
                      type="button"
                      onClick={() => handleAgeChange(String(a))}
                      className={`min-h-[48px] rounded-xl border-2 text-base font-bold transition active:scale-95 ${
                        selected
                          ? 'border-[#0F5C5C] bg-[#0F5C5C] text-white shadow-xs'
                          : 'border-gray-200 bg-white text-gray-800 hover:border-teal-600'
                      }`}
                    >
                      {a}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* Step 2: Gender */}
        {step === 1 && (
          <div className="space-y-3">
            {['female', 'male', 'other'].map((gKey) => {
              const selected = profile.gender === gKey;
              return (
                <button
                  key={gKey}
                  type="button"
                  onClick={() => setProfile((prev) => ({ ...prev, gender: gKey }))}
                  aria-pressed={selected}
                  className={`flex min-h-[56px] w-full items-center justify-between gap-2 rounded-xl border-2 px-4 py-3 text-left text-base font-bold transition active:scale-[0.99] ${
                    selected
                      ? 'border-[#0F5C5C] bg-teal-50 text-[#0F5C5C] shadow-xs'
                      : 'border-gray-200 bg-white text-gray-800 hover:border-teal-500'
                  }`}
                >
                  <span>{t.steps.gender.options[gKey]}</span>
                  <span
                    className={`flex h-6 w-6 items-center justify-center rounded-full border-2 ${
                      selected
                        ? 'border-[#0F5C5C] bg-[#0F5C5C] text-white'
                        : 'border-gray-300 bg-white'
                    }`}
                  >
                    {selected && <Check className="h-3.5 w-3.5" aria-hidden="true" />}
                  </span>
                </button>
              );
            })}
          </div>
        )}

        {/* Step 3: Occupation / Student / Farmer (Multi-select) */}
        {step === 2 && (
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            {OCCUPATION_ITEMS.map(({ key, Icon }) => {
              const selected = profile.occupations.includes(key);
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => toggleOccupation(key)}
                  aria-pressed={selected}
                  className={`flex min-h-[56px] items-center gap-3 rounded-xl border-2 px-3.5 py-3 text-left text-sm font-bold leading-snug transition active:scale-[0.99] ${
                    selected
                      ? 'border-[#0F5C5C] bg-teal-50 text-[#0F5C5C] shadow-xs'
                      : 'border-gray-200 bg-white text-gray-800 hover:border-teal-500'
                  }`}
                >
                  <div
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${
                      selected ? 'bg-[#0F5C5C] text-white' : 'bg-gray-100 text-gray-600'
                    }`}
                  >
                    <Icon className="h-4.5 w-4.5" aria-hidden="true" />
                  </div>
                  <span className="flex-1">{t.steps.occupation.options[key]}</span>
                  {selected && (
                    <Check className="h-4 w-4 shrink-0 text-[#0F5C5C]" aria-hidden="true" />
                  )}
                </button>
              );
            })}
          </div>
        )}

        {/* Step 4: Annual Family Income */}
        {step === 3 && (
          <div className="space-y-3">
            {INCOME_KEYS.map((iKey) => {
              const selected = profile.income === iKey;
              return (
                <button
                  key={iKey}
                  type="button"
                  onClick={() => setProfile((prev) => ({ ...prev, income: iKey }))}
                  aria-pressed={selected}
                  className={`flex min-h-[56px] w-full items-center justify-between gap-2 rounded-xl border-2 px-4 py-3 text-left text-base font-bold transition active:scale-[0.99] ${
                    selected
                      ? 'border-[#0F5C5C] bg-teal-50 text-[#0F5C5C] shadow-xs'
                      : 'border-gray-200 bg-white text-gray-800 hover:border-teal-500'
                  }`}
                >
                  <span>{t.steps.income.options[iKey]}</span>
                  <span
                    className={`flex h-6 w-6 items-center justify-center rounded-full border-2 ${
                      selected
                        ? 'border-[#0F5C5C] bg-[#0F5C5C] text-white'
                        : 'border-gray-300 bg-white'
                    }`}
                  >
                    {selected && <Check className="h-3.5 w-3.5" aria-hidden="true" />}
                  </span>
                </button>
              );
            })}
          </div>
        )}

        {/* Navigation Buttons */}
        <div className="mt-6 flex items-center gap-3">
          {step > 0 && (
            <button
              type="button"
              onClick={handleBack}
              className="flex min-h-[52px] items-center justify-center gap-1.5 rounded-xl border-2 border-gray-200 bg-white px-4 text-sm font-bold text-gray-700 transition hover:bg-gray-50 active:scale-95"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              <span>{t.back}</span>
            </button>
          )}
          <button
            type="button"
            onClick={handleNext}
            disabled={!canProceed()}
            className="flex min-h-[52px] flex-1 items-center justify-center gap-2 rounded-xl bg-[#0F5C5C] px-5 text-base font-bold text-white shadow-sm transition hover:bg-[#0A4242] active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-45"
          >
            <span>{step === totalSteps - 1 ? t.seeSchemes : t.next}</span>
            <ArrowRight className="h-4.5 w-4.5" aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  );
}
