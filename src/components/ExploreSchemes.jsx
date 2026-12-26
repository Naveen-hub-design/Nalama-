import { useMemo, useState } from 'react';
import { ArrowLeft, ArrowRight, Search, SearchX } from 'lucide-react';
import SchemeCard from './SchemeCard';

export default function ExploreSchemes({
  schemes,
  lang,
  t,
  selectedCategory,
  onSelectCategory,
  onStartWizard,
  onBackHome,
  getCheckedCount,
  onOpenScheme,
}) {
  const [query, setQuery] = useState('');

  const categoryKeys = useMemo(
    () => Array.from(new Set(schemes.map((s) => s.category))),
    [schemes],
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return schemes.filter((scheme) => {
      if (selectedCategory !== 'all' && scheme.category !== selectedCategory) {
        return false;
      }
      if (!q) return true;
      const haystack = [
        scheme.name?.en,
        scheme.name?.ta,
        scheme.benefit?.en,
        scheme.benefit?.ta,
        scheme.summary?.en,
        scheme.summary?.ta,
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [schemes, selectedCategory, query]);

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <div className="mb-6 flex flex-col justify-between gap-4 rounded-2xl border border-emerald-900/10 bg-white p-5 shadow-xs sm:flex-row sm:items-center">
        <div>
          <button
            type="button"
            onClick={onBackHome}
            className="mb-2 inline-flex min-h-[36px] items-center gap-1.5 text-xs font-bold text-[#0F5C5C] hover:underline"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{t.explore.backHome}</span>
          </button>
          <h1 className="text-2xl font-extrabold text-gray-900">{t.explore.title}</h1>
          <p className="mt-1 text-sm text-gray-600">{t.explore.subtitle}</p>
        </div>

        <button
          type="button"
          onClick={onStartWizard}
          className="inline-flex min-h-[48px] shrink-0 items-center justify-center gap-2 rounded-xl bg-[#0F5C5C] px-5 text-sm font-bold text-white shadow-xs transition hover:bg-[#0A4242]"
        >
          <span>{t.explore.checkEligibilityBtn}</span>
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>

      {/* Search & Category Filters */}
      <div className="mb-6 space-y-3">
        <div className="relative">
          <label htmlFor="explore-search" className="sr-only">
            {t.explore.searchPlaceholder}
          </label>
          <Search
            className="pointer-events-none absolute left-3.5 top-1/2 h-4.5 w-4.5 -translate-y-1/2 text-gray-400"
            aria-hidden="true"
          />
          <input
            id="explore-search"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t.explore.searchPlaceholder}
            className="min-h-[48px] w-full rounded-xl border border-gray-300 bg-white pl-10 pr-4 text-sm text-gray-900 outline-none transition focus:border-[#0F5C5C] focus:ring-2 focus:ring-teal-100"
          />
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => onSelectCategory('all')}
            aria-pressed={selectedCategory === 'all'}
            className={`min-h-[40px] rounded-full border px-3.5 py-1.5 text-xs font-bold transition ${
              selectedCategory === 'all'
                ? 'border-[#0F5C5C] bg-[#0F5C5C] text-white'
                : 'border-gray-300 bg-white text-gray-700 hover:border-[#0F5C5C]'
            }`}
          >
            {t.explore.allCategories} ({schemes.length})
          </button>

          {categoryKeys.map((cat) => {
            const active = selectedCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => onSelectCategory(cat)}
                aria-pressed={active}
                className={`min-h-[40px] rounded-full border px-3.5 py-1.5 text-xs font-bold transition ${
                  active
                    ? 'border-[#0F5C5C] bg-[#0F5C5C] text-white'
                    : 'border-gray-300 bg-white text-gray-700 hover:border-[#0F5C5C]'
                }`}
              >
                {t.home.categories[cat] || cat}
              </button>
            );
          })}
        </div>

        <div className="text-xs font-semibold text-gray-500">
          {t.explore.showingCount
            .replace('{count}', String(filtered.length))
            .replace('{total}', String(schemes.length))}
        </div>
      </div>

      {/* Results Grid */}
      {filtered.length > 0 ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((scheme) => {
            const syntheticEval = {
              scheme,
              eligibilityState: 'more_info_required',
              reasons: { en: [], ta: [] },
              gaps: { en: [], ta: [] },
              missingReasons: {
                en: [scheme.summary?.en || ''],
                ta: [scheme.summary?.ta || ''],
              },
            };
            return (
              <SchemeCard
                key={scheme.id}
                evaluation={syntheticEval}
                lang={lang}
                t={t}
                checkedCount={getCheckedCount(scheme.id)}
                onOpen={onOpenScheme}
              />
            );
          })}
        </div>
      ) : (
        <div className="rounded-2xl border border-gray-200 bg-white p-10 text-center">
          <SearchX className="mx-auto h-10 w-10 text-gray-400" aria-hidden="true" />
          <h2 className="mt-3 text-lg font-bold text-gray-900">{t.explore.emptyTitle}</h2>
          <p className="mt-1 text-sm text-gray-600">{t.explore.emptyBody}</p>
        </div>
      )}
    </div>
  );
}
