<!--
  Halaman Penuh Profil Pengguna (macOS Frosted Aqua Glass Window)
  Tema Segar Sumber Daya Air (Zero Navy Blue)
  SIPeKaK DPUPR Karimun - Dinas Pekerjaan Umum dan Penataan Ruang Kabupaten Karimun
  Developer ID / Signature: Oultra29
-->
<script setup>
import { computed, onMounted, onUnmounted, reactive, watch } from 'vue';
import ProfileSidebar from './profile/ProfileSidebar.vue';
import ProfileBiodataTab from './profile/ProfileBiodataTab.vue';

const props = defineProps({
  show: { type: Boolean, required: true },
  user: { type: Object, default: null }
});

const emit = defineEmits(['close', 'updated']);

const notif = reactive({
  show: false,
  type: 'success',
  message: ''
});

const profil = reactive({
  id: '',
  username: '',
  nama_lengkap: '',
  nip: '',
  whatsapp: '',
  no_wa: '',
  photo: '',
  foto: '',
  jabatan: '',
  email: '',
  role: ''
});

const showNotif = ({ type, message }) => {
  notif.type = type;
  notif.message = message;
  notif.show = true;
  setTimeout(() => {
    notif.show = false;
  }, 4000);
};

const applyUserData = (source) => {
  if (!source || typeof source !== 'object') return;
  profil.id = source.id ?? profil.id;
  profil.username = source.username ?? profil.username;
  profil.nama_lengkap = source.nama_lengkap ?? source.nama ?? source.name ?? profil.nama_lengkap;
  profil.nip = source.nip ?? profil.nip;
  profil.whatsapp = source.whatsapp ?? source.no_wa ?? source.no_hp ?? profil.whatsapp;
  profil.no_wa = source.no_wa ?? source.whatsapp ?? profil.no_wa;
  profil.photo = source.photo ?? profil.photo;
  profil.foto = source.foto ?? profil.foto;
  profil.jabatan = source.jabatan ?? profil.jabatan;
  profil.email = source.email ?? profil.email;
  profil.role = source.role ?? profil.role;
};

const initProfil = () => {
  const storageKeys = ['user', 'userData', 'auth_user'];
  for (const key of storageKeys) {
    const raw = localStorage.getItem(key);
    if (raw) {
      try {
        applyUserData(JSON.parse(raw));
        break;
      } catch {
        // Abaikan jika JSON tidak valid
      }
    }
  }
  if (props.user) {
    applyUserData(props.user);
  }
};

