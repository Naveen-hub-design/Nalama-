import { useEffect, useState } from 'react';
import { Wifi, WifiOff, RefreshCw, Download, X } from 'lucide-react';
import { useRegisterSW } from 'virtual:pwa-register/react';

export default function PwaStatusBar({ t }) {
  const [isOnline, setIsOnline] = useState(() =>
    typeof navigator !== 'undefined' ? navigator.onLine : true,
  );
  const [installPrompt, setInstallPrompt] = useState(null);
  const [isInstalled, setIsInstalled] = useState(() => {
    if (typeof window === 'undefined') return false;
    return (
      window.matchMedia?.('(display-mode: standalone)').matches ||
      window.navigator.standalone === true
    );
  });
  const [dismissedUpdate, setDismissedUpdate] = useState(false);

  const {
    needRefresh: [needRefresh],
    updateServiceWorker,
  } = useRegisterSW({
    onRegisterError() {
      // Fail gracefully without breaking core offline app
    },
  });

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    const handleBeforeInstall = (e) => {
      e.preventDefault();
      setInstallPrompt(e);
    };
    const handleAppInstalled = () => {
      setIsInstalled(true);
      setInstallPrompt(null);
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    window.addEventListener('beforeinstallprompt', handleBeforeInstall);
    window.addEventListener('appinstalled', handleAppInstalled);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
      window.removeEventListener('beforeinstallprompt', handleBeforeInstall);
      window.removeEventListener('appinstalled', handleAppInstalled);
    };
  }, []);

  const handleInstallClick = async () => {
    if (!installPrompt) return;
    try {
      await installPrompt.prompt();
      const { outcome } = await installPrompt.userChoice;
      if (outcome === 'accepted') {
        setIsInstalled(true);
      }
    } catch {
      // Ignore prompt errors gracefully
    } finally {
      setInstallPrompt(null);
    }
  };

  return (
    <div className="mx-auto max-w-6xl space-y-2 px-4 pt-3 sm:px-6">
      {/* Compact connectivity & optional install row */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span
          role="status"
          aria-live="polite"
          className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-bold ${
            isOnline
              ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
              : 'bg-amber-100 text-amber-900 border border-amber-300'
          }`}
        >
          {isOnline ? (
            <Wifi className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          ) : (
            <WifiOff className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          )}
          <span>{isOnline ? t.pwa.onlineLabel : t.pwa.offlineLabel}</span>
        </span>

        {!isInstalled && installPrompt && (
          <button
            type="button"
            onClick={handleInstallClick}
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full border border-[#0F5C5C] bg-white px-3.5 py-1.5 text-xs font-bold text-[#0F5C5C] shadow-xs transition hover:bg-teal-50 active:scale-95"
          >
            <Download className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>{t.pwa.installBtn}</span>
          </button>
        )}
      </div>

      {/* Clear bilingual offline explanation */}
      {!isOnline && (
        <div
          role="alert"
          className="rounded-xl border border-amber-300 bg-amber-50 px-3.5 py-2.5 text-xs leading-relaxed text-amber-950"
        >
          <p className="font-semibold">{t.pwa.offlineMessage}</p>
        </div>
      )}

      {/* Safe update prompt (never silently interrupts active session) */}
      {needRefresh && !dismissedUpdate && (
        <div
          role="status"
          aria-live="polite"
          className="flex items-start justify-between gap-3 rounded-xl border border-teal-300 bg-teal-50 px-3.5 py-3 text-xs text-teal-950 shadow-xs"
        >
          <div className="min-w-0 flex-1">
            <div className="font-extrabold">{t.pwa.updateTitle}</div>
            <p className="mt-0.5 text-teal-900">{t.pwa.updateBody}</p>
            <button
              type="button"
              onClick={() => updateServiceWorker(true)}
              className="mt-2 inline-flex min-h-[44px] items-center gap-1.5 rounded-lg bg-[#0F5C5C] px-3.5 py-1.5 text-xs font-bold text-white transition hover:bg-[#0A4242]"
            >
              <RefreshCw className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>{t.pwa.updateBtn}</span>
            </button>
          </div>
          <button
            type="button"
            onClick={() => setDismissedUpdate(true)}
            aria-label={t.pwa.dismissUpdate}
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-teal-900 hover:bg-teal-100"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      )}
    </div>
  );
}
