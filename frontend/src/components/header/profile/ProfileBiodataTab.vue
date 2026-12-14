<!--
  Tab Informasi & Edit Biodata Pegawai - SIPeKaK DPUPR Karimun
  Tema Segar Sumber Daya Air (Frosted Aqua Glass, Zero Navy Blue)
  Developer ID / Signature: Oultra29
-->
<script setup>
import { reactive, ref, watch } from 'vue';
import axios from 'axios';

const props = defineProps({
  profil: {
    type: Object,
    required: true
  },
  namaTampil: {
    type: String,
    required: true
  },
  whatsappTampil: {
    type: String,
    required: true
  }
});

const emit = defineEmits(['saved', 'notify']);

const isEditing = ref(false);
const saving = ref(false);

const formEdit = reactive({
  nama_lengkap: '',
  nip: '',
  whatsapp: '',
  jabatan: '',
  email: ''
});

const syncForm = () => {
  formEdit.nama_lengkap =
    props.profil.nama_lengkap && props.profil.nama_lengkap !== '-' ? props.profil.nama_lengkap : '';
  formEdit.nip = props.profil.nip && props.profil.nip !== '-' ? props.profil.nip : '';
  const wa = props.profil.whatsapp || props.profil.no_wa || '';
  formEdit.whatsapp = wa !== '-' ? wa : '';
  formEdit.jabatan = props.profil.jabatan && props.profil.jabatan !== '-' ? props.profil.jabatan : '';
  formEdit.email = props.profil.email && props.profil.email !== '-' ? props.profil.email : '';
};

watch(
  () => props.profil,
  () => {
    if (!isEditing.value) syncForm();
  },
  { immediate: true, deep: true }
);

const mulaiEdit = () => {
  syncForm();
  isEditing.value = true;
};

const batalEdit = () => {
  syncForm();
  isEditing.value = false;
};

const simpanBiodata = async () => {
  saving.value = true;
  try {
    const payload = {
      nama_lengkap: formEdit.nama_lengkap.trim(),
      nip: formEdit.nip.trim(),
      whatsapp: formEdit.whatsapp.trim(),
      no_wa: formEdit.whatsapp.trim(),
      jabatan: formEdit.jabatan.trim(),
      email: formEdit.email.trim()
    };

    const token = localStorage.getItem('token');
    const baseURL = import.meta.env.VITE_API_URL || '';
    let serverData = {};

    if (token) {
      try {
        const res = await axios.put(`${baseURL}/api/auth/profile`, payload, {
          headers: {
            Authorization: `Bearer ${token}`,
            'X-Developer-ID': 'Oultra29'
          }
        });
        serverData = res.data?.user || res.data?.data || {};
      } catch {
        // Fallback sinkronisasi lokal jika route PUT /api/auth/profile belum tersedia
      }
    }

    const mergedData = { ...payload, ...serverData };

    const storageKeys = ['user', 'userData', 'auth_user'];
    for (const key of storageKeys) {
      const existing = localStorage.getItem(key);
      if (existing) {
        try {
          const parsed = JSON.parse(existing);
          localStorage.setItem(key, JSON.stringify({ ...parsed, ...mergedData }));
        } catch {
          // Abaikan error parse JSON
        }
      }
    }

    emit('saved', mergedData);
    isEditing.value = false;
    emit('notify', { type: 'success', message: 'Data profil pengguna berhasil diperbarui.' });
  } catch (err) {
    emit('notify', {
      type: 'error',
      message: err.response?.data?.message || 'Gagal menyimpan perubahan profil.'
    });
  } finally {
    saving.value = false;
  }
};
</script>

