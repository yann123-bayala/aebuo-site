// =====================================================================
// Traductions FR / EN
// - Les éléments avec data-i18n="cle" reçoivent le texte traduit.
// - data-i18n-placeholder="cle" traduit le placeholder d'un champ.
// - La langue choisie est gardée dans localStorage.
// =====================================================================
const DICT = {
  fr: {
    'nav.home': 'Accueil',
    'nav.events': 'Événements',
    'nav.team': 'Le bureau',
    'nav.gallery': 'Galerie',
    'nav.join': 'Adhérer',
    'nav.menu': 'Menu',
    'lang.switch': 'English',

    'home.kicker': 'Université d\'Ottawa · Ottawa, Ontario',
    'home.title': 'Le Faso, <span class="hl">chez nous</span> à Ottawa.',
    'home.lead': 'L\'Association des étudiants burkinabè de l\'Université d\'Ottawa rassemble, accueille et accompagne la communauté burkinabè et tous ceux qui l\'aiment.',
    'home.motto': 'Burkina Faso : « le pays des hommes intègres ».',
    'home.photos.title': 'Notre communauté',
    'home.photos.lead': 'Des soirées, des rencontres et beaucoup de fierté.',
    'home.photos.cap1': 'Soirée de l\'AEBUO, octobre 2025',
    'home.photos.cap2': 'En tenue traditionnelle',
    'home.photos.more': 'Voir la galerie →',
    'brand.sub': 'Étudiants burkinabè',
    'home.cta.join': 'Devenir membre',
    'home.cta.events': 'Voir les événements',
    'home.about': 'Qui sommes-nous ?',
    'home.mission': 'Notre mission',
    'home.upcoming': 'Prochains événements',
    'home.allEvents': 'Tous les événements →',
    'home.pillar1.title': 'Accueillir',
    'home.pillar1.text': 'Aide à l\'arrivée, logement, démarches et premiers pas à Ottawa.',
    'home.pillar2.title': 'Rassembler',
    'home.pillar2.text': 'Soirées, sorties et rencontres pour garder le lien entre nous.',
    'home.pillar3.title': 'Faire rayonner',
    'home.pillar3.text': 'Musique, danse, cuisine et Faso Dan Fani partagés avec tout le campus.',
    'home.joinBand.title': 'Envie de nous rejoindre ?',
    'home.joinBand.text': 'L\'adhésion est ouverte à tous les étudiants de uOttawa.',

    'events.title': 'Événements',
    'events.lead': 'Activités culturelles, académiques, sociales et sportives organisées par l\'AEB.',
    'events.upcoming': 'À venir',
    'events.past': 'Passés',
    'events.all': 'Toutes',
    'events.none': 'Aucun événement pour le moment.',
    'cat.culturel': 'Culturel',
    'cat.academique': 'Académique',
    'cat.social': 'Social',
    'cat.sportif': 'Sportif',

    'team.title': 'Le bureau exécutif',
    'team.lead': 'Les personnes qui font vivre l\'association cette année.',
    'team.none': 'La liste du bureau sera bientôt publiée.',

    'gallery.title': 'Galerie',
    'gallery.lead': 'Quelques souvenirs de nos activités.',
    'gallery.all': 'Tout',
    'album.evenements': 'Événements',
    'album.culture': 'Culture',
    'album.bureau': 'Bureau',
    'gallery.none': 'Aucune photo pour le moment.',
    'gallery.close': 'Fermer',

    'join.title': 'Adhérer à l\'AEB',
    'join.lead': 'Remplissez ce formulaire. Le bureau vous répondra par courriel.',
    'join.first': 'Prénom',
    'join.last': 'Nom',
    'join.email': 'Courriel',
    'join.student': 'Numéro étudiant (facultatif)',
    'join.studentHint': 'Visible uniquement par le bureau.',
    'join.program': 'Programme d\'études (facultatif)',
    'join.message': 'Un mot pour nous ? (facultatif)',
    'join.submit': 'Envoyer ma demande',
    'join.sending': 'Envoi…',
    'join.success': 'Merci ! Votre demande a bien été envoyée. Le bureau vous contactera bientôt.',
    'join.error': 'Vérifiez les champs en rouge.',
    'join.required': 'Ce champ est requis.',
    'join.badEmail': 'Courriel invalide.',
    'join.badStudent': 'Chiffres uniquement.',

    'footer.contact': 'Contact',
    'footer.follow': 'Suivez-nous',
    'footer.admin': 'Espace bureau',
    'footer.rights': 'Association des étudiants burkinabè de l\'Université d\'Ottawa',

    'common.loading': 'Chargement…',
    'common.error': 'Impossible de charger les données. Réessayez plus tard.',
    'notfound.title': 'Page introuvable',
    'notfound.text': 'Cette page n\'existe pas ou a été déplacée.',
    'notfound.back': 'Retour à l\'accueil'
  },

  en: {
    'nav.home': 'Home',
    'nav.events': 'Events',
    'nav.team': 'Executive',
    'nav.gallery': 'Gallery',
    'nav.join': 'Join',
    'nav.menu': 'Menu',
    'lang.switch': 'Français',

    'home.kicker': 'University of Ottawa · Ottawa, Ontario',
    'home.title': 'Faso, <span class="hl">at home</span> in Ottawa.',
    'home.lead': 'The Burkinabè Students\' Association of the University of Ottawa brings together, welcomes and supports the Burkinabè community and everyone who loves it.',
    'home.motto': 'Burkina Faso: “the land of upright people”.',
    'home.photos.title': 'Our community',
    'home.photos.lead': 'Parties, gatherings and a lot of pride.',
    'home.photos.cap1': 'AEBUO evening, October 2025',
    'home.photos.cap2': 'In traditional attire',
    'home.photos.more': 'See the gallery →',
    'brand.sub': 'Burkinabè students',
    'home.cta.join': 'Become a member',
    'home.cta.events': 'See events',
    'home.about': 'Who are we?',
    'home.mission': 'Our mission',
    'home.upcoming': 'Upcoming events',
    'home.allEvents': 'All events →',
    'home.pillar1.title': 'Welcome',
    'home.pillar1.text': 'Help with arrival, housing, paperwork and first steps in Ottawa.',
    'home.pillar2.title': 'Unite',
    'home.pillar2.text': 'Parties, outings and meetups to keep us connected.',
    'home.pillar3.title': 'Share',
    'home.pillar3.text': 'Music, dance, food and Faso Dan Fani shared with the whole campus.',
    'home.joinBand.title': 'Want to join us?',
    'home.joinBand.text': 'Membership is open to all uOttawa students.',

    'events.title': 'Events',
    'events.lead': 'Cultural, academic, social and sports activities organized by the AEB.',
    'events.upcoming': 'Upcoming',
    'events.past': 'Past',
    'events.all': 'All',
    'events.none': 'No events at the moment.',
    'cat.culturel': 'Cultural',
    'cat.academique': 'Academic',
    'cat.social': 'Social',
    'cat.sportif': 'Sports',

    'team.title': 'Executive committee',
    'team.lead': 'The people running the association this year.',
    'team.none': 'The executive list will be published soon.',

    'gallery.title': 'Gallery',
    'gallery.lead': 'A few memories from our activities.',
    'gallery.all': 'All',
    'album.evenements': 'Events',
    'album.culture': 'Culture',
    'album.bureau': 'Executive',
    'gallery.none': 'No photos yet.',
    'gallery.close': 'Close',

    'join.title': 'Join the AEB',
    'join.lead': 'Fill out this form. The executive team will reply by email.',
    'join.first': 'First name',
    'join.last': 'Last name',
    'join.email': 'Email',
    'join.student': 'Student number (optional)',
    'join.studentHint': 'Only visible to the executive team.',
    'join.program': 'Program of study (optional)',
    'join.message': 'Anything to tell us? (optional)',
    'join.submit': 'Send my application',
    'join.sending': 'Sending…',
    'join.success': 'Thank you! Your application was sent. The executive team will contact you soon.',
    'join.error': 'Please check the fields in red.',
    'join.required': 'This field is required.',
    'join.badEmail': 'Invalid email.',
    'join.badStudent': 'Digits only.',

    'footer.contact': 'Contact',
    'footer.follow': 'Follow us',
    'footer.admin': 'Executive area',
    'footer.rights': 'Burkinabè Students\' Association of the University of Ottawa',

    'common.loading': 'Loading…',
    'common.error': 'Could not load data. Please try again later.',
    'notfound.title': 'Page not found',
    'notfound.text': 'This page does not exist or has moved.',
    'notfound.back': 'Back to home'
  }
};

