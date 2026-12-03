// Langue partagée par toutes les pages (FR / EN).
// - useState garde la langue choisie
// - useEffect la sauvegarde et met à jour <html lang="...">
// - Le Context évite de passer la langue en props à chaque composant
import { createContext, useContext, useEffect, useState } from 'react';
import { DICT } from './translations.js';

const LangContext = createContext(null);

function savedLang() {
  try {
    const value = localStorage.getItem('lang');
    if (value === 'fr' || value === 'en') return value;
  } catch {
    /* stockage indisponible : on garde le français */
  }
  return 'fr';
}

export function LangProvider({ children }) {
  const [lang, setLang] = useState(savedLang);

  useEffect(() => {
    document.documentElement.lang = lang;
    try {
      localStorage.setItem('lang', lang);
    } catch {
      /* ignore */
    }
  }, [lang]);

  // t('nav.home') → texte traduit
  const t = (key) => DICT[lang][key] ?? DICT.fr[key] ?? key;

  // pick(evenement, 'title') → evenement.title_fr ou evenement.title_en
  const pick = (obj, field) => obj[`${field}_${lang}`] || obj[`${field}_fr`] || '';

  const toggleLang = () => setLang((current) => (current === 'fr' ? 'en' : 'fr'));

  return (
    <LangContext.Provider value={{ lang, t, pick, toggleLang }}>
      {children}
    </LangContext.Provider>
  );
}

// Hook pratique : const { t } = useLang();
export function useLang() {
  const ctx = useContext(LangContext);
  if (!ctx) throw new Error('useLang doit être utilisé dans <LangProvider>');
  return ctx;
}
