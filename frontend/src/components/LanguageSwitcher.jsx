import React from 'react';
import { useLanguage } from '../context/LanguageContext';
import { Globe } from 'lucide-react';

export default function LanguageSwitcher({ compact = false }) {
  const { lang, setLang } = useLanguage();

  const options = [
    { code: 'mr', label: 'मराठी', aria: 'Switch to Marathi' },
    { code: 'hi', label: 'हिन्दी', aria: 'Switch to Hindi' },
    { code: 'en', label: 'English', aria: 'Switch to English' }
  ];

  return (
    <div
      className="inline-flex items-center bg-chalk p-1 rounded-xl border border-ink/10"
      role="group"
      aria-label="Language selector"
    >
      {!compact && <Globe className="w-4 h-4 text-muted ml-1.5 mr-1" aria-hidden="true" />}
      {options.map((opt) => {
        const isActive = lang === opt.code;
        return (
          <button
            key={opt.code}
            type="button"
            onClick={() => setLang(opt.code)}
            aria-label={opt.aria}
            aria-pressed={isActive}
            className={`min-h-[36px] px-2.5 py-1 text-xs sm:text-sm font-medium rounded-lg transition-colors ${
              isActive
                ? 'bg-leaf text-white shadow-sm font-semibold'
                : 'text-ink hover:bg-surface'
            }`}
          >
            {opt.label}
          </button>
        );
      })}
    </div>
  );
}
