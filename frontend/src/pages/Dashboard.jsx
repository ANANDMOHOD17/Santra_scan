import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useLanguage } from '../context/LanguageContext';
import { useRealtime } from '../context/RealtimeContext';
import { getDemoDashboardData } from '../lib/demoStore';
import WeatherCard from '../components/WeatherCard';
import TreeAnatomy2D from '../components/TreeAnatomy2D';
import {
  ScanLine,
  Clock,
  ArrowRight,
  Zap,
  BookOpen,
  ShieldCheck,
  Award,
  Camera,
  CheckCircle2,
  QrCode,
  AlertCircle,
} from 'lucide-react';

import orangeTreeImg from '../assets/orange_tree.png';

export default function Dashboard() {
  const { t } = useLanguage();
  const { liveStats, realtimeScans, triggerLiveScan } = useRealtime();
  const navigate = useNavigate();

  const [metrics, setMetrics] = useState(() => getDemoDashboardData().summary);
  const [recentScans, setRecentScans] = useState(() => getDemoDashboardData().recent_scans);

  useEffect(() => {
    const dash = getDemoDashboardData();
    setMetrics(dash.summary);
    setRecentScans(dash.recent_scans);
  }, []);

  const howSteps = [
    { icon: Camera, title: t('hero.step1_title'), desc: t('hero.step1_desc') },
    { icon: ShieldCheck, title: t('hero.step2_title'), desc: t('hero.step2_desc') },
    { icon: CheckCircle2, title: t('hero.step3_title'), desc: t('hero.step3_desc') },
    { icon: QrCode, title: t('hero.step4_title'), desc: t('hero.step4_desc') },
  ];

  return (
    <div className="max-w-6xl mx-auto px-4 py-6 space-y-7 pb-28">
      {/* Section 2: Hero Section */}
      <section className="bg-leaf text-white rounded-3xl p-6 sm:p-8 shadow-paper-lg border border-leaf-forest/40 relative overflow-hidden">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center relative z-10">
          <div className="md:col-span-8 space-y-3.5">
            <div className="inline-flex items-center space-x-2 bg-white/15 px-3 py-1 rounded-full text-xs font-semibold border border-white/20">
              <span aria-hidden="true">🍊</span>
              <span>{t('hero.badge')}</span>
            </div>

            <h1 className="font-serif text-2xl sm:text-4xl font-bold leading-tight text-white">
              {t('hero.title')}
            </h1>

            <p className="text-orange-mango font-serif font-semibold text-base sm:text-lg">
              {t('hero.tagline')}
            </p>

            <p className="text-white/90 text-sm sm:text-base leading-relaxed max-w-2xl">
              {t('hero.intro')}
            </p>

            <div className="flex flex-wrap gap-3 pt-1">
              <button
                type="button"
                onClick={() => navigate('/scan?mode=sapling')}
                className="min-h-[48px] py-3 px-6 bg-orange hover:bg-orange-deep text-white font-serif font-bold text-sm rounded-2xl shadow-paper flex items-center justify-center space-x-2 transition-colors"
              >
                <ScanLine className="w-4 h-4" aria-hidden="true" />
                <span>{t('hero.start_scanning')}</span>
              </button>

              <button
                type="button"
                onClick={() => navigate('/orange-book')}
                className="min-h-[48px] py-3 px-6 bg-white/15 hover:bg-white/25 text-white font-serif font-bold text-sm rounded-2xl border border-white/30 flex items-center justify-center space-x-2 transition-colors"
              >
                <BookOpen className="w-4 h-4 text-orange-mango" aria-hidden="true" />
                <span>{t('hero.explore_guide')}</span>
              </button>
            </div>
          </div>

          <div className="md:col-span-4 flex justify-center md:justify-end">
            <button
              type="button"
              onClick={() => navigate('/orange-book')}
              aria-label={t('hero.explore_guide')}
              className="w-44 h-44 rounded-3xl bg-white/10 p-3 border border-white/25 shadow-paper flex flex-col items-center justify-center relative hover:bg-white/15 transition-colors"
            >
              <img
                src={orangeTreeImg}
                alt="Nagpur Mandarin citrus tree anatomical illustration"
                width="176"
                height="176"
                decoding="async"
                className="w-full h-full object-contain"
              />
              <span className="mt-1 bg-black/60 text-orange-mango text-[10px] font-bold px-2.5 py-0.5 rounded-full">
                Nagpur Mandarin
              </span>
            </button>
          </div>
        </div>
      </section>

      {/* Screening Aid Disclaimer */}
      <div
        className="paper-card p-3.5 border-l-4 border-l-orange bg-verdict-checkBg/60 text-xs text-ink flex items-start space-x-2.5"
        role="note"
      >
        <AlertCircle className="w-4 h-4 text-orange-deep flex-shrink-0 mt-0.5" aria-hidden="true" />
        <p className="leading-relaxed font-medium">{t('hero.disclaimer')}</p>
      </div>

      {/* Trust & How It Works Section */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-4 paper-card p-5 space-y-3">
          <div className="flex items-center space-x-2">
            <Award className="w-5 h-5 text-leaf" aria-hidden="true" />
            <h2 className="font-serif font-bold text-base text-ink">{t('hero.trust_title')}</h2>
          </div>
          <ul className="space-y-2.5 text-xs text-muted">
            <li className="flex items-start space-x-2">
              <CheckCircle2 className="w-4 h-4 text-leaf flex-shrink-0 mt-0.5" aria-hidden="true" />
              <span>{t('hero.trust_1')}</span>
            </li>
            <li className="flex items-start space-x-2">
              <CheckCircle2 className="w-4 h-4 text-leaf flex-shrink-0 mt-0.5" aria-hidden="true" />
              <span>{t('hero.trust_2')}</span>
            </li>
            <li className="flex items-start space-x-2">
              <CheckCircle2 className="w-4 h-4 text-leaf flex-shrink-0 mt-0.5" aria-hidden="true" />
              <span>{t('hero.trust_3')}</span>
            </li>
          </ul>
        </div>

        <div className="lg:col-span-8 paper-card p-5 space-y-3">
          <h2 className="font-serif font-bold text-base text-ink">{t('hero.how_title')}</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
            {howSteps.map((st, idx) => {
              const Icon = st.icon;
              return (
                <div key={idx} className="p-3 rounded-2xl bg-chalk/60 border border-ink/10 space-y-1.5">
                  <div className="w-8 h-8 rounded-xl bg-leaf/15 text-leaf flex items-center justify-center">
                    <Icon className="w-4 h-4" aria-hidden="true" />
                  </div>
                  <h3 className="font-bold text-xs text-ink">{st.title}</h3>
                  <p className="text-[11px] text-muted leading-snug">{st.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Live Agricultural Weather Component */}
      <WeatherCard />

      {/* Demo Telemetry Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between p-3.5 rounded-2xl bg-chalk border border-ink/10 text-xs gap-2">
        <div className="flex items-center space-x-2.5">
          <span className="w-2.5 h-2.5 rounded-full bg-leaf" />
          <span className="font-bold text-ink">Demo Telemetry Feed:</span>
          <span className="text-muted">
            {liveStats.totalDelta > 0
              ? `${liveStats.totalDelta} simulated demo events injected this session`
              : 'Simulated nursery intake feed (labelled Demo — no live backend stream)'}
          </span>
        </div>

        <div className="flex items-center space-x-3 self-start sm:self-auto">
          <button
            type="button"
            onClick={triggerLiveScan}
            className="min-h-[40px] px-3 py-1.5 rounded-xl bg-orange hover:bg-orange-deep text-white font-bold text-xs flex items-center space-x-1 transition-colors"
          >
            <Zap className="w-3.5 h-3.5" aria-hidden="true" />
            <span>+1 Demo Scan</span>
          </button>
          <Link to="/analytics" className="text-xs font-bold text-orange-deep hover:underline py-2">
            View Analytics →
          </Link>
        </div>
      </div>

      {/* KPI Stats Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="paper-card p-4 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs text-muted font-medium">Total Scans</span>
            {liveStats.totalDelta > 0 && (
              <span className="text-[10px] font-bold text-leaf">+{liveStats.totalDelta} demo</span>
            )}
          </div>
          <div className="font-serif font-bold text-2xl sm:text-3xl text-ink mt-1">
            {(metrics?.total_scans ?? 0) + liveStats.totalDelta}
          </div>
          <span className="text-[11px] text-leaf font-semibold mt-1">Local Browser Store</span>
        </div>

        <div className="paper-card p-4 flex flex-col justify-between bg-verdict-goodBg/45">
          <div className="flex items-center justify-between">
            <span className="text-xs text-muted font-medium">Suitable / Certified</span>
            {liveStats.suitableDelta > 0 && (
              <span className="text-[10px] font-bold text-leaf">+{liveStats.suitableDelta} demo</span>
            )}
          </div>
          <div className="font-serif font-bold text-2xl sm:text-3xl text-leaf mt-1">
            {(metrics?.suitable_count ?? 0) + liveStats.suitableDelta}
          </div>
          <span className="text-[11px] text-leaf font-semibold mt-1">Issued Passports</span>
        </div>

        <div className="paper-card p-4 flex flex-col justify-between bg-verdict-checkBg/55">
          <div className="flex items-center justify-between">
            <span className="text-xs text-muted font-medium">Needs Review</span>
            {liveStats.questionableDelta > 0 && (
              <span className="text-[10px] font-bold text-orange-deep">+{liveStats.questionableDelta} demo</span>
            )}
          </div>
          <div className="font-serif font-bold text-2xl sm:text-3xl text-verdict-check mt-1">
            {(metrics?.pending_reviews ?? 0) + liveStats.questionableDelta}
          </div>
          <Link to="/reviews" className="text-[11px] text-orange-deep font-bold mt-1 hover:underline">
            Review Queue →
          </Link>
        </div>

        <div className="paper-card p-4 flex flex-col justify-between">
          <span className="text-xs text-muted font-medium">Field Survival Rate</span>
          <div className="font-serif font-bold text-2xl sm:text-3xl text-leaf mt-1">
            {metrics?.field_survival_rate ?? 100}%
          </div>
          <span className="text-[11px] text-muted font-semibold mt-1">Demo Passport Log</span>
        </div>
      </div>

      {/* Recent Scans Strip */}
      <div className="paper-card p-5 sm:p-6">
        <div className="flex items-center justify-between mb-4 pb-3 border-b border-ink/10">
          <div className="flex items-center space-x-2">
            <Clock className="w-5 h-5 text-orange-deep" aria-hidden="true" />
            <h2 className="font-serif font-bold text-lg text-ink">Recent Scans</h2>
          </div>
          <Link to="/history" className="text-xs font-semibold text-orange-deep hover:underline flex items-center space-x-1">
            <span>View All History</span>
            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
          </Link>
        </div>

        <div className="space-y-2.5">
          {[...realtimeScans, ...recentScans].slice(0, 6).length > 0 ? (
            [...realtimeScans, ...recentScans].slice(0, 6).map((scan) => {
              const isGood = scan.verdict === 'suitable' || scan.verdict === 'healthy_looking';
              const isQuestionable = scan.verdict === 'questionable' || scan.verdict === 'warning_signs';
              const isRealtime = realtimeScans.some((rs) => rs.id === scan.id);
              return (
                <button
                  key={scan.scan_uid || scan.id}
                  type="button"
                  onClick={() => (!isRealtime && scan.id ? navigate(`/scans/${scan.id}`) : navigate('/analytics'))}
                  className="w-full text-left p-3 rounded-2xl bg-surface hover:bg-chalk/60 border border-ink/10 flex items-center justify-between transition-colors"
                >
                  <div className="flex items-center space-x-3">
                    <div
                      className={`w-9 h-9 rounded-xl flex items-center justify-center font-bold text-xs ${
                        isGood
                          ? 'bg-verdict-goodBg text-verdict-good'
                          : isQuestionable
                          ? 'bg-verdict-checkBg text-verdict-check'
                          : 'bg-verdict-rejectBg text-verdict-reject'
                      }`}
                    >
                      {isGood ? '✓' : isQuestionable ? '?' : '✕'}
                    </div>
                    <div>
                      <div className="font-bold text-xs sm:text-sm text-ink flex items-center space-x-1.5">
                        <span>{scan.scan_uid}</span>
                        {isRealtime && (
                          <span className="text-[9px] px-1.5 py-0.5 rounded bg-leaf text-white font-black tracking-wider uppercase">
                            DEMO
                          </span>
                        )}
                      </div>
                      <div className="text-[11px] text-muted">
                        {scan.variety} • {scan.created_at}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center space-x-2">
                    <span
                      className={`px-2.5 py-1 rounded-full text-xs font-semibold ${
                        isGood
                          ? 'bg-verdict-goodBg text-verdict-good'
                          : isQuestionable
                          ? 'bg-verdict-checkBg text-verdict-check'
                          : 'bg-verdict-rejectBg text-verdict-reject'
                      }`}
                    >
                      {scan.verdict}
                    </span>
                    <ArrowRight className="w-4 h-4 text-muted" aria-hidden="true" />
                  </div>
                </button>
              );
            })
          ) : (
            <div className="text-center py-6 text-xs text-muted">
              No scans recorded yet. Tap &quot;{t('hero.start_scanning')}&quot; to begin.
            </div>
          )}
        </div>
      </div>

      {/* 2D Interactive Tree Anatomy Section */}
      <TreeAnatomy2D />
    </div>
  );
}
