<script setup>
/**
 * Halaman Login SIPeKaK - DPUPR Kabupaten Karimun
 * Developer ID / Signature: Oultra29
 */
import { ref } from "vue";
import { useRouter } from "vue-router";
import api from "../services/api";

const router = useRouter();
const username = ref("");
const password = ref("");
const showPassword = ref(false); // [Oultra29]
const loading = ref(false);
const errorMessage = ref("");

const handleLogin = async () => {
  loading.value = true;
  errorMessage.value = "";
  try {
    const res = await api.post("/auth/login", {
      username: username.value,
      password: password.value,
    });

    if (res.data?.token) {
      localStorage.setItem("opd_token", res.data.token);
      localStorage.setItem("opd_user", JSON.stringify(res.data.user));
      router.push("/home");
    }
  } catch (err) {
    errorMessage.value =
      err.response?.data?.message || "Gagal terhubung ke server backend OPD.";
  } finally {
    loading.value = false;
  }
};
</script>

<template>
  <div
    data-developer-id="Oultra29"
    class="min-h-screen bg-slate-100 flex items-center justify-center p-4 sm:p-6 relative overflow-hidden font-sans text-slate-900"
  >
    <!-- Kartu Login [Oultra29] -->
    <div
      class="relative z-10 w-full max-w-md bg-white rounded-3xl shadow-xl shadow-slate-900/10 overflow-hidden border border-slate-200"
    >
      <!-- Header Kartu [Oultra29] -->
      <div
        class="bg-slate-50/80 px-6 sm:px-8 pt-7 pb-6 text-center border-b border-slate-200"
      >
        <div class="w-16 h-16 text-sky-800 flex items-center justify-center font-bold text-lg mx-auto mb-3.5 tracking-wider">
          DPUPR
        </div>

        <span
          class="inline-block px-3 py-1 rounded-full bg-sky-50 border border-sky-200 text-[11px] font-semibold uppercase tracking-wider text-sky-800 mb-2"
        >
          Portal Internal DPUPR Kabupaten Karimun
        </span>

        <h2 class="text-xl sm:text-2xl font-bold tracking-tight text-slate-900">
          SIPeKaK
        </h2>
        <p class="text-xs sm:text-sm font-semibold text-slate-700 mt-1.5 leading-snug">
          Dinas Pekerjaan Umum dan Penataan Ruang
        </p>
        <p class="text-xs sm:text-sm font-medium text-slate-600 mt-0.5 leading-snug">
          Kabupaten Karimun
        </p>
      </div>

      <!-- Form Login [Oultra29] -->
      <form @submit.prevent="handleLogin" class="p-6 sm:p-8 space-y-5 text-sm">
        <div
          v-if="errorMessage"
          class="p-3.5 bg-rose-50 border border-rose-200 text-rose-800 rounded-xl text-xs sm:text-sm font-medium flex items-center justify-between gap-2"
        >
          <span>{{ errorMessage }}</span>
          <button
            type="button"
            @click="errorMessage = ''"
            class="font-bold text-rose-700 hover:text-rose-950 cursor-pointer"
          >
            &times;
          </button>
        </div>

        <div>
          <label
            class="block font-semibold text-slate-700 uppercase text-xs tracking-wider mb-1.5"
          >
            Username / NIP
          </label>
          <input
            v-model="username"
            type="text"
            required
            placeholder="Masukkan NIP atau username Anda"
            class="w-full px-4 py-3 bg-white border border-slate-300 rounded-xl text-slate-900 placeholder:text-slate-400 focus:border-sky-600 focus:ring-4 focus:ring-sky-600/15 focus:outline-none transition text-sm font-medium"
          />
        </div>

        <div>
          <label
            class="block font-semibold text-slate-700 uppercase text-xs tracking-wider mb-1.5"
          >
            Password
          </label>
                    <div class="relative">
            <input v-model="password" :type="showPassword ? 'text' : 'password'"
            required
            placeholder="Masukkan kata sandi..."
            class="w-full px-4 py-3 bg-white border border-slate-300 rounded-xl text-slate-900 placeholder:text-slate-400 focus:border-sky-600 focus:ring-4 focus:ring-sky-600/15 focus:outline-none transition text-sm font-medium pr-11" />
            <button
              type="button"
              @click="showPassword = !showPassword"
              :aria-label="showPassword ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi'"
              :title="showPassword ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi'"
              class="absolute inset-y-0 right-0 px-3 flex items-center text-slate-500 hover:text-slate-800 transition cursor-pointer"
            >
              <!-- Ikon mata terbuka saat password terlihat [Oultra29] -->
              <svg v-if="showPassword" xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                <path stroke-linecap="round" stroke-linejoin="round" d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" />
              </svg>
              <!-- Ikon mata tertutup saat password tersembunyi [Oultra29] -->
              <svg v-else xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                <path stroke-linecap="round" stroke-linejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                <path stroke-linecap="round" stroke-linejoin="round" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
              </svg>
            </button>
          </div>
        </div>

        <button
          type="submit"
          :disabled="loading"
          class="w-full bg-sky-700 hover:bg-sky-800 active:bg-sky-900 disabled:opacity-60 text-white border border-sky-800 font-semibold py-3.5 rounded-xl shadow-md shadow-sky-900/15 transition text-sm flex items-center justify-center cursor-pointer"
        >
          <span v-if="loading">Memverifikasi...</span>
          <span v-else>Masuk ke Sistem</span>
        </button>

        <div class="text-center pt-3 border-t border-slate-100 text-xs sm:text-sm">
          <p class="text-slate-600 font-medium">
            Belum punya akun pegawai?
            <router-link
              to="/register"
              class="text-sky-700 hover:text-sky-900 font-semibold hover:underline ml-1"
            >
              Daftar Akun Baru
            </router-link>
          </p>
        </div>
      </form>
    </div>
  </div>
</template>
