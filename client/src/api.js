// Appel à l'API Express. Lance une erreur si la réponse n'est pas "ok",
// pour pouvoir l'attraper avec try/catch dans les composants.
export async function api(url, options = {}) {
  const res = await fetch(url, { credentials: 'same-origin', ...options });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const error = new Error(data.error || `Erreur ${res.status}`);
    error.status = res.status;
    error.data = data;
    throw error;
  }
  return data;
}
