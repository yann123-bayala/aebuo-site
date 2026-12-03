// En-tête : logo, liens de navigation, bouton Adhérer et choix de langue.
import { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { useLang } from '../i18n/LangContext.jsx';

const LINKS = [
  { to: '/', key: 'nav.home', end: true },
  { to: '/evenements', key: 'nav.events' },
  { to: '/bureau', key: 'nav.team' },
  { to: '/galerie', key: 'nav.gallery' }
];

export default function Header() {
  const { t, lang, toggleLang } = useLang();
  const [menuOpen, setMenuOpen] = useState(false);
  const closeMenu = () => setMenuOpen(false);

  return (
    <header id="site-header">
      <div className="container header-inner">
        <Link className="brand" to="/" onClick={closeMenu} aria-label="AEBUO — accueil">
          <img className="brand-logo" src="/img/logo.png" alt="" width="48" height="48" />
          <span className="brand-text">
            <strong>AEBUO · uOttawa</strong>
            <small>{t('brand.sub')}</small>
          </span>
        </Link>

        <button
          className="menu-toggle"
          type="button"
          aria-expanded={menuOpen}
          aria-controls="main-nav"
          onClick={() => setMenuOpen((open) => !open)}
        >
          <span className="sr-only">{t('nav.menu')}</span>
          <span className="bars" aria-hidden="true" />
        </button>

        <nav id="main-nav" className={`main-nav${menuOpen ? ' open' : ''}`}>
          <ul>
            {LINKS.map((link) => (
              <li key={link.to}>
                <NavLink to={link.to} end={link.end} onClick={closeMenu}>
                  {t(link.key)}
                </NavLink>
              </li>
            ))}
            <li>
              <NavLink className="btn btn-small" to="/adhesion" onClick={closeMenu}>
                {t('nav.join')}
              </NavLink>
            </li>
            <li>
              <button
                className="lang-btn"
                type="button"
                onClick={toggleLang}
                aria-label="Changer de langue / Switch language"
              >
                <span className={lang === 'fr' ? 'active' : ''}>FR</span>
                <span className={lang === 'en' ? 'active' : ''}>EN</span>
              </button>
            </li>
          </ul>
        </nav>
      </div>
    </header>
  );
}
