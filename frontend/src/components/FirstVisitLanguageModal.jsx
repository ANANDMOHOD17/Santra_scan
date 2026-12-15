import React from 'react';
import { Globe, ArrowRight } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import Modal from './ui/Modal';

export default function FirstVisitLanguageModal({ isOpen }) {
  const { setLang, t } = useLanguage();

  const choices = [
    {
      code: 'mr',
      native: 'मराठी',
      sub: 'विदर्भ संत्रा उत्पादक व रोपवाटिकेसाठी',
    },
    {
      code: 'hi',
      native: 'हिन्दी',
      sub: 'नागपुर संतरा नर्सरी एवं बागवानी के लिए',
    },
    {
      code: 'en',
      native: 'English',
      sub: 'For nursery inspectors, officers & buyers',
    },
  ];

  return (
    <Modal isOpen={isOpen} title={t('language_chooser.title')} maxWidth="max-w-md">
      <div className="text-center space-y-2 mb-6">
        <div className="w-12 h-12 rounded-2xl bg-leaf/15 text-leaf mx-auto flex items-center justify-center">
          <Globe className="w-6 h-6" aria-hidden="true" />
        </div>
        <h2 className="font-serif text-xl sm:text-2xl font-bold text-ink">
          {t('language_chooser.title')}
        </h2>
        <p className="text-xs text-muted">
          {t('language_chooser.subtitle')}
        </p>
      </div>

      <div className="space-y-3">
        {choices.map((item) => (
          <button
            key={item.code}
            type="button"
            onClick={() => setLang(item.code)}
            className="w-full min-h-[56px] p-4 rounded-2xl bg-chalk/70 hover:bg-leaf hover:text-white border border-ink/15 text-left transition-colors flex items-center justify-between group"
          >
            <div>
              <div className="font-serif font-bold text-base">{item.native}</div>
              <div className="text-xs opacity-80">{item.sub}</div>
            </div>
            <ArrowRight className="w-5 h-5 opacity-70 group-hover:translate-x-1 transition-transform" aria-hidden="true" />
          </button>
        ))}
      </div>
    </Modal>
  );
}
