// Outils de dates partagés par EventCard et EventDetail.

// "2026-12-05" → objet Date (sans décalage de fuseau horaire)
export function toDate(dateStr) {
  const [y, m, d] = dateStr.split('-').map(Number);
  return new Date(y, m - 1, d);
}

// Date complète d'un événement, ex. « Samedi 5 décembre 2026 · 19 h 00 »
export function formatEventDate(event, lang) {
  const locale = lang === 'en' ? 'en-CA' : 'fr-CA';
  let text = toDate(event.event_date).toLocaleDateString(locale, {
    weekday: 'long', day: 'numeric', month: 'long', year: 'numeric'
  });
  text = text.charAt(0).toUpperCase() + text.slice(1);
  if (event.event_time) {
    const hm = event.event_time.slice(0, 5);
    text += ` · ${lang === 'en' ? hm : hm.replace(':', ' h ')}`;
  }
  return text;
}
