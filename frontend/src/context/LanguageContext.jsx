import React, { createContext, useContext, useState, useEffect } from 'react';
import en from '../i18n/en.json';
import hi from '../i18n/hi.json';
import mr from '../i18n/mr.json';

const translations = { en, hi, mr };

const LanguageContext = createContext();

export const LanguageProvider = ({ children }) => {
  const [lang, setLangState] = useState(() => {
    const saved = localStorage.getItem('santrascan_lang');
    return translations[saved] ? saved : 'mr';
  });

  const [hasChosenLanguage, setHasChosenLanguage] = useState(() => {
    return localStorage.getItem('santrascan_lang_chosen') === 'true';
  });

  useEffect(() => {
    localStorage.setItem('santrascan_lang', lang);
    document.documentElement.lang = lang;
  }, [lang]);

  const setLang = (nextLang) => {
    if (!translations[nextLang]) return;
    setLangState(nextLang);
    setHasChosenLanguage(true);
    localStorage.setItem('santrascan_lang_chosen', 'true');
  };

  // Nested translation helper: t('scan.title')
  const t = (path) => {
    const keys = path.split('.');
    let current = translations[lang] || translations.en;
    for (const key of keys) {
      if (current && current[key] !== undefined) {
        current = current[key];
      } else {
        let fallback = translations.en;
        for (const fbKey of keys) {
          if (fallback && fallback[fbKey] !== undefined) {
            fallback = fallback[fbKey];
          } else {
            return path;
          }
        }
        return fallback;
      }
    }
    return current;
  };

  // Text-to-speech helper (Web Speech API) with rate & state controls
  const speakText = (text, { rate = 0.95, onEnd } = {}) => {
    if (!('speechSynthesis' in window)) {
      return false;
    }
    window.speechSynthesis.cancel();

    const utterance = new SpeechSynthesisUtterance(text);
    if (lang === 'mr') {
      utterance.lang = 'mr-IN';
    } else if (lang === 'hi') {
      utterance.lang = 'hi-IN';
    } else {
      utterance.lang = 'en-IN';
    }
    utterance.rate = rate;
    if (onEnd) {
      utterance.onend = onEnd;
      utterance.onerror = onEnd;
    }
    window.speechSynthesis.speak(utterance);
    return true;
  };

  const stopSpeech = () => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
  };

  return (
    <LanguageContext.Provider
      value={{
        lang,
        setLang,
        hasChosenLanguage,
        t,
        speakText,
        stopSpeech,
      }}
    >
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => useContext(LanguageContext);
