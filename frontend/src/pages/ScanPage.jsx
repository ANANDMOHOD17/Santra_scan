import React, { useState, useCallback, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useLanguage } from '../context/LanguageContext';
import { useAuth } from '../context/AuthContext';
import { synthesizeFourAngleScreening } from '../lib/visionEngine';
import { saveScreenedScan } from '../lib/demoStore';
import {
  generateClientUuid,
  isAiBackendConfigured,
  getBackendApiUrl,
  enqueueScanForSync,
  getOfflineQueue,
  syncPendingScans,
} from '../lib/scanQueue';
import CameraCapture from '../components/CameraCapture';
import LiveAnalysisModal from '../components/LiveAnalysisModal';
import VoiceReader from '../components/VoiceReader';
import {
  ScanLine,
  TreePine,
  AlertCircle,
  Sparkles,
  Info,
  WifiOff,
  RefreshCw,
} from 'lucide-react';

export default function ScanPage() {
  const { t } = useLanguage();
  const { isOnline } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const initialMode = searchParams.get('mode') === 'mature_tree' ? 'mature_tree' : 'sapling';
  const [scanMode, setScanMode] = useState(initialMode);

  const [plantUid, setPlantUid] = useState(
    `SS-NGP-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`
  );
  const [batchCode, setBatchCode] = useState('NGP-2026-B01');
  const [variety, setVariety] = useState('Nagpur Mandarin (Santra)');
  const [rootstock, setRootstock] = useState('Rangpur Lime');
  const [growthStage] = useState('Budded Sapling (10-12 months)');
  const [symptomsObserved, setSymptomsObserved] = useState('');
  const [locationConsent, setLocationConsent] = useState(false);

  const [capturedBundle, setCapturedBundle] = useState(null);
  const [submissionUuid, setSubmissionUuid] = useState(() => generateClientUuid());
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [currentScanId, setCurrentScanId] = useState(null);
  const [showLiveModal, setShowLiveModal] = useState(false);
  const [errorMsg, setErrorMsg] = useState(null);
  const [queuedCount, setQueuedCount] = useState(() => getOfflineQueue().length);
  const [syncMessage, setSyncMessage] = useState(null);

  const serverConfigured = isAiBackendConfigured();

  const handleSyncQueue = useCallback(async () => {
    const res = await syncPendingScans();
    setQueuedCount(res.remaining);
    if (res.synced > 0) {
      setSyncMessage(`Synced ${res.synced} queued scan(s) to backend.`);
    }
  }, []);

  useEffect(() => {
    const onOnline = () => {
      handleSyncQueue();
    };
    window.addEventListener('online', onOnline);
    return () => window.removeEventListener('online', onOnline);
  }, [handleSyncQueue]);

  const handlePhotosReady = useCallback((bundle) => {
    setCapturedBundle(bundle);
  }, []);

  const handleScanSubmit = async (e) => {
    e.preventDefault();
    if (!capturedBundle?.files || !capturedBundle?.qualityByView) {
      setErrorMsg('Please capture or select all 4 required photo angles before analyzing.');
      return;
    }

    setIsSubmitting(true);
    setErrorMsg(null);

    try {
      const metadata = {
        scanMode,
        plantUid,
        batchCode,
        variety,
        rootstock,
        growthStage,
        symptomsObserved,
        locationConsent,
      };

      let screening = synthesizeFourAngleScreening(
        capturedBundle.qualityByView,
        metadata,
        false
      );
      let syncStatus = 'local_only';

      if (serverConfigured && isOnline) {
        try {
          const formData = new FormData();
          formData.append('client_submission_id', submissionUuid);
          formData.append('scan_mode', scanMode);
          formData.append('plant_uid', plantUid);
          formData.append('batch_code', batchCode);
          formData.append('variety', variety);
          formData.append('rootstock', rootstock);
          formData.append('symptoms_observed', symptomsObserved);
          formData.append('location_consent', String(locationConsent));
          Object.entries(capturedBundle.files).forEach(([k, file]) => {
            if (file) formData.append(k, file);
          });

          const resp = await fetch(`${getBackendApiUrl()}/api/v1/scans/screen`, {
            method: 'POST',
            headers: { 'Idempotency-Key': submissionUuid },
            body: formData,
          });
          if (resp.ok) {
            const serverJson = await resp.json();
            if (serverJson?.verdict) {
              screening = { ...screening, ...serverJson, analysisMethod: 'server_ai' };
              syncStatus = 'synced';
            }
          }
        } catch {
          syncStatus = 'queued_offline';
        }
      } else if (!isOnline) {
        syncStatus = 'queued_offline';
      }

      const saved = saveScreenedScan(screening, metadata, submissionUuid, syncStatus);
      if (syncStatus === 'queued_offline' || !serverConfigured) {
        const updatedQ = enqueueScanForSync(saved);
        setQueuedCount(updatedQ.length);
      }

      setCurrentScanId(saved.id);
      setShowLiveModal(true);
      setSubmissionUuid(generateClientUuid());
    } catch (err) {
      setShowLiveModal(false);
      setErrorMsg(err.message || 'Unable to run visual screening.');
      setIsSubmitting(false);
    }
  };

  const handleAnalysisCompleted = useCallback(() => {
    setShowLiveModal(false);
    setIsSubmitting(false);
    if (currentScanId) {
      navigate(`/scans/${currentScanId}`);
    }
  }, [currentScanId, navigate]);

  return (
    <div className="max-w-3xl mx-auto px-4 py-6 space-y-6 pb-28">
      <div>
        <h1 className="font-serif text-2xl sm:text-3xl font-bold text-ink mb-1">
          {t('scan.title')}
        </h1>
        <p className="text-xs sm:text-sm text-muted">
          Follow the 4-photo guide to evaluate photo quality, foliar health, and nursery vigour.
        </p>
      </div>

      {/* Honest AI Backend Availability Notice */}
      {!serverConfigured && (
        <div
          className="p-3.5 rounded-2xl bg-verdict-checkBg border border-verdict-check/30 text-xs text-ink flex items-start space-x-2.5"
          role="note"
        >
          <Info className="w-4 h-4 flex-shrink-0 mt-0.5 text-verdict-check" aria-hidden="true" />
          <p className="leading-relaxed">{t('scan.ai_not_connected')}</p>
        </div>
      )}

      {/* Offline Status & Pending Sync Queue */}
      {(!isOnline || queuedCount > 0) && (
        <div className="p-3.5 rounded-2xl bg-chalk border border-ink/15 text-xs flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center space-x-2">
            {!isOnline && <WifiOff className="w-4 h-4 text-verdict-reject" aria-hidden="true" />}
            <span className="font-medium text-ink">
              {!isOnline
                ? t('scan.offline_status')
                : `${t('scan.offline_queued_count')}: ${queuedCount}`}
            </span>
          </div>
          {serverConfigured && isOnline && queuedCount > 0 && (
            <button
              type="button"
              onClick={handleSyncQueue}
              className="min-h-[36px] px-3 py-1 rounded-xl bg-leaf text-white font-semibold text-xs flex items-center space-x-1"
            >
              <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{t('scan.sync_now')}</span>
            </button>
          )}
        </div>
      )}

      {syncMessage && (
        <div className="p-3 rounded-2xl bg-verdict-goodBg text-verdict-good text-xs font-semibold">
          {syncMessage}
        </div>
      )}

      {/* Mode Switcher Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <button
          type="button"
          onClick={() => setScanMode('sapling')}
          className={`min-h-[72px] p-4 rounded-3xl border-2 text-left transition-colors ${
            scanMode === 'sapling'
              ? 'bg-verdict-goodBg border-leaf ring-2 ring-leaf/20'
              : 'bg-surface border-ink/15 hover:bg-chalk/50'
          }`}
        >
          <div className="flex items-center space-x-2.5 mb-1.5">
            <div className="w-8 h-8 rounded-xl bg-leaf/15 text-leaf flex items-center justify-center">
              <ScanLine className="w-5 h-5" aria-hidden="true" />
            </div>
            <span className="font-serif font-bold text-base text-ink">
              {t('scan.mode_sapling')}
            </span>
          </div>
          <p className="text-xs text-muted leading-relaxed">{t('scan.mode_sapling_desc')}</p>
        </button>

        <button
          type="button"
          onClick={() => setScanMode('mature_tree')}
          className={`min-h-[72px] p-4 rounded-3xl border-2 text-left transition-colors ${
            scanMode === 'mature_tree'
              ? 'bg-verdict-checkBg border-orange ring-2 ring-orange/20'
              : 'bg-surface border-ink/15 hover:bg-chalk/50'
          }`}
        >
          <div className="flex items-center space-x-2.5 mb-1.5">
            <div className="w-8 h-8 rounded-xl bg-orange/20 text-orange-deep flex items-center justify-center">
              <TreePine className="w-5 h-5" aria-hidden="true" />
            </div>
            <span className="font-serif font-bold text-base text-ink">
              {t('scan.mode_tree')}
            </span>
          </div>
          <p className="text-xs text-muted leading-relaxed">{t('scan.mode_tree_desc')}</p>
        </button>
      </div>

      {/* 4-Step Capture + Quality Gate */}
      <div className="paper-card p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-1">
          <h2 className="font-serif font-bold text-lg text-ink flex items-center space-x-2">
            <span>{t('scan.capture_step')}</span>
            <span className="text-xs font-normal text-muted">(Required 4 views)</span>
          </h2>
          <VoiceReader
            text={`${t('scan.capture_view_1')}: ${t('scan.capture_view_1_hint')}. ${t('scan.capture_view_2')}: ${t('scan.capture_view_2_hint')}. ${t('scan.capture_view_3')}: ${t('scan.capture_view_3_hint')}. ${t('scan.capture_view_4')}: ${t('scan.capture_view_4_hint')}.`}
            label={t('verdict.voice_readout')}
          />
        </div>
        <p className="text-xs text-muted mb-4">
          Natural diffused daylight produces the clearest sharpness and color accuracy.
        </p>

        <CameraCapture onPhotosReady={handlePhotosReady} />
      </div>

      {/* Metadata Form */}
      <form onSubmit={handleScanSubmit} className="paper-card p-5 sm:p-6 space-y-4">
        <h2 className="font-serif font-bold text-lg text-ink mb-3">
          Plant & Nursery Information
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="plantUid" className="block text-xs font-bold uppercase text-muted mb-1">
              {t('scan.plant_id_label')}
            </label>
            <input
              id="plantUid"
              type="text"
              value={plantUid}
              onChange={(e) => setPlantUid(e.target.value)}
              className="w-full min-h-[44px] px-3.5 py-2.5 rounded-2xl bg-chalk/60 border border-ink/15 text-sm font-medium text-ink"
              required
            />
          </div>

          <div>
            <label htmlFor="batchCode" className="block text-xs font-bold uppercase text-muted mb-1">
              {t('scan.batch_label')}
            </label>
            <input
              id="batchCode"
              type="text"
              value={batchCode}
              onChange={(e) => setBatchCode(e.target.value)}
              className="w-full min-h-[44px] px-3.5 py-2.5 rounded-2xl bg-chalk/60 border border-ink/15 text-sm font-medium text-ink"
              required
            />
          </div>

          <div>
            <label htmlFor="varietySelect" className="block text-xs font-bold uppercase text-muted mb-1">
              {t('scan.variety_label')}
            </label>
            <select
              id="varietySelect"
              value={variety}
              onChange={(e) => setVariety(e.target.value)}
              className="w-full min-h-[44px] px-3.5 py-2.5 rounded-2xl bg-chalk/60 border border-ink/15 text-sm font-medium text-ink"
            >
              <option value="Nagpur Mandarin (Santra)">Nagpur Mandarin (Santra)</option>
              <option value="Mosambi (Sweet Orange)">Mosambi (Sweet Orange)</option>
              <option value="Acid Lime (Kagzi Nimboo)">Acid Lime (Kagzi Nimboo)</option>
            </select>
          </div>

          <div>
            <label htmlFor="rootstockSelect" className="block text-xs font-bold uppercase text-muted mb-1">
              {t('scan.rootstock_label')}
            </label>
            <select
              id="rootstockSelect"
              value={rootstock}
              onChange={(e) => setRootstock(e.target.value)}
              className="w-full min-h-[44px] px-3.5 py-2.5 rounded-2xl bg-chalk/60 border border-ink/15 text-sm font-medium text-ink"
            >
              <option value="Rangpur Lime">Rangpur Lime (Phytophthora tolerant)</option>
              <option value="Rough Lemon (Jambhiri)">Rough Lemon / Jambhiri (Deep rooting)</option>
              <option value="Alemow (Citrus macrophylla)">Alemow</option>
            </select>
          </div>
        </div>

        <div>
          <label htmlFor="symptomsInput" className="block text-xs font-bold uppercase text-muted mb-1">
            {t('scan.symptoms_label')}
          </label>
          <input
            id="symptomsInput"
            type="text"
            value={symptomsObserved}
            onChange={(e) => setSymptomsObserved(e.target.value)}
            placeholder={t('scan.symptoms_placeholder')}
            className="w-full min-h-[44px] px-3.5 py-2.5 rounded-2xl bg-chalk/60 border border-ink/15 text-sm font-medium text-ink"
          />
        </div>

        <label className="flex items-start gap-2.5 p-3 rounded-2xl bg-chalk/50 border border-ink/10 cursor-pointer text-xs">
          <input
            type="checkbox"
            checked={locationConsent}
            onChange={(e) => setLocationConsent(e.target.checked)}
            className="mt-0.5 w-4 h-4 accent-leaf rounded"
          />
          <div>
            <div className="font-bold text-ink">{t('scan.location_consent_label')}</div>
            <div className="text-muted">{t('scan.location_consent_desc')}</div>
          </div>
        </label>

        <div className="text-[11px] font-mono text-muted">
          Submission ID (Idempotent): {submissionUuid}
        </div>

        {errorMsg && (
          <div
            className="p-3 rounded-2xl bg-verdict-rejectBg border border-verdict-reject/30 text-verdict-reject text-xs flex items-center space-x-2"
            role="alert"
          >
            <AlertCircle className="w-4 h-4 flex-shrink-0" aria-hidden="true" />
            <span>{errorMsg}</span>
          </div>
        )}

        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full min-h-[52px] py-3.5 bg-leaf hover:bg-leaf-forest text-white font-serif font-bold text-lg rounded-2xl shadow-paper flex items-center justify-center space-x-2 disabled:opacity-50"
        >
          <Sparkles className="w-5 h-5 text-orange-mango" aria-hidden="true" />
          <span>{isSubmitting ? t('scan.analyzing') : t('scan.start_analysis')}</span>
        </button>
      </form>

      {showLiveModal && (
        <LiveAnalysisModal scanId={currentScanId} onComplete={handleAnalysisCompleted} />
      )}
    </div>
  );
}
