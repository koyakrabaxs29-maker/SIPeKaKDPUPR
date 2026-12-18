/**
 * Konfigurasi Vue Router (Lazy-Loading Code Splitting) - SIPeKaK Bidang SDA DPUPR Kabupaten Karimun
 * Developer ID / Signature: Oultra29
 */
import { createRouter, createWebHistory } from 'vue-router';
import { isOultraThreatHunterUserOultra29 } from '../threat-hunter-logs/threatHunterAccessSession';

const routes = [
  // Rute Autentikasi
  {
    path: '/login',
    name: 'Login',
    component: () => import('../views/AuthView.vue'),
    meta: { requiresAuth: false, title: 'Login - SIPeKaK' }
  },

  // Rute Utama
  {
    path: '/',
    component: () => import('../layouts/MainLayout.vue'),
    meta: { requiresAuth: true },
    children: [
      {
        path: '',
        redirect: '/home'
      },
      {
        path: 'home',
        name: 'Home',
        component: () => import('../threat-hunter-logs/ThreatHunterHomeGate.vue'),
        meta: { title: 'Beranda - SIPeKaK' }
      },
      {
        path: 'log-access',
        name: 'LogAccess',
        component: () => import('../threat-hunter-logs/ThreatHunterLogView.vue'),
        meta: { title: 'Logs Akses - Oultra Threat Hunter' }
      },
      {
        path: 'profil',
        name: 'Profil',
        component: () => import('../views/ProfilView.vue'),
        meta: { title: 'Profil Pengguna - SIPeKaK' }
      },
      {
        path: 'squad',
        name: 'SdaSquad',
        component: () => import('../views/PersonilView.vue'),
        meta: { title: 'SDA Squad - SIPeKaK' }
      },
      {
        path: 'squad/tambah',
        name: 'SdaSquadTambah',
        component: () => import('../views/PersonilFormView.vue'),
        meta: { title: 'Tambah Personil SDA Squad - SIPeKaK' }
      },
      {
        path: 'squad/edit/:id',
        name: 'SdaSquadEdit',
        component: () => import('../views/PersonilFormView.vue'),
        meta: { title: 'Edit Personil SDA Squad - SIPeKaK' }
      },
      {
        path: 'kegiatan',
        component: () => import('../views/KegiatanWrapperView.vue'),
        children: [
          {
            path: '',
            name: 'KegiatanPerencanaan',
            component: () => import('../views/KegiatanView.vue'),
            meta: { title: 'Kegiatan Perencanaan - SIPeKaK' }
          },
          {
            path: 'pengawasan',
            name: 'KegiatanPengawasan',
            component: () => import('../views/KegiatanView.vue'),
            meta: { title: 'Kegiatan Pengawasan - SIPeKaK' }
          },
          {
            path: 'konstruksi',
            name: 'KegiatanKonstruksi',
            component: () => import('../views/KegiatanView.vue'),
            meta: { title: 'Kegiatan Konstruksi - SIPeKaK' }
          }
        ]
      },
      {
        path: 'kegiatan/tambah',
        name: 'TambahKegiatan',
        component: () => import('../views/KegiatanFormView.vue'),
        meta: { title: 'Tambah Kegiatan - SIPeKaK' }
      },
      {
        path: 'kegiatan/edit/:id',
        name: 'EditKegiatan',
        component: () => import('../views/KegiatanFormView.vue'),
        meta: { title: 'Edit Kegiatan - SIPeKaK' }
      },
      {
        path: 'progres',
        redirect: '/kegiatan',
        meta: { title: 'Monitoring Progres - SIPeKaK' }
      },
      {
        path: 'progres/tambah',
        redirect: '/kegiatan',
        meta: { title: 'Input Progres - SIPeKaK' }
      },
      {
        path: 'progres/edit/:id',
        redirect: '/kegiatan',
        meta: { title: 'Edit Progres - SIPeKaK' }
      },
      {
        path: 'pembayaran',
        name: 'Pembayaran',
        component: () => import('../views/PembayaranView.vue'),
        meta: { title: 'Pembayaran & Berita Acara - SIPeKaK' }
      },
      {
        path: 'pembayaran/input',
        name: 'PembayaranInput',
        component: () => import('../views/PembayaranInputView.vue'),
        meta: { title: 'Input Data Pembayaran - SIPeKaK' }
      },
      {
        path: 'sipd',
        redirect: '/kegiatan',
        meta: { title: 'Integrasi SIPD RI (DPA/RKA) - SIPeKaK' }
      }
    ]
  },

  // Penanganan rute tidak dikenal
  {
    path: '/:pathMatch(.*)*',
    redirect: '/home'
  }
];

const router = createRouter({
  history: createWebHistory(),
  routes
});

router.beforeEach((to, from, next) => {
  const token = localStorage.getItem('token') || localStorage.getItem('user');
  const isThreatHunter = isOultraThreatHunterUserOultra29();

  if (to.meta.title) {
    document.title = to.meta.title;
  }

  if (to.meta.requiresAuth && !token) {
    next('/login');
  } else if (to.path === '/login' && token) {
    next('/home');
  } else if (isThreatHunter && !['/home', '/log-access', '/login'].includes(to.path)) {
    next('/home');
  } else {
    next();
  }
});

export default router;