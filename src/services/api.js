import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 30000,
});

// Request interceptor - inject token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('pharmacy_auth_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor - handle errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response) {
      const { status } = error.response;
      if (status === 401) {
        localStorage.removeItem('pharmacy_auth_token');
        localStorage.removeItem('pharmacy_auth_user');
        window.location.href = '/login';
      }
      if (status === 403) {
        return Promise.reject(new Error('Accès refusé. Permissions insuffisantes.'));
      }
      if (status >= 500) {
        return Promise.reject(new Error('Erreur serveur. Veuillez réessayer.'));
      }
      const message = error.response.data?.message || 'Une erreur inattendue est survenue.';
      return Promise.reject(new Error(message));
    }
    if (error.request) {
      return Promise.reject(new Error('Impossible de joindre le serveur.'));
    }
    return Promise.reject(error);
  }
);

export default api;
