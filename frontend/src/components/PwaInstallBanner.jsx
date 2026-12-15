import React, { useState, useEffect } from 'react';
import { Download, X } from 'lucide-react';

export default function PwaInstallBanner() {
  const [deferredPrompt, setDeferredPrompt] = useState(null);
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    const handler = (e) => {
      e.preventDefault();
      setDeferredPrompt(e);
    };
    window.addEventListener('beforeinstallprompt', handler);
    return () => window.removeEventListener('beforeinstallprompt', handler);
  }, []);

  if (!deferredPrompt || dismissed) return null;

  const handleInstall = async () => {
    deferredPrompt.prompt();
    await deferredPrompt.userChoice;
    setDeferredPrompt(null);
  };

  return (
    <div
      className="fixed bottom-24 left-4 right-4 sm:left-auto sm:right-6 sm:max-w-sm z-40 paper-card p-3.5 border-2 border-leaf/30 shadow-paper-lg flex items-center justify-between gap-3 no-print"
      role="region"
      aria-label="Install SantraScan app"
    >
      <div className="text-xs">
        <div className="font-bold text-ink">Install SantraScan App</div>
        <div className="text-muted">Access Orange Book &amp; quality gate offline in the nursery.</div>
      </div>
      <div className="flex items-center gap-1.5 flex-shrink-0">
        <button
          type="button"
          onClick={handleInstall}
          className="min-h-[40px] px-3 py-1.5 rounded-xl bg-leaf text-white text-xs font-bold flex items-center gap-1"
        >
          <Download className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Install</span>
        </button>
        <button
          type="button"
          onClick={() => setDismissed(true)}
          aria-label="Dismiss install prompt"
          className="min-w-[36px] min-h-[36px] rounded-lg text-muted hover:text-ink flex items-center justify-center"
        >
          <X className="w-4 h-4" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
