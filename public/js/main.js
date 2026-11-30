// =====================================================================
// Code commun à toutes les pages publiques :
// en-tête, pied de page, menu mobile, langue, petits outils.
// =====================================================================

const NAV = [
  { href: '/', key: 'nav.home' },
  { href: '/evenements', key: 'nav.events' },
  { href: '/bureau', key: 'nav.team' },
  { href: '/galerie', key: 'nav.gallery' }
];

// Échappe le texte avant de l'insérer dans du HTML
function esc(value) {
  return String(value ?? '').replace(/[&<>"']/g, (c) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[c]));
}

async function api(url, options = {}) {
  const res = await fetch(url, { credentials: 'same-origin', ...options });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = new Error(data.error || `Erreur ${res.status}`);
    err.data = data;
    err.status = res.status;
    throw err;
  }
  return data;
}

function formatDate(dateStr, timeStr) {
  const [y, m, d] = dateStr.split('-').map(Number);
  const date = new Date(y, m - 1, d);
  const locale = getLang() === 'en' ? 'en-CA' : 'fr-CA';
  let out = date.toLocaleDateString(locale, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
  if (timeStr) out += ` · ${timeStr.slice(0, 5).replace(':', getLang() === 'en' ? ':' : ' h ')}`;
  return out.charAt(0).toUpperCase() + out.slice(1);
}

function dateParts(dateStr) {
  const [y, m, d] = dateStr.split('-').map(Number);
  const date = new Date(y, m - 1, d);
  const locale = getLang() === 'en' ? 'en-CA' : 'fr-CA';
  return {
    day: d,
    month: date.toLocaleDateString(locale, { month: 'short' }).replace('.', '')
  };
}

// Carte d'événement réutilisée sur l'accueil et la page Événements
function eventCard(ev) {
  const p = dateParts(ev.event_date);
  return `
    <article class="event-card">
      <div class="event-date" aria-hidden="true">
        <span class="event-day">${p.day}</span>
        <span class="event-month">${esc(p.month)}</span>
      </div>
      <div class="event-body">
        <span class="tag tag-${esc(ev.category)}">${esc(t('cat.' + ev.category))}</span>
        <h3>${esc(pick(ev, 'title'))}</h3>
        <p class="event-meta">${esc(formatDate(ev.event_date, ev.event_time))}${ev.location ? ' · ' + esc(ev.location) : ''}</p>
        ${pick(ev, 'description') ? `<p>${esc(pick(ev, 'description'))}</p>` : ''}
      </div>
    </article>`;
}

function renderHeader() {
  const header = document.getElementById('site-header');
  if (!header) return;
  const here = location.pathname.replace(/\.html$/, '').replace(/\/index$/, '/') || '/';
  header.innerHTML = `
    <div class="container header-inner">
      <a class="brand" href="/" aria-label="AEBUO — accueil">
        <img class="brand-logo" src="/img/logo.png" alt="" width="48" height="48">
        <span class="brand-text"><strong>AEBUO · uOttawa</strong><small data-i18n="brand.sub"></small></span>
      </a>
      <button class="menu-toggle" aria-expanded="false" aria-controls="main-nav">
        <span class="sr-only" data-i18n="nav.menu"></span>
        <span class="bars" aria-hidden="true"></span>
      </button>
      <nav id="main-nav" class="main-nav">
        <ul>
          ${NAV.map((n) => `<li><a href="${n.href}" ${here === n.href ? 'aria-current="page"' : ''} data-i18n="${n.key}"></a></li>`).join('')}
          <li><a class="btn btn-small" href="/adhesion" ${here === '/adhesion' ? 'aria-current="page"' : ''} data-i18n="nav.join"></a></li>
          <li><button class="lang-btn" type="button" aria-label="Changer de langue / Switch language"><span data-lang="fr">FR</span><span data-lang="en">EN</span></button></li>
        </ul>
      </nav>
    </div>`;

  const toggle = header.querySelector('.menu-toggle');
  const nav = header.querySelector('.main-nav');
  toggle.addEventListener('click', () => {
    const open = nav.classList.toggle('open');
    toggle.setAttribute('aria-expanded', String(open));
  });
  header.querySelector('.lang-btn').addEventListener('click', () => {
    setLang(getLang() === 'fr' ? 'en' : 'fr');
  });
}

async function renderFooter() {
  const footer = document.getElementById('site-footer');
  if (!footer) return;
  footer.innerHTML = `
    <div class="flag-band" aria-hidden="true"></div>
    <div class="container footer-inner">
      <div>
        <p class="footer-brand"><img src="/img/logo.png" alt="Logo AEBUO" width="64" height="64"><strong>AEBUO · UOBSA</strong></p>
        <p class="muted" data-i18n="footer.rights"></p>
      </div>
      <div>
        <h4 data-i18n="footer.contact"></h4>
        <p><a id="footer-email" href="#"></a></p>
      </div>
      <div>
        <h4 data-i18n="footer.follow"></h4>
        <p class="social">
          <a id="footer-ig" href="#" target="_blank" rel="noopener">Instagram</a>
          <a id="footer-fb" href="#" target="_blank" rel="noopener">Facebook</a>
        </p>
        <p><a class="muted" href="/admin/login" data-i18n="footer.admin"></a></p>
      </div>
    </div>`;
  try {
    const s = await getSettings();
    const mail = footer.querySelector('#footer-email');
    if (s.contact_email) { mail.textContent = s.contact_email; mail.href = 'mailto:' + s.contact_email; }
    // Un réseau sans lien n'est pas affiché
    [['#footer-ig', s.instagram_url], ['#footer-fb', s.facebook_url]].forEach(([sel, url]) => {
      const a = footer.querySelector(sel);
      if (url) a.href = url; else a.remove();
    });
  } catch (e) { /* le pied de page reste utilisable sans réglages */ }
}

let settingsPromise = null;
function getSettings() {
  if (!settingsPromise) settingsPromise = api('/api/settings');
  return settingsPromise;
}

document.addEventListener('DOMContentLoaded', () => {
  renderHeader();
  renderFooter();
  applyTranslations();
});
