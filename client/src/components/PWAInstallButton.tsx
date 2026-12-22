import React, { useState } from 'react';
import { Check, Copy, Download, Monitor, Smartphone, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';
import { LanguageMode } from '../types';

interface PWAInstallButtonProps {
  variant?: 'primary' | 'subtle';
  language?: LanguageMode;
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({
  variant = 'subtle',
  language = 'en',
}) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);
  const [copied, setCopied] = useState(false);

  const isHi = language === 'hi';
  const isHinglish = language === 'hinglish';

  if (isInstalled) {
    return null;
  }

  const handleAction = async () => {
    if (isInstallable) {
      await install();
    } else {
      setShowGuide(true);
    }
  };

  const handleCopyUrl = async () => {
    try {
      const appUrl = window.location.origin;
      await navigator.clipboard.writeText(appUrl);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2500);
    } catch {
      // Ignore clipboard failure
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={handleAction}
        className={
          variant === 'primary'
            ? 'inline-flex items-center justify-center gap-2 rounded-xl bg-[#1F5E8E] px-4 py-2.5 text-sm font-medium text-white hover:bg-[#184B73] transition-colors whitespace-nowrap shrink-0 min-h-[44px]'
            : 'inline-flex items-center justify-center gap-2 rounded-xl border border-[#C9D7CD] bg-white px-4 py-2 text-sm font-medium text-[#15221B] hover:bg-[#EDF3EE] transition-colors whitespace-nowrap shrink-0 min-h-[44px]'
        }
      >
        {isIOS ? <Smartphone className="h-4 w-4" /> : <Download className="h-4 w-4" />}
        <span>{isHi ? 'ऐप इंस्टॉल करें' : 'Install App'}</span>
      </button>

      {showGuide && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#15221B]/50 backdrop-blur-sm p-4">
          <div className="w-full max-w-lg rounded-2xl border border-[#DCE5DD] bg-[#F7F8F4] p-6 shadow-xl text-left">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-semibold text-[#2E6A4F]">
                  {isHi ? 'इंस्टॉलेबल PWA मोबाइल व डेस्कटॉप ऐप' : 'Installable SwaRogya App (PWA)'}
                </p>
                <h3 className="mt-1 font-display text-xl font-bold text-[#15221B]">
                  {isHi ? 'अपने फ़ोन या कंप्यूटर पर SwaRogya ऐप इंस्टॉल करें' : 'Install SwaRogya on Phone or Desktop'}
                </h3>
                <p className="mt-1 text-xs sm:text-sm text-[#4F6157]">
                  {isHi
                    ? 'यह वेबसाइट पूरी तरह एक मोबाइल ऐप (PWA) के रूप में काम करती है — ऑफ़लाइन टाइमर, होम स्क्रीन आइकन और स्मार्टवॉच अलर्ट के साथ।'
                    : isHinglish
                      ? 'SwaRogya ek installable PWA mobile & desktop app hai. Phone ke home screen par icon lagane ke liye neeche diye steps follow karein.'
                      : 'SwaRogya runs as a standalone mobile & desktop app with home-screen icon, offline timer cache, and alerts.'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowGuide(false)}
                aria-label="Close install guide"
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg text-[#4F6157] hover:bg-[#E4EFE7]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Copy Link Box for Mobile Browser */}
            <div className="mt-4 rounded-xl border border-[#C9D7CD] bg-white p-3.5 flex flex-wrap items-center justify-between gap-3">
              <div className="min-w-0 flex-1">
                <p className="text-[11px] font-semibold text-[#1F5E8E]">
                  {isHi ? 'फ़ोन ब्राउज़र में खोलने के लिए ऐप लिंक' : 'App URL (Open directly in mobile browser to install)'}
                </p>
                <p className="mt-0.5 text-xs font-mono text-[#4F6157] truncate">
                  {typeof window !== 'undefined' ? window.location.origin : ''}
                </p>
              </div>
              <button
                type="button"
                onClick={handleCopyUrl}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#EDF3EE] px-3 py-1.5 text-xs font-semibold text-[#2E6A4F] hover:bg-[#DCE5DD] transition-colors shrink-0"
              >
                {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                <span>{copied ? (isHi ? 'कॉपी हुआ' : 'Copied') : isHi ? 'लिंक कॉपी करें' : 'Copy Link'}</span>
              </button>
            </div>

            <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="rounded-xl border border-[#DCE5DD] bg-white p-3.5">
                <p className="flex items-center gap-1.5 text-xs font-semibold text-[#2E6A4F]">
                  <Smartphone className="h-3.5 w-3.5" />
                  <span>{isIOS ? 'iPhone / iPad (Safari)' : 'Android (Chrome)'}</span>
                </p>
                {isIOS ? (
                  <ol className="mt-2 space-y-1.5 text-xs text-[#4F6157]">
                    <li>1. Open the app URL in <strong>Safari</strong>.</li>
                    <li>2. Tap the <strong>Share</strong> button at the bottom.</li>
                    <li>3. Tap <strong>Add to Home Screen</strong> → <strong>Add</strong>.</li>
                  </ol>
                ) : (
                  <ol className="mt-2 space-y-1.5 text-xs text-[#4F6157]">
                    <li>1. {isHi ? 'Chrome में ऐप लिंक खोलें।' : 'Open the app URL in Chrome.'}</li>
                    <li>2. {isHi ? 'ऊपर 3 डॉट्स (⋮) मेनू पर टैप करें।' : 'Tap the 3-dot (⋮) browser menu.'}</li>
                    <li>
                      3. <strong>{isHi ? 'Install app / Add to Home screen' : 'Install app'}</strong>{' '}
                      {isHi ? 'चुनें।' : 'to add icon.'}
                    </li>
                  </ol>
                )}
              </div>

              <div className="rounded-xl border border-[#DCE5DD] bg-white p-3.5">
                <p className="flex items-center gap-1.5 text-xs font-semibold text-[#1F5E8E]">
                  <Monitor className="h-3.5 w-3.5" />
                  <span>{isHi ? 'लैपटॉप / डेस्कटॉप (Chrome/Edge)' : 'Desktop (Chrome / Edge)'}</span>
                </p>
                <ol className="mt-2 space-y-1.5 text-xs text-[#4F6157]">
                  <li>1. {isHi ? 'ब्राउज़र के Address Bar में दाईं ओर Install आइकन (⊕) देखें।' : 'Look for the Install icon (⊕) in the address bar.'}</li>
                  <li>2. {isHi ? 'या ब्राउज़र मेनू → Cast, save, and share → Install SwaRogya चुनें।' : 'Or open menu → Save & Share → Install SwaRogya.'}</li>
                  <li>3. {isHi ? 'यह अलग ऐप विंडो में खुलेगा।' : 'Launches in its own standalone app window.'}</li>
                </ol>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setShowGuide(false)}
              className="mt-5 w-full rounded-xl bg-[#2E6A4F] py-2.5 text-sm font-medium text-white hover:bg-[#24553F] transition-colors min-h-[44px]"
            >
              {isHi ? 'समझ गया' : 'Got it'}
            </button>
          </div>
        </div>
      )}
    </>
  );
};
