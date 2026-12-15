import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useLanguage } from '../context/LanguageContext';
import { getDemoScanById } from '../lib/demoStore';
import { DEFAULT_DISEASES } from '../data/orangeBookData';
import VerdictCard from '../components/VerdictCard';
import RecoveryAdvisory from '../components/RecoveryAdvisory';
import {
  ArrowLeft,
  QrCode,
  Share2,
  Printer,
  RotateCcw,
  AlertCircle,
  BookOpen,
  CheckCircle2,
  ShieldAlert,
  Stethoscope,
  Eye,
} from 'lucide-react';

export default function ResultPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { t, lang } = useLanguage();

  const [scan, setScan] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const found = getDemoScanById(id);
    if (!found) {
      setError('Scan record not found.');
    } else {
      setScan(found);
    }
    setLoading(false);
  }, [id]);

  if (loading) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center space-y-4">
        <div className="w-12 h-12 rounded-full border-4 border-orange border-t-transparent animate-spin mx-auto" />
        <p className="font-serif font-bold text-ink">Loading assessment report...</p>
      </div>
    );
  }

  if (error || !scan) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center space-y-4">
        <p className="text-verdict-reject font-bold">{error || 'Scan not found'}</p>
        <Link to="/" className="text-orange-deep font-semibold underline">
          Back to Dashboard
        </Link>
      </div>
    );
  }

  const matchedDiseases = (scan.matched_disease_codes || [])
    .map((code) => DEFAULT_DISEASES.find((d) => d.code === code))
    .filter(Boolean);

  const handleShareWhatsApp = () => {
    const text = encodeURIComponent(
      `SantraScan Visual Screening Report\nPlant ID: ${scan.plant_uid}\nClassification: ${scan.overall_verdict.toUpperCase()}\nConfidence Signal: ${Math.round(
        (scan.confidence_score || 0) * 100
      )}%\nCondition: ${scan.primary_condition}\nNote: Screening aid only.\nLink: ${window.location.href}`
    );
    window.open(`https://api.whatsapp.com/send?text=${text}`, '_blank', 'noopener,noreferrer');
  };

  return (
    <div className="max-w-3xl mx-auto px-4 py-6 space-y-6 pb-28">
      {/* Top Action Strip */}
      <div className="flex items-center justify-between no-print">
        <button
          type="button"
          onClick={() => navigate('/history')}
          className="min-h-[44px] flex items-center space-x-1.5 text-xs font-semibold text-ink bg-chalk px-3.5 py-2 rounded-xl border border-ink/15"
        >
          <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Back to Archive</span>
        </button>

        <div className="flex items-center space-x-2">
          <button
            type="button"
            onClick={handleShareWhatsApp}
            className="min-w-[44px] min-h-[44px] p-2 rounded-xl bg-surface hover:bg-chalk border border-ink/15 text-leaf flex items-center justify-center"
            aria-label="Share on WhatsApp"
            title="Share on WhatsApp"
          >
            <Share2 className="w-4 h-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="min-w-[44px] min-h-[44px] p-2 rounded-xl bg-surface hover:bg-chalk border border-ink/15 text-ink flex items-center justify-center"
            aria-label="Print Assessment"
            title="Print Assessment"
          >
            <Printer className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Honest Screening Aid & Backend Status Banner */}
      {scan.analysisMethod !== 'server_ai' && (
        <div
          className="p-3.5 rounded-2xl bg-verdict-checkBg border border-verdict-check/30 text-xs text-ink flex items-start space-x-2.5"
          role="note"
        >
          <AlertCircle className="w-4 h-4 text-verdict-check flex-shrink-0 mt-0.5" aria-hidden="true" />
          <span>{t('scan.ai_not_connected')}</span>
        </div>
      )}

      {/* Report Identity Badge */}
      <div className="paper-card p-4 flex flex-wrap items-center justify-between gap-3 text-xs">
        <div>
          <span className="text-[10px] uppercase font-bold text-muted tracking-wider">Plant Identity</span>
          <div className="font-serif font-bold text-base text-ink">{scan.plant_uid}</div>
        </div>
        <div>
          <span className="text-[10px] uppercase font-bold text-muted tracking-wider">Nursery & Batch</span>
          <div className="font-semibold text-ink">
            {scan.nursery_name} ({scan.batch_code})
          </div>
        </div>
        <div>
          <span className="text-[10px] uppercase font-bold text-muted tracking-wider">Variety / Rootstock</span>
          <div className="font-medium text-ink/85">
            {scan.variety} • {scan.rootstock}
          </div>
        </div>
      </div>

      {/* Main Verdict Card */}
      <VerdictCard
        scan={scan}
        onOpenPassport={() => navigate(`/verify/${scan.passport_uid}`)}
      />

      {/* Visual Observations vs Confirmed Diagnosis Separation */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="paper-card p-5 space-y-2.5">
          <div className="flex items-center space-x-2">
            <Eye className="w-4 h-4 text-orange-deep" aria-hidden="true" />
            <h3 className="font-serif font-bold text-sm text-ink">
              {t('verdict.visual_observations')}
            </h3>
          </div>
          <ul className="space-y-1.5 text-xs text-muted">
            {(scan.visual_observations || [scan.primary_condition || 'Visual screening record']).map(
              (obs, idx) => (
                <li key={idx} className="flex items-start space-x-2">
                  <span className="text-leaf font-bold">•</span>
                  <span>{obs}</span>
                </li>
              )
            )}
          </ul>
        </div>

        <div className="paper-card p-5 space-y-2.5 border-l-4 border-l-verdict-check">
          <div className="flex items-center space-x-2">
            <Stethoscope className="w-4 h-4 text-verdict-check" aria-hidden="true" />
            <h3 className="font-serif font-bold text-sm text-ink">
              {t('verdict.confirmed_diagnosis_title')}
            </h3>
          </div>
          <p className="text-xs text-ink font-medium leading-relaxed">
            {t('verdict.confirmed_diagnosis_note')}
          </p>
          <p className="text-xs font-bold text-verdict-check">
            {t('verdict.screening_disclaimer_short')}
          </p>
        </div>
      </div>

      {/* Per-Angle Screening Breakdown */}
      {scan.per_angle_results?.length > 0 && (
        <div className="paper-card p-5 space-y-4">
          <h3 className="font-serif font-bold text-base text-ink">
            {t('verdict.per_angle_title')}
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {scan.per_angle_results.map((ang) => (
              <div key={ang.view} className="p-3.5 rounded-2xl bg-chalk/60 border border-ink/10 text-xs space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="font-bold uppercase text-ink">
                    {ang.view.replace('_', ' ')}
                  </span>
                  <span
                    className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                      ang.passed ? 'bg-verdict-goodBg text-verdict-good' : 'bg-verdict-checkBg text-verdict-check'
                    }`}
                  >
                    {ang.passed ? t('scan.quality_passed') : t('scan.quality_warning')}
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-1 text-[11px] text-muted">
                  <span>Sharpness: <strong className="text-ink">{ang.blurVariance}</strong></span>
                  <span>Brightness: <strong className="text-ink">{ang.meanBrightness}</strong></span>
                  <span>Green: <strong className="text-verdict-good">{ang.greenPct}%</strong></span>
                  <span>Yellow/Brown: <strong className="text-verdict-check">{ang.yellowPct}% / {ang.brownPct}%</strong></span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Section 4: Disease Detection Candidate Guidance */}
      {matchedDiseases.length > 0 && (
        <div className="paper-card p-5 sm:p-6 space-y-4">
          <div className="flex items-center justify-between border-b border-ink/10 pb-3">
            <div className="flex items-center space-x-2">
              <ShieldAlert className="w-5 h-5 text-verdict-reject" aria-hidden="true" />
              <h3 className="font-serif font-bold text-lg text-ink">
                {t('verdict.disease_section_title')}
              </h3>
            </div>
            <span className="text-[11px] font-bold text-verdict-check">
              {t('verdict.screening_disclaimer_short')}
            </span>
          </div>

          <div className="space-y-4">
            {matchedDiseases.map((dis) => {
              const name = lang === 'mr' ? dis.name_mr : lang === 'hi' ? dis.name_hi : dis.name_en;
              const desc = lang === 'mr' ? dis.description_mr : lang === 'hi' ? dis.description_hi : dis.description_en;

              return (
                <div key={dis.code} className="p-4 rounded-2xl bg-chalk/50 border border-ink/10 space-y-3 text-xs">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <h4 className="font-serif font-bold text-base text-ink">{name}</h4>
                      <span className="text-[11px] italic text-muted">{dis.scientific_name}</span>
                    </div>
                    <span className="px-2.5 py-0.5 rounded-full bg-verdict-rejectBg text-verdict-reject font-bold text-[10px] uppercase">
                      Severity: {dis.severity_level}
                    </span>
                  </div>

                  <p className="text-ink/90 leading-relaxed">{desc}</p>

                  {dis.possible_causes?.length > 0 && (
                    <div>
                      <div className="font-bold uppercase text-[10px] text-muted mb-1">
                        {t('verdict.possible_causes')}
                      </div>
                      <ul className="space-y-0.5 text-ink/85">
                        {dis.possible_causes.map((c, i) => (
                          <li key={i}>• {c}</li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {dis.prevention_measures?.length > 0 && (
                    <div>
                      <div className="font-bold uppercase text-[10px] text-leaf mb-1">Prevention</div>
                      <ul className="space-y-0.5 text-ink/85">
                        {dis.prevention_measures.map((p, i) => (
                          <li key={i} className="flex items-start space-x-1.5">
                            <CheckCircle2 className="w-3.5 h-3.5 text-leaf flex-shrink-0 mt-0.5" aria-hidden="true" />
                            <span>{p}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {dis.immediate_actions?.length > 0 && (
                    <div>
                      <div className="font-bold uppercase text-[10px] text-orange-deep mb-1">
                        Recommended Actions
                      </div>
                      <ul className="space-y-0.5 text-ink/85">
                        {dis.immediate_actions.map((act, i) => (
                          <li key={i}>→ {act}</li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {dis.when_to_consult_expert && (
                    <div className="p-2.5 rounded-xl bg-surface border border-ink/10 text-ink">
                      <span className="font-bold text-verdict-check">{t('verdict.when_to_consult')}: </span>
                      <span>{dis.when_to_consult_expert}</span>
                    </div>
                  )}

                  {dis.related_article_slugs?.length > 0 && (
                    <div className="flex flex-wrap gap-2 pt-1">
                      {dis.related_article_slugs.map((slug) => (
                        <Link
                          key={slug}
                          to={`/orange-book?article=${encodeURIComponent(slug)}`}
                          className="min-h-[36px] inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-xl bg-surface border border-ink/15 font-semibold text-ink hover:bg-chalk"
                        >
                          <BookOpen className="w-3.5 h-3.5 text-orange-deep" aria-hidden="true" />
                          <span>{slug.replace(/-/g, ' ')}</span>
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Recovery Advisory & Weather tips */}
      <RecoveryAdvisory advisory={scan.recovery_advisory} weather={scan.weather_snapshot} />

      {/* Bottom Actions */}
      <div className="flex flex-col sm:flex-row gap-3 pt-4 no-print">
        <button
          type="button"
          onClick={() => navigate('/scan')}
          className="flex-1 min-h-[48px] py-3 bg-chalk hover:bg-ink/10 text-ink font-serif font-bold text-sm rounded-2xl border border-ink/15 flex items-center justify-center space-x-2"
        >
          <RotateCcw className="w-4 h-4 text-orange-deep" aria-hidden="true" />
          <span>Scan Next Plant</span>
        </button>

        {scan.passport_uid && (
          <button
            type="button"
            onClick={() => navigate(`/verify/${scan.passport_uid}`)}
            className="flex-1 min-h-[48px] py-3 bg-leaf hover:bg-leaf-forest text-white font-serif font-bold text-sm rounded-2xl shadow-paper flex items-center justify-center space-x-2"
          >
            <QrCode className="w-4 h-4 text-orange-mango" aria-hidden="true" />
            <span>Open Plant Passport</span>
          </button>
        )}
      </div>
    </div>
  );
}
