export const BASE_URL = '/api';

export const apiFetch = async (endpoint, options = {}) => {
  // Determine full URL
  const url = endpoint.startsWith('http') ? endpoint : `${BASE_URL}${endpoint}`;
  
  // Set default method
  const method = options.method || 'GET';

  // Execute request against real server
  const response = await fetch(url, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...options.headers
    }
  });

  // Handle server-side errors
  if (!response.ok) {
    throw new Error(`Sunucu Hatası: ${response.status}`);
  }

  // Parse JSON and return
  return await response.json();
};