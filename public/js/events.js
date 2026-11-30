// Page Événements : onglets À venir / Passés + filtre par catégorie
const state = { when: 'upcoming', cat: '', cache: {} };

async function loadEvents() {
  const box = document.getElementById('event-list');
  if (!state.cache[state.when]) {
    box.innerHTML = `<p class="muted">${esc(t('common.loading'))}</p>`;
    try {
      state.cache[state.when] = await api(`/api/events?when=${state.when}`);
    } catch (e) {
      box.innerHTML = `<p class="empty">${esc(t('common.error'))}</p>`;
      return;
    }
  }
  renderEvents();
}

function renderEvents() {
  const box = document.getElementById('event-list');
  const list = (state.cache[state.when] || []).filter((ev) => !state.cat || ev.category === state.cat);
  box.innerHTML = list.length
    ? list.map(eventCard).join('')
    : `<p class="empty">${esc(t('events.none'))}</p>`;
}

function setPressed(selector, active) {
  document.querySelectorAll(selector).forEach((b) => b.setAttribute('aria-pressed', String(b === active)));
}

document.addEventListener('DOMContentLoaded', () => {
  document.querySelectorAll('[data-when]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.when = btn.dataset.when;
      setPressed('[data-when]', btn);
      loadEvents();
    });
  });
  document.querySelectorAll('[data-cat]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.cat = btn.dataset.cat;
      setPressed('[data-cat]', btn);
      renderEvents();
    });
  });
  loadEvents();
});

document.addEventListener('langchange', renderEvents);
