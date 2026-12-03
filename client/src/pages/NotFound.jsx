// Page 404 : toute URL qui ne correspond à aucune route
import { Link } from 'react-router-dom';
import { useLang } from '../i18n/LangContext.jsx';
import { usePageTitle } from '../hooks/usePageTitle.js';

export default function NotFound() {
  const { t } = useLang();
  usePageTitle('notfound.title');
  return (
    <div className="container notfound">
      <p className="big">404</p>
      <h1>{t('notfound.title')}</h1>
      <p className="muted">{t('notfound.text')}</p>
      <p><Link className="btn" to="/">{t('notfound.back')}</Link></p>
    </div>
  );
}
