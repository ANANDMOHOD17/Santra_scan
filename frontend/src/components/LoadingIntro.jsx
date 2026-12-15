import React, { useState, useEffect, useCallback } from 'react';
import { useLanguage } from '../context/LanguageContext';
import { Scan, ShieldCheck, CheckCircle2, QrCode, ArrowRight } from 'lucide-react';

export default function LoadingIntro({ onComplete }) {
  const { t } = useLanguage();
  const [currentSlide, setCurrentSlide] = useState(0);
  const [isExiting, setIsExiting] = useState(false);

  const isRepeatVisit = Boolean(localStorage.getItem('santrascan_visited'));
  const prefersReducedMotion =
    typeof window !== 'undefined' &&
    window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

  const slides = [
    {
      icon: Scan,
      title: t('intro.slide1_title'),
      desc: t('intro.slide1_desc'),
      bg: 'bg-chalk',
      accent: 'text-orange-deep',
    },
    {
      icon: ShieldCheck,
      title: t('intro.slide2_title'),
      desc: t('intro.slide2_desc'),
      bg: 'bg-verdict-goodBg',
      accent: 'text-leaf',
    },
    {
      icon: CheckCircle2,
      title: t('intro.slide3_title'),
      desc: t('intro.slide3_desc'),
      bg: 'bg-verdict-checkBg',
      accent: 'text-verdict-check',
    },
    {
      icon: QrCode,
      title: t('intro.slide4_title'),
      desc: t('intro.slide4_desc'),
      bg: 'bg-chalk',
      accent: 'text-leaf',
    },
  ];

  const slideCount = slides.length;
  const handleFinish = useCallback(() => {
    localStorage.setItem('santrascan_visited', 'true');
    setIsExiting(true);
    setTimeout(() => {
      onComplete();
    }, prefersReducedMotion ? 50 : 250);
  }, [onComplete, prefersReducedMotion]);

  // Under 2 seconds on repeat visits (1.2s), concise 2.2s on first visit
  useEffect(() => {
    const totalDuration = prefersReducedMotion ? 600 : isRepeatVisit ? 1200 : 2200;
    const stepMs = Math.floor(totalDuration / slideCount);

    const slideTimer = setInterval(() => {
      setCurrentSlide((prev) => (prev < slideCount - 1 ? prev + 1 : prev));
    }, stepMs);

    const exitTimer = setTimeout(() => {
      handleFinish();
    }, totalDuration);

    return () => {
      clearInterval(slideTimer);
      clearTimeout(exitTimer);
    };
  }, [handleFinish, isRepeatVisit, prefersReducedMotion, slideCount]);

  const slide = slides[currentSlide];
  const IconComponent = slide.icon;

  return (
    <div
      className={`fixed inset-0 z-50 flex flex-col justify-between p-6 bg-paper text-ink transition-opacity duration-300 ${
        isExiting ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
    >
      <div className="flex justify-between items-center max-w-lg mx-auto w-full pt-2">
        <div className="flex items-center space-x-2">
          <span className="text-2xl" aria-hidden="true">🍊</span>
          <span className="font-serif font-bold text-xl text-ink">SantraScan</span>
        </div>
        <button
          type="button"
          onClick={handleFinish}
          className="min-h-[48px] text-sm font-semibold text-ink hover:bg-chalk px-4 py-2 rounded-full border border-ink/15 bg-surface transition-colors"
        >
          {t('intro.skip')}
        </button>
      </div>

      <div className="flex-1 flex flex-col items-center justify-center max-w-md mx-auto w-full text-center py-6">
        <div className={`w-24 h-24 rounded-3xl ${slide.bg} flex items-center justify-center mb-6 shadow-paper`}>
          <IconComponent className={`w-12 h-12 ${slide.accent}`} aria-hidden="true" />
        </div>

        <h2 className="font-serif text-2xl sm:text-3xl font-bold text-ink mb-3">
          {slide.title}
        </h2>
        <p className="text-muted text-sm sm:text-base leading-relaxed max-w-sm mb-6">
          {slide.desc}
        </p>

        <div className="flex items-center space-x-2">
          {slides.map((_, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => setCurrentSlide(idx)}
              className={`h-2.5 rounded-full transition-all ${
                idx === currentSlide ? 'w-8 bg-orange-deep' : 'w-2.5 bg-ink/25'
              }`}
              aria-label={`Slide ${idx + 1}`}
            />
          ))}
        </div>
      </div>

      <div className="max-w-md mx-auto w-full pb-6">
        <button
          type="button"
          onClick={handleFinish}
          className="w-full min-h-[48px] py-3.5 bg-leaf text-white font-serif font-bold text-base rounded-2xl shadow-paper hover:bg-leaf-forest transition-colors flex items-center justify-center space-x-2"
        >
          <span>{t('intro.get_started')}</span>
          <ArrowRight className="w-5 h-5" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
