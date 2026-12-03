// Hook réutilisable pour charger des données depuis l'API.
// Renvoie { data, loading, error } et recharge quand l'URL change.
import { useEffect, useState } from 'react';
import { api } from '../api.js';

export function useApi(url) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let cancelled = false; // évite de mettre à jour un composant qui a changé de page
    setLoading(true);
    setError(null);

    async function load() {
      try {
        const result = await api(url);
        if (!cancelled) setData(result);
      } catch (err) {
        if (!cancelled) setError(err);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    load();

    return () => {
      cancelled = true;
    };
  }, [url]);

  return { data, loading, error };
}
