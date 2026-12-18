<!--
  Sidebar Identitas & Upload Foto Pegawai - SIPeKaK DPUPR Karimun
  Tema Segar Sumber Daya Air (Frosted Aqua Glass, Zero Navy Blue)
  Developer ID / Signature: Oultra29
-->
<script setup>
import { getOultraGpsCoords } from "../../../utils/oultraGeo.js"; // [Oultra29]
import { computed, ref, watch } from 'vue';
import { isCrossBidangEntity, resolveSotkLabel } from '../../../utils/sotkHelper'; // Developer ID: Oultra29
import axios from 'axios';

const props = defineProps({
  profil: {
    type: Object,
    required: true
  },
  avatarUrl: {
    type: String,
    required: true
  },
  namaTampil: {
    type: String,
    required: true
  }
});

const emit = defineEmits(['photo-updated', 'notify']);

const fileInput = ref(null);
const uploading = ref(false);
const imgError = ref(false);

watch(
  () => props.avatarUrl,
  () => {
    imgError.value = false;
  }
);

const hasCustomPhoto = computed(() => Boolean(props.profil.photo || props.profil.foto));
const isCrossBidang = computed(() => isCrossBidangEntity(props.profil || {}));
const activeSotkLabel = computed(() => resolveSotkLabel(props.profil || {})); // Developer ID: Oultra29
const showImage = computed(() => Boolean(props.avatarUrl) && !imgError.value);

const initials = computed(() => {
  const clean = String(props.namaTampil || props.profil?.nama_lengkap || props.profil?.nama || 'SDA').trim();
  const parts = clean.split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'SDA';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
});

// Developer ID: Oultra29 — Bersihkan path foto profil 404 agar tidak memicu request berulang
const handleImageError = () => {
  imgError.value = true;
  const currentUrl = String(props.avatarUrl || props.profil?.photo || props.profil?.foto || '');
  if (/uploads\/profiles\//i.test(currentUrl)) {
    try {
      ['user', 'auth_user', 'profil_user', 'userData'].forEach((key) => {
        const raw = localStorage.getItem(key);
        if (!raw) return;
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === 'object') {
          if (/uploads\/profiles\//i.test(String(parsed.photo || ''))) parsed.photo = '';
          if (/uploads\/profiles\//i.test(String(parsed.foto || ''))) parsed.foto = '';
          if (parsed.user && typeof parsed.user === 'object') {
            if (/uploads\/profiles\//i.test(String(parsed.user.photo || ''))) parsed.user.photo = '';
            if (/uploads\/profiles\//i.test(String(parsed.user.foto || ''))) parsed.user.foto = '';
          }
          localStorage.setItem(key, JSON.stringify(parsed));
        }
      });
    } catch (err) {
      console.warn('[Oultra29] Gagal membersihkan cache foto di localStorage:', err);
    }
    emit('photo-updated', '');
  }
};

const triggerPilihFoto = () => {
  if (!uploading.value) {
    fileInput.value?.click();
  }
};

const compressImage = (file, maxDimension = 320, quality = 0.85) => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        let { width, height } = img;

        if (width > height) {
          if (width > maxDimension) {
            height = Math.round((height * maxDimension) / width);
            width = maxDimension;
          }
        } else if (height > maxDimension) {
          width = Math.round((width * maxDimension) / height);
          height = maxDimension;
        }

        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/jpeg', quality));
      };
      img.onerror = reject;
      img.src = e.target.result;
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
};

const syncPhotoToLocalStorage = (photoValue) => {
  const storageKeys = ['user', 'userData', 'auth_user'];
  for (const key of storageKeys) {
    const existing = localStorage.getItem(key);
    if (existing) {
      try {
        const parsed = JSON.parse(existing);
        localStorage.setItem(
          key,
          JSON.stringify({ ...parsed, photo: photoValue, foto: photoValue })
        );
      } catch {
        // Abaikan error parse JSON
      }
    }
  }
};

const handleFileChange = async (event) => {
  const file = event.target.files?.[0];
  if (!file) return;

  const allowedTypes = ['image/jpeg', 'image/png', 'image/webp'];
  if (!allowedTypes.includes(file.type)) {
    emit('notify', {
      type: 'error',
      message: 'Format foto harus berupa JPG, PNG, atau WebP.'
    });
    event.target.value = '';
    return;
  }

  if (file.size > 5 * 1024 * 1024) {
    emit('notify', {
      type: 'error',
      message: 'Ukuran file foto maksimal 5 MB.'
    });
    event.target.value = '';
    return;
  }

  uploading.value = true;
  try {
    const compressedDataUrl = await compressImage(file, 320, 0.85);
    let finalPhotoUrl = compressedDataUrl;

    const token = localStorage.getItem('token');
    const baseURL = import.meta.env.VITE_API_URL || '';

    if (token) {
      try {
        const formData = new FormData();
        formData.append('photo', file);

        const res = await axios.post(`${baseURL}/api/auth/photo`, formData, {
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'multipart/form-data',
            'X-Developer-ID': 'Oultra29'
          }
        });

        const serverPhoto =
          res.data?.photo || res.data?.foto || res.data?.user?.photo || res.data?.user?.foto;
        if (serverPhoto) {
          finalPhotoUrl = serverPhoto.startsWith('/') ? `${baseURL}${serverPhoto}` : serverPhoto;
        }
      } catch {
        try {
          await axios.put(
            `${baseURL}/api/auth/profile`,
            { photo: compressedDataUrl, foto: compressedDataUrl },
            {
              headers: {
                Authorization: `Bearer ${token}`,
                'X-Developer-ID': 'Oultra29'
              }
            }
          );
        } catch {
          // Fallback tetap menyimpan secara lokal agar langsung tampil di aplikasi
        }
      }
    }

    imgError.value = false;
    syncPhotoToLocalStorage(finalPhotoUrl);
    emit('photo-updated', finalPhotoUrl);
    emit('notify', { type: 'success', message: 'Foto profil berhasil diperbarui.' });
  } catch {
    emit('notify', { type: 'error', message: 'Gagal memproses file foto.' });
  } finally {
    uploading.value = false;
    event.target.value = '';
  }
};

