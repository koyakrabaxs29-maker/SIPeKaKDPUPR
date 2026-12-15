/**
 * Konfigurasi Axios Client - SIPeKaK DPUPR Karimun
 * Developer ID / Signature: Oultra29
 */
import axios from 'axios';

const api = axios.create({
  baseURL: '/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

// Otomatis sertakan JWT Token valid di setiap request
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');

    // Bersihkan token statis lama jika masih tersisa di browser
    if (token && token.split('.').length !== 3) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      return config;
    }

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    // Biarkan browser menetapkan boundary otomatis saat upload file FormData
    if (config.data instanceof FormData) {
      delete config.headers['Content-Type'];
    }

    return config;
  },
  (error) => Promise.reject(error)
);

// Tangani otomatis sesi berakhir / token ditolak (401)
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401 && !error.config?.url?.includes('/auth/login')) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      if (window.location.pathname !== '/login') {
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);


// Manajemen Sesi Aman: Auto-Logout Otomatis Jika Tidak Aktif Selama 30 Menit
const IDLE_TIMEOUT_MS = 30 * 60 * 1000;
let idleTimer = null;

const triggerAutoLogout = () => {
  const token = localStorage.getItem('token');
  if (!token) return;

  fetch('/api/auth/logout', {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}` },
  }).catch(() => {});

  localStorage.removeItem('token');
  localStorage.removeItem('user');
  if (window.location.pathname !== '/login') {
    window.location.href = '/login';
  }
};

const resetIdleTimer = () => {
  if (idleTimer) clearTimeout(idleTimer);
  if (localStorage.getItem('token')) {
    idleTimer = setTimeout(triggerAutoLogout, IDLE_TIMEOUT_MS);
  }
};

if (typeof window !== 'undefined' && !window.__oultra29IdleBound) {
  window.__oultra29IdleBound = true;
  ['click', 'keydown', 'mousemove', 'scroll', 'touchstart'].forEach((evt) => {
    window.addEventListener(evt, resetIdleTimer, { passive: true });
  });
  resetIdleTimer();
}

export default api;
