import { useMemo, useState } from 'react';
import {
  ArrowRight,
  Search,
  GraduationCap,
  Home as HomeIcon,
  Users,
  HeartPulse,
  Sprout,
  Briefcase,
  Store,
  HandHeart,
  Accessibility,
  FileText,
  Award,
  Baby,
  CheckCircle2,
  ClipboardList,
  SlidersHorizontal,
  ExternalLink,
  ChevronDown,
  ChevronUp,
  WifiOff,
  Languages,
  ShieldCheck,
} from 'lucide-react';

const CATEGORY_META = {
  education: { Icon: GraduationCap, accent: 'bg-emerald-50 text-[#0F5C5C]' },
  housing: { Icon: HomeIcon, accent: 'bg-teal-50 text-[#0F5C5C]' },
  women_welfare: { Icon: Users, accent: 'bg-amber-50 text-[#9A6700]' },
  health: { Icon: HeartPulse, accent: 'bg-emerald-50 text-emerald-700' },
  agriculture: { Icon: Sprout, accent: 'bg-green-50 text-green-800' },
  skills: { Icon: Award, accent: 'bg-teal-50 text-teal-800' },
  business: { Icon: Store, accent: 'bg-amber-50 text-amber-800' },
  livelihood: { Icon: Briefcase, accent: 'bg-emerald-50 text-emerald-800' },
  senior_welfare: { Icon: HandHeart, accent: 'bg-teal-50 text-[#0F5C5C]' },
  disability_welfare: { Icon: Accessibility, accent: 'bg-emerald-50 text-[#0F5C5C]' },
  land_records: { Icon: FileText, accent: 'bg-indigo-50 text-indigo-800' },
  maternity_child: { Icon: Baby, accent: 'bg-amber-50 text-[#9A6700]' },
};

function WelfareHeroIllustration() {
  return (
    <svg
      viewBox="0 0 420 320"
      className="mx-auto w-full max-w-[380px] drop-shadow-sm"
      role="img"
      aria-label="Illustration of citizen welfare scheme discovery"
    >
      <rect x="20" y="24" width="380" height="272" rx="28" fill="#EBF5F3" />
      <circle cx="340" cy="70" r="38" fill="#FDECC8" opacity="0.9" />
      <circle cx="72" cy="246" r="28" fill="#CBE5E0" opacity="0.85" />

      {/* Central Citizen Portal Card */}
      <rect x="74" y="64" width="272" height="190" rx="18" fill="#FFFFFF" stroke="#B7D4CF" strokeWidth="2" />
      <rect x="74" y="64" width="272" height="44" rx="18" fill="#0F5C5C" />
      <rect x="74" y="90" width="272" height="18" fill="#0F5C5C" />

      {/* Brand Dots & Header Line */}
      <circle cx="102" cy="86" r="7" fill="#C88A1E" />
      <rect x="118" y="81" width="110" height="10" rx="5" fill="#FFFFFF" opacity="0.9" />
      <rect x="290" y="79" width="36" height="14" rx="7" fill="#FFFFFF" opacity="0.22" />

      {/* Scheme rows */}
      {[126, 166, 206].map((y, idx) => (
        <g key={y}>
          <rect x="96" y={y} width="228" height="28" rx="8" fill="#FAF9F6" stroke="#E5E7EB" />
          <circle cx="114" cy={y + 14} r="8" fill={idx === 1 ? '#C88A1E' : '#0F5C5C'} opacity="0.16" />
          <path
            d={`M110 ${y + 14} l3 3 6 -6`}
            fill="none"
            stroke={idx === 1 ? '#9A6700' : '#0F5C5C'}
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <rect x="132" y={y + 9} width={idx === 2 ? 120 : 148} height="10" rx="5" fill="#374151" opacity="0.72" />
          <rect x="292" y={y + 9} width="22" height="10" rx="5" fill="#D1FAE5" />
        </g>
      ))}

      {/* Floating Shield Badge */}
      <g transform="translate(306, 188)">
        <circle cx="32" cy="32" r="32" fill="#FFFFFF" stroke="#C88A1E" strokeWidth="2.5" />
        <path
          d="M32 14l15 6v13c0 10-6.5 16.5-15 20-8.5-3.5-15-10-15-20V20l15-6z"
          fill="#0F5C5C"
        />
        <path
          d="M25 32l5 5 10-10"
          fill="none"
          stroke="#FAF9F6"
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </g>

      {/* Bilingual Pill */}
      <g transform="translate(46, 198)">
        <rect width="98" height="34" rx="17" fill="#FFFFFF" stroke="#0F5C5C" strokeWidth="1.5" />
        <text x="49" y="21" textAnchor="middle" fill="#0F5C5C" fontSize="12" fontWeight="700" fontFamily="sans-serif">
          தமிழ் / EN
        </text>
      </g>
    </svg>
  );
}

