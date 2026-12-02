import { useEffect, useState } from 'react';
import { CheckCircle2, Download, RefreshCw, X } from 'lucide-react';
import { useRegisterSW } from 'virtual:pwa-register/react';

type InstallPromptEvent = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
};

export default function PwaControls() {
  const [installPrompt, setInstallPrompt] = useState<InstallPromptEvent | null>(null);
  const [installHelpOpen, setInstallHelpOpen] = useState(false);
  const [isInstalled, setIsInstalled] = useState(false);
  const [isOnline, setIsOnline] = useState(true);
  const {
    offlineReady: [offlineReady, setOfflineReady],
    needRefresh: [needRefresh, setNeedRefresh],
    updateServiceWorker,
  } = useRegisterSW({ immediate: true });

  useEffect(() => {
    const handleInstallPrompt = (event: Event) => {
      event.preventDefault();
      setInstallPrompt(event as InstallPromptEvent);
    };
    const handleInstalled = () => {
      setIsInstalled(true);
      setInstallPrompt(null);
      setInstallHelpOpen(false);
    };
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);
    const standaloneNavigator = navigator as Navigator & { standalone?: boolean };

    setIsInstalled(
      window.matchMedia('(display-mode: standalone)').matches ||
        standaloneNavigator.standalone === true
    );
    setIsOnline(navigator.onLine);
    window.addEventListener('beforeinstallprompt', handleInstallPrompt);
    window.addEventListener('appinstalled', handleInstalled);
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('beforeinstallprompt', handleInstallPrompt);
      window.removeEventListener('appinstalled', handleInstalled);
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  async function handleInstall() {
    if (!installPrompt) {
      setInstallHelpOpen((open) => !open);
      return;
    }

    try {
      await installPrompt.prompt();
      const choice = await installPrompt.userChoice;
      setInstallPrompt(null);
      if (choice.outcome === 'accepted') {
        setIsInstalled(true);
        setInstallHelpOpen(false);
      }
    } catch {
      setInstallPrompt(null);
      setInstallHelpOpen(true);
    }
  }

  const showStatus = (offlineReady || needRefresh || !isOnline) && !installHelpOpen;

  return (
    <div className="relative flex items-center gap-2">
      {!isInstalled && (
        <button
          type="button"
          onClick={handleInstall}
          aria-expanded={installHelpOpen}
          aria-controls="pwa-install-help"
          className="min-h-[40px] inline-flex items-center gap-1.5 rounded-lg border border-emerald-700 px-3 py-2 text-xs font-medium text-emerald-800 transition-colors hover:bg-emerald-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700 focus-visible:ring-offset-2 cursor-pointer whitespace-nowrap"
        >
          <Download className="h-4 w-4" aria-hidden="true" />
          <span>ጫን</span>
        </button>
      )}

      {showStatus && (
        <div
          role={needRefresh ? 'alert' : 'status'}
          aria-live={needRefresh ? 'assertive' : 'polite'}
          className="absolute right-0 top-full z-50 mt-2 w-72 max-w-[calc(100vw-2rem)] rounded-xl border border-emerald-200 bg-white p-3 text-xs text-slate-700 shadow-lg"
        >
          <div className="flex items-start gap-2">
            {offlineReady ? (
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700" aria-hidden="true" />
            ) : null}
            <p className="flex-1">
              {needRefresh
                ? 'አዲስ የመተግበሪያ ስሪት ዝግጁ ነው።'
                : offlineReady
                  ? 'መተግበሪያው ከመስመር ውጭ ለመጠቀም ዝግጁ ነው።'
                  : 'ከመስመር ውጭ ነዎት። AI እና የደመና ማመሳሰል አይገኙም።'}
            </p>
            {needRefresh ? (
              <button
                type="button"
                onClick={() => void updateServiceWorker(true)}
                className="inline-flex min-h-8 shrink-0 items-center gap-1 rounded-md bg-emerald-700 px-2 text-white hover:bg-emerald-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700 focus-visible:ring-offset-2"
              >
                <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                ማዘመን
              </button>
            ) : null}
            {(offlineReady || needRefresh) && (
              <button
                type="button"
                aria-label="ማሳወቂያውን ዝጋ"
                onClick={() => {
                  setOfflineReady(false);
                  setNeedRefresh(false);
                }}
                className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-slate-500 hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            )}
          </div>
        </div>
      )}

      {installHelpOpen && !isInstalled && (
        <div
          id="pwa-install-help"
          role="status"
          className="absolute right-0 top-full z-50 mt-2 w-72 max-w-[calc(100vw-2rem)] rounded-xl border border-emerald-200 bg-white p-4 text-xs text-slate-700 shadow-lg"
        >
          <div className="mb-2 flex items-center justify-between gap-3">
            <p className="font-semibold text-emerald-950">በመሣሪያዎ ላይ ይጫኑ</p>
            <button
              type="button"
              aria-label="የመጫኛ መመሪያን ዝጋ"
              onClick={() => setInstallHelpOpen(false)}
              className="inline-flex h-7 w-7 items-center justify-center rounded-md text-slate-500 hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
          <p>
            በSafari የShare ምልክቱን ይጫኑና “Add to Home Screen” ይምረጡ። በሌሎች አሳሾች የአሳሹን ምናሌ ከፍተው “Install app” ወይም “Add to Home Screen” ይምረጡ።
          </p>
        </div>
      )}
    </div>
  );
}
