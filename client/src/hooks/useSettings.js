// Réglages du site (textes "À propos", courriel, réseaux sociaux).
import { useApi } from './useApi.js';

export function useSettings() {
  const { data } = useApi('/api/settings');
  return data || {};
}
