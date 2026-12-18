<template>
  <div
    data-developer-id="Oultra29"
    class="min-h-screen flex items-center justify-center p-4 sm:p-6 relative overflow-hidden bg-slate-100 font-sans text-slate-900"
  >
    <!-- Dekorasi halus latar belakang [Oultra29] -->
    <div
      class="pointer-events-none absolute -top-24 -right-24 w-80 h-80 rounded-full bg-sky-200/50 blur-3xl"
    ></div>
    <div
      class="pointer-events-none absolute -bottom-24 -left-24 w-80 h-80 rounded-full bg-teal-200/40 blur-3xl"
    ></div>

    <!-- Kartu Login Utama [Oultra29] -->
    <div
      class="w-full max-w-md p-6 sm:p-8 rounded-3xl bg-white shadow-xl shadow-slate-900/10 border border-slate-200 relative z-10"
    >
      <!-- Garis Aksen Atas [Oultra29] -->
      <div
        class="h-1.5 w-20 mx-auto rounded-full bg-sky-600 mb-6"
      ></div>

      <!-- Header / Logo Title [Oultra29] -->
      <div class="text-center mb-7">
        <div class="inline-flex items-center justify-center mb-4">
          <img
            src="/kabkarimun.png"
            alt="Logo Kabupaten Karimun"
            class="w-16 h-16 object-contain"
          />
        </div>
        <h1 class="text-2xl font-bold text-slate-900 tracking-tight">
          SIPeKaK
        </h1>
        <p class="text-xs sm:text-sm font-semibold text-slate-700 mt-1.5 leading-snug">
          Dinas Pekerjaan Umum dan Penataan Ruang
        </p>
        <p class="text-xs sm:text-sm font-medium text-slate-600 mt-0.5 leading-snug">
          Kabupaten Karimun
        </p>
      </div>

      <!-- Alert Error [Oultra29] -->
      <div
        v-if="errorMessage"
        class="mb-5 p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs sm:text-sm font-medium flex justify-between items-center gap-3"
      >
        <span>{{ errorMessage }}</span>
        <button
          type="button"
          @click="errorMessage = ''"
          class="font-bold text-rose-700 hover:text-rose-950 px-1 cursor-pointer"
        >
          &times;
        </button>
      </div>

      <!-- Langkah 1: Form NIP & Password [Oultra29] -->
      <form v-if="!mfaStep" @submit.prevent="handleSubmit" class="space-y-5">
        <div>
          <label
            class="block text-xs font-semibold uppercase tracking-wider text-slate-700 mb-2"
          >
            NIP / Username
          </label>
          <input
            v-model="form.nip"
            type="text"
            required
            autocomplete="username"
            placeholder="Masukkan NIP atau Username..."
            class="w-full px-4 py-3 rounded-xl bg-white border border-slate-300 text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-sky-600 focus:ring-4 focus:ring-sky-600/15 text-sm font-medium transition"
          />
        </div>

        <div>
          <label
            class="block text-xs font-semibold uppercase tracking-wider text-slate-700 mb-2"
          >
            Kata Sandi (Password)
          </label>
                    <div class="relative">
            <input v-model="form.password" :type="showPassword ? 'text' : 'password'"
            required
            autocomplete="current-password"
            placeholder="Masukkan kata sandi..."
            class="w-full px-4 py-3 rounded-xl bg-white border border-slate-300 text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-sky-600 focus:ring-4 focus:ring-sky-600/15 text-sm font-medium transition pr-11" />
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
          class="w-full py-3.5 px-4 rounded-xl bg-sky-700 hover:bg-sky-800 active:bg-sky-900 text-white border border-sky-800 font-semibold text-sm shadow-md shadow-sky-900/15 transition disabled:opacity-50 cursor-pointer tracking-wide"
        >
          <span v-if="loading" class="flex items-center justify-center gap-2">
            <svg
              class="animate-spin h-4 w-4 text-white"
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
            >
              <circle
                class="opacity-25"
                cx="12"
                cy="12"
                r="10"
                stroke="currentColor"
                stroke-width="4"
              ></circle>
              <path
                class="opacity-75"
                fill="currentColor"
                d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
              ></path>
            </svg>
            Memproses Login...
          </span>
          <span v-else>Masuk ke Sistem</span>
        </button>
      </form>

      <!-- Langkah 2: Verifikasi Multifaktor (OTP 6 Digit) [Oultra29] -->
      <form v-else @submit.prevent="handleVerifyOtp" class="space-y-5">
        <div class="p-3.5 rounded-xl bg-sky-50 border border-sky-200 text-xs sm:text-sm text-slate-700 leading-relaxed">
          Verifikasi Identitas 2 Langkah aktif untuk akun pejabat/administrator. Kode OTP 6 digit telah dikirimkan ke
          <span class="font-semibold text-slate-900">{{ mfaDestination }}</span>
          (berlaku 5 menit).
        </div>

        <div>
          <label
            class="block text-xs font-semibold uppercase tracking-wider text-slate-700 mb-2"
          >
            Kode Verifikasi OTP (6 Digit)
          </label>
          <input
            v-model="otpCode"
            type="text"
            inputmode="numeric"
            maxlength="6"
            required
            placeholder="000000"
            class="w-full px-4 py-3.5 rounded-xl bg-white border border-slate-300 text-slate-900 text-center tracking-[0.5em] text-xl font-bold placeholder:text-slate-400 focus:outline-none focus:border-sky-600 focus:ring-4 focus:ring-sky-600/15 transition"
          />
        </div>

        <button
          type="submit"
          :disabled="loading"
          class="w-full py-3.5 px-4 rounded-xl bg-sky-700 hover:bg-sky-800 active:bg-sky-900 text-white border border-sky-800 font-semibold text-sm shadow-md shadow-sky-900/15 transition disabled:opacity-50 cursor-pointer tracking-wide"
        >
          <span v-if="loading">Memverifikasi Kode OTP...</span>
          <span v-else>Verifikasi &amp; Lanjutkan</span>
        </button>

        <button
          type="button"
          @click="resetMfa"
          class="w-full py-2 text-xs sm:text-sm font-medium text-sky-700 hover:text-sky-900 hover:underline cursor-pointer"
        >
          &larr; Kembali ke Halaman Login NIP
        </button>
      </form>

      <!-- Footer Info [Oultra29] -->
      <div
        class="mt-7 text-center text-xs text-slate-600 font-medium border-t border-slate-100 pt-4"
      >
        Sistem Informasi Pengelolaan Kegiatan &amp; Keuangan &bull; DPUPR Karimun
      </div>
    </div>
  </div>
