const STORAGE_KEY = 'sneakerx_recent_searches';
const MAX_RECENT = 6;

export const SUGGESTED_SEARCH_TERMS = [
  'Nike',
  'Adidas',
  'Puma',
  'New Balance',
  'Running',
  'Basketball',
  'Lifestyle',
];

const INITIAL_RECENT_DEFAULTS = ['Air Force 1', 'Samba OG', 'New Balance 574'];

/** Read stored recent search queries, seeding starter terms on first visit. */
export function readRecentSearches() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw === null) {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(INITIAL_RECENT_DEFAULTS));
      return INITIAL_RECENT_DEFAULTS;
    }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((t) => typeof t === 'string' && t.trim()) : [];
  } catch {
    return INITIAL_RECENT_DEFAULTS;
  }
}

/** Prepend a search query to recent history without duplicates. */
export function pushRecentSearch(term) {
  const clean = String(term || '').trim();
  if (!clean) return readRecentSearches();
  const current = readRecentSearches();
  const next = [
    clean,
    ...current.filter((item) => item.toLowerCase() !== clean.toLowerCase()),
  ].slice(0, MAX_RECENT);
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Ignore storage quota errors
  }
  return next;
}

/** Remove one search term from recent history. */
export function deleteRecentSearch(term) {
  const current = readRecentSearches();
  const next = current.filter((item) => item.toLowerCase() !== String(term).toLowerCase());
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Ignore storage errors
  }
  return next;
}

/** Clear all recent search terms. */
export function clearAllRecentSearches() {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify([]));
  } catch {
    // Ignore storage errors
  }
  return [];
}

/** Filter active sneakers against a search query. */
export function filterSneakerMatches(products = [], query = '', limit = 6) {
  const q = String(query || '').trim().toLowerCase();
  if (!q) return [];
  return products
    .filter((p) =>
      `${p.name} ${p.brand} ${p.category} ${p.description || ''}`
        .toLowerCase()
        .includes(q)
    )
    .slice(0, limit);
}

/** Select featured sneaker recommendations for empty-query search popovers. */
export function getSuggestedSneakers(products = [], limit = 4) {
  const featured = products.filter((p) => p.featured);
  const pool = featured.length > 0 ? featured : products;
  return pool.slice(0, limit);
}
