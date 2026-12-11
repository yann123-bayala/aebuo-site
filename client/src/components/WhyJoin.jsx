// Bloc « Pourquoi nous rejoindre ? » (ajouté après les tests utilisateurs).
// Le texte vient des réglages (why_join_fr / why_join_en), modifiables dans
// l'espace bureau : une raison par ligne → une puce par raison.
import { useLang } from '../i18n/LangContext.jsx';
import { useSettings } from '../hooks/useSettings.js';

export default function WhyJoin({ className = '' }) {
  const { t, pick } = useLang();
  const settings = useSettings();
  const reasons = (pick(settings, 'why_join') || '')
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean);

  if (reasons.length === 0) return null;

  return (
    <div className={`why-join ${className}`}>
      <h3>{t('why.title')}</h3>
      <ul>
        {reasons.map((reason) => <li key={reason}>{reason}</li>)}
      </ul>
      <p className="why-note">{t('why.note')}</p>
    </div>
  );
}
