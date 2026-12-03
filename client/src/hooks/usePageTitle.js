// Met à jour le titre de l'onglet du navigateur selon la page et la langue.
import { useEffect } from 'react';
import { useLang } from '../i18n/LangContext.jsx';

export function usePageTitle(key) {
  const { t, lang } = useLang();
  useEffect(() => {
    document.title = `${t(key)} · AEBUO uOttawa`;
  }, [key, lang]); // eslint-disable-line react-hooks/exhaustive-deps
}
