// Carte d'un événement, réutilisée sur l'accueil et la page Événements.
import { useLang } from '../i18n/LangContext.jsx';

function toDate(dateStr) {
  const [y, m, d] = dateStr.split('-').map(Number);
  return new Date(y, m - 1, d);
}

export default function EventCard({ event }) {
  const { t, pick, lang } = useLang();
  const locale = lang === 'en' ? 'en-CA' : 'fr-CA';
  const date = toDate(event.event_date);

  const month = date.toLocaleDateString(locale, { month: 'short' }).replace('.', '');
  let fullDate = date.toLocaleDateString(locale, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
  fullDate = fullDate.charAt(0).toUpperCase() + fullDate.slice(1);
  if (event.event_time) {
    const hm = event.event_time.slice(0, 5);
    fullDate += ` · ${lang === 'en' ? hm : hm.replace(':', ' h ')}`;
  }
  const description = pick(event, 'description');

  return (
    <article className="event-card">
      <div className="event-date" aria-hidden="true">
        <span className="event-day">{date.getDate()}</span>
        <span className="event-month">{month}</span>
      </div>
      <div className="event-body">
        <span className={`tag tag-${event.category}`}>{t(`cat.${event.category}`)}</span>
        <h3>{pick(event, 'title')}</h3>
        <p className="event-meta">
          {fullDate}
          {event.location && ` · ${event.location}`}
        </p>
        {description && <p>{description}</p>}
      </div>
    </article>
  );
}
