import { useState } from 'react';
import { ShieldCheck, Globe, Menu, X, ArrowRight } from 'lucide-react';

export default function Header({
  lang,
  onToggleLang,
  t,
  onNavigate,
  activeView,
}) {
  const [menuOpen, setMenuOpen] = useState(false);

  const go = (target) => {
    setMenuOpen(false);
    onNavigate(target);
  };

  return (
    <header className="sticky top-0 z-40 border-b border-gray-200 bg-white/95 backdrop-blur-md pt-[env(safe-area-inset-top,0px)] shadow-xs">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-2.5 sm:px-6">
        {/* Brand */}
        <button
          type="button"
          onClick={() => go('home')}
          className="flex min-w-0 items-center gap-2.5 rounded-lg text-left"
        >
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#0F5C5C] text-white shadow-xs">
            <ShieldCheck className="h-5 w-5" aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <div className="truncate text-lg font-extrabold leading-tight tracking-tight text-[#0F5C5C]">
              {t.brand}
            </div>
            <div className="hidden truncate text-[11px] font-medium leading-tight text-gray-600 sm:block">
              {t.tagline}
            </div>
          </div>
        </button>

        {/* Desktop Nav */}
        <nav aria-label="Main navigation" className="hidden items-center gap-1 lg:flex">
          <button
            type="button"
            onClick={() => go('home')}
            className={`min-h-[40px] rounded-lg px-3 text-sm font-semibold transition ${
              activeView === 'home'
                ? 'bg-teal-50 text-[#0F5C5C]'
                : 'text-gray-700 hover:bg-gray-100 hover:text-[#0F5C5C]'
            }`}
          >
            {t.nav.home}
          </button>
          <button
            type="button"
            onClick={() => go('explore')}
            className={`min-h-[40px] rounded-lg px-3 text-sm font-semibold transition ${
              activeView === 'explore'
                ? 'bg-teal-50 text-[#0F5C5C]'
                : 'text-gray-700 hover:bg-gray-100 hover:text-[#0F5C5C]'
            }`}
          >
            {t.nav.explore}
          </button>
          <button
            type="button"
            onClick={() => go('how-it-works')}
            className="min-h-[40px] rounded-lg px-3 text-sm font-semibold text-gray-700 transition hover:bg-gray-100 hover:text-[#0F5C5C]"
          >
            {t.nav.howItWorks}
          </button>
          <button
            type="button"
            onClick={() => go('about')}
            className="min-h-[40px] rounded-lg px-3 text-sm font-semibold text-gray-700 transition hover:bg-gray-100 hover:text-[#0F5C5C]"
          >
            {t.nav.about}
          </button>
          <button
            type="button"
            onClick={() => go('faq')}
            className="min-h-[40px] rounded-lg px-3 text-sm font-semibold text-gray-700 transition hover:bg-gray-100 hover:text-[#0F5C5C]"
          >
            {t.nav.faq}
          </button>
        </nav>

        {/* Right Actions */}
        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={onToggleLang}
            aria-label={
              lang === 'en'
                ? 'Switch language to Tamil'
                : 'மொழியை ஆங்கிலத்திற்கு மாற்றவும்'
            }
            className="flex min-h-[44px] min-w-[44px] items-center gap-1.5 rounded-full border border-[#0F5C5C] bg-white px-3 text-xs font-bold text-[#0F5C5C] transition hover:bg-teal-50 active:scale-95 sm:text-sm"
          >
            <Globe className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{t.langToggle}</span>
          </button>

          <button
            type="button"
            onClick={() => go('wizard')}
            className="hidden min-h-[44px] items-center gap-1.5 rounded-xl bg-[#0F5C5C] px-4 text-sm font-bold text-white shadow-xs transition hover:bg-[#0A4242] active:scale-95 sm:inline-flex"
          >
            <span>{t.nav.findSchemes}</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-expanded={menuOpen}
            aria-label={menuOpen ? t.nav.menuClose : t.nav.menuOpen}
            className="flex h-11 w-11 items-center justify-center rounded-xl border border-gray-200 bg-white text-gray-700 transition hover:bg-gray-50 lg:hidden"
          >
            {menuOpen ? (
              <X className="h-5 w-5" aria-hidden="true" />
            ) : (
              <Menu className="h-5 w-5" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile Menu Drawer */}
      {menuOpen && (
        <nav
          aria-label="Mobile navigation"
          className="border-t border-gray-200 bg-white px-4 py-3 lg:hidden animate-fade-in"
        >
          <div className="mx-auto flex max-w-6xl flex-col gap-1">
            {[
              ['home', t.nav.home],
              ['explore', t.nav.explore],
              ['how-it-works', t.nav.howItWorks],
              ['about', t.nav.about],
              ['faq', t.nav.faq],
            ].map(([target, label]) => (
              <button
                key={target}
                type="button"
                onClick={() => go(target)}
                className={`min-h-[46px] rounded-xl px-3.5 text-left text-sm font-bold transition ${
                  activeView === target
                    ? 'bg-teal-50 text-[#0F5C5C]'
                    : 'text-gray-800 hover:bg-gray-100'
                }`}
              >
                {label}
              </button>
            ))}
            <button
              type="button"
              onClick={() => go('wizard')}
              className="mt-2 flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-[#0F5C5C] px-4 text-sm font-bold text-white shadow-xs transition hover:bg-[#0A4242]"
            >
              <span>{t.nav.findSchemes}</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </nav>
      )}
    </header>
  );
}
