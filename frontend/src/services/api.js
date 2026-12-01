export const BASE_URL = '/api';
export const TOKEN_STORAGE_KEY = 'glide_token';
export const AUTH_STORAGE_KEY = 'glide_auth';

export const apiFetch = async (endpoint, options = {}) => {
  const url = endpoint.startsWith('http') ? endpoint : `${BASE_URL}${endpoint}`;
  const token = localStorage.getItem(TOKEN_STORAGE_KEY);

  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(options.headers || {})
  };

  const response = await fetch(url, {
    ...options,
    headers
  });

  if (response.status === 401 && !endpoint.startsWith('/auth/')) {
    localStorage.removeItem(TOKEN_STORAGE_KEY);
    localStorage.removeItem(AUTH_STORAGE_KEY);
  }

  if (!response.ok) {
    let message = `Sunucu Hatası: ${response.status}`;
    try {
      const errBody = await response.json();
      message = errBody.detail || errBody.message || errBody.title || message;
    } catch {
      // ignore non-JSON error body
    }
    throw new Error(message);
  }

  if (response.status === 204) return null;
  const text = await response.text();
  return text ? JSON.parse(text) : null;
};
