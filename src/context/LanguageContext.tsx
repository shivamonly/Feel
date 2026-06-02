import React, { createContext, useContext, useState, useCallback, useEffect } from 'react';
import { t as translate } from '../locales';

interface LanguageContextType {
  lang: string;
  setLang: (code: string) => void;
  t: (key: string) => string;
}

const LanguageContext = createContext<LanguageContextType>({
  lang: 'en',
  setLang: () => {},
  t: (key: string) => key,
});

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLangState] = useState<string>(() => {
    return localStorage.getItem('feel_language') || 'en';
  });

  const setLang = useCallback((code: string) => {
    setLangState(code);
    localStorage.setItem('feel_language', code);
  }, []);

  const tFn = useCallback((key: string) => translate(key, lang), [lang]);

  useEffect(() => {
    const stored = localStorage.getItem('feel_language');
    if (stored && stored !== lang) {
      setLangState(stored);
    }
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <LanguageContext.Provider value={{ lang, setLang, t: tFn }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  return useContext(LanguageContext);
}
