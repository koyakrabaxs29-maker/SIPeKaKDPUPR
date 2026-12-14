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
    <div class="pb-4 border-b border-cyan-100">
      <h3 class="text-base font-extrabold text-teal-950">
        Keamanan &amp; Ubah Kata Sandi
      </h3>
      <p class="text-xs text-teal-700/80 mt-0.5">
        Ganti kata sandi secara berkala untuk menjaga keamanan akses akun Anda.
      </p>
    </div>

    <form
      @submit.prevent="emit('simpan-password')"
      class="space-y-4 max-w-md"
    >
      <div>
        <label
          class="block text-[11px] font-extrabold uppercase tracking-wider text-teal-900 mb-1.5"
        >
          Password Lama
        </label>
        <div class="relative">
          <input
            v-model="formPassword.passwordLama"
            :type="showPass.lama ? 'text' : 'password'"
            placeholder="Masukkan password saat ini"
            class="w-full px-4 py-2.5 pr-16 rounded-xl bg-white border border-cyan-200 focus:border-teal-600 focus:outline-none text-sm text-teal-950"
          />
          <button
            type="button"
            @click="showPass.lama = !showPass.lama"
            class="absolute right-3 top-1/2 -translate-y-1/2 text-[11px] font-extrabold text-cyan-700 hover:text-teal-900 cursor-pointer"
          >
            {{ showPass.lama ? "Tutup" : "Lihat" }}
          </button>
        </div>
      </div>

      <div>
        <label
          class="block text-[11px] font-extrabold uppercase tracking-wider text-teal-900 mb-1.5"
        >
          Password Baru
        </label>
        <div class="relative">
          <input
            v-model="formPassword.passwordBaru"
            :type="showPass.baru ? 'text' : 'password'"
            placeholder="Minimal 6 karakter"
            class="w-full px-4 py-2.5 pr-16 rounded-xl bg-white border border-cyan-200 focus:border-teal-600 focus:outline-none text-sm text-teal-950"
          />
          <button
            type="button"
            @click="showPass.baru = !showPass.baru"
            class="absolute right-3 top-1/2 -translate-y-1/2 text-[11px] font-extrabold text-cyan-700 hover:text-teal-900 cursor-pointer"
          >
            {{ showPass.baru ? "Tutup" : "Lihat" }}
          </button>
        </div>
      </div>

      <div>
        <label
          class="block text-[11px] font-extrabold uppercase tracking-wider text-teal-900 mb-1.5"
        >
          Konfirmasi Password Baru
        </label>
        <div class="relative">
          <input
            v-model="formPassword.konfirmasiPassword"
            :type="showPass.konfirmasi ? 'text' : 'password'"
            placeholder="Ulangi password baru"
            class="w-full px-4 py-2.5 pr-16 rounded-xl bg-white border border-cyan-200 focus:border-teal-600 focus:outline-none text-sm text-teal-950"
          />
          <button
            type="button"
            @click="showPass.konfirmasi = !showPass.konfirmasi"
            class="absolute right-3 top-1/2 -translate-y-1/2 text-[11px] font-extrabold text-cyan-700 hover:text-teal-900 cursor-pointer"
          >
            {{ showPass.konfirmasi ? "Tutup" : "Lihat" }}
          </button>
        </div>
      </div>

      <div class="pt-2">
        <button
          type="submit"
          :disabled="saving"
          class="px-5 py-2.5 rounded-xl bg-gradient-to-r from-teal-600 to-cyan-600 hover:from-teal-500 hover:to-cyan-500 text-white text-xs font-extrabold shadow-xs transition cursor-pointer disabled:opacity-60"
        >
          {{ saving ? "Memperbarui..." : "Simpan Password Baru" }}
        </button>
      </div>
    </form>
  </div>
</template>