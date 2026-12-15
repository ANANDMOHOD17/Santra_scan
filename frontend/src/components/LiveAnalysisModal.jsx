import React, { useState, useEffect } from 'react';
import { useLanguage } from '../context/LanguageContext';
import { isAiBackendConfigured } from '../lib/scanQueue';
import {
  Loader2,
  CheckCircle2,
  Scan,
  Cpu,
  Layers,
  FileCheck,
} from 'lucide-react';

export default function LiveAnalysisModal({ scanId, onComplete }) {
  const { t } = useLanguage();
  const [currentStep, setCurrentStep] = useState('uploading');
  const [message, setMessage] = useState('Verifying compressed 4-angle images...');
  const [percent, setPercent] = useState(20);

  const serverReady = isAiBackendConfigured();

  const stageList = [
    { key: 'uploading', label: '1. Image Compression & EXIF Removal', icon: Scan },
    { key: 'validating', label: '2. Photo Quality Gate (Blur, Brightness, Framing)', icon: Layers },
    {
      key: 'running_model',
      label: serverReady ? '3. Server AI Model Evaluation' : '3. Browser HSV Visual Screening (Heuristic)',
      icon: Cpu,
    },
    { key: 'generating_assessment', label: '4. Highlight Overlay & ICAR-CCRI Guidance', icon: Layers },
    { key: 'saving_report', label: '5. Idempotent Save & Offline Queue Check', icon: FileCheck },
    { key: 'completed', label: '6. Screening Report Ready', icon: CheckCircle2 },
  ];

  useEffect(() => {
    if (!scanId) return;

    const steps = [
      { step: 'uploading', message: 'Compressing 4 views (EXIF/GPS stripped)...', percent: 25, delay: 180 },
      { step: 'validating', message: 'Computing Laplacian sharpness & exposure...', percent: 48, delay: 420 },
      {
        step: 'running_model',
        message: serverReady
          ? 'Dispatching to configured AI backend...'
          : 'Evaluating HSV foliage yellowing & lesion ratios...',
        percent: 72,
        delay: 700,
      },
      { step: 'generating_assessment', message: 'Building pixel highlight overlay & advisory...', percent: 88, delay: 980 },
      { step: 'saving_report', message: 'Persisting idempotent scan record...', percent: 96, delay: 1200 },
      { step: 'completed', message: 'Visual screening complete!', percent: 100, delay: 1450 },
    ];

    const timers = steps.map((item) =>
      setTimeout(() => {
        setCurrentStep(item.step);
        setMessage(item.message);
        setPercent(item.percent);
        if (item.step === 'completed') {
          setTimeout(() => onComplete(), 300);
        }
      }, item.delay)
    );

    return () => timers.forEach(clearTimeout);
  }, [scanId, serverReady, onComplete]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label={t('scan.analyzing')}
    >
      <div className="bg-surface text-ink rounded-3xl max-w-md w-full p-6 shadow-paper-lg border border-ink/15 relative overflow-hidden">
        <h3 className="font-serif font-bold text-xl text-center text-ink mb-1">
          {t('scan.analyzing')}
        </h3>
        <p className="text-center text-xs text-muted font-medium mb-5">{message}</p>

        <div className="w-full bg-chalk h-2.5 rounded-full overflow-hidden mb-5">
          <div
            className="h-full bg-leaf transition-all duration-300 rounded-full"
            style={{ width: `${percent}%` }}
          />
        </div>

        <div className="space-y-2">
          {stageList.map((st, idx) => {
            const isCompleted = percent >= (idx + 1) * 16.6;
            const isCurrent = currentStep === st.key;
            const Icon = st.icon;

            return (
              <div
                key={st.key}
                className={`flex items-center justify-between p-2.5 rounded-xl text-xs ${
                  isCurrent
                    ? 'bg-orange/15 font-bold text-orange-deep border border-orange/30'
                    : isCompleted
                    ? 'bg-verdict-goodBg text-verdict-good font-medium'
                    : 'text-muted opacity-70'
                }`}
              >
                <div className="flex items-center space-x-2.5">
                  <Icon className="w-4 h-4 flex-shrink-0" aria-hidden="true" />
                  <span>{st.label}</span>
                </div>
                {isCompleted ? (
                  <CheckCircle2 className="w-4 h-4 text-verdict-good" aria-hidden="true" />
                ) : isCurrent ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin text-orange-deep" aria-hidden="true" />
                ) : (
                  <span className="w-2 h-2 rounded-full bg-ink/20" />
                )}
              </div>
            );
          })}
        </div>

        <div className="mt-5 text-[11px] text-muted text-center border-t border-ink/10 pt-3">
          {t('verdict.screening_disclaimer_short')}
        </div>
      </div>
    </div>
  );
}
