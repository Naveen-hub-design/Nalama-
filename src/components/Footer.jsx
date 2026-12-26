import { ShieldCheck, ExternalLink } from 'lucide-react';

export default function Footer({ t, onNavigate }) {
  return (
    <footer className="border-t border-gray-200 bg-[#0A4242] text-teal-50">
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-12">
          {/* Brand & description */}
          <div className="md:col-span-5">
            <div className="flex items-center gap-2.5">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/15 text-amber-200">
                <ShieldCheck className="h-5 w-5" aria-hidden="true" />
              </div>
              <div className="text-xl font-extrabold text-white">{t.brand}</div>
            </div>
            <p className="mt-3 max-w-sm text-sm leading-relaxed text-teal-100">
              {t.footer.desc}
            </p>
          </div>

          {/* Quick links */}
          <div className="md:col-span-3">
            <h3 className="mb-3 text-xs font-bold uppercase tracking-wide text-amber-200">
              {t.footer.quickLinks}
            </h3>
            <ul className="space-y-2 text-sm">
              {[
                ['home', t.nav.home],
                ['explore', t.nav.explore],
                ['wizard', t.nav.findSchemes],
                ['how-it-works', t.nav.howItWorks],
                ['about', t.nav.about],
                ['faq', t.nav.faq],
              ].map(([target, label]) => (
                <li key={target}>
                  <button
                    type="button"
                    onClick={() => onNavigate(target)}
                    className="min-h-[32px] text-teal-100 transition hover:text-white hover:underline"
                  >
                    {label}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Official Resources */}
          <div className="md:col-span-4">
            <h3 className="mb-3 text-xs font-bold uppercase tracking-wide text-amber-200">
              {t.footer.resources}
            </h3>
            <ul className="space-y-2.5 text-sm">
              <li>
                <a
                  href="https://www.tnesevai.tn.gov.in/Citizen"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-teal-100 transition hover:text-white hover:underline"
                >
                  <span>{t.footer.esevaiLink}</span>
                  <ExternalLink className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                </a>
              </li>
              <li>
                <a
                  href="https://eservices.tn.gov.in"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-teal-100 transition hover:text-white hover:underline"
                >
                  <span>{t.footer.landLink}</span>
                  <ExternalLink className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                </a>
              </li>
            </ul>

            <div className="mt-5 rounded-xl bg-white/10 p-3.5 text-xs leading-relaxed text-teal-50">
              <div className="font-bold text-amber-200">{t.footer.privacyTitle}</div>
              <p className="mt-1">{t.footer.privacyBody}</p>
            </div>
          </div>
        </div>

        {/* Disclaimer & Copyright */}
        <div className="mt-8 border-t border-white/15 pt-5 text-xs leading-relaxed text-teal-100/90">
          <p>
            <strong className="text-white">{t.footer.disclaimerTitle}:</strong>{' '}
            {t.footer.disclaimerBody}
          </p>
          <p className="mt-2 font-medium text-teal-200">{t.footer.copyright}</p>
        </div>
      </div>
    </footer>
  );
}