function getLang() {
  try {
    const saved = localStorage.getItem('lang');
    if (saved === 'fr' || saved === 'en') return saved;
  } catch (e) { /* stockage indisponible */ }
  return 'fr';
}

function setLang(lang) {
  try { localStorage.setItem('lang', lang); } catch (e) { /* ignore */ }
  applyTranslations();
  document.dispatchEvent(new CustomEvent('langchange', { detail: lang }));
}

function t(key) {
  const lang = getLang();
  return (DICT[lang] && DICT[lang][key]) || DICT.fr[key] || key;
}

// Choisit le champ _fr ou _en d'un objet venant de l'API
function pick(obj, field) {
  const lang = getLang();
  return obj[`${field}_${lang}`] || obj[`${field}_fr`] || '';
}

function applyTranslations(root = document) {
  document.documentElement.lang = getLang();
  root.querySelectorAll('[data-i18n]').forEach((el) => {
    el.textContent = t(el.dataset.i18n);
  });
  // Textes avec un peu de mise en forme (viennent du dictionnaire, jamais de l'utilisateur)
  root.querySelectorAll('[data-i18n-html]').forEach((el) => {
    el.innerHTML = t(el.dataset.i18nHtml);
  });
  root.querySelectorAll('[data-i18n-placeholder]').forEach((el) => {
    el.placeholder = t(el.dataset.i18nPlaceholder);
  });
  const titleKey = document.body && document.body.dataset.titleKey;
  if (titleKey) document.title = `${t(titleKey)} · AEB uOttawa`;
}
