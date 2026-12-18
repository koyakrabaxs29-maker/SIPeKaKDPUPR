<!--
  Tab Keamanan & Ubah Kata Sandi - SIPeKaK DPUPR Karimun
  Tema Segar Sumber Daya Air (Frosted Aqua Glass, Zero Navy Blue)
  Developer ID / Signature: Oultra29
-->
<script setup>
import { getOultraGpsCoords } from "../../../utils/oultraGeo.js"; // [Oultra29]
import { reactive, ref } from 'vue';
import axios from 'axios';

const emit = defineEmits(['notify']);

const saving = ref(false);

const formPassword = reactive({
  passwordLama: '',
  passwordBaru: '',
  konfirmasiPassword: ''
});

const showPass = reactive({
  lama: false,
  baru: false,
  konfirmasi: false
});

const simpanPassword = async () => {
  if (!formPassword.passwordLama || !formPassword.passwordBaru) {
    emit('notify', { type: 'error', message: 'Harap isi password lama dan password baru.' });
    return;
  }
  if (formPassword.passwordBaru.length < 6) {
    emit('notify', { type: 'error', message: 'Password baru minimal terdiri dari 6 karakter.' });
    return;
  }
  if (formPassword.passwordBaru !== formPassword.konfirmasiPassword) {
    emit('notify', { type: 'error', message: 'Konfirmasi password baru tidak cocok.' });
    return;
  }

  saving.value = true;
  try {
    const token = localStorage.getItem('token');
    const baseURL = import.meta.env.VITE_API_URL || '';
    const headers = {
      Authorization: `Bearer ${token}`,
      'X-Developer-ID': 'Oultra29'
    };
    const payload = {
      passwordLama: formPassword.passwordLama,
      passwordBaru: formPassword.passwordBaru,
      oldPassword: formPassword.passwordLama,
      newPassword: formPassword.passwordBaru
    };

    try {
      await axios.put(`${baseURL}/api/auth/change-password`, payload, { headers });
    } catch (putErr) {
      if (putErr.response?.status === 404) {
        await axios.post(`${baseURL}/api/auth/change-password`, payload, { headers });
      } else {
        throw putErr;
      }
    }

    formPassword.passwordLama = '';
    formPassword.passwordBaru = '';
    formPassword.konfirmasiPassword = '';
    emit('notify', { type: 'success', message: 'Kata sandi akun berhasil diperbarui.' });
  } catch (err) {
    emit('notify', {
      type: 'error',
      message:
        err.response?.data?.message ||
        'Gagal memperbarui kata sandi. Periksa kembali password lama Anda.'
    });
  } finally {
    saving.value = false;
  }
};
</script>

<template>
  <div data-developer-id="Oultra29" class="space-y-5">
    <div class="pb-4 border-b border-sky-100">
      <h3 class="text-base font-bold text-slate-900">
        Keamanan &amp; Ubah Kata Sandi
      </h3>
      <p class="text-xs text-blue-700/80 mt-0.5">
        Perbarui kata sandi secara berkala untuk menjaga keamanan akses akun SIPeKaK Anda.
      </p>
    </div>

    <form @submit.prevent="simpanPassword" class="space-y-4 max-w-md">
      <div>
        <label class="block text-[12px] font-bold uppercase tracking-wider text-slate-800 mb-1.5">
          Password Lama
        </label>
        <div class="relative">
          <input
            v-model="formPassword.passwordLama"
            :type="showPass.lama ? 'text' : 'password'"
            placeholder="Masukkan password saat ini"
            class="w-full px-4 py-2.5 pr-16 rounded-xl bg-white border border-sky-200 focus:border-blue-600 focus:ring-2 focus:ring-blue-500/15 focus:outline-none text-sm text-slate-900"
          />
          <button
            type="button"
            @click="showPass.lama = !showPass.lama"
            class="absolute right-3 top-1/2 -translate-y-1/2 text-[12px] font-bold text-sky-700 hover:text-slate-800 cursor-pointer"
          >
            {{ showPass.lama ? 'Tutup' : 'Lihat' }}
          </button>
        </div>
      </div>

      <div>
        <label class="block text-[12px] font-bold uppercase tracking-wider text-slate-800 mb-1.5">
          Password Baru
        </label>
        <div class="relative">
          <input
            v-model="formPassword.passwordBaru"
            :type="showPass.baru ? 'text' : 'password'"
            placeholder="Minimal 6 karakter"
            class="w-full px-4 py-2.5 pr-16 rounded-xl bg-white border border-sky-200 focus:border-blue-600 focus:ring-2 focus:ring-blue-500/15 focus:outline-none text-sm text-slate-900"
          />
          <button
            type="button"
            @click="showPass.baru = !showPass.baru"
            class="absolute right-3 top-1/2 -translate-y-1/2 text-[12px] font-bold text-sky-700 hover:text-slate-800 cursor-pointer"
          >
            {{ showPass.baru ? 'Tutup' : 'Lihat' }}
          </button>
        </div>
      </div>

      <div>
        <label class="block text-[12px] font-bold uppercase tracking-wider text-slate-800 mb-1.5">
          Konfirmasi Password Baru
        </label>
        <div class="relative">
          <input
            v-model="formPassword.konfirmasiPassword"
            :type="showPass.konfirmasi ? 'text' : 'password'"
            placeholder="Ulangi password baru"
            class="w-full px-4 py-2.5 pr-16 rounded-xl bg-white border border-sky-200 focus:border-blue-600 focus:ring-2 focus:ring-blue-500/15 focus:outline-none text-sm text-slate-900"
          />
          <button
            type="button"
            @click="showPass.konfirmasi = !showPass.konfirmasi"
            class="absolute right-3 top-1/2 -translate-y-1/2 text-[12px] font-bold text-sky-700 hover:text-slate-800 cursor-pointer"
          >
            {{ showPass.konfirmasi ? 'Tutup' : 'Lihat' }}
          </button>
        </div>
      </div>

      <div class="pt-2">
        <button
          type="submit"
          :disabled="saving"
          class="px-5 py-2.5 rounded-xl bg-white from-white to-cyan-600 hover:from-blue-500 hover:to-cyan-500 text-slate-900 text-xs font-bold shadow-xs transition cursor-pointer disabled:opacity-60"
        >
          {{ saving ? 'Memperbarui...' : 'Simpan Password Baru' }}
        </button>
      </div>
    </form>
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
