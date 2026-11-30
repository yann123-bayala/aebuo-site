// Page d'accueil : textes "À propos" + 3 prochains événements
let upcomingEvents = null;
let siteSettings = null;

function renderHome() {
  if (siteSettings) {
    document.getElementById('about-text').textContent = pick(siteSettings, 'about');
    document.getElementById('mission-text').textContent = pick(siteSettings, 'mission');
  }
  const box = document.getElementById('upcoming');
  if (upcomingEvents === null) {
    box.innerHTML = `<p class="muted">${esc(t('common.loading'))}</p>`;
  } else if (upcomingEvents === 'error') {
    box.innerHTML = `<p class="empty">${esc(t('common.error'))}</p>`;
  } else if (!upcomingEvents.length) {
    box.innerHTML = `<p class="empty">${esc(t('events.none'))}</p>`;
  } else {
    box.innerHTML = upcomingEvents.slice(0, 3).map(eventCard).join('');
  }
}

document.addEventListener('DOMContentLoaded', async () => {
  renderHome();
  getSettings().then((s) => { siteSettings = s; renderHome(); }).catch(() => {});
  try {
    upcomingEvents = await api('/api/events?when=upcoming');
  } catch (e) {
    upcomingEvents = 'error';
  }
  renderHome();
});

document.addEventListener('langchange', renderHome);
