export const ADMIN_TOKEN_KEY = 'sneakerx_admin_token';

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

export function getAdminToken() {
  try {
    return typeof sessionStorage !== 'undefined'
      ? sessionStorage.getItem(ADMIN_TOKEN_KEY) || ''
      : '';
  } catch {
    return '';
  }
}

export function setAdminToken(token) {
  try {
    if (typeof sessionStorage === 'undefined') return;
    if (token) {
      sessionStorage.setItem(ADMIN_TOKEN_KEY, token);
    } else {
      sessionStorage.removeItem(ADMIN_TOKEN_KEY);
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
  const token = getAdminToken();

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
      (response.status === 401 || response.status === 403) &&
      !normalizedEndpoint.startsWith('/auth/admin/login')
    ) {
      setAdminToken(null);
      if (typeof window !== 'undefined') {
        window.dispatchEvent(new CustomEvent('sneakerx:admin-unauthorized'));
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
  uploadImage: (dataUrl, filename = 'sneaker.png') =>
    request('/upload', {
      method: 'POST',
      body: JSON.stringify({ dataUrl, filename }),
    }),
};