const hapusFotoProfil = async () => {
  uploading.value = true;
  try {
    const token = localStorage.getItem('token');
    const baseURL = import.meta.env.VITE_API_URL || '';

    if (token) {
      try {
        await axios.put(
          `${baseURL}/api/auth/profile`,
          { photo: '', foto: '' },
          {
            headers: {
              Authorization: `Bearer ${token}`,
              'X-Developer-ID': 'Oultra29'
            }
          }
        );
      } catch {
        // Abaikan jika endpoint belum tersedia
      }
    }

    imgError.value = false;
    syncPhotoToLocalStorage('');
    emit('photo-updated', '');
    emit('notify', { type: 'success', message: 'Foto profil dikembalikan ke avatar default.' });
  } finally {
    uploading.value = false;
  }
};
</script>

<template>
  <div
    data-developer-id="Oultra29"
    class="lg:col-span-4 rounded-2xl bg-sky-50/55 border border-sky-200/85 p-6 flex flex-col items-center text-center justify-between"
  >
    <!-- Identitas Utama Pegawai -->
    <div class="w-full flex flex-col items-center">
      <div class="relative group mb-3">
        <img
          v-if="showImage"
          :src="avatarUrl"
          alt="Foto Profil"
          @error="handleImageError"
          class="w-28 h-28 rounded-full object-cover border-2 border-amber-400 shadow-[0_6px_24px_rgba(13,148,136,0.22)] bg-white transition duration-200 group-hover:brightness-95"
        />
        <div
          v-else
          aria-label="Foto Profil"
          class="w-28 h-28 rounded-full border-2 border-amber-400 shadow-[0_6px_24px_rgba(13,148,136,0.22)] bg-whiter from-white to-cyan-600 text-slate-900 flex items-center justify-center text-2xl font-extrabold tracking-wider transition duration-200 group-hover:brightness-95 select-none"
        >
          {{ initials }}
        </div>

        <!-- Overlay Klik untuk Ganti Foto -->
        <button
          type="button"
          :disabled="uploading"
          @click="triggerPilihFoto"
          title="Unggah Foto Profil Baru"
          class="absolute inset-0 rounded-full bg-white/55 opacity-0 group-hover:opacity-100 flex flex-col items-center justify-center text-[11px] font-bold text-slate-900 transition cursor-pointer"
        >
          <svg class="w-5 h-5 text-amber-300 mb-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path
              stroke-linecap="round"
              stroke-linejoin="round"
              stroke-width="2"
              d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z"
            />
            <path
              stroke-linecap="round"
              stroke-linejoin="round"
              stroke-width="2"
              d="M15 13a3 3 0 11-6 0 3 3 0 016 0z"
            />
          </svg>
          <span>{{ uploading ? 'Memproses...' : 'Ganti Foto' }}</span>
        </button>

        <!-- Lencana Tombol Kamera Sudut Kanan Bawah -->
        <button
          type="button"
          :disabled="uploading"
          @click="triggerPilihFoto"
          title="Pilih Foto dari Perangkat"
          class="absolute bottom-0.5 right-0.5 w-8 h-8 rounded-full bg-whiter from-white to-cyan-600 hover:from-blue-500 hover:to-cyan-500 text-slate-900 border-2 border-white shadow-md flex items-center justify-center transition cursor-pointer"
        >
          <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path
              stroke-linecap="round"
              stroke-linejoin="round"
              stroke-width="2.2"
              d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z"
            />
            <path
              stroke-linecap="round"
              stroke-linejoin="round"
              stroke-width="2.2"
              d="M15 13a3 3 0 11-6 0 3 3 0 016 0z"
            />
          </svg>
        </button>

        <input
          ref="fileInput"
          type="file"
          accept="image/jpeg,image/png,image/webp"
          class="hidden"
          @change="handleFileChange"
        />
      </div>

      <button
        v-if="hasCustomPhoto"
        type="button"
        :disabled="uploading"
        @click="hapusFotoProfil"
        class="text-[11px] font-bold text-rose-600 hover:text-rose-800 underline underline-offset-2 mb-3 cursor-pointer"
      >
        Hapus Foto
      </button>
      <div v-else class="mb-2"></div>

      <span
        v-if="profil.role"
        class="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-wider bg-amber-50 text-amber-800 border border-amber-200 mb-2"
      >
        {{ profil.role }}
      </span>

      <h2 class="text-lg font-extrabold text-slate-900 leading-snug">
        {{ namaTampil }}
      </h2>

      <p class="text-xs font-mono font-bold text-sky-700 mt-1">
        NIP. {{ profil.nip || '-' }}
      </p>

      <p v-if="profil.jabatan" class="text-xs text-slate-700/85 mt-1.5 font-medium">
        {{ profil.jabatan }}
      </p>
    </div>

    <!-- Informasi Unit Kerja & Status Akun -->
    <div class="w-full mt-6 pt-5 border-t border-sky-200/80 space-y-2.5 text-left">
      <div class="px-3.5 py-2.5 rounded-xl bg-white border border-sky-200/80 shadow-2xs">
        <div class="text-[10px] font-extrabold uppercase tracking-wider text-blue-700">
          Unit Kerja
        </div>
        <div class="text-xs font-extrabold text-slate-900 mt-0.5">{{ activeSotkLabel }}</div>
        <div v-if="!isCrossBidang" class="text-[11px] text-blue-700/80">DPUPR Kabupaten Karimun</div>
      </div>

      <div class="px-3.5 py-2.5 rounded-xl bg-white border border-sky-200/80 shadow-2xs flex items-center justify-between">
        <div>
          <div class="text-[10px] font-extrabold uppercase tracking-wider text-blue-700">
            Status Akun
          </div>
          <div class="text-xs font-extrabold text-slate-800 mt-0.5">Aktif &amp; Terverifikasi</div>
        </div>
        <span class="w-2.5 h-2.5 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.55)]"></span>
      </div>
    </div>
  </div>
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