watch(
  () => [props.show, props.user],
  ([isShown]) => {
    if (isShown) {
      notif.show = false;
      initProfil();
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
  },
  { immediate: true, deep: true }
);

const avatarUrl = computed(() => {
  const rawPhoto = profil.photo || profil.foto;
  if (rawPhoto && typeof rawPhoto === 'string') {
    const trimmed = rawPhoto.trim();
    if (trimmed) {
      if (trimmed.startsWith('http://') || trimmed.startsWith('https://') || trimmed.startsWith('data:image')) {
        return trimmed;
      }
      const baseURL = (import.meta.env.VITE_API_URL || '').replace(/\/+$/, '');
      return `${baseURL}${trimmed.startsWith('/') ? '' : '/'}${trimmed}`;
    }
  }
  const seed = profil.username || profil.nip || 'user';
  return `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(seed)}`;
});

const namaTampil = computed(() => profil.nama_lengkap || profil.username || '-');
const whatsappTampil = computed(() => profil.whatsapp || profil.no_wa || '-');

const handleBiodataSaved = (updatedData) => {
  applyUserData(updatedData);
  emit('updated', { ...profil });
};

const handlePhotoUpdated = (newPhotoUrl) => {
  profil.photo = newPhotoUrl;
  profil.foto = newPhotoUrl;
  emit('updated', { ...profil });
};

const tutupHalamanProfil = () => {
  document.body.style.overflow = '';
  emit('close');
};

const handleKeydown = (e) => {
  if (e.key === 'Escape' && props.show) {
    tutupHalamanProfil();
  }
};

onMounted(() => window.addEventListener('keydown', handleKeydown));
onUnmounted(() => {
  window.removeEventListener('keydown', handleKeydown);
  document.body.style.overflow = '';
});
</script>

<template>
  <Teleport to="body">
    <div
      v-if="show"
      data-developer-id="Oultra29"
      class="font-extrabold fixed inset-0 z-[9999] overflow-y-auto bg-white/45 backdrop-blur-xl px-4 py-6 sm:px-6 sm:py-10 flex items-start justify-center"
    >
      <!-- Wadah Utama macOS Frosted Aqua Glass Window -->
      <div
        class="font-extrabold w-full max-w-5xl rounded-3xl overflow-hidden bg-white/95 text-slate-900 border border-sky-200/90 shadow-[0_28px_70px_rgba(13,148,136,0.28)] backdrop-blur-2xl backdrop-saturate-150 relative my-auto"
      >

        <!-- Window Title Bar Segar SDA -->
        <div
          class="font-extrabold px-5 py-3.5 bg-white    text-slate-900 border-b border-sky-300/40 flex items-center justify-between gap-4"
        >
          <div class="font-extrabold flex items-center gap-2">
            <button
              type="button"
              title="Tutup Halaman Profil"
              @click="tutupHalamanProfil"
              class="font-extrabold w-3.5 h-3.5 rounded-full bg-[#FF5F56] hover:brightness-110 border border-black/20 transition cursor-pointer"
            ></button>
            <span class="font-extrabold w-3.5 h-3.5 rounded-full bg-[#FFBD2E] border border-black/20"></span>
            <span class="font-extrabold w-3.5 h-3.5 rounded-full bg-[#27C93F] border border-black/20"></span>
            <span class="ml-3 text-[11px] font-extrabold tracking-wider uppercase text-amber-200">
              Profil Pengguna &bull; SIPeKaK DPUPR
            </span>
          </div>

          <button
            type="button"
            @click="tutupHalamanProfil"
            class="px-3.5 py-1.5 rounded-xl bg-white text-slate-700 hover:bg-amber-50 text-xs font-extrabold border border-amber-200 shadow-xs transition flex items-center gap-1.5 cursor-pointer active:scale-[0.98]"
          >
            <svg class="font-extrabold w-3.5 h-3.5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2.2"
                d="M10 19l-7-7m0 0l7-7m-7 7h18"
              />
            </svg>
            <span>Kembali</span>
          </button>
        </div>

        <!-- Banner Notifikasi -->
        <div
          v-if="notif.show"
          :class="
            notif.type === 'success'
              ? 'bg-white border-blue-200 text-slate-900'
              : 'bg-rose-50 border-rose-200 text-rose-800'
          "
          class="mx-5 sm:mx-7 mt-5 px-4 py-3 rounded-xl border text-xs font-semibold flex items-center justify-between"
        >
          <span>{{ notif.message }}</span>
          <button
            type="button"
            @click="notif.show = false"
            class="font-bold ml-4 cursor-pointer"
          >
            &#10005;
          </button>
        </div>

        <!-- Konten 2 Kolom Modular -->
        <div class="p-5 sm:p-7 grid grid-cols-1 lg:grid-cols-12 gap-6">
          <ProfileSidebar
            :profil="profil"
            :avatarUrl="avatarUrl"
            :namaTampil="namaTampil"
            @photo-updated="handlePhotoUpdated"
            @notify="showNotif"
          />

          <div
            class="lg:col-span-8 rounded-2xl bg-sky-50/45 border border-sky-200/80 p-6 flex flex-col justify-between"
          >
            <ProfileBiodataTab
              :profil="profil"
              :namaTampil="namaTampil"
              :whatsappTampil="whatsappTampil"
              @saved="handleBiodataSaved"
              @notify="showNotif"
            />

            <div
              class="mt-6 pt-4 border-t border-sky-200/80 flex flex-wrap items-center justify-between gap-2 text-[11px] text-blue-700/80 font-medium"
            >
              <span>SIPeKaK &bull; DPUPR Kab. Karimun</span>
              <span class="font-mono font-bold text-slate-700">ID: Oultra29</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  </Teleport>
</template>

<style scoped>
/* === OULTRA29_PEMBAYARAN_INPUT_EXTRABOLD === */
[data-page="input-pembayaran"] h1,
[data-page="input-pembayaran"] p,
[data-page="input-pembayaran"] button,
[data-page="input-pembayaran"] span {
  font-weight: 800;
}
</style>
