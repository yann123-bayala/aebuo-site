// Page d'accueil
import { Link } from 'react-router-dom';
import { useLang } from '../i18n/LangContext.jsx';
import { useApi } from '../hooks/useApi.js';
import { useSettings } from '../hooks/useSettings.js';
import { usePageTitle } from '../hooks/usePageTitle.js';
import EventCard from '../components/EventCard.jsx';
import WhyJoin from '../components/WhyJoin.jsx';
import { Empty, ErrorMessage, Loading } from '../components/Status.jsx';

const PILLARS = [1, 2, 3];

export default function Home() {
  const { t, pick } = useLang();
  const settings = useSettings();
  const { data: events, loading, error } = useApi('/api/events?when=upcoming');
  usePageTitle('nav.home');

  return (
    <>
      <section className="hero">
        <div className="container hero-grid">
          <div>
            <span className="kicker">{t('home.kicker')}</span>
            <h1>
              {t('home.title.before')}
              <span className="hl">{t('home.title.hl')}</span>
              {t('home.title.after')}
            </h1>
            <p className="lead">{t('home.lead')}</p>
            <div className="hero-actions">
              <Link className="btn" to="/adhesion">{t('home.cta.join')}</Link>
              <Link className="btn btn-outline" to="/evenements">{t('home.cta.events')}</Link>
            </div>
            <p className="motto">{t('home.motto')}</p>
          </div>
          <div className="hero-flag" role="img" aria-label="Drapeau du Burkina Faso">
            <div className="flag-disc"><span aria-hidden="true">★</span></div>
          </div>
        </div>
      </section>

      <div className="flag-band" aria-hidden="true" />

      <section className="section">
        <div className="container">
          <div className="about-grid">
            <div>
              <h2>{t('home.about')}</h2>
              <p className="muted">{pick(settings, 'about')}</p>
            </div>
            <div>
              <h2>{t('home.mission')}</h2>
              <blockquote className="mission-quote">{pick(settings, 'mission')}</blockquote>
            </div>
          </div>

          <div className="pillars">
            {PILLARS.map((n) => (
              <div className="pillar" key={n}>
                <div className="pillar-num">0{n}</div>
                <h3>{t(`home.pillar${n}.title`)}</h3>
                <p className="muted">{t(`home.pillar${n}.text`)}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section photo-section">
        <div className="container">
          <div className="section-head">
            <div>
              <h2>{t('home.photos.title')}</h2>
              <p className="muted">{t('home.photos.lead')}</p>
            </div>
            <Link to="/galerie">{t('home.photos.more')}</Link>
          </div>
          <div className="photo-grid">
            <figure className="photo-card">
              <img src="/img/communaute.jpg" alt="Grand groupe de membres de l'AEBUO avec le drapeau du Burkina Faso" loading="lazy" />
              <figcaption>{t('home.photos.cap1')}</figcaption>
            </figure>
            <figure className="photo-card">
              <img src="/img/tenue-traditionnelle.jpg" alt="Membres de l'AEBUO en tenues traditionnelles" loading="lazy" />
              <figcaption>{t('home.photos.cap2')}</figcaption>
            </figure>
          </div>
        </div>
      </section>

      <section className="section section-alt">
        <div className="container">
          <div className="section-head">
            <h2>{t('home.upcoming')}</h2>
            <Link to="/evenements">{t('home.allEvents')}</Link>
          </div>
          <div className="event-list" aria-live="polite">
            {loading && <Loading />}
            {error && <ErrorMessage />}
            {events && events.length === 0 && <Empty messageKey="events.none" />}
            {events && events.slice(0, 3).map((event) => <EventCard key={event.id} event={event} />)}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="join-band">
            <div>
              <h2>{t('home.joinBand.title')}</h2>
              <p>{t('home.joinBand.text')}</p>
            </div>
            <Link className="btn" to="/adhesion">{t('home.cta.join')}</Link>
          </div>
          <WhyJoin className="why-home" />
        </div>
      </section>
    </>
  );
}
