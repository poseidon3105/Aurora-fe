import { useState, useCallback } from 'react';
import { Language } from '../types';

export function useLanguage() {
  const [language, setLanguage] = useState<Language>(() => {
    return (localStorage.getItem('aurora_lang') as Language) || 'vi';
  });

  const toggleLanguage = useCallback(() => {
    setLanguage((prev) => {
      const next = prev === 'vi' ? 'en' : 'vi';
      localStorage.setItem('aurora_lang', next);
      return next;
    });
  }, []);

  return { language, setLanguage, toggleLanguage, isVi: language === 'vi' };
}
