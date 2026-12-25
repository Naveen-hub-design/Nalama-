import { ShieldCheck, Globe } from 'lucide-react';

export default function Header({ lang, onToggleLang, t, onGoHome }) {
  return (
    <header className="sticky top-0 z-30 border-b border-teal-900/10 bg-[#FAF9F6]/95 backdrop-blur-md pt-[env(safe-area-inset-top,0px)]">
      <div className="mx-auto flex max-w-lg items-center justify-between gap-2 px-4 py-3">
        <button
          type="button"
          onClick={onGoHome}
          className="flex min-w-0 flex-1 items-center gap-2.5 text-left rounded-lg"
        >
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#0F5C5C] text-white shadow-sm">
            <ShieldCheck className="h-5 w-5" aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <div className="truncate text-lg font-extrabold leading-tight tracking-tight text-[#0F5C5C]">
              {t.brand}
            </div>
            <div className="truncate text-[11px] font-medium leading-tight text-gray-600">
              {t.tagline}
            </div>
          </div>
        </button>

        <button
          type="button"
          onClick={onToggleLang}
          aria-label={
            lang === 'en'
              ? 'Switch language to Tamil'
              : 'மொழியை ஆங்கிலத்திற்கு மாற்றவும்'
          }
          className="flex min-h-[44px] min-w-[44px] shrink-0 items-center gap-1.5 rounded-full border-2 border-[#0F5C5C] bg-white px-3.5 py-1.5 text-sm font-bold text-[#0F5C5C] shadow-xs transition hover:bg-teal-50 active:scale-95"
        >
          <Globe className="h-4 w-4" aria-hidden="true" />
          <span>{t.langToggle}</span>
        </button>
      </div>
    </header>
  );
}
