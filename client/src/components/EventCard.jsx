// Carte d'un événement, réutilisée sur l'accueil et la page Événements.
// Toute la carte est un lien vers la page détaillée de l'événement
// (amélioration demandée lors des tests utilisateurs).
import { Link } from 'react-router-dom';
import { useLang } from '../i18n/LangContext.jsx';
import { formatEventDate, toDate } from '../utils/dates.js';

export default function EventCard({ event }) {
  const { t, pick, lang } = useLang();
  const locale = lang === 'en' ? 'en-CA' : 'fr-CA';
  const date = toDate(event.event_date);
  const month = date.toLocaleDateString(locale, { month: 'short' }).replace('.', '');
  const description = pick(event, 'description');

  return (
    <Link className="event-card event-link" to={`/evenements/${event.id}`}>
      {event.cover_photo ? (
        <img className="event-thumb" src={`/uploads/${event.cover_photo}`} alt="" loading="lazy" />
      ) : (
        <div className="event-date" aria-hidden="true">
          <span className="event-day">{date.getDate()}</span>
          <span className="event-month">{month}</span>
        </div>
      )}
      <div className="event-body">
        <span className={`tag tag-${event.category}`}>{t(`cat.${event.category}`)}</span>
        <h3>{pick(event, 'title')}</h3>
        <p className="event-meta">
          {formatEventDate(event, lang)}
          {event.location && ` · ${event.location}`}
        </p>
        {description && <p className="event-excerpt">{description}</p>}
        <span className="event-more">
          {t('events.more')}
          {event.photo_count > 0 && ` · ${event.photo_count} ${t(event.photo_count > 1 ? 'events.photos' : 'events.photo')}`}
          {' →'}
        </span>
      </div>
    </Link>
  );
}