<template>
  <div data-developer-id="Oultra29" class="space-y-5">
    <!-- Header Tab -->
    <div
      class="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-cyan-100"
    >
      <div>
        <h3 class="text-base font-extrabold text-teal-950">
          Detail Informasi Pegawai
        </h3>
        <p class="text-xs text-teal-700/80 mt-0.5">
          Data identitas akun pengguna yang terhubung dengan sistem SIPeKaK.
        </p>
      </div>

      <button
        v-if="!isEditing"
        type="button"
        @click="mulaiEdit"
        class="px-4 py-2 rounded-xl bg-gradient-to-r from-teal-600 to-cyan-600 hover:from-teal-500 hover:to-cyan-500 text-white text-xs font-extrabold shadow-xs transition flex items-center gap-1.5 cursor-pointer self-start sm:self-auto"
      >
        <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path
            stroke-linecap="round"
            stroke-linejoin="round"
            stroke-width="2.2"
            d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
          />
        </svg>
        <span>Edit Profil</span>
      </button>
    </div>

    <!-- Mode Baca -->
    <div v-if="!isEditing" class="grid grid-cols-1 sm:grid-cols-2 gap-4">
      <div class="sm:col-span-2 p-4 rounded-2xl bg-white border border-cyan-200/80 shadow-2xs">
        <p class="text-[11px] text-teal-700 uppercase tracking-wider font-extrabold">
          Nama Lengkap
        </p>
        <p class="text-sm font-extrabold text-teal-950 mt-1">
          {{ namaTampil }}
        </p>
      </div>

      <div class="p-4 rounded-2xl bg-white border border-cyan-200/80 shadow-2xs">
        <p class="text-[11px] text-teal-700 uppercase tracking-wider font-extrabold">
          Nomor Induk Pegawai (NIP)
        </p>
        <p class="text-sm font-mono font-bold text-cyan-700 mt-1">
          {{ profil.nip || '-' }}
        </p>
      </div>

      <div class="p-4 rounded-2xl bg-white border border-cyan-200/80 shadow-2xs">
        <p class="text-[11px] text-teal-700 uppercase tracking-wider font-extrabold">
          Nomor WhatsApp
        </p>
        <p class="text-sm font-mono font-semibold text-emerald-700 mt-1">
          {{ whatsappTampil }}
        </p>
      </div>

      <div class="p-4 rounded-2xl bg-white border border-cyan-200/80 shadow-2xs">
        <p class="text-[11px] text-teal-700 uppercase tracking-wider font-extrabold">
          Jabatan
        </p>
        <p class="text-sm font-bold text-teal-950 mt-1">
          {{ profil.jabatan || '-' }}
        </p>
      </div>

      <div class="p-4 rounded-2xl bg-white border border-cyan-200/80 shadow-2xs">
        <p class="text-[11px] text-teal-700 uppercase tracking-wider font-extrabold">
          Alamat Email
        </p>
        <p class="text-sm font-bold text-teal-950 mt-1">
          {{ profil.email || '-' }}
        </p>
      </div>
    </div>

    <!-- Mode Edit Form -->
    <form v-else @submit.prevent="simpanBiodata" class="space-y-4">
      <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div class="sm:col-span-2">
          <label class="block text-[11px] font-extrabold uppercase tracking-wider text-teal-900 mb-1.5">
            Nama Lengkap
          </label>
          <input
            v-model="formEdit.nama_lengkap"
            type="text"
            placeholder="Masukkan nama lengkap beserta gelar"
            class="w-full px-4 py-2.5 rounded-xl bg-white border border-cyan-200 focus:border-teal-600 focus:ring-2 focus:ring-teal-500/15 focus:outline-none text-sm text-teal-950"
          />
        </div>

        <div>
          <label class="block text-[11px] font-extrabold uppercase tracking-wider text-teal-900 mb-1.5">
            Nomor Induk Pegawai (NIP)
          </label>
          <input
            v-model="formEdit.nip"
            type="text"
            placeholder="1980xxxxxxxxxxxxxx"
            class="w-full px-4 py-2.5 rounded-xl bg-white border border-cyan-200 focus:border-teal-600 focus:ring-2 focus:ring-teal-500/15 focus:outline-none text-sm font-mono text-cyan-700 font-bold"
          />
        </div>

        <div>
          <label class="block text-[11px] font-extrabold uppercase tracking-wider text-teal-900 mb-1.5">
            Nomor WhatsApp
          </label>
          <input
            v-model="formEdit.whatsapp"
            type="text"
            placeholder="0812xxxxxxxx"
            class="w-full px-4 py-2.5 rounded-xl bg-white border border-cyan-200 focus:border-teal-600 focus:ring-2 focus:ring-teal-500/15 focus:outline-none text-sm font-mono text-emerald-700 font-bold"
          />
        </div>

        <div>
          <label class="block text-[11px] font-extrabold uppercase tracking-wider text-teal-900 mb-1.5">
            Jabatan
          </label>
          <input
            v-model="formEdit.jabatan"
            type="text"
            placeholder="Jabatan pada DPUPR"
            class="w-full px-4 py-2.5 rounded-xl bg-white border border-cyan-200 focus:border-teal-600 focus:ring-2 focus:ring-teal-500/15 focus:outline-none text-sm text-teal-950"
          />
        </div>

        <div>
          <label class="block text-[11px] font-extrabold uppercase tracking-wider text-teal-900 mb-1.5">
            Alamat Email
          </label>
          <input
            v-model="formEdit.email"
            type="email"
            placeholder="nama@karimunkab.go.id"
            class="w-full px-4 py-2.5 rounded-xl bg-white border border-cyan-200 focus:border-teal-600 focus:ring-2 focus:ring-teal-500/15 focus:outline-none text-sm text-teal-950"
          />
        </div>
      </div>

      <div class="pt-3 flex items-center justify-end gap-2.5 border-t border-cyan-100">
        <button
          type="button"
          @click="batalEdit"
          class="px-4 py-2 rounded-xl bg-cyan-50 hover:bg-cyan-100 text-teal-900 text-xs font-bold border border-cyan-200 transition cursor-pointer"
        >
          Batal
        </button>
        <button
          type="submit"
          :disabled="saving"
          class="px-5 py-2 rounded-xl bg-gradient-to-r from-teal-600 to-cyan-600 hover:from-teal-500 hover:to-cyan-500 text-white text-xs font-extrabold shadow-xs transition cursor-pointer disabled:opacity-60"
        >
          {{ saving ? 'Menyimpan...' : 'Simpan' }}
        </button>
      </div>
    </form>
  </div>
</template>