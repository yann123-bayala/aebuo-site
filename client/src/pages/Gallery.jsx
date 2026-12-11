// Page Galerie : photos fixes du site + photos ajoutées depuis l'admin,
// filtre par album et agrandissement (lightbox).
import { useEffect, useState } from 'react';
import { useLang } from '../i18n/LangContext.jsx';
import { useApi } from '../hooks/useApi.js';
import { usePageTitle } from '../hooks/usePageTitle.js';
import FilterTabs from '../components/FilterTabs.jsx';
import { Empty, Loading } from '../components/Status.jsx';

// Photos intégrées au site (toujours présentes, même sans base de données)
const STATIC_PHOTOS = [
  { id: 'static-1', src: '/img/communaute.jpg', album: 'evenements', caption_fr: 'Soirée de l\'AEBUO, octobre 2025', caption_en: 'AEBUO evening, October 2025' },
  { id: 'static-2', src: '/img/tenue-traditionnelle.jpg', album: 'culture', caption_fr: 'En tenue traditionnelle', caption_en: 'In traditional attire' }
];
const ALBUMS = ['evenements', 'culture', 'bureau'];

export default function Gallery() {
  const { t, pick } = useLang();
  const [album, setAlbum] = useState('');
  const [selected, setSelected] = useState(null); // photo agrandie
  const { data, loading } = useApi('/api/photos');
  usePageTitle('gallery.title');

  // Même forme pour les photos fixes et celles de l'API
  const uploaded = (data || []).map((p) => ({
    id: p.id,
    src: `/uploads/${p.file}`,
    album: p.album,
    caption: p.caption || (p.event_id ? pick(p, 'event_title') : '')
  }));
  const photos = [
    ...STATIC_PHOTOS.map((p) => ({ ...p, caption: pick(p, 'caption') })),
    ...uploaded
  ].filter((p) => !album || p.album === album);

  // Touche Échap pour fermer l'agrandissement
  useEffect(() => {
    if (!selected) return undefined;
    const onKey = (e) => e.key === 'Escape' && setSelected(null);
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [selected]);

  return (
    <div className="container">
      <div className="page-head">
        <h1>{t('gallery.title')}</h1>
        <p className="lead">{t('gallery.lead')}</p>
      </div>

      <FilterTabs
        label="Album"
        value={album}
        onChange={setAlbum}
        options={[
          { value: '', label: t('gallery.all') },
          ...ALBUMS.map((a) => ({ value: a, label: t(`album.${a}`) }))
        ]}
      />

      {loading && <Loading />}
      {!loading && photos.length === 0 && <Empty messageKey="gallery.none" />}
      <div className="gallery-grid">
        {photos.map((photo) => (
          <button key={photo.id} className="gallery-item" type="button" onClick={() => setSelected(photo)}>
            <figure style={{ margin: 0 }}>
              <img src={photo.src} alt={photo.caption || t(`album.${photo.album}`)} loading="lazy" />
              {photo.caption && <figcaption>{photo.caption}</figcaption>}
            </figure>
          </button>
        ))}
      </div>

      {selected && (
        <div
          className="lightbox open"
          role="dialog"
          aria-modal="true"
          aria-label={selected.caption || 'Photo'}
          onClick={(e) => e.target === e.currentTarget && setSelected(null)}
        >
          <button className="lightbox-close" type="button" autoFocus onClick={() => setSelected(null)}>
            {t('gallery.close')}
          </button>
          <img src={selected.src} alt={selected.caption} />
          {selected.caption && <p>{selected.caption}</p>}
        </div>
      )}
    </div>
  );
}
