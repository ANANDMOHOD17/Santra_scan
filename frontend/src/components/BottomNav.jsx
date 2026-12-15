import React, { useState, useEffect } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { useLanguage } from '../context/LanguageContext';
import { getDemoReviewQueue } from '../lib/demoStore';
import {
  Home,
  ScanLine,
  Clock,
  ClipboardList,
  BookOpen,
  BarChart3,
} from 'lucide-react';

export default function BottomNav() {
  const { t } = useLanguage();
  const location = useLocation();
  const [pendingCount, setPendingCount] = useState(() => getDemoReviewQueue().length);

  useEffect(() => {
    setPendingCount(getDemoReviewQueue().length);
  }, [location.pathname]);

  const navItems = [
    { to: '/', label: t('nav.dashboard'), icon: Home },
    { to: '/history', label: t('nav.history'), icon: Clock },
    { to: '/scan', label: t('nav.scan'), icon: ScanLine, isPrimary: true },
    { to: '/reviews', label: t('nav.reviews'), icon: ClipboardList, badge: pendingCount },
    { to: '/orange-book', label: t('nav.orange_book'), icon: BookOpen },
    { to: '/analytics', label: t('nav.analytics'), icon: BarChart3 },
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-40 p-2 sm:p-3 pointer-events-none no-print" aria-label="Bottom navigation">
      <div className="max-w-xl mx-auto pointer-events-auto liquid-glass rounded-3xl p-1.5 shadow-glass border border-ink/15 flex items-center justify-around">
        {navItems.map((item) => {
          const Icon = item.icon;
          if (item.isPrimary) {
            return (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  `relative -top-3 min-w-[56px] min-h-[56px] w-14 h-14 rounded-2xl flex flex-col items-center justify-center transition-colors shadow-paper-lg ${
                    isActive
                      ? 'bg-orange-deep text-white'
                      : 'bg-leaf text-white hover:bg-leaf-forest'
                  }`
                }
              >
                <Icon className="w-6 h-6" aria-hidden="true" />
                <span className="text-[9px] font-bold mt-0.5 tracking-tight uppercase">Scan</span>
              </NavLink>
            );
          }

          return (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                `relative min-w-[48px] min-h-[48px] flex flex-col items-center justify-center py-1 px-2.5 rounded-2xl transition-colors ${
                  isActive
                    ? 'text-orange-deep font-bold bg-surface shadow-sm'
                    : 'text-ink/80 hover:text-ink hover:bg-surface/60'
                }`
              }
            >
              <div className="relative">
                <Icon className="w-5 h-5" aria-hidden="true" />
                {item.badge > 0 && (
                  <span className="absolute -top-1.5 -right-2 bg-verdict-reject text-white text-[10px] font-bold w-4 h-4 rounded-full flex items-center justify-center">
                    {item.badge}
                  </span>
                )}
              </div>
              <span className="text-[10px] mt-1 font-medium tracking-tight whitespace-nowrap">
                {item.label}
              </span>
            </NavLink>
          );
        })}
      </div>
    </nav>
  );
}
