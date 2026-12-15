import React, { useState, useEffect, useCallback } from 'react';
import { useParams, useLocation, Link } from 'react-router-dom';
import { useLanguage } from '../context/LanguageContext';
import { getDemoPassport, addDemoSurvivalLog } from '../lib/demoStore';
import { buildVerifyUrl, generateQrDataUrl, downloadPassportPdf } from '../lib/pdfReport';
import {
  QrCode,
  ShieldCheck,
  CheckCircle2,
  Share2,
  Printer,
  AlertCircle,
  HeartHandshake,
  FileDown,
  Download,
} from 'lucide-react';

export default function PassportPage() {
  const { passport_uid } = useParams();
  const location = useLocation();
  const { t } = useLanguage();

  const isPublicVerify = location.pathname.startsWith('/verify/');

  const [passport, setPassport] = useState(null);
  const [qrDataUrl, setQrDataUrl] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [pdfBusy, setPdfBusy] = useState(false);

  // Farmer survival log form states
  const [farmerName, setFarmerName] = useState('');
  const [farmerPhone, setFarmerPhone] = useState('');
  const [survivalStatus, setSurvivalStatus] = useState('alive');
  const [daysPlanted, setDaysPlanted] = useState(45);
  const [orchardLoc, setOrchardLoc] = useState('');
  const [farmerNotes, setFarmerNotes] = useState('');
  const [logSubmitting, setLogSubmitting] = useState(false);
  const [logSuccessMsg, setLogSuccessMsg] = useState(null);

  const verifyUrl = buildVerifyUrl(passport_uid);

  const fetchPassport = useCallback(() => {
    const found = getDemoPassport(passport_uid);
    if (!found) {
      setError('Plant Passport not found.');
    } else {
      setPassport({ ...found });
      setError(null);
    }
    setLoading(false);
  }, [passport_uid]);

  useEffect(() => {
    fetchPassport();
  }, [fetchPassport]);

  useEffect(() => {
    if (!passport_uid) return;
    generateQrDataUrl(verifyUrl, 240)
      .then((url) => setQrDataUrl(url))
      .catch(() => setQrDataUrl(null));
  }, [passport_uid, verifyUrl]);

  const handleSurvivalSubmit = (e) => {
    e.preventDefault();
    setLogSubmitting(true);
    setLogSuccessMsg(null);

    const updated = addDemoSurvivalLog(passport_uid, {
      farmer_name: farmerName,
      farmer_phone: farmerPhone,
      status: survivalStatus,
      days_since_planting: Number(daysPlanted),
      orchard_location: orchardLoc,
      notes: farmerNotes,
    });

    if (updated) {
      setPassport({ ...updated });
      setLogSuccessMsg('Survival feedback saved locally in your browser session.');
      setFarmerName('');
      setFarmerPhone('');
      setFarmerNotes('');
    }
    setLogSubmitting(false);
  };

  const handleShareWhatsApp = () => {
    const text = encodeURIComponent(
      `🍊 SantraScan Plant Passport\nPlant ID: ${passport?.plant_uid}\nNursery: ${passport?.nursery_name}\nBatch: ${passport?.batch_code}\nHash: ${passport?.verification_hash}\nVerify: ${verifyUrl}`
    );
    window.open(`https://api.whatsapp.com/send?text=${text}`, '_blank', 'noopener,noreferrer');
  };

  const handleDownloadQrPng = () => {
    if (!qrDataUrl) return;
    const link = document.createElement('a');
    link.href = qrDataUrl;
    link.download = `SantraScan_QR_${passport_uid}.png`;
    link.click();
  };

  const handleDownloadPdf = async () => {
    if (!passport) return;
    setPdfBusy(true);
    try {
      await downloadPassportPdf(passport);
    } finally {
      setPdfBusy(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-20 text-center">
        <div className="w-12 h-12 rounded-full border-4 border-leaf border-t-transparent animate-spin mx-auto mb-4" />
        <p className="font-serif font-bold text-ink">Loading Plant Passport...</p>
      </div>
    );
  }

  if (error || !passport) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-16 text-center space-y-4">
        <AlertCircle className="w-12 h-12 text-verdict-reject mx-auto" aria-hidden="true" />
        <h2 className="font-serif text-xl font-bold text-ink">Passport Not Found</h2>
        <p className="text-xs text-muted">This QR code or Passport UID does not match any stored record.</p>
        <Link to="/" className="text-sm font-bold text-orange-deep underline">
          Return Home
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto px-4 py-6 space-y-6 pb-28">
      {/* Top Controls */}
      <div className="flex flex-wrap items-center justify-between gap-2 no-print">
        <Link to="/" className="min-h-[40px] flex items-center text-xs font-semibold text-muted hover:text-ink">
          ← Return to Dashboard
        </Link>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleShareWhatsApp}
            className="min-h-[40px] flex items-center space-x-1.5 px-3 py-1.5 rounded-xl bg-verdict-goodBg text-verdict-good hover:bg-leaf hover:text-white border border-verdict-good/30 text-xs font-bold transition-colors"
          >
            <Share2 className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{t('passport.whatsapp_share')}</span>
          </button>

          {qrDataUrl && (
            <button
              type="button"
              onClick={handleDownloadQrPng}
              className="min-h-[40px] flex items-center space-x-1.5 px-3 py-1.5 rounded-xl bg-chalk text-ink hover:bg-surface border border-ink/15 text-xs font-bold transition-colors"
            >
              <Download className="w-3.5 h-3.5" aria-hidden="true" />
              <span>QR PNG</span>
            </button>
          )}

          <button
            type="button"
            onClick={handleDownloadPdf}
            disabled={pdfBusy}
            className="min-h-[40px] flex items-center space-x-1.5 px-3 py-1.5 rounded-xl bg-chalk text-ink hover:bg-surface border border-ink/15 text-xs font-bold transition-colors"
          >
            <FileDown className="w-3.5 h-3.5 text-leaf" aria-hidden="true" />
            <span>{pdfBusy ? 'PDF...' : 'PDF'}</span>
          </button>

          <button
            type="button"
            onClick={() => window.print()}
            className="min-h-[40px] flex items-center space-x-1.5 px-3 py-1.5 rounded-xl bg-chalk text-ink hover:bg-surface border border-ink/15 text-xs font-bold transition-colors"
          >
            <Printer className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{t('passport.print_passport')}</span>
          </button>
        </div>
      </div>

      {isPublicVerify && (
        <div className="p-3 rounded-2xl bg-verdict-goodBg border border-verdict-good/30 text-xs text-verdict-good font-semibold flex items-center space-x-2 no-print">
          <ShieldCheck className="w-4 h-4 flex-shrink-0" aria-hidden="true" />
          <span>Public Read-Only Verification View • {passport.passport_uid}</span>
        </div>
      )}

      {/* Official Certificate Paper Container */}
      <div className="passport-print-box bg-surface rounded-3xl p-6 sm:p-8 border-2 border-leaf/30 shadow-paper-lg relative overflow-hidden">
        <div className="border border-leaf/20 rounded-2xl p-5 sm:p-6 bg-paper/40 relative">
          <div className="text-center pb-5 border-b-2 border-leaf/20">
            <div className="inline-flex items-center space-x-2 bg-verdict-goodBg border border-verdict-good/30 px-3 py-1 rounded-full text-xs font-bold text-verdict-good mb-2">
              <ShieldCheck className="w-4 h-4" aria-hidden="true" />
              <span>{t('passport.certified_badge')}</span>
            </div>
            <h1 className="font-serif font-black text-2xl sm:text-3xl text-ink tracking-tight">
              {t('passport.title')}
            </h1>
            <p className="text-xs text-muted mt-0.5">
              Nagpur Mandarin Planting Material Traceability • Build Bridge
            </p>
          </div>

          <div className="py-6 flex flex-col sm:flex-row items-center justify-between gap-6 border-b border-ink/10">
            <div className="text-center sm:text-left space-y-1">
              <span className="text-[11px] font-bold uppercase text-muted tracking-wider">Plant Identifier</span>
              <div className="font-serif font-bold text-2xl text-ink">{passport.plant_uid}</div>
              <div className="text-xs font-semibold text-leaf flex items-center justify-center sm:justify-start space-x-1.5 mt-1">
                <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                <span>Status: {passport.verdict.toUpperCase()}</span>
              </div>
              <div className="text-[11px] text-muted">
                {passport.review_status} • Issued {passport.issue_date}
              </div>
            </div>

            {/* Real Generated Scannable QR Code */}
            <div className="flex flex-col items-center">
              <div className="w-36 h-36 p-2 bg-white rounded-2xl border-2 border-ink/20 shadow-inner flex items-center justify-center">
                {qrDataUrl ? (
                  <img
                    src={qrDataUrl}
                    alt={`QR code verifying ${passport.passport_uid}`}
                    width="128"
                    height="128"
                    className="w-full h-full object-contain"
                  />
                ) : (
                  <QrCode className="w-24 h-24 text-ink" aria-hidden="true" />
                )}
              </div>
              <span className="text-[10px] font-bold text-muted mt-1 uppercase tracking-tight">
                {t('passport.scan_me')}
              </span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4 py-5 border-b border-ink/10 text-xs">
            <div>
              <span className="text-muted uppercase font-bold text-[10px]">{t('passport.nursery')}</span>
              <div className="font-bold text-ink text-sm mt-0.5">{passport.nursery_name}</div>
            </div>

            <div>
              <span className="text-muted uppercase font-bold text-[10px]">{t('passport.batch')}</span>
              <div className="font-bold text-ink text-sm mt-0.5">{passport.batch_code}</div>
            </div>

            <div>
              <span className="text-muted uppercase font-bold text-[10px]">{t('passport.variety')}</span>
              <div className="font-bold text-ink text-sm mt-0.5">{passport.variety}</div>
            </div>

            <div>
              <span className="text-muted uppercase font-bold text-[10px]">{t('passport.rootstock')}</span>
              <div className="font-bold text-ink text-sm mt-0.5">{passport.rootstock}</div>
            </div>
          </div>

          <div className="pt-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
            <div>
              <span className="text-muted uppercase font-bold text-[10px]">{t('passport.verification_hash')}</span>
              <div className="font-mono text-xs font-bold text-ink tracking-wider bg-chalk px-2.5 py-1 rounded-lg border border-ink/10 inline-block mt-0.5">
                {passport.verification_hash}
              </div>
            </div>

            <div className="text-[10px] text-muted sm:text-right break-all max-w-xs">
              Verify URL: {verifyUrl}
            </div>
          </div>
        </div>

        <div className="mt-4 text-[10px] text-muted text-center italic">
          {passport.disclaimer || t('verdict.screening_disclaimer_short')}
        </div>
      </div>

      {/* Field Survival Logging Section (hidden in read-only /verify route? Keep optional or read-only history!) */}
      <div className="paper-card p-5 sm:p-6 space-y-4 no-print">
        <div className="flex items-center space-x-2.5 pb-2 border-b border-ink/10">
          <HeartHandshake className="w-5 h-5 text-orange-deep" aria-hidden="true" />
          <h2 className="font-serif font-bold text-lg text-ink">
            {isPublicVerify ? 'Field Survival Traceability Log' : t('passport.log_survival_title')}
          </h2>
        </div>

        {!isPublicVerify && (
          <>
            <p className="text-xs text-muted">
              Farmers who purchase saplings can report field survival to track orchard performance.
            </p>

            {logSuccessMsg && (
              <div className="p-3 bg-verdict-goodBg border border-verdict-good/30 rounded-2xl text-verdict-good text-xs font-semibold flex items-center space-x-2">
                <CheckCircle2 className="w-4 h-4 flex-shrink-0" aria-hidden="true" />
                <span>{logSuccessMsg}</span>
              </div>
            )}

            <form onSubmit={handleSurvivalSubmit} className="space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label htmlFor="farmerName" className="block text-xs font-bold uppercase text-muted mb-1">
                    {t('passport.farmer_name')}
                  </label>
                  <input
                    id="farmerName"
                    type="text"
                    value={farmerName}
                    onChange={(e) => setFarmerName(e.target.value)}
                    placeholder="उदा. गजानन देशमुख"
                    className="w-full min-h-[44px] px-3 py-2 rounded-xl bg-chalk/60 border border-ink/15 text-xs font-medium text-ink"
                    required
                  />
                </div>

                <div>
                  <label htmlFor="farmerPhone" className="block text-xs font-bold uppercase text-muted mb-1">
                    {t('passport.farmer_phone')}
                  </label>
                  <input
                    id="farmerPhone"
                    type="tel"
                    value={farmerPhone}
                    onChange={(e) => setFarmerPhone(e.target.value)}
                    placeholder="9822XXXXXX"
                    className="w-full min-h-[44px] px-3 py-2 rounded-xl bg-chalk/60 border border-ink/15 text-xs font-medium text-ink"
                  />
                </div>

                <div>
                  <label htmlFor="survivalStatus" className="block text-xs font-bold uppercase text-muted mb-1">
                    {t('passport.status_select')}
                  </label>
                  <select
                    id="survivalStatus"
                    value={survivalStatus}
                    onChange={(e) => setSurvivalStatus(e.target.value)}
                    className="w-full min-h-[44px] px-3 py-2 rounded-xl bg-chalk/60 border border-ink/15 text-xs font-medium text-ink"
                  >
                    <option value="alive">🌱 {t('passport.alive')}</option>
                    <option value="weak">⚠️ {t('passport.weak')}</option>
                    <option value="died">🍂 {t('passport.died')}</option>
                  </select>
                </div>

                <div>
                  <label htmlFor="daysPlanted" className="block text-xs font-bold uppercase text-muted mb-1">
                    {t('passport.days_planted')}
                  </label>
                  <input
                    id="daysPlanted"
                    type="number"
                    value={daysPlanted}
                    onChange={(e) => setDaysPlanted(e.target.value)}
                    className="w-full min-h-[44px] px-3 py-2 rounded-xl bg-chalk/60 border border-ink/15 text-xs font-medium text-ink"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="orchardLoc" className="block text-xs font-bold uppercase text-muted mb-1">
                  {t('passport.orchard_loc')}
                </label>
                <input
                  id="orchardLoc"
                  type="text"
                  value={orchardLoc}
                  onChange={(e) => setOrchardLoc(e.target.value)}
                  placeholder="उदा. काटोल, नागपूर"
                  className="w-full min-h-[44px] px-3 py-2 rounded-xl bg-chalk/60 border border-ink/15 text-xs font-medium text-ink"
                />
              </div>

              <div>
                <label htmlFor="farmerNotes" className="block text-xs font-bold uppercase text-muted mb-1">
                  {t('passport.notes')}
                </label>
                <input
                  id="farmerNotes"
                  type="text"
                  value={farmerNotes}
                  onChange={(e) => setFarmerNotes(e.target.value)}
                  placeholder="e.g. Healthy flush emergence after 4 weeks."
                  className="w-full min-h-[44px] px-3 py-2 rounded-xl bg-chalk/60 border border-ink/15 text-xs font-medium text-ink"
                />
              </div>

              <button
                type="submit"
                disabled={logSubmitting}
                className="w-full min-h-[48px] py-3 bg-leaf hover:bg-leaf-forest text-white font-serif font-bold text-xs rounded-xl shadow-paper"
              >
                {logSubmitting ? 'Saving...' : t('passport.submit_survival')}
              </button>
            </form>
          </>
        )}

        {passport.survival_logs?.length > 0 ? (
          <div className="pt-3 border-t border-ink/10 space-y-2">
            <span className="text-[11px] font-bold uppercase text-muted">Field Observation History</span>
            {passport.survival_logs.map((log) => (
              <div
                key={log.id}
                className="p-3 bg-chalk/50 rounded-xl border border-ink/10 text-xs flex items-center justify-between"
              >
                <div>
                  <div className="font-bold text-ink">
                    {log.farmer_name} ({log.orchard_location || 'Nagpur'})
                  </div>
                  <div className="text-muted text-[11px]">{log.notes || 'Status confirmed'}</div>
                </div>
                <div className="text-right">
                  <span
                    className={`px-2 py-0.5 rounded-full font-bold text-[10px] ${
                      log.status === 'alive'
                        ? 'bg-verdict-goodBg text-verdict-good'
                        : 'bg-verdict-rejectBg text-verdict-reject'
                    }`}
                  >
                    {log.status.toUpperCase()}
                  </span>
                  <div className="text-[10px] text-muted mt-0.5">{log.created_at}</div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-xs text-muted">No field survival observations logged yet.</p>
        )}
      </div>
    </div>
  );
}
