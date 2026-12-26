export const USER_TOKEN_KEY = 'sneakerx_user_token';

function normalizeBaseUrl(value) {
  return String(value || '').trim().replace(/\/+$/, '');
}

const rawApiUrl =
  (typeof import.meta !== 'undefined' &&
    import.meta.env &&
    import.meta.env.VITE_API_URL) ||
  (typeof process !== 'undefined' && process.env && process.env.API_URL) ||
  '';

const IS_DEV =
  typeof import.meta !== 'undefined' &&
  import.meta.env &&
  Boolean(import.meta.env.DEV);

export const API_BASE = normalizeBaseUrl(rawApiUrl) || (IS_DEV ? '/api' : '');

export function getAuthToken() {
  try {
    return typeof localStorage !== 'undefined'
      ? localStorage.getItem(USER_TOKEN_KEY) || ''
      : '';
  } catch {
    return '';
  }
}

export function setAuthToken(token) {
  try {
    if (typeof localStorage === 'undefined') return;
    if (token) {
      localStorage.setItem(USER_TOKEN_KEY, token);
    } else {
      localStorage.removeItem(USER_TOKEN_KEY);
    }
  } catch {
    // Ignore storage errors in restricted contexts
  }
}

async function request(endpoint, options = {}) {
  if (!API_BASE) {
    throw new Error(
      'API base URL is not configured. Set VITE_API_URL in your deployment environment.'
    );
  }

  const normalizedEndpoint = endpoint.startsWith('/') ? endpoint : `/${endpoint}`;
  const url = `${API_BASE}${normalizedEndpoint}`;
  const token = getAuthToken();

  const config = {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(options.headers || {}),
    },
  };

  const response = await fetch(url, config);
  const text = await response.text();
  let parsed = null;
  if (text) {
    try {
      parsed = JSON.parse(text);
    } catch {
      parsed = null;
    }
  }

  if (!response.ok) {
    if (
      response.status === 401 &&
      !normalizedEndpoint.startsWith('/auth/login') &&
      !normalizedEndpoint.startsWith('/auth/register')
    ) {
      setAuthToken(null);
      if (typeof window !== 'undefined') {
        window.dispatchEvent(new CustomEvent('sneakerx:user-unauthorized'));
      }
    }
    const errMsg =
      (parsed && (parsed.error || parsed.message)) ||
      text ||
      `Request failed with status ${response.status}`;
    throw new Error(errMsg);
  }

  if (response.status === 204 || !text) return null;
  if (parsed !== null) return parsed;
  throw new Error(`Invalid JSON response from ${normalizedEndpoint}`);
}

export const api = {
  get: (endpoint) => request(endpoint, { method: 'GET' }),
  post: (endpoint, data) =>
    request(endpoint, { method: 'POST', body: JSON.stringify(data) }),
  patch: (endpoint, data) =>
    request(endpoint, { method: 'PATCH', body: JSON.stringify(data) }),
  put: (endpoint, data) =>
    request(endpoint, { method: 'PUT', body: JSON.stringify(data) }),
  delete: (endpoint) => request(endpoint, { method: 'DELETE' }),
};
