// Page Événements : onglets À venir / Passés + filtre par catégorie.
//  - useState garde la période et la catégorie choisies
//  - useApi (useEffect) recharge la liste quand la période change
//  - le filtre par catégorie se fait directement sur la liste, sans nouvel appel
import { useState } from 'react';
import { useLang } from '../i18n/LangContext.jsx';
import { useApi } from '../hooks/useApi.js';
import { usePageTitle } from '../hooks/usePageTitle.js';
import EventCard from '../components/EventCard.jsx';
import FilterTabs from '../components/FilterTabs.jsx';
import { Empty, ErrorMessage, Loading } from '../components/Status.jsx';

const CATEGORIES = ['culturel', 'academique', 'social', 'sportif'];

export default function Events() {
  const { t } = useLang();
  const [when, setWhen] = useState('upcoming');
  const [category, setCategory] = useState('');
  const { data: events, loading, error } = useApi(`/api/events?when=${when}`);
  usePageTitle('events.title');

  const visible = (events || []).filter((event) => !category || event.category === category);

  return (
    <div className="container">
      <div className="page-head">
        <h1>{t('events.title')}</h1>
        <p className="lead">{t('events.lead')}</p>
      </div>

      <div className="toolbar">
        <FilterTabs
          label="Période"
          value={when}
          onChange={setWhen}
          options={[
            { value: 'upcoming', label: t('events.upcoming') },
            { value: 'past', label: t('events.past') }
          ]}
        />
        <FilterTabs
          label="Catégorie"
          value={category}
          onChange={setCategory}
          options={[
            { value: '', label: t('events.all') },
            ...CATEGORIES.map((c) => ({ value: c, label: t(`cat.${c}`) }))
          ]}
        />
      </div>

      <div className="event-list" aria-live="polite">
        {loading && <Loading />}
        {error && <ErrorMessage />}
        {!loading && !error && visible.length === 0 && <Empty messageKey="events.none" />}
        {!loading && visible.map((event) => <EventCard key={event.id} event={event} />)}
      </div>
    </div>
  );
}
