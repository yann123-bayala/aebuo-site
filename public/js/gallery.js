// Page Galerie : filtre par album + agrandissement (lightbox)
let photos = null;
let album = '';
let lastFocus = null;

function caption(p) {
  return p.caption || (p.event_id ? pick(p, 'event_title') : '');
}

function renderGallery() {
  const box = document.getElementById('gallery');
  if (photos === null) { box.innerHTML = `<p class="muted">${esc(t('common.loading'))}</p>`; return; }
  if (photos === 'error') { box.innerHTML = `<p class="empty">${esc(t('common.error'))}</p>`; return; }
  const list = photos.filter((p) => !album || p.album === album);
  if (!list.length) {
    box.style.columns = 'auto';
    box.innerHTML = `<p class="empty">${esc(t('gallery.none'))}</p>`;
    return;
  }
  box.style.columns = '';
  box.innerHTML = list.map((p) => `
    <button class="gallery-item" type="button" data-src="/uploads/${esc(p.file)}" data-caption="${esc(caption(p))}">
      <figure style="margin:0">
        <img src="/uploads/${esc(p.file)}" alt="${esc(caption(p) || t('album.' + p.album))}" loading="lazy">
        ${caption(p) ? `<figcaption>${esc(caption(p))}</figcaption>` : ''}
      </figure>
    </button>`).join('');
}

function openLightbox(src, text) {
  const lb = document.getElementById('lightbox');
  lastFocus = document.activeElement;
  document.getElementById('lightbox-img').src = src;
  document.getElementById('lightbox-img').alt = text;
  document.getElementById('lightbox-caption').textContent = text;
  lb.classList.add('open');
  lb.querySelector('.lightbox-close').focus();
}

function closeLightbox() {
  document.getElementById('lightbox').classList.remove('open');
  if (lastFocus) lastFocus.focus();
}

document.addEventListener('DOMContentLoaded', async () => {
  document.querySelectorAll('[data-album]').forEach((btn) => {
    btn.addEventListener('click', () => {
      album = btn.dataset.album;
      document.querySelectorAll('[data-album]').forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
      renderGallery();
    });
  });

  document.getElementById('gallery').addEventListener('click', (e) => {
    const item = e.target.closest('.gallery-item');
    if (item) openLightbox(item.dataset.src, item.dataset.caption);
  });
  const lb = document.getElementById('lightbox');
  lb.querySelector('.lightbox-close').addEventListener('click', closeLightbox);
  lb.addEventListener('click', (e) => { if (e.target === lb) closeLightbox(); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && lb.classList.contains('open')) closeLightbox(); });

  renderGallery();
  try {
    photos = await api('/api/photos');
  } catch (e) {
    photos = 'error';
  }
  renderGallery();
});

document.addEventListener('langchange', renderGallery);
