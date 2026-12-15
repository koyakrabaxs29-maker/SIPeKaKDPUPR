<script setup>
/**
- View Registrasi Akun Berbasis NIP & WhatsApp - SIPeKaK DPUPR DPUPR Karimun
- Tema Segar Sumber Daya Air (Ocean Teal - Aqua Cyan - Sunlit Gold, Zero Navy Blue)
- Developer ID / Signature: Oultra29
 */
import { ref } from "vue";
import { useRouter } from "vue-router";
import api from "../services/api";

const router = useRouter();

const form = ref({
  nip: "",
  name: "",
  phone: "",
  password: "",
});

const loading = ref(false);
const errorMessage = ref("");
const successMessage = ref("");

const handleRegister = async () => {
  errorMessage.value = "";
  successMessage.value = "";

  if (!form.value.nip || !form.value.name || !form.value.phone || !form.value.password) {
    errorMessage.value = "Semua kolom wajib diisi!";
    return;
  }

  loading.value = true;
  try {
    const response = await api.post("/auth/register", {
      nip: form.value.nip.trim(),
      name: form.value.name.trim(),
      phone: form.value.phone.trim(),
      password: form.value.password,
    });

    successMessage.value = response.data?.message || "Registrasi dan aktivasi akun berhasil!";

    if (response.data?.token) {
      localStorage.setItem("token", response.data.token);
    }

    setTimeout(() => {
      router.push("/login");
    }, 1500);
  } catch (err) {
    console.error("[Oultra29] Error registrasi frontend:", err);
    errorMessage.value =
      err.response?.data?.message || "Gagal melakukan registrasi. Periksa kembali NIP Anda.";
  } finally {
    loading.value = false;
  }
};
</script>

<template>
  <div
    data-developer-id="Oultra29"
    class="font-extrabold min-h-screen flex items-center justify-center bg-whiter    px-4 py-12 relative overflow-hidden"
  >
    <!-- Pendar Cahaya Aqua & Seafoam Mint -->

    <div
      class="font-extrabold w-full max-w-md relative z-10 overflow-hidden rounded-3xl bg-white/95 backdrop-blur-2xl border border-sky-200/90 shadow-[0_24px_60px_rgba(13,148,136,0.32)] text-slate-900"
    >
      <!-- Header Segar SDA -->
      <div
        class="font-extrabold bg-white    p-7 text-center text-slate-900 border-b border-sky-300/40"
      >
        <span
          class="inline-block px-2.5 py-0.5 rounded-full bg-white border border-slate-200 text-[10px] font-extrabold uppercase tracking-widest text-sky-100 mb-2"
        >DPUPR Kabupaten Karimun</span>
        <h2 class="text-xl sm:text-2xl font-extrabold tracking-tight text-slate-900">
          Aktivasi Akun Pegawai
        </h2>
        <p class="text-xs text-slate-900 font-medium mt-1">
          Dinas Pekerjaan Umum dan Penataan Ruang Kabupaten Karimun
        </p>
      </div>

      <div class="p-7 sm:p-8">
        <!-- Pesan Error / Sukses dari Backend -->
        <div
          v-if="errorMessage"
          class="mb-4 p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-semibold text-center"
        >
          {{ errorMessage }}
        </div>

        <div
          v-if="successMessage"
          class="mb-4 p-3.5 rounded-xl bg-white border border-blue-200 text-slate-900 text-xs font-semibold text-center"
        >
          {{ successMessage }}
        </div>

        <!-- Form Registrasi -->
        <form @submit.prevent="handleRegister" class="space-y-4 text-xs">
          <!-- Input NIP -->
          <div>
            <label
              class="block font-extrabold text-slate-800 mb-1.5 uppercase tracking-wider text-[11px]"
            >
              NIP Pegawai (Resmi) *
            </label>
            <input
              v-model="form.nip"
              type="text"
              required
              placeholder="Masukkan 18 digit NIP Anda"
              class="w-full bg-white border border-sky-200 rounded-xl px-4 py-3 font-mono text-slate-900 placeholder-teal-600/45 focus:outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-500/15 transition border-slate-300"
            />
          </div>

          <!-- Input Nama Lengkap -->
          <div>
            <label
              class="block font-extrabold text-slate-800 mb-1.5 uppercase tracking-wider text-[11px]"
            >
              Nama Lengkap (Sesuai SK) *
            </label>
            <input
              v-model="form.name"
              type="text"
              required
              placeholder="Contoh: Budi Santoso, S.T."
              class="w-full bg-white border border-sky-200 rounded-xl px-4 py-3 font-medium text-slate-900 placeholder-teal-600/45 focus:outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-500/15 transition border-slate-300"
            />
          </div>

          <!-- Input Nomor WhatsApp -->
          <div>
            <label
              class="block font-extrabold text-slate-800 mb-1.5 uppercase tracking-wider text-[11px]"
            >
              Nomor WhatsApp (Aktif) *
            </label>
            <input
              v-model="form.phone"
              type="text"
              required
              placeholder="Contoh: 628127000xxxx"
              class="w-full bg-white border border-sky-200 rounded-xl px-4 py-3 font-mono text-slate-900 placeholder-teal-600/45 focus:outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-500/15 transition border-slate-300"
            />
          </div>

          <!-- Input Password Baru -->
          <div>
            <label
              class="block font-extrabold text-slate-800 mb-1.5 uppercase tracking-wider text-[11px]"
            >
              Buat Password Baru *
            </label>
            <input
              v-model="form.password"
              type="password"
              required
              placeholder="••••••••"
              class="w-full bg-white border border-sky-200 rounded-xl px-4 py-3 font-mono text-slate-900 placeholder-teal-600/45 focus:outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-500/15 transition border-slate-300"
            />
          </div>

          <!-- Tombol Submit -->
          <button
            type="submit"
            :disabled="loading"
            class="w-full mt-2 py-3.5 bg-white    hover: hover: text-slate-900 font-extrabold rounded-xl shadow-lg  transition-all cursor-pointer uppercase tracking-wider disabled:opacity-50"
          >
            {{ loading ? "Memproses..." : "Aktivasi Akun" }}
          </button>
        </form>

        <!-- Footer Link ke Login -->
        <div
          class="mt-6 text-center border-t border-sky-100 pt-4 text-xs text-slate-700/80 font-medium"
        >
          Sudah memiliki akun aktif?
          <router-link
            to="/login"
            class="text-sky-700 hover:text-slate-800 font-extrabold hover:underline ml-1"
          >
            Masuk Disini
          </router-link>
        </div>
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