export default function HomePage({
  schemes,
  lang,
  t,
  onStartWizard,
  onExplore,
  onSelectCategory,
}) {
  const [openFaq, setOpenFaq] = useState(0);

  // Strictly derived from real bundled schemes.json — zero fabricated numbers
  const stats = useMemo(() => {
    const welfareSchemes = schemes.filter(
      (s) => s.benefit_type !== 'administrative_service',
    ).length;
    const adminServices = schemes.filter(
      (s) => s.benefit_type === 'administrative_service',
    ).length;
    const stateCount = schemes.filter((s) => s.level === 'state').length;
    const centralCount = schemes.filter((s) => s.level === 'central').length;
    const verifiedCount = schemes.filter((s) => s.verification_status === 'verified').length;
    const pendingCount = schemes.filter(
      (s) => s.verification_status === 'pending_verification',
    ).length;
    const conflictCount = schemes.filter(
      (s) => s.verification_status === 'conflicting_sources',
    ).length;
    return {
      welfareSchemes,
      adminServices,
      stateCount,
      centralCount,
      verifiedCount,
      pendingCount,
      conflictCount,
    };
  }, [schemes]);

  const categories = useMemo(() => {
    const counts = {};
    for (const s of schemes) {
      counts[s.category] = (counts[s.category] || 0) + 1;
    }
    return Object.entries(counts)
      .sort((a, b) => b[1] - a[1])
      .map(([key, count]) => ({
        key,
        count,
        label: t.home.categories[key] || key,
        ...(CATEGORY_META[key] || CATEGORY_META.education),
      }));
  }, [schemes, t]);

  return (
    <div className="space-y-0">
      {/* HERO SECTION */}
      <section className="border-b border-emerald-900/10 bg-gradient-to-b from-white via-[#F4FAF8] to-[#FAF9F6]">
        <div className="mx-auto grid max-w-6xl items-center gap-8 px-4 py-10 sm:px-6 md:py-14 lg:grid-cols-12 lg:gap-10">
          <div className="lg:col-span-7">
            <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-[#0F5C5C]/20 bg-emerald-50 px-3.5 py-1.5 text-xs font-bold text-[#0F5C5C]">
              <ShieldCheck className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{t.home.heroBadge}</span>
            </div>

            <h1 className="text-3xl font-extrabold leading-tight tracking-tight text-gray-900 sm:text-4xl lg:text-[42px]">
              {t.home.heroTitle}
            </h1>

            <p className="mt-4 max-w-xl text-base leading-relaxed text-gray-600 sm:text-lg">
              {t.home.heroSubtitle}
            </p>

            <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:items-center">
              <button
                type="button"
                onClick={onStartWizard}
                className="inline-flex min-h-[52px] items-center justify-center gap-2 rounded-xl bg-[#0F5C5C] px-6 text-base font-bold text-white shadow-sm transition hover:bg-[#0A4242] active:scale-[0.99]"
              >
                <span>{t.home.primaryCta}</span>
                <ArrowRight className="h-4.5 w-4.5 shrink-0" aria-hidden="true" />
              </button>

              <button
                type="button"
                onClick={onExplore}
                className="inline-flex min-h-[52px] items-center justify-center gap-2 rounded-xl border-2 border-[#0F5C5C] bg-white px-6 text-base font-bold text-[#0F5C5C] transition hover:bg-teal-50 active:scale-[0.99]"
              >
                <Search className="h-4.5 w-4.5 shrink-0" aria-hidden="true" />
                <span>{t.home.secondaryCta}</span>
              </button>
            </div>

            <div className="mt-6 flex flex-wrap gap-x-5 gap-y-2 text-xs font-semibold text-gray-600">
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-emerald-600" aria-hidden="true" />
                {t.home.heroMeta1}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Languages className="h-4 w-4 text-[#0F5C5C]" aria-hidden="true" />
                {t.home.heroMeta2}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <WifiOff className="h-4 w-4 text-[#C88A1E]" aria-hidden="true" />
                {t.home.heroMeta3}
              </span>
            </div>
          </div>

          <div className="lg:col-span-5">
            <WelfareHeroIllustration />
          </div>
        </div>
      </section>

      {/* VERIFIED STATISTICS SECTION */}
      <section className="border-b border-gray-200 bg-white py-10 sm:py-12">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="mb-6 text-center">
            <h2 className="text-xl font-extrabold text-gray-900 sm:text-2xl">
              {t.home.statsTitle}
            </h2>
            <p className="mt-1 text-sm text-gray-600">{t.home.statsSubtitle}</p>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-5">
            <div className="rounded-2xl border border-emerald-100 bg-emerald-50/50 p-4 text-center">
              <div className="text-3xl font-extrabold text-[#0F5C5C]">
                {stats.welfareSchemes}
              </div>
              <div className="mt-1 text-xs font-bold text-gray-700">{t.home.statWelfare}</div>
            </div>
            <div className="rounded-2xl border border-indigo-100 bg-indigo-50/50 p-4 text-center">
              <div className="text-3xl font-extrabold text-indigo-800">
                {stats.adminServices}
              </div>
              <div className="mt-1 text-xs font-bold text-gray-700">{t.home.statServices}</div>
            </div>
            <div className="rounded-2xl border border-teal-100 bg-teal-50/50 p-4 text-center">
              <div className="text-3xl font-extrabold text-[#0F5C5C]">{stats.stateCount}</div>
              <div className="mt-1 text-xs font-bold text-gray-700">{t.home.statState}</div>
            </div>
            <div className="rounded-2xl border border-amber-100 bg-amber-50/60 p-4 text-center">
              <div className="text-3xl font-extrabold text-[#9A6700]">
                {stats.centralCount}
              </div>
              <div className="mt-1 text-xs font-bold text-gray-700">{t.home.statCentral}</div>
            </div>
            <div className="col-span-2 rounded-2xl border border-emerald-200 bg-white p-4 text-center lg:col-span-1">
              <div className="text-3xl font-extrabold text-emerald-700">
                {stats.verifiedCount}
              </div>
              <div className="mt-1 text-xs font-bold text-gray-700">{t.home.statVerified}</div>
              <div className="mt-1 text-[11px] text-gray-500">
                {stats.pendingCount} {t.home.statPendingNote} · {stats.conflictCount}{' '}
                {t.home.statConflictNote}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CATEGORY DISCOVERY */}
      <section className="bg-[#FAF9F6] py-12 sm:py-14">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="mb-8 flex flex-col items-start justify-between gap-3 sm:flex-row sm:items-end">
            <div>
              <h2 className="text-2xl font-extrabold tracking-tight text-gray-900">
                {t.home.catTitle}
              </h2>
              <p className="mt-1 text-sm text-gray-600">{t.home.catSubtitle}</p>
            </div>
            <button
              type="button"
              onClick={onExplore}
              className="inline-flex min-h-[44px] items-center gap-1.5 text-sm font-bold text-[#0F5C5C] hover:underline"
            >
              <span>{t.home.secondaryCta}</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
            {categories.map(({ key, count, label, Icon, accent }) => (
              <button
                key={key}
                type="button"
                onClick={() => onSelectCategory(key)}
                className="group flex min-h-[82px] items-center gap-3.5 rounded-2xl border border-gray-200 bg-white p-4 text-left shadow-xs transition hover:border-[#0F5C5C] hover:shadow-sm active:scale-[0.99]"
              >
                <div
                  className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl transition group-hover:scale-105 ${accent}`}
                >
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="break-words text-sm font-extrabold leading-snug text-gray-900 group-hover:text-[#0F5C5C]">
                    {label}
                  </div>
                  <div className="mt-0.5 text-xs font-medium text-gray-500">
                    {count === 1
                      ? t.home.catCountSingle
                      : t.home.catCountMulti.replace('{count}', String(count))}
                  </div>
                </div>
                <ArrowRight
                  className="h-4 w-4 shrink-0 text-gray-400 transition group-hover:translate-x-0.5 group-hover:text-[#0F5C5C]"
                  aria-hidden="true"
                />
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section id="how-it-works" className="border-y border-gray-200 bg-white py-12 sm:py-14">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="mx-auto mb-10 max-w-2xl text-center">
            <h2 className="text-2xl font-extrabold tracking-tight text-gray-900">
              {t.home.howTitle}
            </h2>
            <p className="mt-2 text-sm text-gray-600 sm:text-base">{t.home.howSubtitle}</p>
          </div>

          <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
            {[
              { Icon: ClipboardList, title: t.home.step1Title, body: t.home.step1Body },
              { Icon: SlidersHorizontal, title: t.home.step2Title, body: t.home.step2Body },
              { Icon: ExternalLink, title: t.home.step3Title, body: t.home.step3Body },
            ].map(({ Icon, title, body }, idx) => (
              <div
                key={idx}
                className="relative rounded-2xl border border-emerald-900/10 bg-[#FAF9F6] p-6"
              >
                <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-[#0F5C5C] text-white shadow-xs">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </div>
                <h3 className="text-lg font-extrabold text-gray-900">{title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-gray-600">{body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ABOUT NALAM AI */}
      <section id="about" className="bg-[#FAF9F6] py-12 sm:py-14">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="grid items-center gap-8 rounded-3xl border border-emerald-900/10 bg-white p-6 shadow-xs sm:p-8 lg:grid-cols-12">
            <div className="lg:col-span-6">
              <h2 className="text-2xl font-extrabold tracking-tight text-[#0F5C5C]">
                {t.home.aboutTitle}
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-gray-700 sm:text-base">
                {t.home.aboutBody}
              </p>
              <button
                type="button"
                onClick={onStartWizard}
                className="mt-6 inline-flex min-h-[48px] items-center gap-2 rounded-xl bg-[#0F5C5C] px-5 text-sm font-bold text-white transition hover:bg-[#0A4242]"
              >
                <span>{t.home.aboutCta}</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="grid gap-3 sm:grid-cols-2 lg:col-span-6">
              {t.home.aboutPoints.map((point, idx) => (
                <div
                  key={idx}
                  className="flex items-start gap-2.5 rounded-xl border border-gray-100 bg-[#FAF9F6] p-3.5 text-sm font-medium text-gray-800"
                >
                  <CheckCircle2
                    className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600"
                    aria-hidden="true"
                  />
                  <span>{point}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="border-t border-gray-200 bg-white py-12 sm:py-14">
        <div className="mx-auto max-w-3xl px-4 sm:px-6">
          <div className="mb-8 text-center">
            <h2 className="text-2xl font-extrabold tracking-tight text-gray-900">
              {t.home.faqTitle}
            </h2>
            <p className="mt-1.5 text-sm text-gray-600">{t.home.faqSubtitle}</p>
          </div>

          <div className="space-y-3">
            {t.home.faqs.map((item, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div
                  key={idx}
                  className="overflow-hidden rounded-2xl border border-gray-200 bg-[#FAF9F6]"
                >
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                    className="flex min-h-[56px] w-full items-center justify-between gap-3 px-5 py-3.5 text-left text-sm font-bold text-gray-900 transition hover:bg-emerald-50/40 sm:text-base"
                  >
                    <span>{item.q}</span>
                    {isOpen ? (
                      <ChevronUp className="h-5 w-5 shrink-0 text-[#0F5C5C]" aria-hidden="true" />
                    ) : (
                      <ChevronDown className="h-5 w-5 shrink-0 text-gray-500" aria-hidden="true" />
                    )}
                  </button>
                  {isOpen && (
                    <div className="border-t border-gray-200 bg-white px-5 py-4 text-sm leading-relaxed text-gray-700">
                      {item.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
}