</template>

<script setup>
// [Oultra29] Handler login & verifikasi OTP dengan kontras antarmuka yang jelas
import { ref } from "vue";
import { useRouter } from "vue-router";
import api from "../services/api";

const router = useRouter();
const loading = ref(false);
const showPassword = ref(false); // [Oultra29]
const errorMessage = ref("");

// [Oultra29] Konversi nilai pesan/error ke string aman agar tidak memunculkan [object Promise]
const toSafeUiMessageOultra29 = (val, fallback) => {
  if (!val || typeof val === 'function') return fallback;
  if (typeof val === 'string') {
    const trimmed = val.trim();
    if (!trimmed || trimmed === '[object Promise]' || trimmed === '[object Object]') {
      return fallback;
    }
    return trimmed;
  }
  if (typeof val === 'object' && typeof val.message === 'string' && val.message.trim()) {
    return val.message.trim();
  }
  return fallback;
};

const form = ref({
  nip: "",
  password: "",
});

const mfaStep = ref(false);
const challengeId = ref("");
const mfaDestination = ref("");
const otpCode = ref("");

const completeLoginSession = (result) => {
  localStorage.setItem("token", result.token);
  localStorage.setItem("user", JSON.stringify(result.data));
  localStorage.setItem("signature", "Oultra29");
  router.push("/home");
};

const handleSubmit = async () => {
  try {
    loading.value = true;
    errorMessage.value = "";

    const res = await api.post("/auth/login", {
      nip: form.value.nip,
      username: form.value.nip,
      password: form.value.password,
    });

    const result = res.data;

    if (result?.success && result?.mfa_required) {
      mfaStep.value = true;
      challengeId.value = result.challenge_id;
      mfaDestination.value = result.destination || "Nomor Terdaftar";
      otpCode.value = "";
      return;
    }

    if (result?.success && result?.token) {
      completeLoginSession(result);
    } else {
      errorMessage.value = toSafeUiMessageOultra29(result?.message, "NIP atau password salah.");
    }
  } catch (err) {
    console.error("[Oultra29] Login Error:", err);
    errorMessage.value =
      err.response?.data?.message ||
      "Terjadi kesalahan koneksi ke server backend (Port 5001).";
  } finally {
    loading.value = false;
  }
};

const handleVerifyOtp = async () => {
  try {
    loading.value = true;
    errorMessage.value = "";

    const res = await api.post("/auth/verify-otp", {
      challenge_id: challengeId.value,
      otp: otpCode.value,
    });

    const result = res.data;
    if (result?.success && result?.token) {
      completeLoginSession(result);
    } else {
      errorMessage.value = toSafeUiMessageOultra29(result?.message, "Kode OTP tidak valid.");
    }
  } catch (err) {
    console.error("[Oultra29] MFA Verify Error:", err);
    errorMessage.value =
      err.response?.data?.message || "Verifikasi kode OTP gagal.";
  } finally {
    loading.value = false;
  }
};

const resetMfa = () => {
  mfaStep.value = false;
  challengeId.value = "";
  otpCode.value = "";
  errorMessage.value = "";
};
</script>

<style scoped>
/* === OULTRA29_PEMBAYARAN_INPUT_EXTRABOLD === */
[data-page="input-pembayaran"] h1,
[data-page="input-pembayaran"] p,
[data-page="input-pembayaran"] button,
[data-page="input-pembayaran"] span {
  font-weight: 800;
}
</style>

