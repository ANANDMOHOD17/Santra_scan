import React, { useState, useEffect, useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useLanguage } from '../context/LanguageContext';
import { getDemoDashboardData } from '../lib/demoStore';
import WeatherCard from '../components/WeatherCard';
import TreeAnatomy2D from '../components/TreeAnatomy2D';
import {
  ScanLine,
  Clock,
  ArrowRight,
  BookOpen,
  ShieldCheck,
  Award,
  Camera,
  CheckCircle2,
  QrCode,
  AlertCircle,
  Search,
  ChevronLeft,
  ChevronRight,
  BarChart3,
} from 'lucide-react';

import orangeTreeImg from '../assets/orange_tree.png';

export default function Dashboard() {
  const { t } = useLanguage();
  const navigate = useNavigate();

  const [dashData, setDashData] = useState(() => getDemoDashboardData());
  const [verdictFilter, setVerdictFilter] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [page, setPage] = useState(1);
  const pageSize = 5;

  useEffect(() => {
    setDashData(getDemoDashboardData());
  }, []);

  const metrics = dashData.summary;

  const filteredScans = useMemo(() => {
    const allScans = dashData.recent_scans || [];
    return allScans.filter((s) => {
      if (verdictFilter !== 'all' && s.verdict !== verdictFilter) return false;
      if (searchTerm.trim()) {
        const q = searchTerm.trim().toLowerCase();
        return (
          s.scan_uid?.toLowerCase().includes(q) ||
          s.plant_uid?.toLowerCase().includes(q) ||
          s.variety?.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [dashData.recent_scans, verdictFilter, searchTerm]);

  const totalPages = Math.max(1, Math.ceil(filteredScans.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const pagedScans = filteredScans.slice((safePage - 1) * pageSize, safePage * pageSize);

  const totalForChart = Math.max(metrics.total_scans, 1);
  const chartBars = [
    { key: 'suitable', label: 'Healthy', count: metrics.suitable_count, color: '#14532D' },
    { key: 'questionable', label: 'Needs Review', count: metrics.questionable_count, color: '#B45309' },
    { key: 'reject', label: 'Reject / Unhealthy', count: metrics.reject_count, color: '#B91C1C' },
  ];

  const howSteps = [
    { icon: Camera, title: t('hero.step1_title'), desc: t('hero.step1_desc') },
    { icon: ShieldCheck, title: t('hero.step2_title'), desc: t('hero.step2_desc') },
    { icon: CheckCircle2, title: t('hero.step3_title'), desc: t('hero.step3_desc') },
    { icon: QrCode, title: t('hero.step4_title'), desc: t('hero.step4_desc') },
  ];

  return (
    <div className="max-w-6xl mx-auto px-4 py-6 space-y-7 pb-28">
      {/* Hero Section */}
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

      {/* Trust & How It Works */}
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

      {/* Stored KPI Stats Grid (Strictly Derived From Real Stored Records) */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="paper-card p-4 flex flex-col justify-between">
          <span className="text-xs text-muted font-medium">Total Stored Scans</span>
          <div className="font-serif font-bold text-2xl sm:text-3xl text-ink mt-1">
            {metrics.total_scans}
          </div>
          <span className="text-[11px] text-leaf font-semibold mt-1">Verified Stored Records</span>
        </div>

        <div className="paper-card p-4 flex flex-col justify-between bg-verdict-goodBg/45">
          <span className="text-xs text-muted font-medium">Healthy vs Unhealthy</span>
          <div className="font-serif font-bold text-2xl sm:text-3xl text-leaf mt-1">
            {metrics.suitable_count} <span className="text-base text-muted font-normal">/</span>{' '}
            <span className="text-verdict-reject">{metrics.unhealthy_count}</span>
          </div>
          <span className="text-[11px] text-leaf font-semibold mt-1">
            {metrics.passports_issued} Passports Issued
          </span>
        </div>

        <div className="paper-card p-4 flex flex-col justify-between">
          <span className="text-xs text-muted font-medium">Average Quality Score</span>
          <div className="font-serif font-bold text-2xl sm:text-3xl text-ink mt-1">
            {metrics.average_quality_score} <span className="text-sm text-muted font-normal">/ 100</span>
          </div>
          <span className="text-[11px] text-muted font-semibold mt-1">Across Stored Scans</span>
        </div>

        <div className="paper-card p-4 flex flex-col justify-between bg-verdict-checkBg/55">
          <span className="text-xs text-muted font-medium">Needs Review Queue</span>
          <div className="font-serif font-bold text-2xl sm:text-3xl text-verdict-check mt-1">
            {metrics.pending_reviews}
          </div>
          <Link to="/reviews" className="text-[11px] text-orange-deep font-bold mt-1 hover:underline">
            Review Queue →
          </Link>
        </div>
      </div>

      {/* Interactive Stored Quality Breakdown Chart */}
      <section className="paper-card p-5 sm:p-6 space-y-4">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <div className="flex items-center space-x-2">
            <BarChart3 className="w-5 h-5 text-leaf" aria-hidden="true" />
            <h2 className="font-serif font-bold text-lg text-ink">
              Sapling Quality Distribution
            </h2>
          </div>
          <Link to="/analytics" className="text-xs font-bold text-orange-deep hover:underline">
            Full Analytics →
          </Link>
        </div>

        <div className="space-y-3">
          {chartBars.map((bar) => {
            const pct = Math.round((bar.count / totalForChart) * 100);
            const active = verdictFilter === bar.key;
            return (
              <button
                key={bar.key}
                type="button"
                onClick={() => {
                  setVerdictFilter(active ? 'all' : bar.key);
                  setPage(1);
                }}
                className={`w-full text-left p-2.5 rounded-2xl border transition-colors ${
                  active ? 'border-orange bg-orange/5' : 'border-transparent hover:bg-chalk/50'
                }`}
              >
                <div className="flex justify-between text-xs font-semibold text-ink mb-1">
                  <span>{bar.label}</span>
                  <span>
                    {bar.count} ({pct}%)
                  </span>
                </div>
                <div className="w-full h-3 bg-chalk rounded-full overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all"
                    style={{ width: `${pct}%`, backgroundColor: bar.color }}
                  />
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Filterable & Paginated Recent Scans / Reports */}
      <section className="paper-card p-5 sm:p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-ink/10">
          <div className="flex items-center space-x-2">
            <Clock className="w-5 h-5 text-orange-deep" aria-hidden="true" />
            <h2 className="font-serif font-bold text-lg text-ink">Recent Scans &amp; Reports</h2>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-muted absolute left-3 top-3" aria-hidden="true" />
              <input
                type="text"
                aria-label="Filter recent scans"
                value={searchTerm}
                onChange={(e) => {
                  setSearchTerm(e.target.value);
                  setPage(1);
                }}
                placeholder="Search UID or variety..."
                className="min-h-[38px] pl-8 pr-3 py-1.5 rounded-xl bg-chalk/70 border border-ink/15 text-xs text-ink"
              />
            </div>

            {['all', 'suitable', 'questionable', 'reject'].map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => {
                  setVerdictFilter(st);
                  setPage(1);
                }}
                className={`min-h-[36px] px-2.5 py-1 rounded-xl text-xs font-semibold capitalize border ${
                  verdictFilter === st
                    ? 'bg-leaf text-white border-leaf'
                    : 'bg-surface text-ink border-ink/15 hover:bg-chalk'
                }`}
              >
                {st === 'questionable' ? 'review' : st}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-2.5">
          {pagedScans.length > 0 ? (
            pagedScans.map((scan) => {
              const isGood = scan.verdict === 'suitable' || scan.verdict === 'healthy_looking';
              const isQuestionable = scan.verdict === 'questionable' || scan.verdict === 'warning_signs';
              return (
                <button
                  key={scan.scan_uid || scan.id}
                  type="button"
                  onClick={() => navigate(`/scans/${scan.id}`)}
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
                      <div className="font-bold text-xs sm:text-sm text-ink">
                        {scan.scan_uid} <span className="text-muted font-normal">• {scan.plant_uid}</span>
                      </div>
                      <div className="text-[11px] text-muted">
                        {scan.variety} • Quality {scan.quality_score}/100 • {scan.created_at}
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
            <div className="text-center py-8 space-y-2 text-xs text-muted">
              <p>No stored scans match this filter yet.</p>
              <button
                type="button"
                onClick={() => {
                  setVerdictFilter('all');
                  setSearchTerm('');
                }}
                className="underline font-semibold text-orange-deep"
              >
                Clear filters
              </button>
            </div>
          )}
        </div>

        {/* Pagination Controls */}
        {totalPages > 1 && (
          <div className="flex items-center justify-between pt-2 text-xs">
            <span className="text-muted">
              Page {safePage} of {totalPages} ({filteredScans.length} records)
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={safePage <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="min-h-[36px] px-3 py-1 rounded-xl border border-ink/15 bg-surface disabled:opacity-40 flex items-center gap-1"
              >
                <ChevronLeft className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Prev</span>
              </button>
              <button
                type="button"
                disabled={safePage >= totalPages}
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                className="min-h-[36px] px-3 py-1 rounded-xl border border-ink/15 bg-surface disabled:opacity-40 flex items-center gap-1"
              >
                <span>Next</span>
                <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>
        )}
      </section>

      {/* 2D Interactive Tree Anatomy Section */}
      <TreeAnatomy2D />
    </div>
  );
}
