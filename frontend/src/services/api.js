import { clearAuthSession } from "../utils/authSession.js";
import { getOultraGpsCoords } from "../utils/oultraGeo.js"; // [Oultra29]
import { getClientNetworkHeaders, initNetworkProbe } from '../utils/networkTracker'; // [Oultra29]
initNetworkProbe();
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
      clearAuthSession();
      Object.assign(config.headers, getClientNetworkHeaders());
    return config;
    }

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    // Biarkan browser menetapkan boundary otomatis saat upload file FormData
    if (config.data instanceof FormData) {
      delete config.headers['Content-Type'];
    }

    Object.assign(config.headers, getClientNetworkHeaders());
    return config;
  },
  (error) => Promise.reject(error)
);

// Tangani otomatis sesi berakhir / token ditolak (401)
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401 && !error.config?.url?.includes('/auth/login')) {
      clearAuthSession();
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

  clearAuthSession();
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


// [Oultra29] Sisipkan koordinat GPS otomatis pada setiap request api
api.interceptors.request.use(async (config) => {
  try {
    const geo = await getOultraGpsCoords();
    if (geo && geo.lat != null && geo.lon != null) {
      config.headers = config.headers || {};
      config.headers["x-lat"] = String(geo.lat);
      config.headers["x-lon"] = String(geo.lon);
      if (geo.acc != null) config.headers["x-accuracy"] = String(geo.acc);
    }
  } catch {}
  return config;
});
