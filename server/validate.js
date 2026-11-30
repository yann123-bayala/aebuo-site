// Petites fonctions de validation partagées par les routes

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const TIME_RE = /^\d{2}:\d{2}(:\d{2})?$/;

function clean(value, max = 255) {
  if (value === undefined || value === null) return '';
  return String(value).trim().slice(0, max);
}

function orNull(value, max) {
  const v = clean(value, max);
  return v === '' ? null : v;
}

function isEmail(v) {
  return EMAIL_RE.test(v);
}

function isDate(v) {
  return DATE_RE.test(v) && !Number.isNaN(Date.parse(v));
}

function isTime(v) {
  return TIME_RE.test(v);
}

function toId(v) {
  const n = Number.parseInt(v, 10);
  return Number.isInteger(n) && n > 0 ? n : null;
}

module.exports = { clean, orNull, isEmail, isDate, isTime, toId };
