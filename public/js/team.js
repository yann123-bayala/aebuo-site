// Page Le bureau : cartes des membres
let members = null;

function initials(name) {
  const words = name.split(/\s+/).filter(Boolean);
  const first = words[0] || '';
  const last = words.length > 1 ? words[words.length - 1] : '';
  return (first.charAt(0) + last.charAt(0)).toUpperCase();
}

function renderTeam() {
  const box = document.getElementById('team');
  if (members === null) {
    box.innerHTML = `<p class="muted">${esc(t('common.loading'))}</p>`;
    return;
  }
  if (members === 'error') {
    box.innerHTML = `<p class="empty">${esc(t('common.error'))}</p>`;
    return;
  }
  if (!members.length) {
    box.innerHTML = `<p class="empty">${esc(t('team.none'))}</p>`;
    return;
  }
  box.innerHTML = members.map((m) => `
    <article class="member">
      <div class="member-photo">
        ${m.photo
          ? `<img src="/uploads/${esc(m.photo)}" alt="${esc(m.name)}" loading="lazy">`
          : `<span class="member-initials" aria-hidden="true">${esc(initials(m.name))}</span>`}
      </div>
      <h3>${esc(m.name)}</h3>
      <p>${esc(pick(m, 'role'))}</p>
    </article>`).join('');
}

document.addEventListener('DOMContentLoaded', async () => {
  renderTeam();
  try {
    members = await api('/api/members');
  } catch (e) {
    members = 'error';
  }
  renderTeam();
});

document.addEventListener('langchange', renderTeam);
