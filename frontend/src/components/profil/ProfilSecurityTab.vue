<!--
  Tab Keamanan & Ubah Kata Sandi Pengguna
  SIPeKaK DPUPR - Kabupaten Karimun
  Developer ID / Signature: Oultra29
-->
<script setup>
import { reactive } from "vue";

defineProps({
  formPassword: { type: Object, required: true },
  saving: { type: Boolean, default: false },
});

const emit = defineEmits(["simpan-password"]);

const showPass = reactive({
  lama: false,
  baru: false,
  konfirmasi: false,
});
</script>

<template>
  <div data-developer-id="Oultra29" class="space-y-5">
    <div class="pb-4 border-b border-sky-100">
      <h3 class="text-base font-extrabold text-slate-900">
        Keamanan &amp; Ubah Kata Sandi
      </h3>
      <p class="text-xs text-blue-700/80 mt-0.5">
        Ganti kata sandi secara berkala untuk menjaga keamanan akses akun Anda.
      </p>
    </div>

    <form
      @submit.prevent="emit('simpan-password')"
      class="space-y-4 max-w-md"
    >
      <div>
        <label
          class="block text-[11px] font-extrabold uppercase tracking-wider text-slate-800 mb-1.5"
        >
          Password Lama
        </label>
        <div class="relative">
          <input
            v-model="formPassword.passwordLama"
            :type="showPass.lama ? 'text' : 'password'"
            placeholder="Masukkan password saat ini"
            class="w-full px-4 py-2.5 pr-16 rounded-xl bg-white border border-sky-200 focus:border-blue-600 focus:outline-none text-sm text-slate-900"
          />
          <button
            type="button"
            @click="showPass.lama = !showPass.lama"
            class="absolute right-3 top-1/2 -translate-y-1/2 text-[11px] font-extrabold text-sky-700 hover:text-slate-800 cursor-pointer"
          >
            {{ showPass.lama ? "Tutup" : "Lihat" }}
          </button>
        </div>
      </div>

      <div>
        <label
          class="block text-[11px] font-extrabold uppercase tracking-wider text-slate-800 mb-1.5"
        >
          Password Baru
        </label>
        <div class="relative">
          <input
            v-model="formPassword.passwordBaru"
            :type="showPass.baru ? 'text' : 'password'"
            placeholder="Minimal 6 karakter"
            class="w-full px-4 py-2.5 pr-16 rounded-xl bg-white border border-sky-200 focus:border-blue-600 focus:outline-none text-sm text-slate-900"
          />
          <button
            type="button"
            @click="showPass.baru = !showPass.baru"
            class="absolute right-3 top-1/2 -translate-y-1/2 text-[11px] font-extrabold text-sky-700 hover:text-slate-800 cursor-pointer"
          >
            {{ showPass.baru ? "Tutup" : "Lihat" }}
          </button>
        </div>
      </div>

      <div>
        <label
          class="block text-[11px] font-extrabold uppercase tracking-wider text-slate-800 mb-1.5"
        >
          Konfirmasi Password Baru
        </label>
        <div class="relative">
          <input
            v-model="formPassword.konfirmasiPassword"
            :type="showPass.konfirmasi ? 'text' : 'password'"
            placeholder="Ulangi password baru"
            class="w-full px-4 py-2.5 pr-16 rounded-xl bg-white border border-sky-200 focus:border-blue-600 focus:outline-none text-sm text-slate-900"
          />
          <button
            type="button"
            @click="showPass.konfirmasi = !showPass.konfirmasi"
            class="absolute right-3 top-1/2 -translate-y-1/2 text-[11px] font-extrabold text-sky-700 hover:text-slate-800 cursor-pointer"
          >
            {{ showPass.konfirmasi ? "Tutup" : "Lihat" }}
          </button>
        </div>
      </div>

      <div class="pt-2">
        <button
          type="submit"
          :disabled="saving"
          class="px-5 py-2.5 rounded-xl bg-white from-white to-cyan-600 hover:from-blue-500 hover:to-cyan-500 text-slate-900 text-xs font-extrabold shadow-xs transition cursor-pointer disabled:opacity-60"
        >
          {{ saving ? "Memperbarui..." : "Simpan Password Baru" }}
        </button>
      </div>
    </form>
  </div>
</template>