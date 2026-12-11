// Pied de page : coordonnées et réseaux sociaux venant de l'API (/api/settings).
import { useLang } from '../i18n/LangContext.jsx';
import { useSettings } from '../hooks/useSettings.js';

export default function Footer() {
  const { t } = useLang();
  const settings = useSettings();

  return (
    <footer id="site-footer">
      <div className="flag-band" aria-hidden="true" />
      <div className="container footer-inner">
        <div>
          <p className="footer-brand">
            <img src="/img/logo.png" alt="Logo AEBUO" width="64" height="64" />
            <strong>AEBUO · UOBSA</strong>
          </p>
          <p className="muted">{t('footer.rights')}</p>
        </div>

        <div>
          <h4>{t('footer.contact')}</h4>
          {settings.contact_email && (
            <p>
              <a href={`mailto:${settings.contact_email}`}>{settings.contact_email}</a>
            </p>
          )}
        </div>

        <div>
          <h4>{t('footer.follow')}</h4>
          <p className="social">
            {settings.instagram_url && (
              <a href={settings.instagram_url} target="_blank" rel="noopener noreferrer">Instagram</a>
            )}
            {settings.facebook_url && (
              <a href={settings.facebook_url} target="_blank" rel="noopener noreferrer">Facebook</a>
            )}
          </p>
          {/* L'espace admin reste une page HTML servie par Express */}
          <p><a className="muted" href="/admin/login">{t('footer.admin')}</a></p>
        </div>
      </div>
    </footer>
  );
}
