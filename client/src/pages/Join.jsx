// Page Adhérer : formulaire contrôlé (chaque champ est lié à l'état React),
// validation côté client, puis envoi à POST /api/applications avec try/catch.
import { useState } from 'react';
import { useLang } from '../i18n/LangContext.jsx';
import { usePageTitle } from '../hooks/usePageTitle.js';
import { api } from '../api.js';
import WhyJoin from '../components/WhyJoin.jsx';

const EMPTY_FORM = {
  first_name: '',
  last_name: '',
  email: '',
  student_number: '',
  program: '',
  message: '',
  website: '' // champ piège anti-robot (caché)
};
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function validate(form) {
  const errors = {};
  if (!form.first_name.trim()) errors.first_name = 'join.required';
  if (!form.last_name.trim()) errors.last_name = 'join.required';
  if (!form.email.trim()) errors.email = 'join.required';
  else if (!EMAIL_RE.test(form.email.trim())) errors.email = 'join.badEmail';
  if (form.student_number && !/^\d+$/.test(form.student_number.trim())) errors.student_number = 'join.badStudent';
  return errors;
}

// Un champ du formulaire avec son étiquette et son message d'erreur
function Field({ name, labelKey, hintKey, error, children }) {
  const { t } = useLang();
  return (
    <div className={`field${error ? ' invalid' : ''}`}>
      <label htmlFor={name}>{t(labelKey)}</label>
      {children}
      {hintKey && <span className="hint">{t(hintKey)}</span>}
      <span className="field-error">{error ? t(error) : ''}</span>
    </div>
  );
}

export default function Join() {
  const { t } = useLang();
  usePageTitle('join.title');
  const [form, setForm] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState('idle'); // idle | sending | success | error
  const [serverError, setServerError] = useState('');

  const update = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  async function handleSubmit(e) {
    e.preventDefault();
    const found = validate(form);
    setErrors(found);
    if (Object.keys(found).length > 0) {
      setStatus('error');
      setServerError(t('join.error'));
      return;
    }

    setStatus('sending');
    try {
      await api('/api/applications', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form)
      });
      setForm(EMPTY_FORM);
      setStatus('success');
    } catch (err) {
      // Le serveur indique quels champs sont invalides
      if (err.data && Array.isArray(err.data.fields)) {
        const fromServer = {};
        err.data.fields.forEach((f) => { fromServer[f] = f === 'email' ? 'join.badEmail' : 'join.required'; });
        setErrors(fromServer);
        setServerError(t('join.error'));
      } else {
        setServerError(t('common.error'));
      }
      setStatus('error');
    }
  }

  const inputProps = (name) => ({
    id: name,
    name,
    value: form[name],
    onChange: update,
    'aria-invalid': Boolean(errors[name])
  });

  return (
    <div className="container">
      <div className="page-head">
        <h1>{t('join.title')}</h1>
        <p className="lead">{t('join.lead')}</p>
      </div>

      <WhyJoin className="why-page" />

      <div className="form-card">
        {status === 'success' ? (
          <div className="alert alert-success" role="status">{t('join.success')}</div>
        ) : (
          <>
            {status === 'error' && <div className="alert alert-error" role="alert">{serverError}</div>}

            <form onSubmit={handleSubmit} noValidate>
              <div className="form-row">
                <Field name="first_name" labelKey="join.first" error={errors.first_name}>
                  <input {...inputProps('first_name')} autoComplete="given-name" maxLength={100} />
                </Field>
                <Field name="last_name" labelKey="join.last" error={errors.last_name}>
                  <input {...inputProps('last_name')} autoComplete="family-name" maxLength={100} />
                </Field>
              </div>

              <Field name="email" labelKey="join.email" error={errors.email}>
                <input {...inputProps('email')} type="email" autoComplete="email" maxLength={255} />
              </Field>

              <div className="form-row">
                <Field name="student_number" labelKey="join.student" hintKey="join.studentHint" error={errors.student_number}>
                  <input {...inputProps('student_number')} inputMode="numeric" maxLength={20} />
                </Field>
                <Field name="program" labelKey="join.program">
                  <input {...inputProps('program')} maxLength={150} />
                </Field>
              </div>

              <Field name="message" labelKey="join.message">
                <textarea {...inputProps('message')} maxLength={2000} />
              </Field>

              {/* Champ piège : invisible pour les humains, rempli par les robots */}
              <div className="hp" aria-hidden="true">
                <label htmlFor="website">Website</label>
                <input {...inputProps('website')} tabIndex={-1} autoComplete="off" />
              </div>

              <button className="btn" type="submit" disabled={status === 'sending'}>
                {status === 'sending' ? t('join.sending') : t('join.submit')}
              </button>
            </form>
          </>
        )}
      </div>
    </div>
  );
}
