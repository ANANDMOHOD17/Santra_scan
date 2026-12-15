import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useLanguage } from '../context/LanguageContext';
import { useAuth } from '../context/AuthContext';
import { ALL_ARTICLES } from '../data/orangeBookData';
import { 
  Activity, 
  RefreshCw, 
  BookOpen, 
  Camera, 
  Volume2, 
  CloudRain, 
  HardDrive, 
  Server, 
  Sparkles, 
  LogOut,
  User
} from 'lucide-react';

export default function SettingsPage() {
  const { t } = useLanguage();
  const { demoMode, toggleDemoMode, user, logout, isOnline } = useAuth();
  const navigate = useNavigate();

  const [weatherStatus, setWeatherStatus] = useState('checking...');
  const [weatherMs, setWeatherMs] = useState(null);
  const [loading, setLoading] = useState(false);
  const [lastCheckTime, setLastCheckTime] = useState(null);

  const runDiagnostics = () => {
    setLoading(true);
    const t0 = performance.now();
    fetch('https://api.open-meteo.com/v1/forecast?latitude=21.1458&longitude=79.0882&current=temperature_2m')
      .then((r) => {
        setWeatherMs(Math.round(performance.now() - t0));
        setWeatherStatus(r.ok ? 'operational' : 'degraded');
      })
      .catch(() => {
        setWeatherStatus('offline (using baseline)');
      })
      .finally(() => {
        setLastCheckTime(new Date().toLocaleTimeString());
        setLoading(false);
      });
  };

  useEffect(() => {
    runDiagnostics();
  }, []);

  const hasSpeech = typeof window !== 'undefined' && 'speechSynthesis' in window;
  const hasCamera = typeof navigator !== 'undefined' && Boolean(navigator.mediaDevices?.getUserMedia);

  return (
    <div className="max-w-4xl mx-auto px-4 py-6 space-y-7 pb-28">
      {/* Title */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-ink/10">
        <div>
          <div className="flex items-center space-x-2 mb-1">
            <Activity className="w-6 h-6 text-leaf" />
            <h1 className="font-serif text-2xl sm:text-3xl font-bold text-ink">
              System Diagnostics & Settings
            </h1>
          </div>
          <p className="text-xs sm:text-sm text-muted">
            GitHub Pages static hosting diagnostics & browser capability status.
          </p>
        </div>

        <button
          onClick={runDiagnostics}
          className="self-start px-3.5 py-1.5 bg-chalk hover:bg-white text-ink text-xs font-bold rounded-xl border border-ink/15 shadow-sm active:scale-95 transition-all flex items-center space-x-1.5"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin text-orange' : ''}`} />
          <span>Run Live Check</span>
        </button>
      </div>

      {/* Component Status Matrix */}
      <div className="paper-card p-5 sm:p-6 border border-ink/10 shadow-paper space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="font-serif font-bold text-base text-ink flex items-center space-x-2">
            <span>Frontend Capability Matrix</span>
            <span className="w-2 h-2 rounded-full bg-leaf animate-ping" />
          </h3>
          <span className="text-[11px] text-muted">Last check: {lastCheckTime || 'Just now'}</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 pt-1">
          <div className="p-3.5 rounded-2xl bg-white border border-ink/10 shadow-sm flex items-start space-x-3">
            <Server className="w-5 h-5 text-leaf mt-0.5" />
            <div className="text-xs flex-1">
              <div className="font-bold text-ink">GitHub Pages Static Host</div>
              <div className="text-muted text-[11px]">Status: {isOnline ? 'online' : 'offline'}</div>
              <div className="font-mono text-[10px] text-soil mt-1">Mode: Frontend Demo</div>
            </div>
          </div>

          <div className="p-3.5 rounded-2xl bg-white border border-ink/10 shadow-sm flex items-start space-x-3">
            <HardDrive className="w-5 h-5 text-soil mt-0.5" />
            <div className="text-xs flex-1">
              <div className="font-bold text-ink">Browser Demo Storage</div>
              <div className="text-muted text-[11px]">Status: localStorage active</div>
              <div className="font-mono text-[10px] text-soil mt-1">No remote server DB</div>
            </div>
          </div>

          <div className="p-3.5 rounded-2xl bg-white border border-ink/10 shadow-sm flex items-start space-x-3">
            <BookOpen className="w-5 h-5 text-orange-deep mt-0.5" />
            <div className="text-xs flex-1">
              <div className="font-bold text-ink">Orange Book Knowledge Base</div>
              <div className="text-muted text-[11px]">Status: bundled offline</div>
              <div className="font-mono text-[10px] text-soil mt-1">{ALL_ARTICLES.length} ICAR-CCRI guides</div>
            </div>
          </div>

          <div className="p-3.5 rounded-2xl bg-white border border-ink/10 shadow-sm flex items-start space-x-3">
            <Camera className="w-5 h-5 text-leaf mt-0.5" />
            <div className="text-xs flex-1">
              <div className="font-bold text-ink">Device Camera API</div>
              <div className="text-muted text-[11px]">Status: {hasCamera ? 'supported' : 'file upload fallback'}</div>
              <div className="font-mono text-[10px] text-soil mt-1">WebRTC MediaDevices</div>
            </div>
          </div>

          <div className="p-3.5 rounded-2xl bg-white border border-ink/10 shadow-sm flex items-start space-x-3">
            <CloudRain className="w-5 h-5 text-orange mt-0.5" />
            <div className="text-xs flex-1">
              <div className="font-bold text-ink">Open-Meteo Weather API</div>
              <div className="text-muted text-[11px]">Status: {weatherStatus}</div>
              <div className="font-mono text-[10px] text-soil mt-1">
                {weatherMs !== null ? `Latency: ${weatherMs} ms` : 'Regional baseline ready'}
              </div>
            </div>
          </div>

          <div className="p-3.5 rounded-2xl bg-white border border-ink/10 shadow-sm flex items-start space-x-3">
            <Volume2 className="w-5 h-5 text-forest mt-0.5" />
            <div className="text-xs flex-1">
              <div className="font-bold text-ink">Trilingual Voice Readout</div>
              <div className="text-muted text-[11px]">Status: {hasSpeech ? 'available' : 'unsupported'}</div>
              <div className="font-mono text-[10px] text-soil mt-1">Web Speech Synthesis</div>
            </div>
          </div>
        </div>
      </div>

      {/* Demo Mode Toggle */}
      <div className="paper-card p-5 sm:p-6 border border-ink/10 shadow-paper space-y-4">
        <div className="flex items-start justify-between">
          <div className="space-y-1">
            <h3 className="font-serif font-bold text-base text-ink flex items-center space-x-2">
              <Sparkles className="w-4 h-4 text-orange-deep" />
              <span>Demo Presentation Banner</span>
            </h3>
            <p className="text-xs text-muted max-w-md leading-relaxed">
              When enabled, a prominent disclaimer banner is shown: <em>&quot;DEMO DATA — NOT A REAL AI ASSESSMENT&quot;</em>.
            </p>
          </div>

          <button
            onClick={toggleDemoMode}
            className={`w-12 h-7 rounded-full transition-colors relative p-1 ${
              demoMode ? 'bg-orange' : 'bg-ink/20'
            }`}
          >
            <div
              className={`w-5 h-5 rounded-full bg-white transition-transform ${
                demoMode ? 'translate-x-5' : 'translate-x-0'
              }`}
            />
          </button>
        </div>
      </div>

      {/* User Account & Session (Log Out) */}
      <div className="paper-card p-5 sm:p-6 border border-ink/10 shadow-paper space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center space-x-3.5">
            <div className="w-12 h-12 rounded-2xl bg-orange/20 border border-orange/40 flex items-center justify-center text-xl text-orange font-bold">
              <User className="w-6 h-6 text-orange-deep" />
            </div>
            <div>
              <div className="text-[11px] font-bold uppercase text-muted tracking-wider">
                Current Session (सध्याचे सत्र)
              </div>
              <h3 className="font-serif font-bold text-base text-ink">
                {user?.full_name || 'SantraScan User'}
              </h3>
              <p className="text-xs text-muted flex items-center space-x-2">
                <span className="capitalize font-semibold text-leaf-forest">{user?.role || 'Operator'}</span>
                <span>•</span>
                <span>{user?.phone || user?.email || 'Browser Demo Session'}</span>
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              logout();
              navigate('/');
            }}
            className="px-4 py-2.5 rounded-xl bg-verdict-reject/10 hover:bg-verdict-reject/20 border border-verdict-reject/30 text-verdict-reject font-bold text-xs flex items-center justify-center space-x-2 active:scale-95 transition-all self-start sm:self-auto cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            <span>{t('logout') || 'Log Out (लॉग आउट)'}</span>
          </button>
        </div>
      </div>

      {/* About Team & Problem Statement */}
      <div className="paper-card p-5 sm:p-6 border border-ink/10 shadow-paper space-y-2 text-xs">
        <h3 className="font-serif font-bold text-sm text-ink uppercase tracking-wide">
          Innovation Cohort Attribution
        </h3>
        <p className="text-muted">
          <strong>Problem Statement:</strong> AI-Based Orange Planting Material Quality Assessment
        </p>
        <p className="text-muted">
          <strong>Team:</strong> Build Bridge | <strong>Cohort:</strong> Nagpur RISE Agri Innovation Cohort
        </p>
        <p className="text-muted">
          <strong>Static Demo Disclaimer:</strong> This GitHub Pages deployment runs in frontend-only demo mode. Server-side OpenCV inspection, Grad-CAM generation, and central database storage are not active in static hosting.
        </p>
        <div className="pt-2">
          <Link
            to="/privacy"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-primary hover:underline"
          >
            {t('privacy.title')} →
          </Link>
        </div>
      </div>
    </div>
  );
}
