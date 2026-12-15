import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useLanguage } from '../context/LanguageContext';
import {
  CheckCircle2,
  AlertTriangle,
  XCircle,
  Volume2,
  Square,
  QrCode,
  Sparkles,
  Info,
  Layers,
  ArrowRight,
} from 'lucide-react';

export default function VerdictCard({ scan, onOpenPassport }) {
  const { t, speakText, stopSpeech, lang } = useLanguage();
  const [showHeatmap, setShowHeatmap] = useState(true);
  const [selectedImageView, setSelectedImageView] = useState('leaf_closeup');
  const [speechRate, setSpeechRate] = useState(0.95);
  const [isSpeaking, setIsSpeaking] = useState(false);

  const verdict = scan?.overall_verdict || 'questionable';
  const confidence = Math.round((scan?.confidence_score ?? 0) * 100);
  const qualityScore = scan?.quality_score;

  const verdictConfig = {
    suitable: {
      label: t('verdict.healthy_label'),
      desc: t('verdict.suitable_desc'),
      bg: 'bg-verdict-goodBg',
      border: 'border-verdict-good/40',
      text: 'text-verdict-good',
      badgeBg: 'bg-verdict-good text-white',
      icon: CheckCircle2,
      farmerWord: 'योग्य (Healthy)',
    },
    questionable: {
      label: t('verdict.needs_review_label'),
      desc: t('verdict.questionable_desc'),
      bg: 'bg-verdict-checkBg',
      border: 'border-verdict-check/40',
      text: 'text-verdict-check',
      badgeBg: 'bg-verdict-check text-white',
      icon: AlertTriangle,
      farmerWord: 'पुन्हा तपासा (Needs Review)',
    },
    reject: {
      label: t('verdict.reject_label'),
      desc: t('verdict.reject_desc'),
      bg: 'bg-verdict-rejectBg',
      border: 'border-verdict-reject/40',
      text: 'text-verdict-reject',
      badgeBg: 'bg-verdict-reject text-white',
      icon: XCircle,
      farmerWord: 'लागवड करू नका (Reject)',
    },
  };

  const config = verdictConfig[verdict] || verdictConfig.questionable;
  const VerdictIcon = config.icon;

  const leafImage =
    scan?.images?.find((i) => i.view_type === selectedImageView) || scan?.images?.[0];
  const heatmapUrl = leafImage?.heatmap_path || leafImage?.file_path;
  const originalUrl = leafImage?.file_path;

  const handleVoiceReadout = () => {
    if (isSpeaking) {
      stopSpeech();
      setIsSpeaking(false);
      return;
    }

    let summaryText = '';
    if (lang === 'mr') {
      summaryText = `संत्रा तपासणी निकाल: ${config.farmerWord}. गुणवत्ता अंदाज ${confidence} टक्के. सल्ला: ${
        scan?.recovery_advisory?.summary_mr || 'योग्य काळजी घ्या.'
      }`;
    } else if (lang === 'hi') {
      summaryText = `संतरा जांच परिणाम: ${config.label}. स्कोर संकेत ${confidence} प्रतिशत। सलाह: ${
        scan?.recovery_advisory?.summary_hi || 'उचित प्रबंधन करें।'
      }`;
    } else {
      summaryText = `SantraScan screening classification: ${config.label}, signal agreement ${confidence} percent. Advisory: ${
        scan?.recovery_advisory?.summary_en || 'Follow recommended horticultural care.'
      }`;
    }

    const started = speakText(summaryText, {
      rate: speechRate,
      onEnd: () => setIsSpeaking(false),
    });
    if (started) setIsSpeaking(true);
  };

  const renderScorePill = (scoreTitle, scoreValue) => {
    let style = 'bg-verdict-goodBg text-verdict-good border-verdict-good/30';
    if (scoreValue === 'Weak') {
      style = 'bg-verdict-rejectBg text-verdict-reject border-verdict-reject/30 font-bold';
    } else if (scoreValue === 'OK') {
      style = 'bg-verdict-checkBg text-verdict-check border-verdict-check/30 font-medium';
    }

    return (
      <div className="bg-surface rounded-2xl p-2.5 sm:p-3 border border-ink/10 flex flex-col items-center text-center shadow-sm">
        <span className="text-[11px] text-muted font-medium mb-1">{scoreTitle}</span>
        <span className={`px-2.5 py-0.5 rounded-full text-xs border ${style}`}>
          {scoreValue || 'OK'}
        </span>
      </div>
    );
  };

  return (
    <div
      className={`rounded-3xl p-5 sm:p-7 border-2 ${config.border} ${config.bg} shadow-paper-lg relative overflow-hidden`}
      aria-live="polite"
    >
      {/* Top Banner with Verdict & Voice Controls */}
      <div className="flex flex-wrap items-start justify-between gap-3 mb-4">
        <div className="flex items-center space-x-3">
          <div className={`w-14 h-14 rounded-2xl ${config.badgeBg} flex items-center justify-center shadow-sm flex-shrink-0`}>
            <VerdictIcon className="w-8 h-8 text-white" aria-hidden="true" />
          </div>
          <div>
            <div className="text-[11px] font-bold uppercase tracking-wider text-muted">
              {scan?.analysisMethod === 'server_ai' ? 'Server AI Screening' : 'Visual Screening Aid (HSV Heuristic)'}
            </div>
            <h2 className={`font-serif text-2xl sm:text-3xl font-bold ${config.text} leading-tight`}>
              {config.label}
            </h2>
            <div className="text-xs font-semibold text-ink/85 mt-0.5">{config.farmerWord}</div>
          </div>
        </div>

        {/* Voice Readout + Speed */}
        <div className="flex items-center gap-1.5">
          <select
            aria-label="Voice speed"
            value={speechRate}
            onChange={(e) => setSpeechRate(Number(e.target.value))}
            className="min-h-[44px] px-2 rounded-xl bg-surface border border-ink/15 text-xs font-semibold text-ink"
          >
            <option value={0.8}>0.8x</option>
            <option value={0.95}>1.0x</option>
            <option value={1.15}>1.2x</option>
          </select>

          <button
            type="button"
            onClick={handleVoiceReadout}
            className="min-h-[44px] px-3.5 py-2 bg-surface hover:bg-chalk border border-ink/15 rounded-2xl shadow-sm text-ink flex items-center space-x-1.5"
            aria-label={t('verdict.voice_readout')}
          >
            {isSpeaking ? (
              <Square className="w-4 h-4 text-verdict-reject" aria-hidden="true" />
            ) : (
              <Volume2 className="w-5 h-5 text-orange-deep" aria-hidden="true" />
            )}
            <span className="text-xs font-semibold">{isSpeaking ? 'Stop' : 'Listen'}</span>
          </button>
        </div>
      </div>

      <p className="text-ink text-sm sm:text-base leading-relaxed mb-5 bg-surface/90 p-3.5 rounded-2xl border border-ink/10">
        {config.desc}
      </p>

      {/* Metrics Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5 mb-5">
        {qualityScore !== undefined && qualityScore !== null && (
          <div className="bg-surface rounded-2xl p-2.5 sm:p-3 border border-ink/10 flex flex-col items-center text-center shadow-sm">
            <span className="text-[11px] text-muted font-medium mb-1">{t('verdict.quality_score')}</span>
            <span className="text-sm font-bold text-leaf bg-verdict-goodBg px-2.5 py-0.5 rounded-full border border-verdict-good/20">
              {qualityScore} / 100
            </span>
          </div>
        )}
        <div className="bg-surface rounded-2xl p-2.5 sm:p-3 border border-ink/10 flex flex-col items-center text-center shadow-sm">
          <span className="text-[11px] text-muted font-medium mb-1">{t('verdict.confidence')}</span>
          <span className="text-sm font-bold text-ink bg-chalk px-2.5 py-0.5 rounded-full border border-ink/10">
            {confidence}%
          </span>
        </div>
        {renderScorePill(t('verdict.growth_score'), scan?.growth_score)}
        {renderScorePill(t('verdict.leaf_score'), scan?.leaf_score)}
        {renderScorePill(t('verdict.graft_score'), scan?.graft_score)}
      </div>

      {/* Why Explanation */}
      {scan?.why_explanation && (
        <div className="bg-surface rounded-2xl p-3.5 border border-ink/10 mb-5 flex items-start space-x-2.5 shadow-sm">
          <Info className="w-5 h-5 text-orange-deep flex-shrink-0 mt-0.5" aria-hidden="true" />
          <div>
            <div className="text-[11px] font-bold text-muted uppercase">{t('verdict.why_title')}</div>
            <p className="text-ink text-xs sm:text-sm leading-relaxed mt-0.5">{scan.why_explanation}</p>
          </div>
        </div>
      )}

      {/* Pixel-Derived Highlight Region Overlay */}
      {leafImage && (
        <div className="bg-surface rounded-2xl p-4 border border-ink/10 shadow-sm mb-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-3 gap-2">
            <div className="flex items-center space-x-2">
              <Sparkles className="w-4 h-4 text-orange-deep" aria-hidden="true" />
              <span className="font-serif font-bold text-sm text-ink">
                {t('verdict.toggle_heatmap')}
              </span>
            </div>

            <button
              type="button"
              onClick={() => setShowHeatmap(!showHeatmap)}
              className={`min-h-[40px] text-xs px-3 py-1.5 rounded-xl border font-semibold flex items-center space-x-1.5 ${
                showHeatmap
                  ? 'bg-orange-deep text-white border-orange'
                  : 'bg-chalk text-ink border-ink/15'
              }`}
            >
              <Layers className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{showHeatmap ? 'Highlighted Region Overlay' : t('verdict.original_view')}</span>
            </button>
          </div>

          <div className="relative rounded-2xl overflow-hidden aspect-video bg-ink/10 flex items-center justify-center border border-ink/10">
            <img
              src={showHeatmap ? heatmapUrl || originalUrl : originalUrl}
              alt={`${leafImage.view_type} visual inspection`}
              className="w-full h-full object-cover"
            />
            <div className="absolute bottom-2 left-2 bg-black/70 px-2.5 py-1 rounded-lg text-white text-[11px] font-medium">
              {showHeatmap
                ? 'Amber = Yellow/Chlorosis Pixels • Red = Brown/Lesion Pixels'
                : 'Compressed Capture (EXIF Stripped)'}
            </div>
          </div>

          {scan?.images?.length > 1 && (
            <div className="flex items-center space-x-2 mt-3 overflow-x-auto">
              {scan.images.map((img) => (
                <button
                  key={img.view_type}
                  type="button"
                  onClick={() => setSelectedImageView(img.view_type)}
                  className={`min-h-[36px] text-[11px] px-2.5 py-1 rounded-lg border font-medium ${
                    selectedImageView === img.view_type
                      ? 'bg-leaf text-white border-leaf font-bold'
                      : 'bg-chalk text-ink border-ink/10'
                  }`}
                >
                  {img.view_type.replace('_', ' ').toUpperCase()}
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Action Buttons */}
      <div className="flex flex-col sm:flex-row gap-3 pt-2 no-print">
        {scan?.passport_uid ? (
          <button
            type="button"
            onClick={onOpenPassport}
            className="flex-1 min-h-[48px] py-3 bg-leaf hover:bg-leaf-forest text-white font-serif font-bold text-base rounded-2xl shadow-paper flex items-center justify-center space-x-2"
          >
            <QrCode className="w-5 h-5" aria-hidden="true" />
            <span>{t('verdict.view_passport')}</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>
        ) : (
          <Link
            to="/reviews"
            className="flex-1 min-h-[48px] py-3 bg-orange hover:bg-orange-deep text-white font-serif font-bold text-base rounded-2xl shadow-paper flex items-center justify-center space-x-2 text-center"
          >
            <span>Open Expert Review Queue</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </Link>
        )}

        <button
          type="button"
          onClick={() => window.print()}
          className="min-h-[48px] px-5 py-3 bg-surface hover:bg-chalk text-ink font-semibold text-sm rounded-2xl border border-ink/15 shadow-sm flex items-center justify-center space-x-2"
        >
          <span>{t('verdict.print_report')}</span>
        </button>
      </div>
    </div>
  );
}
