import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useLanguage } from '../context/LanguageContext';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import LanguageSwitcher from './LanguageSwitcher';
import { 
  WifiOff, 
  UserCheck, 
  ChevronDown,
  Activity,
  Sparkles,
  LogOut,
  Sun,
  Moon,
  Contrast
} from 'lucide-react';

export default function Navbar() {
  const { t } = useLanguage();
  const { user, quickSwitchRole, demoMode, toggleDemoMode, isOnline, logout } = useAuth();
  const { theme, setTheme } = useTheme();
  const [showRoleMenu, setShowRoleMenu] = useState(false);
  const navigate = useNavigate();

  const roles = [
    { role: 'operator', name: 'Nursery Operator (काटोल)', desc: 'Scan & Grade Saplings' },
    { role: 'reviewer', name: 'Citrus Expert (ICAR-CCRI)', desc: 'Review Questionable Cases' },
    { role: 'officer', name: 'Horticulture Officer', desc: 'Batch Analytics & Audits' },
    { role: 'admin', name: 'System Administrator', desc: 'System Health & Nurseries' }
  ];

  const themes = [
    { id: 'light', label: t('theme.light'), icon: Sun },
    { id: 'dark', label: t('theme.dark'), icon: Moon },
    { id: 'sunlight', label: t('theme.sunlight'), icon: Contrast },
  ];

  return (
    <header className="sticky top-0 z-40 w-full bg-surface/95 backdrop-blur-md border-b border-ink/10 transition-colors">
      {demoMode && (
        <div className="bg-verdict-checkBg border-b border-verdict-check/20 px-3 py-1.5 text-center text-xs font-semibold text-verdict-check flex items-center justify-center gap-2">
          <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
          <span>{t('demo_badge')}</span>
          <button
            type="button"
            onClick={toggleDemoMode}
            className="underline ml-1 hover:opacity-80 text-[11px] px-1 py-0.5"
          >
            {t('nav.hide_banner')}
          </button>
        </div>
      )}

      <div className="max-w-6xl mx-auto px-4 min-h-[64px] py-2 flex flex-wrap items-center justify-between gap-2">
        <Link to="/" className="flex items-center space-x-2.5 group">
          <div className="w-10 h-10 rounded-2xl bg-orange/15 border border-orange/35 flex items-center justify-center text-2xl">
            <span aria-hidden="true">🍊</span>
          </div>
          <div>
            <div className="font-serif font-black text-xl leading-none text-ink flex items-center space-x-1.5">
              <span>SantraScan</span>
              <span className="text-[10px] uppercase font-sans font-bold px-1.5 py-0.5 rounded bg-leaf/10 text-leaf border border-leaf/25">
                Nagpur
              </span>
            </div>
            <p className="text-[11px] text-muted font-medium tracking-tight truncate max-w-[160px] sm:max-w-xs">
              {t('app_tagline')}
            </p>
          </div>
        </Link>

        <div className="flex items-center flex-wrap gap-2">
          {!isOnline && (
            <div className="flex items-center space-x-1 px-2.5 py-1.5 rounded-full text-xs font-semibold border border-verdict-reject/30 bg-verdict-rejectBg text-verdict-reject">
              <WifiOff className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Offline</span>
            </div>
          )}

          {/* Theme Switcher: Light / Dark / Sunlight */}
          <div
            className="inline-flex items-center bg-chalk p-1 rounded-xl border border-ink/10"
            role="group"
            aria-label={t('theme.label')}
          >
            {themes.map((item) => {
              const Icon = item.icon;
              const active = theme === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setTheme(item.id)}
                  aria-label={item.label}
                  aria-pressed={active}
                  title={item.label}
                  className={`min-w-[36px] min-h-[36px] px-2 py-1 rounded-lg text-xs font-semibold flex items-center gap-1 transition-colors ${
                    active ? 'bg-leaf text-white' : 'text-ink/80 hover:bg-surface'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" aria-hidden="true" />
                  <span className="hidden lg:inline">{item.label}</span>
                </button>
              );
            })}
          </div>

          <LanguageSwitcher compact={true} />

          <div className="relative">
            <button
              type="button"
              onClick={() => setShowRoleMenu(!showRoleMenu)}
              aria-expanded={showRoleMenu}
              aria-label="Account and demo role menu"
              className="min-h-[44px] flex items-center space-x-1.5 bg-chalk hover:bg-ink/10 border border-ink/10 px-3 py-1.5 rounded-xl text-xs font-semibold text-ink transition-colors"
            >
              <UserCheck className="w-3.5 h-3.5 text-leaf" aria-hidden="true" />
              <span className="hidden md:inline capitalize">{user?.role || 'Role'}</span>
              <ChevronDown className="w-3 h-3 text-muted" aria-hidden="true" />
            </button>

            {showRoleMenu && (
              <>
                <div
                  className="fixed inset-0 z-40 bg-transparent"
                  onClick={() => setShowRoleMenu(false)}
                />
                <div className="absolute right-0 mt-2 w-64 bg-surface rounded-2xl shadow-paper-lg border border-ink/15 p-2 z-50">
                  <div className="px-3 py-2 border-b border-ink/10 text-xs">
                    <div className="text-muted font-medium">Demo Session:</div>
                    <div className="font-bold text-ink truncate">{user?.full_name}</div>
                    <div className="text-[11px] text-muted truncate">{user?.phone || user?.email}</div>
                  </div>
                  <div className="py-1">
                    <div className="px-3 py-1 text-[11px] font-bold text-muted uppercase">Switch Demo Role</div>
                    {roles.map((r) => (
                      <button
                        key={r.role}
                        type="button"
                        onClick={async () => {
                          await quickSwitchRole(r.role);
                          setShowRoleMenu(false);
                        }}
                        className={`w-full text-left px-3 py-2 rounded-xl text-xs flex flex-col transition-colors ${
                          user?.role === r.role ? 'bg-orange/15 text-orange-deep font-bold' : 'hover:bg-chalk text-ink'
                        }`}
                      >
                        <span>{r.name}</span>
                        <span className="text-[10px] text-muted font-normal">{r.desc}</span>
                      </button>
                    ))}
                    <div className="border-t border-ink/10 mt-1 pt-1">
                      <button
                        type="button"
                        onClick={() => {
                          setShowRoleMenu(false);
                          logout();
                          navigate('/');
                        }}
                        className="w-full min-h-[44px] text-left px-3 py-2 rounded-xl text-xs font-bold text-verdict-reject hover:bg-verdict-rejectBg transition-colors flex items-center space-x-2"
                      >
                        <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>{t('nav.logout')}</span>
                      </button>
                    </div>
                  </div>
                </div>
              </>
            )}
          </div>

          <button
            type="button"
            onClick={() => navigate('/settings')}
            aria-label={t('nav.settings')}
            title={t('nav.settings')}
            className="min-w-[44px] min-h-[44px] p-2 rounded-xl text-ink hover:bg-chalk border border-ink/10 flex items-center justify-center transition-colors"
          >
            <Activity className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    </header>
  );
}
