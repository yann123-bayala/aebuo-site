// Page détaillée d'un événement : /evenements/:id
// Ajoutée après les tests utilisateurs : on peut cliquer sur un événement
// (surtout un événement passé) pour lire son déroulement et voir ses photos.
//  - useParams lit l'identifiant dans l'adresse
//  - useApi charge l'événement et ses photos (table photos, colonne event_id)
import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useLang } from '../i18n/LangContext.jsx';
import { useApi } from '../hooks/useApi.js';
import { formatEventDate, toDate } from '../utils/dates.js';
import { ErrorMessage, Loading } from '../components/Status.jsx';

export default function EventDetail() {
  const { id } = useParams();
  const { t, pick, lang } = useLang();
  const { data: event, loading, error } = useApi(`/api/events/${id}`);
  const { data: photos } = useApi(`/api/photos?event_id=${id}`);
  const [selected, setSelected] = useState(null); // photo agrandie

  // Titre de l'onglet = titre de l'événement
  useEffect(() => {
    if (event) document.title = `${pick(event, 'title')} · AEBUO uOttawa`;
  }, [event, lang]); // eslint-disable-line react-hooks/exhaustive-deps

  // Touche Échap pour fermer la photo agrandie
  useEffect(() => {
    if (!selected) return undefined;
    const onKey = (e) => e.key === 'Escape' && setSelected(null);
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [selected]);

  if (loading) return <div className="container page-head"><Loading /></div>;
  if (error) {
    return (
      <div className="container notfound">
        <h1>{error.status === 404 ? t('event.notFound') : t('common.error')}</h1>
        <p><Link className="btn" to="/evenements">{t('event.back')}</Link></p>
      </div>
    );
  }

  const isPast = toDate(event.event_date) < new Date(new Date().toDateString());
  const description = pick(event, 'description');
  const list = photos || [];

  return (
    <div className="container event-detail">
      <p className="back-link"><Link to="/evenements">← {t('event.back')}</Link></p>

      <div className="page-head">
        <span className={`tag tag-${event.category}`}>{t(`cat.${event.category}`)}</span>
        <h1>{pick(event, 'title')}</h1>
        <p className="lead">
          {formatEventDate(event, lang)}
          {event.location && ` · ${event.location}`}
        </p>
        {isPast && <p className="past-badge">{t('event.past')}</p>}
      </div>

      <section className="event-section">
        <h2>{t('event.about')}</h2>
        {description
          ? description.split('\n').filter(Boolean).map((line, i) => <p key={i}>{line}</p>)
          : <p className="muted">{t('event.noDescription')}</p>}
      </section>

      <section className="event-section">
        <h2>{t('event.photos')}</h2>
        {list.length === 0 ? (
          <p className="empty">{t('event.noPhotos')}</p>
        ) : (
          <div className="gallery-grid">
            {list.map((photo) => (
              <button key={photo.id} className="gallery-item" type="button" onClick={() => setSelected(photo)}>
                <figure style={{ margin: 0 }}>
                  <img src={`/uploads/${photo.file}`} alt={photo.caption || pick(event, 'title')} loading="lazy" />
                  {photo.caption && <figcaption>{photo.caption}</figcaption>}
                </figure>
              </button>
            ))}
          </div>
        )}
      </section>

      {!isPast && (
        <div className="join-band">
          <div>
            <h2>{t('event.comeTitle')}</h2>
            <p>{t('event.comeText')}</p>
          </div>
          <Link className="btn" to="/adhesion">{t('home.cta.join')}</Link>
        </div>
      )}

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
          <img src={`/uploads/${selected.file}`} alt={selected.caption || pick(event, 'title')} />
          {selected.caption && <p>{selected.caption}</p>}
        </div>
      )}
    </div>
  );
}
