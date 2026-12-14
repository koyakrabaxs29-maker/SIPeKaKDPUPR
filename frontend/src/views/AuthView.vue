<template>
  <div
    data-developer-id="Oultra29"
    class="auth-container min-h-screen flex items-center justify-center p-4 relative overflow-hidden bg-gradient-to-br from-teal-700 via-cyan-600 to-sky-600"
  >
    <!-- Pendar Cahaya Segar Air & Matahari -->
    <div
      class="absolute -top-32 -left-32 w-96 h-96 bg-cyan-200/30 rounded-full blur-3xl pointer-events-none"
    ></div>
    <div
      class="absolute -bottom-32 -right-32 w-96 h-96 bg-amber-200/25 rounded-full blur-3xl pointer-events-none"
    ></div>

    <!-- Dekorasi Gelombang Air -->
    <svg
      class="absolute bottom-0 inset-x-0 w-full h-40 opacity-20 pointer-events-none"
      viewBox="0 0 1200 120"
      preserveAspectRatio="none"
    >
      <path
        d="M0,40 C240,110 480,-20 720,50 C960,120 1100,20 1200,45 L1200,120 L0,120 Z"
        fill="#FFFFFF"
      />
    </svg>

    <!-- Frosted Aqua Glass Card Login -->
    <div
      class="w-full max-w-md p-8 rounded-3xl bg-white/95 backdrop-blur-2xl shadow-[0_24px_60px_rgba(13,148,136,0.28)] border border-white/80 relative z-10 text-teal-950"
    >
      <!-- Garis Aksen Atas -->
      <div
        class="h-1.5 w-24 mx-auto rounded-full bg-gradient-to-r from-teal-600 via-cyan-500 to-amber-400 mb-6"
      ></div>

      <!-- Header / Logo Title -->
      <div class="text-center mb-7">
        <div
          class="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-br from-teal-50 to-cyan-100 border border-cyan-200 mb-4 shadow-xs p-2"
        >
          <img
            src="/kabkarimun.png"
            alt="Logo Kabupaten Karimun"
            class="w-11 h-auto object-contain"
          />
        </div>
        <h1
          class="text-2xl font-extrabold bg-gradient-to-r from-teal-800 via-cyan-700 to-sky-700 bg-clip-text text-transparent tracking-tight"
        >
          SIPeKaK &bull; DPUPR
        </h1>
        <p class="text-xs text-teal-700/85 font-semibold mt-1">
          Dinas Pekerjaan Umum dan Penataan Ruang Kabupaten Karimun
        </p>
      </div>

      <!-- Alert Error -->
      <div
        v-if="errorMessage"
        class="mb-6 p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold flex justify-between items-center shadow-xs"
      >
        <span>{{ errorMessage }}</span>
        <button
          @click="errorMessage = ''"
          class="font-bold text-rose-800 hover:text-rose-950 cursor-pointer"
        >
          &times;
        </button>
      </div>

      <!-- Langkah 1: Form NIP & Password -->
      <form v-if="!mfaStep" @submit.prevent="handleSubmit" class="space-y-5">
        <div>
          <label
            class="block text-xs font-extrabold uppercase tracking-wider text-teal-900 mb-2"
            >NIP / Username</label
          >
          <input
            v-model="form.nip"
            type="text"
            required
            placeholder="Masukkan NIP atau Username..."
            class="w-full px-4 py-3 rounded-xl bg-cyan-50/50 border border-cyan-200 text-teal-950 placeholder-teal-600/50 focus:outline-none focus:border-teal-600 focus:ring-2 focus:ring-teal-500/20 text-sm font-semibold transition-all"
          />
        </div>

        <div>
          <label
            class="block text-xs font-extrabold uppercase tracking-wider text-teal-900 mb-2"
            >Kata Sandi (Password)</label
          >
          <input
            v-model="form.password"
            type="password"
            required
            placeholder="••••••••"
            class="w-full px-4 py-3 rounded-xl bg-cyan-50/50 border border-cyan-200 text-teal-950 placeholder-teal-600/50 focus:outline-none focus:border-teal-600 focus:ring-2 focus:ring-teal-500/20 text-sm font-semibold transition-all"
          />
        </div>

        <button
          type="submit"
          :disabled="loading"
          class="w-full py-3.5 px-4 rounded-xl bg-gradient-to-r from-teal-600 via-cyan-600 to-sky-600 hover:from-teal-500 hover:to-sky-500 text-white font-extrabold text-sm shadow-lg shadow-teal-600/25 transition-all transform active:scale-[0.98] disabled:opacity-50 cursor-pointer tracking-wide"
        >
          <span v-if="loading" class="flex items-center justify-center gap-2">
            <svg
              class="animate-spin -ml-1 mr-3 h-5 w-5 text-white"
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

      <!-- Langkah 2: Verifikasi Multifaktor (OTP 6 Digit) -->
      <form v-else @submit.prevent="handleVerifyOtp" class="space-y-5">
        <div class="p-3.5 rounded-xl bg-teal-50/90 border border-teal-200 text-xs text-teal-900 font-semibold">
          Verifikasi Identitas 2 Langkah aktif untuk akun pejabat/administrator. Kode OTP 6 digit telah dikirimkan ke <span class="font-extrabold text-teal-950">{{ mfaDestination }}</span> (berlaku 5 menit).
        </div>

        <div>
          <label
            class="block text-xs font-extrabold uppercase tracking-wider text-teal-900 mb-2"
            >Kode Verifikasi OTP (6 Digit)</label
          >
          <input
            v-model="otpCode"
            type="text"
            inputmode="numeric"
            maxlength="6"
            required
            placeholder="000000"
            class="w-full px-4 py-3.5 rounded-xl bg-cyan-50/50 border border-cyan-300 text-teal-950 text-center tracking-[0.5em] text-xl font-extrabold placeholder-teal-600/40 focus:outline-none focus:border-teal-600 focus:ring-2 focus:ring-teal-500/20 transition-all"
          />
        </div>

        <button
          type="submit"
          :disabled="loading"
          class="w-full py-3.5 px-4 rounded-xl bg-gradient-to-r from-teal-600 via-cyan-600 to-sky-600 hover:from-teal-500 hover:to-sky-500 text-white font-extrabold text-sm shadow-lg shadow-teal-600/25 transition-all transform active:scale-[0.98] disabled:opacity-50 cursor-pointer tracking-wide"
        >
          <span v-if="loading">Memverifikasi Kode OTP...</span>
          <span v-else>Verifikasi &amp; Lanjutkan</span>
        </button>

        <button
          type="button"
          @click="resetMfa"
          class="w-full py-2 text-xs font-bold text-teal-700 hover:text-teal-950 cursor-pointer"
        >
          &larr; Kembali ke Halaman Login NIP
        </button>
      </form>

      <!-- Footer Info -->
      <div
        class="mt-7 text-center text-xs text-teal-700/75 font-semibold border-t border-cyan-100 pt-4"
      >
        Sistem Informasi Pengelolaan Kegiatan &amp; Keuangan &bull; DPUPR Karimun
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from "vue";
import { useRouter } from "vue-router";
import api from "../services/api";

const router = useRouter();
const loading = ref(false);
const errorMessage = ref("");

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
      errorMessage.value = result?.message || "NIP atau password salah.";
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
      errorMessage.value = result?.message || "Kode OTP tidak valid.";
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
