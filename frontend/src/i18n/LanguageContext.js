import React, { createContext, useState, useContext, useEffect } from 'react';
import { translations } from './translations';

const LanguageContext = createContext();

export const useLanguage = () => {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
};

export const LanguageProvider = ({ children }) => {
  const [language, setLanguage] = useState('en');

  useEffect(() => {
    // Restore saved language preference after hydration to avoid SSR mismatches
    try {
      const saved = window.localStorage.getItem('garagefy_language');
      if (saved && translations[saved] && saved !== 'en') {
        setLanguage(saved);
      }
    } catch (_err) {
      // Ignore storage access errors
    }
  }, []);

  useEffect(() => {
    // Sync html lang attribute
    document.documentElement.lang = language || 'en';
  }, [language]);

  const t = (key) => {
    return translations[language]?.[key] || translations['en'][key] || key;
  };

  const changeLanguage = (lang) => {
    if (translations[lang]) {
      setLanguage(lang);
      try {
        window.localStorage.setItem('garagefy_language', lang);
      } catch (_err) {
        // Ignore storage access errors
      }
    }
  };

  return (
    <LanguageContext.Provider value={{ language, changeLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
};
