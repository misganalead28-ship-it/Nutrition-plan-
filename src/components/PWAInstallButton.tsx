import { useState } from 'react';
import {
  Download,
  ExternalLink,
  Monitor,
  Smartphone,
  WifiOff,
  X,
} from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';
import { useOnlineStatus } from '../hooks/useOnlineStatus';

export function PWAInstallButton() {
  const { isInstallable, isInstalled, isIOS, isInIframe, install } =
    usePWAInstall();
  const [showFallbackGuide, setShowFallbackGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  async function handleClick() {
    if (isInstallable) {
      const accepted = await install();
      if (!accepted) {
        setShowFallbackGuide(true);
      }
      return;
    }
    setShowFallbackGuide(true);
  }

  const currentHref =
    typeof window !== 'undefined' ? window.location.href : '/';

  return (
    <>
      <button
        type="button"
        onClick={() => void handleClick()}
        className="min-h-[40px] px-3.5 py-2 text-xs font-medium text-emerald-900 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 rounded-lg transition-colors inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
      >
        <Download className="w-3.5 h-3.5 text-emerald-700" />
        <span>መተግበሪያውን ጫን</span>
      </button>

      {showFallbackGuide && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="pwa-install-guide-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4"
        >
          <div className="w-full max-w-md rounded-2xl bg-white border border-slate-200 shadow-xl overflow-hidden">
            <div className="px-6 py-4 bg-emerald-900 text-white flex items-center justify-between gap-3">
              <div>
                <h2
                  id="pwa-install-guide-title"
                  className="text-base font-semibold"
                >
                  Sidama Rediet Hotel — መተግበሪያውን ይጫኑ
                </h2>
                <p className="text-xs text-emerald-100 mt-0.5">
                  Install app on mobile or desktop home screen
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowFallbackGuide(false)}
                aria-label="ዝጋ"
                className="p-1.5 rounded-lg text-emerald-100 hover:text-white hover:bg-emerald-800 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-6 space-y-4 text-xs text-slate-700 leading-relaxed">
              {isInIframe && (
                <div className="rounded-xl bg-amber-50 border border-amber-200 p-4 space-y-2.5 text-amber-950">
                  <div className="font-semibold">
                    አሳሹ በቅድመ-እይታ ፍሬም (Iframe) ውስጥ መጫንን ከከለከለ፡
                  </div>
                  <p>
                    መተግበሪያውን በቀጥታ ለመጫን መጀመሪያ በአዲስ የአሳሽ ትር (New Tab) ይክፈቱት።
                  </p>
                  <a
                    href={currentHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white font-medium transition-colors"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                    <span>በአዲስ ትር ክፈት (Open in New Tab)</span>
                  </a>
                </div>
              )}

              {isIOS ? (
                <div className="rounded-xl bg-slate-50 border border-slate-200 p-4 space-y-2">
                  <div className="flex items-center gap-2 font-semibold text-slate-900">
                    <Smartphone className="w-4 h-4 text-emerald-700" />
                    <span>iPhone / iPad (Safari)</span>
                  </div>
                  <ol className="list-decimal list-inside space-y-1 text-slate-600">
                    <li>
                      በSafari ታችኛው ወይም ላይኛው ክፍል ያለውን <strong>Share</strong> ቁልፍ ይንኩ።
                    </li>
                    <li>
                      ወደ ታች በማውረድ <strong>Add to Home Screen</strong> የሚለውን ይምረጡ።
                    </li>
                    <li>
                      <strong>Add</strong> የሚለውን ሲነኩ መተግበሪያው በስልክዎ ላይ ይቀመጣል።
                    </li>
                  </ol>
                </div>
              ) : (
                <div className="space-y-3">
                  <div className="rounded-xl bg-slate-50 border border-slate-200 p-4 space-y-1.5">
                    <div className="flex items-center gap-2 font-semibold text-slate-900">
                      <Smartphone className="w-4 h-4 text-emerald-700" />
                      <span>ሞባይል (Android Chrome / Safari)</span>
                    </div>
                    <p className="text-slate-600">
                      • <strong>Android Chrome:</strong> ከላይ በቀኝ ያለውን{' '}
                      <strong>⋮</strong> ምናሌ ነክተው{' '}
                      <strong>Install app</strong> ወይም{' '}
                      <strong>Add to Home screen</strong> ይምረጡ።
                    </p>
                    <p className="text-slate-600">
                      • <strong>iPhone Safari:</strong> <strong>Share</strong>{' '}
                      ነክተው <strong>Add to Home Screen</strong> ይምረጡ።
                    </p>
                  </div>

                  <div className="rounded-xl bg-slate-50 border border-slate-200 p-4 space-y-1.5">
                    <div className="flex items-center gap-2 font-semibold text-slate-900">
                      <Monitor className="w-4 h-4 text-emerald-700" />
                      <span>ኮምፒውተር (Chrome / Edge)</span>
                    </div>
                    <p className="text-slate-600">
                      በአሳሹ አድራሻ ሳጥን (Address bar) በቀኝ በኩል ያለውን የመጫኛ ምልክት{' '}
                      <strong>Install Sidama Rediet Hotel</strong> ይጫኑ፣ ወይም ከ⋮ ምናሌ{' '}
                      <strong>Cast, save, and share → Install page as app</strong>{' '}
                      ይምረጡ።
                    </p>
                  </div>
                </div>
              )}

              <button
                type="button"
                onClick={() => setShowFallbackGuide(false)}
                className="w-full min-h-[44px] rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-semibold transition-colors cursor-pointer"
              >
                ገብቶኛል (ዝጋ)
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

export function OfflineIndicator() {
  const isOnline = useOnlineStatus();

  if (isOnline) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-20 md:bottom-5 left-4 z-50 flex items-center gap-2 rounded-xl bg-amber-600 px-3.5 py-2 text-xs font-medium text-white shadow-lg"
    >
      <WifiOff className="w-3.5 h-3.5 shrink-0" />
      <span>ከኢንተርኔት ውጪ — የተቀመጠ መረጃ በመጠቀም ላይ</span>
    </div>
  );
}
