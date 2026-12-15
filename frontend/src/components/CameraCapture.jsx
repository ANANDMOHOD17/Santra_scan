import React, { useState, useRef, useEffect } from 'react';
import { useLanguage } from '../context/LanguageContext';
import { inspectAndCompressPhoto } from '../lib/visionEngine';
import {
  Camera,
  SwitchCamera,
  RotateCcw,
  Check,
  Upload,
  AlertCircle,
  Trash2,
  ShieldCheck,
  AlertTriangle,
  Loader2,
} from 'lucide-react';

export default function CameraCapture({ onPhotosReady }) {
  const { t } = useLanguage();
  const [activeStep, setActiveStep] = useState(0);
  const [photos, setPhotos] = useState({
    whole_plant: null,
    leaf_closeup: null,
    graft_joint: null,
    fruit_shoot: null,
  });

  const [previews, setPreviews] = useState({
    whole_plant: null,
    leaf_closeup: null,
    graft_joint: null,
    fruit_shoot: null,
  });

  const [qualityReports, setQualityReports] = useState({
    whole_plant: null,
    leaf_closeup: null,
    graft_joint: null,
    fruit_shoot: null,
  });

  const [processingKey, setProcessingKey] = useState(null);
  const [cameraActive, setCameraActive] = useState(false);
  const [facingMode, setFacingMode] = useState('environment');
  const [cameraError, setCameraError] = useState(null);

  const videoRef = useRef(null);
  const streamRef = useRef(null);

  const steps = [
    {
      key: 'whole_plant',
      title: t('scan.capture_view_1'),
      hint: t('scan.capture_view_1_hint'),
      guideShape: 'box',
    },
    {
      key: 'leaf_closeup',
      title: t('scan.capture_view_2'),
      hint: t('scan.capture_view_2_hint'),
      guideShape: 'grid',
    },
    {
      key: 'graft_joint',
      title: t('scan.capture_view_3'),
      hint: t('scan.capture_view_3_hint'),
      guideShape: 'circle',
    },
    {
      key: 'fruit_shoot',
      title: t('scan.capture_view_4'),
      hint: t('scan.capture_view_4_hint'),
      guideShape: 'target',
    },
  ];

  const currentStep = steps[activeStep];

  const startCamera = async (mode = facingMode) => {
    setCameraError(null);
    if (streamRef.current) {
      stopCamera();
    }

    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setCameraError(t('scan.camera_unavailable'));
      setCameraActive(false);
      return;
    }

    try {
      const constraints = {
        video: {
          facingMode: mode,
          width: { ideal: 1280 },
          height: { ideal: 720 },
        },
        audio: false,
      };
      const stream = await navigator.mediaDevices.getUserMedia(constraints);
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }
      setCameraActive(true);
    } catch (err) {
      if (err?.name === 'NotAllowedError' || err?.name === 'PermissionDeniedError') {
        setCameraError(t('scan.camera_permission_denied'));
      } else {
        setCameraError(t('scan.camera_unavailable'));
      }
      setCameraActive(false);
    }
  };

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    setCameraActive(false);
  };

  useEffect(() => {
    return () => {
      stopCamera();
    };
  }, []);

  const flipCamera = () => {
    const nextMode = facingMode === 'environment' ? 'user' : 'environment';
    setFacingMode(nextMode);
    startCamera(nextMode);
  };

  const processCapturedFile = async (rawFile, stepKey, stepIndex) => {
    setProcessingKey(stepKey);
    try {
      const inspected = await inspectAndCompressPhoto(rawFile);
      setPhotos((prev) => ({ ...prev, [stepKey]: inspected.compressedFile }));
      setPreviews((prev) => ({ ...prev, [stepKey]: inspected.previewDataUrl }));
      setQualityReports((prev) => ({ ...prev, [stepKey]: inspected }));

      if (inspected.passed && stepIndex < steps.length - 1) {
        setActiveStep(stepIndex + 1);
      }
    } catch {
      setCameraError('Could not process this image file. Please select a valid JPG/PNG photo.');
    } finally {
      setProcessingKey(null);
    }
  };

  const captureFrame = () => {
    if (!videoRef.current) return;
    const video = videoRef.current;
    const canvas = document.createElement('canvas');
    canvas.width = video.videoWidth || 640;
    canvas.height = video.videoHeight || 480;
    const ctx = canvas.getContext('2d');
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

    canvas.toBlob(
      (blob) => {
        if (!blob) return;
        const file = new File([blob], `${currentStep.key}.jpg`, { type: 'image/jpeg' });
        processCapturedFile(file, currentStep.key, activeStep);
      },
      'image/jpeg',
      0.9
    );
  };

  const handleFileUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    processCapturedFile(file, currentStep.key, activeStep);
    e.target.value = '';
  };

  const removePhoto = (key, stepIdx) => {
    setPhotos((prev) => ({ ...prev, [key]: null }));
    setPreviews((prev) => ({ ...prev, [key]: null }));
    setQualityReports((prev) => ({ ...prev, [key]: null }));
    setActiveStep(stepIdx);
  };

  const retakePhoto = (key, stepIdx) => {
    removePhoto(key, stepIdx);
    if (!cameraActive) {
      startCamera();
    }
  };

  const allCaptured = Boolean(
    photos.whole_plant && photos.leaf_closeup && photos.graft_joint && photos.fruit_shoot
  );

  useEffect(() => {
    if (allCaptured) {
      onPhotosReady({ files: photos, qualityByView: qualityReports });
    } else {
      onPhotosReady(null);
    }
  }, [photos, qualityReports, allCaptured, onPhotosReady]);

  const currentQuality = qualityReports[currentStep.key];

  return (
    <div className="space-y-4">
      {/* 4 Steps Indicator Bar */}
      <div className="grid grid-cols-4 gap-2">
        {steps.map((st, idx) => {
          const isDone = Boolean(photos[st.key]);
          const q = qualityReports[st.key];
          const isWarning = isDone && q && !q.passed;
          const isCurrent = activeStep === idx;

          return (
            <button
              key={st.key}
              type="button"
              onClick={() => setActiveStep(idx)}
              className={`min-h-[48px] p-2 rounded-xl text-center border transition-colors flex flex-col items-center justify-center ${
                isWarning
                  ? 'bg-verdict-checkBg border-verdict-check text-verdict-check'
                  : isDone
                  ? 'bg-verdict-goodBg border-verdict-good text-verdict-good'
                  : isCurrent
                  ? 'bg-orange/10 border-orange text-orange-deep font-bold ring-2 ring-orange/30'
                  : 'bg-surface border-ink/15 text-muted'
              }`}
            >
              <div className="flex items-center space-x-1 text-xs mb-1">
                {isWarning ? (
                  <AlertTriangle className="w-3.5 h-3.5" aria-hidden="true" />
                ) : isDone ? (
                  <Check className="w-3.5 h-3.5 font-bold" aria-hidden="true" />
                ) : (
                  <span className="w-4 h-4 rounded-full bg-ink/10 text-ink text-[10px] flex items-center justify-center font-bold">
                    {idx + 1}
                  </span>
                )}
                <span className="font-semibold truncate max-w-[60px] sm:max-w-none">
                  {idx === 0 ? 'Whole' : idx === 1 ? 'Leaf' : idx === 2 ? 'Graft' : 'Shoot'}
                </span>
              </div>
              <div className="w-full h-1 rounded-full bg-ink/10 overflow-hidden">
                <div
                  className={`h-full transition-all ${
                    isWarning ? 'bg-verdict-check w-full' : isDone ? 'bg-leaf w-full' : isCurrent ? 'bg-orange w-1/2' : 'w-0'
                  }`}
                />
              </div>
            </button>
          );
        })}
      </div>

      {/* Main Viewfinder / Photo Area */}
      <div className="relative rounded-3xl overflow-hidden bg-ink/90 border-2 border-ink/20 aspect-[4/3] sm:aspect-video flex items-center justify-center shadow-paper">
        {processingKey === currentStep.key ? (
          <div className="p-6 text-center text-white space-y-3">
            <Loader2 className="w-8 h-8 animate-spin mx-auto text-orange" aria-hidden="true" />
            <p className="text-xs font-semibold">{t('scan.quality_checking')}</p>
          </div>
        ) : previews[currentStep.key] ? (
          <div className="relative w-full h-full">
            <img
              src={previews[currentStep.key]}
              alt={currentStep.title}
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-black/35 pointer-events-none" />

            <div
              className={`absolute top-3 left-3 px-3 py-1 rounded-full text-xs font-bold flex items-center space-x-1.5 shadow ${
                currentQuality?.passed
                  ? 'bg-verdict-goodBg text-verdict-good'
                  : 'bg-verdict-checkBg text-verdict-check'
              }`}
            >
              {currentQuality?.passed ? (
                <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
              ) : (
                <AlertTriangle className="w-3.5 h-3.5" aria-hidden="true" />
              )}
              <span>
                {currentQuality?.passed ? t('scan.quality_passed') : t('scan.quality_warning')}
              </span>
            </div>

            <div className="absolute bottom-3 right-3 flex items-center gap-2">
              <button
                type="button"
                onClick={() => removePhoto(currentStep.key, activeStep)}
                aria-label={`${t('scan.remove_photo')} ${currentStep.title}`}
                className="min-h-[44px] bg-surface/95 text-verdict-reject hover:bg-surface text-xs font-semibold px-3.5 py-2 rounded-2xl shadow-paper flex items-center space-x-1.5"
              >
                <Trash2 className="w-4 h-4" aria-hidden="true" />
                <span>{t('scan.remove_photo')}</span>
              </button>

              <button
                type="button"
                onClick={() => retakePhoto(currentStep.key, activeStep)}
                className="min-h-[44px] bg-surface/95 text-ink hover:bg-surface text-xs font-semibold px-4 py-2 rounded-2xl shadow-paper flex items-center space-x-1.5"
              >
                <RotateCcw className="w-4 h-4 text-orange-deep" aria-hidden="true" />
                <span>{t('scan.retake')}</span>
              </button>
            </div>
          </div>
        ) : cameraActive ? (
          <div className="relative w-full h-full">
            <video ref={videoRef} playsInline autoPlay muted className="w-full h-full object-cover" />

            <div className="absolute inset-0 pointer-events-none flex flex-col items-center justify-between p-4">
              <div className="liquid-glass-dark px-3 py-1.5 rounded-full text-white text-xs font-medium flex items-center space-x-2">
                <span className="w-2 h-2 rounded-full bg-verdict-reject" />
                <span>{currentStep.title}</span>
              </div>

              {currentStep.guideShape === 'circle' && (
                <div className="w-44 h-44 rounded-full border-2 border-dashed border-white/85 flex items-center justify-center">
                  <span className="text-[11px] text-white bg-black/50 px-2 py-0.5 rounded">
                    Bud Union Interface (15–20 cm)
                  </span>
                </div>
              )}
              {currentStep.guideShape === 'grid' && (
                <div className="w-48 h-48 border-2 border-white/75 grid grid-cols-2 grid-rows-2">
                  <div className="border-r border-b border-white/40" />
                  <div className="border-b border-white/40" />
                  <div className="border-r border-white/40" />
                  <div />
                </div>
              )}
              {currentStep.guideShape === 'box' && (
                <div className="w-56 h-72 border-2 border-dashed border-white/85 rounded-2xl flex items-center justify-center">
                  <span className="text-[11px] text-white bg-black/50 px-2 py-0.5 rounded">
                    Whole Sapling in Polybag
                  </span>
                </div>
              )}

              <p className="liquid-glass-dark px-4 py-1.5 rounded-xl text-white text-xs text-center max-w-sm">
                {currentStep.hint}
              </p>
            </div>

            <div className="absolute bottom-4 left-0 right-0 flex items-center justify-center space-x-6 z-20">
              <button
                type="button"
                onClick={flipCamera}
                aria-label={t('scan.switch_camera')}
                title={t('scan.switch_camera')}
                className="w-12 h-12 rounded-full liquid-glass-dark text-white flex items-center justify-center"
              >
                <SwitchCamera className="w-5 h-5" aria-hidden="true" />
              </button>

              <button
                type="button"
                onClick={captureFrame}
                aria-label={t('scan.capture_photo')}
                title={t('scan.capture_photo')}
                className="w-16 h-16 rounded-full bg-white border-4 border-orange p-1 shadow-glass flex items-center justify-center"
              >
                <div className="w-full h-full rounded-full bg-orange-deep flex items-center justify-center">
                  <Camera className="w-7 h-7 text-white" aria-hidden="true" />
                </div>
              </button>

              <button
                type="button"
                onClick={stopCamera}
                aria-label="Close camera"
                className="w-12 h-12 rounded-full liquid-glass-dark text-white text-xs flex items-center justify-center"
              >
                Close
              </button>
            </div>
          </div>
        ) : (
          <div className="p-6 text-center text-white max-w-sm flex flex-col items-center">
            <div className="w-16 h-16 rounded-3xl bg-white/10 border border-white/20 flex items-center justify-center mb-4 text-orange">
              <Camera className="w-8 h-8" aria-hidden="true" />
            </div>

            <h4 className="font-serif font-bold text-lg mb-1">{currentStep.title}</h4>
            <p className="text-white/80 text-xs mb-5 leading-relaxed">{currentStep.hint}</p>

            <button
              type="button"
              onClick={() => startCamera()}
              className="w-full min-h-[48px] py-3 bg-leaf hover:bg-leaf-forest text-white font-serif font-bold text-sm rounded-2xl shadow-paper flex items-center justify-center space-x-2"
            >
              <Camera className="w-4 h-4" aria-hidden="true" />
              <span>{t('scan.start_camera')}</span>
            </button>

            <div className="mt-3 w-full">
              <label className="w-full min-h-[48px] py-2.5 bg-white/15 hover:bg-white/25 text-white text-xs font-semibold rounded-2xl border border-white/25 flex items-center justify-center space-x-2 cursor-pointer">
                <Upload className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{t('scan.upload_fallback')}</span>
                <input
                  type="file"
                  accept="image/*"
                  capture="environment"
                  onChange={handleFileUpload}
                  className="hidden"
                />
              </label>
            </div>

            {cameraError && (
              <div className="mt-3 flex items-start space-x-1.5 text-orange-mango text-xs text-left" role="alert">
                <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" aria-hidden="true" />
                <span>{cameraError}</span>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Live Photo Quality Gate Metrics & Trilingual Retake Tips */}
      {currentQuality && (
        <div
          className={`p-3.5 rounded-2xl border text-xs space-y-2 ${
            currentQuality.passed
              ? 'bg-verdict-goodBg/55 border-verdict-good/30 text-ink'
              : 'bg-verdict-checkBg border-verdict-check/40 text-ink'
          }`}
          role="status"
          aria-live="polite"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="font-bold">
              {currentStep.title}: {currentQuality.passed ? t('scan.quality_passed') : t('scan.quality_warning')}
            </span>
            <span className="font-mono text-[11px] text-muted">
              {Math.round(currentQuality.compressedSizeBytes / 1024)} KB (EXIF stripped)
            </span>
          </div>

          <div className="grid grid-cols-3 gap-2 text-[11px]">
            <div className="bg-surface/80 rounded-xl p-2 border border-ink/10">
              <div className="text-muted">{t('scan.blur_label')}</div>
              <div className="font-bold">{currentQuality.blurVariance}</div>
            </div>
            <div className="bg-surface/80 rounded-xl p-2 border border-ink/10">
              <div className="text-muted">{t('scan.brightness_label')}</div>
              <div className="font-bold">{currentQuality.meanBrightness} / 255</div>
            </div>
            <div className="bg-surface/80 rounded-xl p-2 border border-ink/10">
              <div className="text-muted">{t('scan.subject_label')}</div>
              <div className="font-bold">{(currentQuality.subjectCoverageRatio * 100).toFixed(0)}%</div>
            </div>
          </div>

          {!currentQuality.passed && currentQuality.failureReasons?.length > 0 && (
            <ul className="space-y-1 text-xs font-medium text-verdict-check pt-1">
              {currentQuality.failureReasons.map((reasonKey) => (
                <li key={reasonKey} className="flex items-start space-x-1.5">
                  <AlertTriangle className="w-3.5 h-3.5 flex-shrink-0 mt-0.5" aria-hidden="true" />
                  <span>{t(`scan.retake_tip_${reasonKey}`)}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}

      {/* 4 Small Thumbnails Overview */}
      <div className="flex items-center space-x-3 overflow-x-auto pb-1">
        {steps.map((st, idx) => (
          <button
            key={st.key}
            type="button"
            onClick={() => setActiveStep(idx)}
            aria-label={`Select ${st.title}`}
            className={`w-20 h-16 rounded-2xl border-2 overflow-hidden flex-shrink-0 relative transition-colors ${
              activeStep === idx ? 'border-orange ring-2 ring-orange/30' : 'border-ink/15 opacity-80'
            }`}
          >
            {previews[st.key] ? (
              <img src={previews[st.key]} alt={st.title} className="w-full h-full object-cover" />
            ) : (
              <div className="w-full h-full bg-chalk flex flex-col items-center justify-center text-[10px] text-muted p-1 text-center font-medium">
                <span>View {idx + 1}</span>
                <span className="text-[9px] text-ink/50">Empty</span>
              </div>
            )}
            {previews[st.key] && (
              <div
                className={`absolute top-1 right-1 w-4 h-4 rounded-full text-white flex items-center justify-center ${
                  qualityReports[st.key]?.passed ? 'bg-leaf' : 'bg-verdict-check'
                }`}
              >
                <Check className="w-2.5 h-2.5 font-bold" aria-hidden="true" />
              </div>
            )}
          </button>
        ))}
      </div>
    </div>
  );
}
