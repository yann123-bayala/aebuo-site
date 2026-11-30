// =====================================================================
// Espace bureau : gestion des demandes, événements, membres,
// photos et réglages. Toutes les données passent par l'API /api.
// =====================================================================

const STATUS_LABEL = { en_attente: 'En attente', acceptee: 'Acceptée', refusee: 'Refusée' };
const CAT_LABEL = { culturel: 'Culturel', academique: 'Académique', social: 'Social', sportif: 'Sportif' };
const ALBUM_LABEL = { evenements: 'Événements', culture: 'Culture', bureau: 'Bureau' };

const store = { apps: [], events: [], members: [], photos: [], appFilter: '', adhSearch: '' };

// ---------- Outils ----------
function esc(value) {
  return String(value ?? '').replace(/[&<>"']/g, (c) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[c]));
}

async function api(url, options = {}) {
  const res = await fetch(url, { credentials: 'same-origin', ...options });
  if (res.status === 401) {
    location.replace('/admin/login');
    throw new Error('Session expirée');
  }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || `Erreur ${res.status}`);
  return data;
}

function sendJSON(url, method, body) {
  return api(url, { method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
}

let toastTimer;
function toast(msg, isError = false) {
  const el = document.getElementById('toast');
  el.textContent = msg;
  el.classList.toggle('error', isError);
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), 3000);
}

function fmtDate(d) {
  if (!d) return '';
  const [y, m, day] = d.slice(0, 10).split('-').map(Number);
  return new Date(y, m - 1, day).toLocaleDateString('fr-CA', { day: 'numeric', month: 'short', year: 'numeric' });
}

function today() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

// ---------- Onglets ----------
function showTab(name) {
  document.querySelectorAll('[data-tab]').forEach((b) => b.setAttribute('aria-selected', String(b.dataset.tab === name)));
  document.querySelectorAll('[data-panel]').forEach((p) => { p.hidden = p.dataset.panel !== name; });
  history.replaceState(null, '', '#' + name);
}

// ---------- Tableau de bord ----------
function renderDashboard() {
  const pending = store.apps.filter((a) => a.status === 'en_attente').length;
  document.getElementById('stat-pending').textContent = pending;
  document.getElementById('stat-adherents').textContent = store.apps.filter((a) => a.status === 'acceptee').length;
  document.getElementById('stat-upcoming').textContent = store.events.filter((e) => e.event_date >= today()).length;
  document.getElementById('stat-members').textContent = store.members.length;
  document.getElementById('stat-photos').textContent = store.photos.length;

  const badge = document.getElementById('badge-pending');
  badge.textContent = pending;
  badge.hidden = pending === 0;

  const recent = store.apps.slice(0, 5);
  document.getElementById('dash-apps').innerHTML = recent.length
    ? `<thead><tr><th>Nom</th><th>Courriel</th><th>Reçue le</th><th>Statut</th></tr></thead><tbody>
      ${recent.map((a) => `<tr><td>${esc(a.first_name)} ${esc(a.last_name)}</td><td>${esc(a.email)}</td>
        <td>${fmtDate(a.created_at)}</td><td><span class="status status-${a.status}">${STATUS_LABEL[a.status]}</span></td></tr>`).join('')}
      </tbody>`
    : '<tbody><tr><td class="muted">Aucune demande pour le moment.</td></tr></tbody>';
}

// ---------- Demandes ----------
async function loadApps() {
  store.apps = await api('/api/applications');
  renderApps();
  renderAdherents();
  renderDashboard();
}

function renderApps() {
  const list = store.apps.filter((a) => !store.appFilter || a.status === store.appFilter);
  const table = document.getElementById('apps-table');
  if (!list.length) {
    table.innerHTML = '<tbody><tr><td class="muted">Aucune demande.</td></tr></tbody>';
    return;
  }
  table.innerHTML = `<thead><tr><th>Nom</th><th>Courriel</th><th>N° étudiant</th><th>Programme</th><th>Message</th><th>Reçue</th><th>Statut</th><th></th></tr></thead>
    <tbody>${list.map((a) => `
      <tr>
        <td>${esc(a.first_name)} ${esc(a.last_name)}</td>
        <td><a href="mailto:${esc(a.email)}">${esc(a.email)}</a></td>
        <td>${esc(a.student_number || '—')}</td>
        <td>${esc(a.program || '—')}</td>
        <td>${esc(a.message || '')}</td>
        <td>${fmtDate(a.created_at)}</td>
        <td><span class="status status-${a.status}">${STATUS_LABEL[a.status]}</span></td>
        <td class="actions">
          ${a.status !== 'acceptee' ? `<button class="link-btn" data-app="${a.id}" data-status="acceptee">Accepter</button>` : ''}
          ${a.status !== 'refusee' ? `<button class="link-btn danger" data-app="${a.id}" data-status="refusee">Refuser</button>` : ''}
          <button class="link-btn danger" data-app-del="${a.id}">Supprimer</button>
        </td>
      </tr>`).join('')}</tbody>`;
}

function exportCSV(list = store.apps, prefix = 'demandes') {
  const rows = [['Prénom', 'Nom', 'Courriel', 'Numéro étudiant', 'Programme', 'Statut', 'Reçue le']];
  list.forEach((a) => rows.push([a.first_name, a.last_name, a.email, a.student_number || '',
    a.program || '', STATUS_LABEL[a.status], (a.created_at || '').slice(0, 10)]));
  // Le préfixe "\t" garde les zéros au début des numéros étudiants dans Excel
  const csv = rows.map((r) => r.map((v, i) => {
    const s = (i === 3 && v ? '\t' : '') + String(v);
    return `"${s.replace(/"/g, '""')}"`;
  }).join(',')).join('\r\n');
  const blob = new Blob(['﻿' + csv], { type: 'text/csv;charset=utf-8' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = `${prefix}-aebuo-${today()}.csv`;
  a.click();
  URL.revokeObjectURL(a.href);
}

// ---------- Adhérents (demandes acceptées) ----------
function adherentsList() {
  const q = store.adhSearch.trim().toLowerCase();
  return store.apps
    .filter((a) => a.status === 'acceptee')
    .filter((a) => !q || [a.first_name, a.last_name, a.email, a.program, a.student_number]
      .some((v) => (v || '').toLowerCase().includes(q)))
    .sort((a, b) => a.last_name.localeCompare(b.last_name, 'fr'));
}

function renderAdherents() {
  const list = adherentsList();
  const total = store.apps.filter((a) => a.status === 'acceptee').length;
  document.getElementById('adh-count').textContent =
    `${total} adhérent${total > 1 ? 's' : ''}` + (list.length !== total ? ` · ${list.length} affiché${list.length > 1 ? 's' : ''}` : '');
  const table = document.getElementById('adherents-table');
  if (!list.length) {
    table.innerHTML = `<tbody><tr><td class="muted">${total ? 'Aucun résultat.' : 'Aucun adhérent pour le moment. Acceptez des demandes dans l’onglet « Demandes ».'}</td></tr></tbody>`;
    return;
  }
  table.innerHTML = `<thead><tr><th>Nom</th><th>Courriel</th><th>N° étudiant</th><th>Programme</th><th>Inscrit le</th><th>Accepté par</th></tr></thead>
    <tbody>${list.map((a) => `
      <tr>
        <td>${esc(a.last_name.toUpperCase())} ${esc(a.first_name)}</td>
        <td><a href="mailto:${esc(a.email)}">${esc(a.email)}</a></td>
        <td>${esc(a.student_number || '—')}</td>
        <td>${esc(a.program || '—')}</td>
        <td>${fmtDate(a.created_at)}</td>
        <td>${esc(a.reviewer_email || '—')}</td>
      </tr>`).join('')}</tbody>`;
}

// ---------- Événements ----------
async function loadEvents() {
  store.events = await api('/api/events');
  renderEvents();
  renderEventOptions();
  renderDashboard();
}

function renderEvents() {
  const table = document.getElementById('events-table');
  if (!store.events.length) {
    table.innerHTML = '<tbody><tr><td class="muted">Aucun événement.</td></tr></tbody>';
    return;
  }
  table.innerHTML = `<thead><tr><th>Date</th><th>Titre</th><th>Catégorie</th><th>Lieu</th><th></th></tr></thead>
    <tbody>${store.events.map((e) => `
      <tr>
        <td>${fmtDate(e.event_date)}${e.event_time ? ' · ' + esc(e.event_time.slice(0, 5)) : ''}${e.event_date < today() ? ' <span class="muted">(passé)</span>' : ''}</td>
        <td>${esc(e.title_fr)}<br><span class="muted">${esc(e.title_en)}</span></td>
        <td>${CAT_LABEL[e.category]}</td>
        <td>${esc(e.location || '—')}</td>
        <td class="actions">
          <button class="link-btn" data-ev-edit="${e.id}">Modifier</button>
          <button class="link-btn danger" data-ev-del="${e.id}">Supprimer</button>
        </td>
      </tr>`).join('')}</tbody>`;
}

function renderEventOptions() {
  const select = document.getElementById('p-event');
  select.innerHTML = '<option value="">—</option>' +
    store.events.map((e) => `<option value="${e.id}">${esc(e.title_fr)} (${fmtDate(e.event_date)})</option>`).join('');
}

function resetEventForm() {
  const form = document.getElementById('event-form');
  form.reset();
  form.elements.id.value = '';
  document.getElementById('event-form-title').textContent = 'Nouvel événement';
  document.getElementById('event-cancel').hidden = true;
}

function editEvent(id) {
  const ev = store.events.find((e) => e.id === id);
  if (!ev) return;
  const form = document.getElementById('event-form');
  ['id', 'title_fr', 'title_en', 'event_date', 'category', 'location', 'description_fr', 'description_en']
    .forEach((k) => { form.elements[k].value = ev[k] ?? ''; });
  form.elements.event_time.value = ev.event_time ? ev.event_time.slice(0, 5) : '';
  document.getElementById('event-form-title').textContent = 'Modifier l\'événement';
  document.getElementById('event-cancel').hidden = false;
  form.scrollIntoView({ behavior: 'smooth' });
  form.elements.title_fr.focus();
}

// ---------- Membres ----------
async function loadMembers() {
  store.members = await api('/api/members/admin');
  renderMembers();
  renderDashboard();
}

function renderMembers() {
  const table = document.getElementById('members-table');
  if (!store.members.length) {
    table.innerHTML = '<tbody><tr><td class="muted">Aucun membre.</td></tr></tbody>';
    return;
  }
  table.innerHTML = `<thead><tr><th>Photo</th><th>Nom</th><th>Rôle</th><th>N° étudiant</th><th>Ordre</th><th></th></tr></thead>
    <tbody>${store.members.map((m) => `
      <tr>
        <td>${m.photo ? `<img class="thumb" src="/uploads/${esc(m.photo)}" alt="">` : '<span class="muted">—</span>'}</td>
        <td>${esc(m.name)}</td>
        <td>${esc(m.role_fr)}<br><span class="muted">${esc(m.role_en)}</span></td>
        <td>${esc(m.student_number || '—')}</td>
        <td>${m.display_order}</td>
        <td class="actions">
          <button class="link-btn" data-m-edit="${m.id}">Modifier</button>
          <button class="link-btn danger" data-m-del="${m.id}">Supprimer</button>
        </td>
      </tr>`).join('')}</tbody>`;
}

function resetMemberForm() {
  const form = document.getElementById('member-form');
  form.reset();
  form.elements.id.value = '';
  document.getElementById('member-form-title').textContent = 'Nouveau membre';
  document.getElementById('member-cancel').hidden = true;
}

function editMember(id) {
  const m = store.members.find((x) => x.id === id);
  if (!m) return;
  const form = document.getElementById('member-form');
  ['id', 'name', 'student_number', 'role_fr', 'role_en', 'display_order']
    .forEach((k) => { form.elements[k].value = m[k] ?? ''; });
  document.getElementById('member-form-title').textContent = 'Modifier le membre';
  document.getElementById('member-cancel').hidden = false;
  form.scrollIntoView({ behavior: 'smooth' });
  form.elements.name.focus();
}

// ---------- Photos ----------
async function loadPhotos() {
  store.photos = await api('/api/photos');
  renderPhotos();
  renderDashboard();
}

function renderPhotos() {
  const grid = document.getElementById('photos-grid');
  grid.innerHTML = store.photos.length
    ? store.photos.map((p) => `
      <figure>
        <img src="/uploads/${esc(p.file)}" alt="${esc(p.caption || '')}" loading="lazy">
        <figcaption>
          <span>${ALBUM_LABEL[p.album]}${p.caption ? ' · ' + esc(p.caption) : ''}</span>
          <button class="link-btn danger" data-p-del="${p.id}" aria-label="Supprimer la photo">✕</button>
        </figcaption>
      </figure>`).join('')
    : '<p class="muted">Aucune photo.</p>';
}

// ---------- Réglages ----------
async function loadSettings() {
  const s = await api('/api/settings');
  const form = document.getElementById('settings-form');
  Object.entries(s).forEach(([k, v]) => { if (form.elements[k]) form.elements[k].value = v; });
}

// ---------- Démarrage ----------
document.addEventListener('DOMContentLoaded', async () => {
  // Vérifie la session
  try {
    const me = await api('/api/auth/me');
    document.getElementById('who').textContent = me.email;
  } catch (e) {
    return;
  }

  document.querySelectorAll('[data-tab]').forEach((b) => b.addEventListener('click', () => showTab(b.dataset.tab)));
  const initial = location.hash.slice(1);
  if (document.querySelector(`[data-panel="${initial}"]`)) showTab(initial);

  document.getElementById('logout').addEventListener('click', async () => {
    await fetch('/api/auth/logout', { method: 'POST', credentials: 'same-origin' });
    location.replace('/admin/login');
  });

  // Demandes
  document.getElementById('app-filter').addEventListener('click', (e) => {
    const btn = e.target.closest('[data-status]');
    if (!btn) return;
    store.appFilter = btn.dataset.status;
    document.querySelectorAll('#app-filter [data-status]').forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
    renderApps();
  });
  document.getElementById('apps-table').addEventListener('click', async (e) => {
    const st = e.target.closest('[data-app]');
    const del = e.target.closest('[data-app-del]');
    try {
      if (st) {
        await sendJSON(`/api/applications/${st.dataset.app}`, 'PATCH', { status: st.dataset.status });
        toast(`Demande ${STATUS_LABEL[st.dataset.status].toLowerCase()}`);
        await loadApps();
      } else if (del && confirm('Supprimer définitivement cette demande ?')) {
        await api(`/api/applications/${del.dataset.appDel}`, { method: 'DELETE' });
        toast('Demande supprimée');
        await loadApps();
      }
    } catch (ex) { toast(ex.message, true); }
  });
  document.getElementById('export-csv').addEventListener('click', () => exportCSV());

  // Adhérents
  document.getElementById('adh-search').addEventListener('input', (e) => {
    store.adhSearch = e.target.value;
    renderAdherents();
  });
  document.getElementById('export-adherents').addEventListener('click', () => exportCSV(adherentsList(), 'adherents'));

  // Événements
  const eventForm = document.getElementById('event-form');
  eventForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const body = Object.fromEntries(new FormData(eventForm).entries());
    const id = body.id;
    delete body.id;
    try {
      await sendJSON(id ? `/api/events/${id}` : '/api/events', id ? 'PUT' : 'POST', body);
      toast(id ? 'Événement modifié' : 'Événement ajouté');
      resetEventForm();
      await loadEvents();
    } catch (ex) { toast(ex.message, true); }
  });
  eventForm.addEventListener('reset', () => setTimeout(resetEventForm));
  document.getElementById('events-table').addEventListener('click', async (e) => {
    const edit = e.target.closest('[data-ev-edit]');
    const del = e.target.closest('[data-ev-del]');
    if (edit) editEvent(Number(edit.dataset.evEdit));
    if (del && confirm('Supprimer cet événement ?')) {
      try {
        await api(`/api/events/${del.dataset.evDel}`, { method: 'DELETE' });
        toast('Événement supprimé');
        await loadEvents();
      } catch (ex) { toast(ex.message, true); }
    }
  });

  // Membres
  const memberForm = document.getElementById('member-form');
  memberForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const fd = new FormData(memberForm);
    const id = fd.get('id');
    fd.delete('id');
    if (!fd.get('photo') || !fd.get('photo').size) fd.delete('photo');
    try {
      await api(id ? `/api/members/${id}` : '/api/members', { method: id ? 'PUT' : 'POST', body: fd });
      toast(id ? 'Membre modifié' : 'Membre ajouté');
      resetMemberForm();
      await loadMembers();
    } catch (ex) { toast(ex.message, true); }
  });
  memberForm.addEventListener('reset', () => setTimeout(resetMemberForm));
  document.getElementById('members-table').addEventListener('click', async (e) => {
    const edit = e.target.closest('[data-m-edit]');
    const del = e.target.closest('[data-m-del]');
    if (edit) editMember(Number(edit.dataset.mEdit));
    if (del && confirm('Retirer ce membre du bureau ?')) {
      try {
        await api(`/api/members/${del.dataset.mDel}`, { method: 'DELETE' });
        toast('Membre retiré');
        await loadMembers();
      } catch (ex) { toast(ex.message, true); }
    }
  });

  // Photos
  const photoForm = document.getElementById('photo-form');
  photoForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const btn = photoForm.querySelector('button');
    btn.disabled = true;
    try {
      await api('/api/photos', { method: 'POST', body: new FormData(photoForm) });
      toast('Photo ajoutée');
      photoForm.reset();
      await loadPhotos();
    } catch (ex) { toast(ex.message, true); } finally { btn.disabled = false; }
  });
  document.getElementById('photos-grid').addEventListener('click', async (e) => {
    const del = e.target.closest('[data-p-del]');
    if (del && confirm('Supprimer cette photo ?')) {
      try {
        await api(`/api/photos/${del.dataset.pDel}`, { method: 'DELETE' });
        toast('Photo supprimée');
        await loadPhotos();
      } catch (ex) { toast(ex.message, true); }
    }
  });

  // Réglages
  document.getElementById('settings-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    try {
      await sendJSON('/api/settings', 'PUT', Object.fromEntries(new FormData(e.target).entries()));
      toast('Réglages enregistrés');
    } catch (ex) { toast(ex.message, true); }
  });
  document.getElementById('password-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    try {
      await sendJSON('/api/auth/password', 'PUT', Object.fromEntries(new FormData(e.target).entries()));
      toast('Mot de passe mis à jour');
      e.target.reset();
    } catch (ex) { toast(ex.message, true); }
  });

  // Chargement initial
  try {
    await Promise.all([loadApps(), loadEvents(), loadMembers(), loadPhotos(), loadSettings()]);
  } catch (ex) {
    toast(ex.message, true);
  }
});
