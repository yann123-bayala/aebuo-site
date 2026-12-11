// Messages d'état réutilisables : chargement, erreur, liste vide.
import { useLang } from '../i18n/LangContext.jsx';

export function Loading() {
  const { t } = useLang();
  return <p className="muted">{t('common.loading')}</p>;
}

export function ErrorMessage() {
  const { t } = useLang();
  return <p className="empty">{t('common.error')}</p>;
}

export function Empty({ messageKey }) {
  const { t } = useLang();
  return <p className="empty">{t(messageKey)}</p>;
}
