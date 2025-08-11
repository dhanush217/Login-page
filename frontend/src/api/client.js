import axios from 'axios';

const API_BASE_URL = 'https://demoapi.rentass.com/api/admin';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: { 'Content-Type': 'application/json' }
});

// Attach token from localStorage
api.interceptors.request.use((config) => {
  // Accept either real token (from API login) or the mock token we set in Login.jsx for dev
  let token = localStorage.getItem('rental_admin_token');

  // If the token stored by login.js Node script exists, prefer it
  // (e.g., created earlier by CLI scripts). Keep this fallback flexible.
  if (!token) {
    const cliToken = localStorage.getItem('RENTAL_TOKEN');
    if (cliToken) token = cliToken;
  }

  if (token) {
    // Ensure we never accidentally send "Bearer dummy-token" to the API
    // If you are using mock login (dummy-token), switch to real login or paste a valid token here.
    if (token === 'dummy-token') {
      // Optionally, you can short-circuit dev mode to avoid spamming server with invalid token
      // console.warn('Using dummy-token; API will return 401. Replace with a real token by logging in via API.');
    } else {
      config.headers.Authorization = `Bearer ${token}`;
    }
  }
  return config;
});

// Global error handling: on 401, redirect to /login
api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err?.response?.status === 401) {
      // Bubble the error to show snackbar + force re-auth
      // Clear invalid token so the next visit forces login
      localStorage.removeItem('rental_admin_token');
      // Avoid redirect loops if already on login
      if (!location.pathname.startsWith('/login')) {
        // Give the UI a moment to show the snackbar
        setTimeout(() => (window.location.href = '/login'), 500);
      }
    } else if (err?.response?.status === 404) {
      // Handle 404 errors gracefully - return empty data structure
      console.warn('API endpoint not found (404):', err.config?.url);
      return Promise.resolve({ data: { data: [] } });
    } else if (!err?.response) {
      // Handle network errors or connection issues
      console.warn('Network error or server unavailable:', err.message);
      return Promise.reject({
        ...err,
        response: { status: 0, data: { message: 'Network error - server may be unavailable' } }
      });
    }
    return Promise.reject(err);
  }
);

export default api;
