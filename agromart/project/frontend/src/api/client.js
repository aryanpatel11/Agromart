import axios from 'axios';

const TOKEN_KEY = 'agromart_token';

export function getToken() {
  return localStorage.getItem(TOKEN_KEY);
}

export function setToken(token) {
  if (token) {
    localStorage.setItem(TOKEN_KEY, token);
  } else {
    localStorage.removeItem(TOKEN_KEY);
  }
}

function makeClient(baseURL) {
  const instance = axios.create({ baseURL });

  instance.interceptors.request.use((config) => {
    const token = getToken();
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  });

  instance.interceptors.response.use(
    (response) => response,
    (error) => {
      const message =
        error?.response?.data?.message ||
        error?.response?.data?.error ||
        (typeof error?.response?.data === 'string' ? error.response.data : null) ||
        error.message ||
        'Something went wrong. Please try again.';
      return Promise.reject(new Error(message));
    }
  );

  return instance;
}

export const userApi = makeClient(import.meta.env.VITE_USER_API_URL || 'http://localhost:8081');
export const productApi = makeClient(import.meta.env.VITE_PRODUCT_API_URL || 'http://localhost:8082');
export const chatApi = makeClient(import.meta.env.VITE_CHAT_API_URL || 'http://localhost:8083');
export const callApi = makeClient(import.meta.env.VITE_CALL_API_URL || 'http://localhost:8084');

export const PRODUCT_ORIGIN = import.meta.env.VITE_PRODUCT_API_URL || 'http://localhost:8082';

/** Resolves a possibly-relative photo URL (e.g. "/uploads/products/x.jpg") to an absolute URL. */
export function resolvePhotoUrl(url) {
  if (!url) return null;
  if (url.startsWith('http://') || url.startsWith('https://')) return url;
  return `${PRODUCT_ORIGIN}${url}`;
}
