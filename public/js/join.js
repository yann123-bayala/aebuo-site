// Page Adhérer : validation côté client puis envoi à /api/applications
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function setFieldError(input, key) {
  const field = input.closest('.field');
  field.classList.toggle('invalid', Boolean(key));
  input.setAttribute('aria-invalid', key ? 'true' : 'false');
  field.querySelector('.field-error').textContent = key ? t(key) : '';
}

function validate(form) {
  const errors = {};
  const v = (name) => form.elements[name].value.trim();
  if (!v('first_name')) errors.first_name = 'join.required';
  if (!v('last_name')) errors.last_name = 'join.required';
  if (!v('email')) errors.email = 'join.required';
  else if (!EMAIL_RE.test(v('email'))) errors.email = 'join.badEmail';
  if (v('student_number') && !/^\d+$/.test(v('student_number'))) errors.student_number = 'join.badStudent';
  return errors;
}

function showErrors(form, errors) {
  ['first_name', 'last_name', 'email', 'student_number'].forEach((name) => {
    setFieldError(form.elements[name], errors[name]);
  });
  const first = Object.keys(errors)[0];
  if (first) form.elements[first].focus();
}

document.addEventListener('DOMContentLoaded', () => {
  const form = document.getElementById('join-form');
  const ok = document.getElementById('join-success');
  const err = document.getElementById('join-error');
  const btn = form.querySelector('button[type="submit"]');

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    ok.hidden = true;
    err.hidden = true;

    const errors = validate(form);
    showErrors(form, errors);
    if (Object.keys(errors).length) {
      err.textContent = t('join.error');
      err.hidden = false;
      return;
    }

    const body = Object.fromEntries(new FormData(form).entries());
    btn.disabled = true;
    btn.textContent = t('join.sending');
    try {
      await api('/api/applications', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body)
      });
      form.reset();
      form.hidden = true;
      ok.hidden = false;
      ok.focus();
    } catch (ex) {
      if (ex.data && Array.isArray(ex.data.fields)) {
        const serverErrors = {};
        ex.data.fields.forEach((f) => { serverErrors[f] = f === 'email' ? 'join.badEmail' : 'join.required'; });
        showErrors(form, serverErrors);
        err.textContent = t('join.error');
      } else {
        err.textContent = t('common.error');
      }
      err.hidden = false;
    } finally {
      btn.disabled = false;
      btn.textContent = t('join.submit');
    }
  });
});
