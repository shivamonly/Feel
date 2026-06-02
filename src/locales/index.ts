import en from './en';
import hi from './hi';
import es from './es';
import fr from './fr';
import de from './de';
import pt from './pt';
import ja from './ja';
import ar from './ar';
import zh from './zh';

const locales: Record<string, Record<string, string>> = {
  en, hi, es, fr, de, pt, ja, ar, zh,
  // All other language codes fall back to English via the lookup function
};

export function t(key: string, lang: string): string {
  const translations = locales[lang];
  if (translations && translations[key]) return translations[key];
  // fallback to English
  return locales['en']?.[key] ?? key;
}

export default locales;
