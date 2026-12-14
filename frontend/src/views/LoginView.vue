<script setup>
/**
- Halaman Login SIPeKaK - Bidang Sumber Daya Air DPUPR Kabupaten Karimun
- Tema Segar Sumber Daya Air (Ocean Teal - Aqua Cyan - Sunlit Gold, Zero Navy Blue)
- Developer ID / Signature: Oultra29
 */
import { ref } from "vue";
import { useRouter } from "vue-router";
import api from "../services/api";

const router = useRouter();
const username = ref("");
const password = ref("");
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
    class="min-h-screen bg-gradient-to-br from-teal-700 via-cyan-600 to-sky-600 flex items-center justify-center p-4 sm:p-6 relative overflow-hidden font-sans"
  >
    <!-- Tekstur Latar Belakang Bidang SDA -->
    <div
      class="absolute inset-0 bg-cover bg-center bg-no-repeat opacity-20 mix-blend-luminosity pointer-events-none"
    ></div>

    <!-- Pendar Cahaya Aqua & Seafoam Mint -->
    <div
      class="absolute -top-28 -left-24 w-96 h-96 rounded-full bg-emerald-300/25 blur-3xl pointer-events-none"
    ></div>
    <div
      class="absolute -bottom-28 -right-24 w-[28rem] h-[28rem] rounded-full bg-cyan-200/25 blur-3xl pointer-events-none"
    ></div>

    <!-- Ornamen Tetes Air Bidang Sumber Daya Air -->
    <div
      class="absolute right-8 bottom-8 w-64 h-64 opacity-15 pointer-events-none hidden sm:block"
    >
      <svg viewBox="0 0 200 200" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path
          d="M100 20C100 20 40 100 40 140C40 173.137 66.8629 200 100 200C133.137 200 160 173.137 160 140C160 100 100 20 100 20"
          stroke="currentColor"
          stroke-width="8"
          class="text-amber-200"
        />
      </svg>
    </div>

    <!-- Kartu Login Frosted Aqua Glass -->
    <div
      class="relative z-10 w-full max-w-md bg-white/95 backdrop-blur-2xl rounded-3xl shadow-[0_24px_60px_rgba(13,148,136,0.32)] overflow-hidden border border-cyan-200/90"
    >
      <!-- Header Kartu -->
      <div
        class="relative bg-gradient-to-r from-teal-700 via-cyan-600 to-sky-600 p-8 text-center text-white border-b border-cyan-300/40 overflow-hidden"
      >
        <span
          class="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/75 to-transparent pointer-events-none"
        ></span>

        <div
          class="w-16 h-16 bg-white/15 backdrop-blur-xl text-amber-200 rounded-2xl flex items-center justify-center font-extrabold text-xl mx-auto mb-3.5 shadow-[inset_0_1px_0_0_rgba(255,255,255,0.45),0_10px_24px_rgba(15,118,110,0.28)] border border-white/35 tracking-wider"
        >DPUPR</div>

        <span
          class="inline-block px-2.5 py-0.5 rounded-full bg-white/15 border border-white/30 text-[10px] font-extrabold uppercase tracking-widest text-cyan-100 mb-2"
        >
          Portal Internal DPUPR Kabupaten Karimun
        </span>

        <h2 class="text-xl font-extrabold tracking-tight text-white drop-shadow-xs">
          SIPeKaK &bull; Sistem Informasi Pengelolaan Kegiatan & Keuangan
        </h2>
        <p class="text-xs text-cyan-50/95 mt-1 font-medium leading-relaxed">
          DPUPR Kabupaten Karimun
        </p>
      </div>

      <!-- Form Login -->
      <form @submit.prevent="handleLogin" class="p-7 sm:p-8 space-y-5 text-xs">
        <div
          v-if="errorMessage"
          class="p-3.5 bg-rose-50 border border-rose-200 text-rose-800 rounded-xl font-semibold flex items-center justify-between gap-2"
        >
          <span>{{ errorMessage }}</span>
          <button
            type="button"
            @click="errorMessage = ''"
            class="font-bold text-rose-900 cursor-pointer"
          >
            &times;
          </button>
        </div>

        <div>
          <label
            class="block font-extrabold text-teal-900 uppercase text-[11px] tracking-wider mb-1.5"
          >
            Username NIP/ID
          </label>
          <input
            v-model="username"
            type="text"
            required
            placeholder="Masukkan NIP atau username Anda"
            class="w-full px-4 py-3 bg-white border border-cyan-200 rounded-xl text-teal-950 placeholder-teal-600/45 focus:border-teal-600 focus:ring-2 focus:ring-teal-500/20 focus:outline-none transition text-sm font-medium"
          />
        </div>

        <div>
          <label
            class="block font-extrabold text-teal-900 uppercase text-[11px] tracking-wider mb-1.5"
          >
            Password
          </label>
          <input
            v-model="password"
            type="password"
            required
            placeholder="••••••••"
            class="w-full px-4 py-3 bg-white border border-cyan-200 rounded-xl text-teal-950 placeholder-teal-600/45 focus:border-teal-600 focus:ring-2 focus:ring-teal-500/20 focus:outline-none transition text-sm font-mono"
          />
        </div>

        <button
          type="submit"
          :disabled="loading"
          class="w-full bg-gradient-to-r from-teal-600 via-cyan-600 to-sky-600 hover:from-teal-500 hover:to-sky-500 disabled:opacity-60 text-white font-extrabold py-3.5 rounded-xl shadow-lg shadow-teal-600/25 transition-all duration-300 border border-teal-400/50 text-sm flex items-center justify-center cursor-pointer active:scale-[0.98]"
        >
          <span v-if="loading">Memverifikasi...</span>
          <span v-else>Masuk ke Sistem</span>
        </button>

        <div class="text-center pt-2 border-t border-cyan-100">
          <p class="text-teal-800/80 font-medium">
            Belum punya akun pegawai?
            <router-link
              to="/register"
              class="text-cyan-700 hover:text-teal-800 font-extrabold hover:underline ml-1"
            >
              Daftar Akun Baru
            </router-link>
          </p>
        </div>
      </form>
    </div>
  </div>
</template>