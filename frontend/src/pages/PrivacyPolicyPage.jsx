import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useLanguage } from '../context/LanguageContext';
import { ShieldCheck, Lock, Database, Trash2, ArrowLeft, CheckCircle2 } from 'lucide-react';

export default function PrivacyPolicyPage() {
  const { t } = useLanguage();
  const [cleared, setCleared] = useState(false);

  const handleClearLocalData = () => {
    const keysToRemove = [
      'santrascan_demo_scans_v1',
      'santrascan_demo_passports_v1',
      'santrascan_demo_registered_users_v1',
      'santrascan_offline_sync_queue_v1',
    ];
    keysToRemove.forEach((k) => localStorage.removeItem(k));
    setCleared(true);
  };

  return (
    <div className="max-w-3xl mx-auto px-4 py-6 space-y-6 pb-28">
      <div className="flex items-center justify-between">
        <Link to="/" className="min-h-[44px] inline-flex items-center gap-1.5 text-xs font-semibold text-ink bg-chalk px-3.5 py-2 rounded-xl border border-ink/15">
          <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Back to Dashboard</span>
        </Link>
      </div>

      <div className="paper-card p-6 space-y-5">
        <div className="flex items-center gap-2.5 border-b border-ink/10 pb-4">
          <ShieldCheck className="w-6 h-6 text-leaf" aria-hidden="true" />
          <div>
            <h1 className="font-serif text-2xl font-bold text-ink">
              {t('privacy.title')}
            </h1>
            <p className="text-xs text-muted">SantraScan • Farmer &amp; Nursery Data Protection</p>
          </div>
        </div>

        <section className="space-y-2 text-xs sm:text-sm text-ink/90 leading-relaxed">
          <h2 className="font-serif font-bold text-base text-ink flex items-center gap-2">
            <Lock className="w-4 h-4 text-orange-deep" aria-hidden="true" />
            <span>1. Photo Privacy &amp; EXIF / GPS Stripping</span>
          </h2>
          <p className="text-muted">
            All captured or uploaded sapling photos are re-encoded on-device via HTML5 Canvas before local storage or upload. This automatically strips EXIF camera metadata and GPS coordinates unless you explicitly enable optional location tagging for orchard outbreak mapping.
          </p>
        </section>

        <section className="space-y-2 text-xs sm:text-sm text-ink/90 leading-relaxed">
          <h2 className="font-serif font-bold text-base text-ink flex items-center gap-2">
            <Database className="w-4 h-4 text-leaf" aria-hidden="true" />
            <span>2. Data Retention &amp; Daily Backups (Production Policy)</span>
          </h2>
          <ul className="list-disc pl-5 space-y-1 text-muted">
            <li><strong>Static Demo Mode (GitHub Pages):</strong> Scans, demo profiles, and farmer survival logs reside strictly in your browser&apos;s <code className="font-mono">localStorage</code> and are never transmitted to an external server.</li>
            <li><strong>Backend Production Mode:</strong> Raw nursery images expire after 90 days unless flagged for pathology research; structured audit records follow 3-year traceability retention with automated daily encrypted Postgres backups and tested point-in-time restore drills.</li>
            <li><strong>Public Verification (<code className="font-mono">#/verify/:uid</code>):</strong> Public QR passport lookups are strictly read-only and expose only nursery name, batch code, variety, rootstock, and verification hash — never farmer phone numbers.</li>
          </ul>
        </section>

        <div className="pt-3 border-t border-ink/10 flex flex-wrap items-center justify-between gap-3">
          <div className="text-xs text-muted">
            Remove locally stored browser demo scans, passports, and queued items:
          </div>
          <button
            type="button"
            onClick={handleClearLocalData}
            className="min-h-[44px] px-4 py-2 rounded-xl bg-verdict-rejectBg text-verdict-reject border border-verdict-reject/30 text-xs font-bold flex items-center gap-1.5"
          >
            <Trash2 className="w-4 h-4" aria-hidden="true" />
            <span>Clear Local Browser Data</span>
          </button>
        </div>

        {cleared && (
          <div className="p-3 rounded-xl bg-verdict-goodBg text-verdict-good text-xs font-semibold flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
            <span>Local browser demo data cleared. Reload to reset initial seed records.</span>
          </div>
        )}
      </div>
    </div>
  );
}
