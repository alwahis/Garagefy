import { useState, useEffect } from 'react';
import config from '../config';
import { FALLBACK_GARAGES, slugifyGarageName } from '../data/garagesData';

let cachedGarages = FALLBACK_GARAGES;
let fetchPromise = null;

function normalizeApiGarage(raw, idx) {
  const name = (raw?.name || '').trim();
  const slug = raw?.slug || slugifyGarageName(name);
  const fallbackMatch = FALLBACK_GARAGES.find((f) => f.slug === slug || f.id === raw?.id);
  const specialties = (raw?.specialties || fallbackMatch?.specialties || '').trim();
  const specialtiesList =
    Array.isArray(raw?.specialties_list) && raw.specialties_list.length > 0
      ? raw.specialties_list
      : specialties
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean);

  return {
    id: raw?.id ?? fallbackMatch?.id,
    slug,
    name: name || fallbackMatch?.name || '',
    country: raw?.country || fallbackMatch?.country || 'LU',
    town: raw?.town || fallbackMatch?.town || '',
    address: (raw?.address || fallbackMatch?.address || '').trim(),
    phone: (raw?.phone || fallbackMatch?.phone || '').trim(),
    website: (raw?.website || fallbackMatch?.website || '').trim(),
    specialties,
    specialties_list: specialtiesList,
    lat: raw?.lat ?? fallbackMatch?.lat ?? 49.6116,
    lng: raw?.lng ?? fallbackMatch?.lng ?? 6.1319,
    photo: fallbackMatch?.photo || (idx % 2 === 0 ? '/images/hero-workshop.jpg' : '/images/workshop-booth.jpg'),
    reviews: (raw?.reviews || '').trim(),
    verified: raw?.verified !== false,
  };
}

async function fetchGaragesOnce() {
  if (!fetchPromise) {
    fetchPromise = (async () => {
      try {
        const res = await fetch(`${config.API_BASE_URL}${config.ENDPOINTS.GARAGES}`, {
          headers: { Accept: 'application/json' },
        });
        if (!res.ok) return cachedGarages;
        const data = await res.json();
        if (data?.success && Array.isArray(data.garages) && data.garages.length > 0) {
          cachedGarages = data.garages
            .map((item, idx) => normalizeApiGarage(item, idx))
            .filter((g) => g.name);
        }
      } catch (_err) {
        // Keep immediate verified directory while backend warms up
      }
      return cachedGarages;
    })();
  }
  return fetchPromise;
}

export function useGarages() {
  const [garages, setGarages] = useState(cachedGarages);
  const [isSyncing, setIsSyncing] = useState(false);

  useEffect(() => {
    let active = true;
    setIsSyncing(true);
    fetchGaragesOnce().then((list) => {
      if (active) {
        setGarages(list);
        setIsSyncing(false);
      }
    });
    return () => {
      active = false;
    };
  }, []);

  return { garages, isSyncing };
}

export function useGarageBySlug(identifier) {
  const { garages, isSyncing } = useGarages();
  const needle = String(identifier || '').trim().toLowerCase();
  const garage =
    garages.find((g) => g.slug === needle || String(g.id) === needle) || null;
  return { garage, garages, isSyncing };
}
