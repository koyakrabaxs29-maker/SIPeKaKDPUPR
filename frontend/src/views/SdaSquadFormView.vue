<!--
  Form Tambah & Edit Personil SDA Squad - SIPeKaK DPUPR DPUPR Karimun
  Tema Segar Sumber Daya Air (Frosted Aqua Glass, Zero Navy Blue)
  Developer ID / Signature: Oultra29
-->
<script setup>
import { ref, reactive, computed, onMounted } from "vue";
import { useRouter, useRoute } from "vue-router";

const router = useRouter();
const route = useRoute();

const squadId = computed(() => route.params.id || null);
const isEditMode = computed(() => Boolean(squadId.value));

const loadingData = ref(false);
const submitting = ref(false);
const errorMessage = ref("");
const showPassword = ref(false);
const successMessage = ref("");

const form = reactive({
  nama_lengkap: "",
  nip: "",
  jabatan_struktural: "",
  jabatan_kegiatan: "",
  no_handphone: "",
  password: "",
});

const jabatanStrukturalOptions = [
  "Kepala Bidang DPUPR",
  "Pejabat Fungsional Teknik Pengairan Ahli Muda",
  "Pejabat Fungsional Teknik Pengairan Ahli Pertama",
  "Penelaah Teknis Kebijakan",
  "Pengelola Teknis DPUPR",
  "Staf Teknis / Administrasi",
];

const jabatanKegiatanOptions = [
  "Kuasa Pengguna Anggaran (KPA)",
  "Pejabat Pembuat Komitmen (PPK)",
  "Pejabat Pelaksana Teknis Kegiatan (PPTK)",
  "Direksi Lapangan / Pengawas",
  "Tim Teknis / Pemeriksa Hasil Pekerjaan",
  "Staf Administrasi Keuangan",
  "Staf / Anggota",
];

const populateForm = (data = {}) => {
  form.nama_lengkap = data.nama_lengkap || "";
  form.nip = data.nip || "";
  form.jabatan_struktural = data.jabatan_struktural || "";
  form.jabatan_kegiatan = data.jabatan_kegiatan || "";
  form.no_handphone = data.no_handphone || "";
  form.password = "";
};

const fetchPersonilDetail = async () => {
  if (!isEditMode.value) return;

  try {
    loadingData.value = true;
    errorMessage.value = "";

    const resDetail = await fetch(`/api/squad/${squadId.value}`, {
      headers: { "X-Developer": "Oultra29", ...(localStorage.getItem("token") ? { Authorization: `Bearer ${localStorage.getItem("token")}` } : {}) },
    });

    if (resDetail.ok) {
      const result = await resDetail.json();
      if (result.success && result.data) {
        populateForm(result.data);
        return;
      }
    }

    // Fallback jika endpoint backend hanya menyediakan GET /api/squad
    const resList = await fetch("/api/squad", {
      headers: { "X-Developer": "Oultra29", ...(localStorage.getItem("token") ? { Authorization: `Bearer ${localStorage.getItem("token")}` } : {}) },
    });
    const listResult = await resList.json();
    if (listResult.success && Array.isArray(listResult.data)) {
      const found = listResult.data.find(
        (item) => String(item.id) === String(squadId.value),
      );
      if (found) {
        populateForm(found);
      } else {
        errorMessage.value = "Data personil SDA Squad tidak ditemukan.";
      }
    } else {
      errorMessage.value =
        listResult.message || "Gagal memuat detail personil.";
    }
  } catch (err) {
    console.error("[Oultra29] Fetch Detail Squad Error:", err);
    errorMessage.value = "Terjadi kesalahan koneksi saat memuat data personil.";
  } finally {
    loadingData.value = false;
  }
};

const handleSubmit = async () => {
  errorMessage.value = "";
  successMessage.value = "";

  if (!form.nama_lengkap.trim()) {
    errorMessage.value = "Nama lengkap personil wajib diisi.";
    return;
  }

  if (!form.nip.trim()) {
    errorMessage.value = "NIP personil wajib diisi.";
    return;
  }

  if (!isEditMode.value && !form.password.trim()) {
    errorMessage.value = "Password akun login wajib diisi.";
    return;
  }

  const payload = {
    nama_lengkap: form.nama_lengkap.trim(),
    nip: form.nip.trim(),
    jabatan_struktural: form.jabatan_struktural.trim(),
    jabatan_kegiatan: form.jabatan_kegiatan.trim() || "Staf / Anggota",
    no_handphone: form.no_handphone.trim(),
    ...(form.password.trim() ? { password: form.password.trim() } : {}),
  };

  try {
    submitting.value = true;
    const url = isEditMode.value ? `/api/squad/${squadId.value}` : "/api/squad";
    const method = isEditMode.value ? "PUT" : "POST";

    const response = await fetch(url, {
      method,
      headers: {
        "Content-Type": "application/json",
        "X-Developer": "Oultra29", ...(localStorage.getItem("token") ? { Authorization: `Bearer ${localStorage.getItem("token")}` } : {}),
      },
      body: JSON.stringify(payload),
    });

    const result = await response.json();

    if (result.success) {
      successMessage.value = isEditMode.value
        ? `Data personil "${payload.nama_lengkap}" berhasil diperbarui.`
        : `Personil "${payload.nama_lengkap}" berhasil ditambahkan ke SDA Squad.`;

      setTimeout(() => {
        router.push("/squad");
      }, 600);
    } else {
      errorMessage.value =
        result.message || "Gagal menyimpan data personil SDA Squad.";
    }
  } catch (err) {
    console.error("[Oultra29] Save Squad Error:", err);
    errorMessage.value = "Terjadi kesalahan koneksi ke server.";
  } finally {
    submitting.value = false;
  }
};

onMounted(() => {
  fetchPersonilDetail();
});
</script>

<template>
  <div data-developer-id="Oultra29" class="font-extrabold w-full space-y-6 pb-12">
    <!-- Banner Header Halaman Form SDA Squad -->
    <section
      class="font-extrabold sda-full-bleed print:hidden relative overflow-hidden bg-white text-slate-900 shadow-[0_12px_32px_rgba(13,148,136,0.22)] border-b border-sky-300/40"
    >
      <!-- Overlay Gradien Air Segar -->

      <!-- Pendar Cahaya Aqua & Sunlit Gold -->

      <!-- Garis Sorot Glassmorphism Atas -->
      <span
        class="font-extrabold absolute inset-x-0 top-0 h-px bg-white border border-slate-200 pointer-events-none"
      ></span>

      <!-- Dekorasi Grafis Tetesan Air Bidang SDA -->

      <!-- Konten -->
      <div
        class="font-extrabold sda-inner relative z-10 py-7 sm:py-9 flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6"
      >
        <div class="font-extrabold flex items-start gap-4 max-w-3xl">
          <div class="font-extrabold space-y-2">
            <div class="font-extrabold flex flex-wrap items-center gap-2"></div>

            <h2
              class="text-xl sm:text-2xl lg:text-[26px] font-extrabold text-slate-900 leading-snug drop-shadow-sm"
            >
              {{
                isEditMode
                  ? "Edit Personil SDA Squad"
                  : "Tambah Personil SDA Squad"
              }}
            </h2>
            <p
              class="font-extrabold text-md sm:text-md text-slate-900 leading-relaxed"
            >
              DPUPR Kabupaten Karimun
            </p>
          </div>
        </div>

        <!-- Tombol Kembali -->
        <button
          type="button"
          @click="router.push('/squad')"
          class="font-extrabold group relative overflow-hidden inline-flex items-center space-x-3 px-5 py-3 rounded-xl bg-white hover: hover: hover: text-slate-900 text-xs border border-sky-300/60 shadow-[0_10px_25px_rgba(15,118,110,0.28)] transition-all duration-300 shrink-0 cursor-pointer active:scale-[0.97] tracking-wider uppercase"
        >
          <div
            class="font-extrabold w-6 h-6 rounded-lg bg-white border border-white/35 text-slate-900 flex items-center justify-center transition-all duration-300 group-hover:-translate-x-0.5 shadow-sm"
          >
            <svg
              class="font-extrabold w-3.5 h-3.5"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2.5"
              stroke-linecap="round"
              stroke-linejoin="round"
            >
              <path d="M19 12H5" />
              <path d="M12 19l-7-7 7-7" />
            </svg>
          </div>
          <span>Kembali</span>
        </button>
      </div>
    </section>

    <!-- Alert Status -->
    <div v-if="successMessage || errorMessage" class="sda-inner space-y-3">
      <div
        v-if="successMessage"
        class="p-4 rounded-2xl bg-white border border-blue-200 text-slate-900 text-xs font-semibold shadow-xs flex justify-between items-center"
      >
        <span>{{ successMessage }}</span>
        <button
          type="button"
          @click="successMessage = ''"
          class="font-bold text-slate-900 cursor-pointer"
        >
          &times;
        </button>
      </div>
      <div
        v-if="errorMessage"
        class="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-semibold shadow-xs flex justify-between items-center"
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
    </div>

    <!-- Form Utama Personil SDA Squad -->
    <div class="sda-inner">
      <div
        class="max-w-4xl mx-auto rounded-3xl bg-white/95 backdrop-blur-xl border border-sky-200/90 shadow-[0_12px_34px_rgba(6,182,212,0.10)] overflow-hidden"
      >
        <!-- Header Card -->
        <div
          class="px-6 py-4 bg-white border-b border-sky-200/80 flex items-center justify-between gap-3"
        >
          <div class="flex items-center gap-2.5">
            <span class="w-2.5 h-2.5 rounded-full bg-white border border-slate-200"></span>
            <h3 class="text-sm sm:text-base font-extrabold text-slate-900">
              Formulir Biodata SDA Squad
            </h3>
          </div>
        </div>

        <div
          v-if="loadingData"
          class="p-12 text-center text-sm text-blue-700/80 italic"
        >
          Memuat data personil SDA Squad...
        </div>

        <form
          v-else
          @submit.prevent="handleSubmit"
          class="p-6 sm:p-8 space-y-6"
        >
          <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
            <!-- Nama Lengkap -->
            <div class="md:col-span-2 space-y-1.5">
              <label
                for="nama_lengkap"
                class="block text-xs font-extrabold uppercase tracking-wider text-slate-800"
              >
                Nama Lengkap &amp; Gelar <span class="text-rose-600">*</span>
              </label>
              <input
                id="nama_lengkap"
                v-model="form.nama_lengkap"
                type="text"
                required
                placeholder="Contoh: Ir. Budi Santoso, S.T., M.T."
                class="w-full px-4 py-2.5 rounded-xl bg-white border border-sky-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 text-sm font-semibold text-slate-900 placeholder-teal-600/45 focus:outline-none transition border-slate-300"
              />
            </div>

            <!-- NIP -->
            <div class="space-y-1.5">
              <label
                for="nip"
                class="block text-xs font-extrabold uppercase tracking-wider text-slate-800"
              >
                NIP (Nomor Induk Pegawai) <span class="text-rose-600">*</span>
              </label>
              <input
                id="nip"
                v-model="form.nip"
                type="text"
                placeholder="Contoh: 19850412 201001 1 009 (atau - untuk Non-ASN)"
                class="w-full px-4 py-2.5 rounded-xl bg-white border border-sky-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 text-sm font-mono font-semibold text-sky-900 placeholder-teal-600/45 focus:outline-none transition border-slate-300 text-slate-900"
              />
            </div>

            <!-- No Handphone -->
            <div class="space-y-1.5">
              <label
                for="no_handphone"
                class="block text-xs font-extrabold uppercase tracking-wider text-slate-800"
              >
                No. Handphone/WhatsApp
              </label>
              <input
                id="no_handphone"
                v-model="form.no_handphone"
                type="tel"
                placeholder="Contoh: 081270001234"
                class="w-full px-4 py-2.5 rounded-xl bg-white border border-sky-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 text-sm font-mono font-semibold text-slate-900 placeholder-teal-600/45 focus:outline-none transition border-slate-300"
              />
            </div>

            <!-- Jabatan Struktural -->
            <div class="space-y-1.5">
              <label
                for="jabatan_struktural"
                class="block text-xs font-extrabold uppercase tracking-wider text-slate-800"
              >
                Jabatan Struktural/Fungsional
              </label>
              <input
                id="jabatan_struktural"
                v-model="form.jabatan_struktural"
                list="list-jabatan-struktural"
                type="text"
                placeholder="Pilih atau ketik jabatan struktural..."
                class="w-full px-4 py-2.5 rounded-xl bg-white border border-sky-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 text-sm font-semibold text-slate-900 placeholder-teal-600/45 focus:outline-none transition border-slate-300"
              />
              <datalist id="list-jabatan-struktural">
                <option
                  v-for="opt in jabatanStrukturalOptions"
                  :key="opt"
                  :value="opt"
                />
              </datalist>
              <p class="text-[11px] text-blue-700/75">
                Urutan tabel otomatis memprioritaskan Kepala Bidang &amp;
                Pejabat Fungsional.
              </p>
            </div>

            <!-- Jabatan Dalam Kegiatan -->
            <div class="space-y-1.5">
              <label
                for="jabatan_kegiatan"
                class="block text-xs font-extrabold uppercase tracking-wider text-slate-800"
              >
                Jabatan Dalam Kegiatan
              </label>
              <input
                id="jabatan_kegiatan"
                v-model="form.jabatan_kegiatan"
                list="list-jabatan-kegiatan"
                type="text"
                placeholder="Contoh: PPTK / Direksi Lapangan / Staf"
                class="w-full px-4 py-2.5 rounded-xl bg-white border border-sky-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 text-sm font-semibold text-slate-900 placeholder-teal-600/45 focus:outline-none transition border-slate-300"
              />
              <datalist id="list-jabatan-kegiatan">
                <option
                  v-for="opt in jabatanKegiatanOptions"
                  :key="opt"
                  :value="opt"
                />
              </datalist>
            </div>

            <!-- Password Akun Login -->
            <div class="md:col-span-2 space-y-1.5">
              <label
                for="password"
                class="block text-xs font-extrabold uppercase tracking-wider text-slate-800"
              >
                Password Akun Login
                <span v-if="!isEditMode" class="text-rose-600">*</span>
              </label>
              <div class="relative">
                <input
                  id="password"
                  v-model="form.password"
                  :type="showPassword ? 'text' : 'password'"
                  :required="!isEditMode"
                  autocomplete="new-password"
                  :placeholder="
                    isEditMode
                      ? 'Kosongkan jika tidak ingin mengubah password...'
                      : 'Masukkan password untuk login personil (wajib diisi)...'
                  "
                  class="w-full px-4 py-2.5 pr-24 rounded-xl bg-white border border-sky-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 text-sm font-semibold text-slate-900 placeholder-teal-600/45 focus:outline-none transition border-slate-300"
                />
                <button
                  type="button"
                  @click="showPassword = !showPassword"
                  class="unstyled-btn absolute right-2.5 top-1/2 -translate-y-1/2 px-2.5 py-1 rounded-lg bg-sky-50 hover:bg-sky-100 border border-sky-200 text-[11px] font-bold text-slate-700 transition cursor-pointer"
                >
                  {{ showPassword ? "Sembunyikan" : "Lihat" }}
                </button>
              </div>
              <p class="text-[11px] text-blue-700/75">
                Digunakan personil bersama NIP untuk masuk ke sistem SIPeKaK DPUPR.
              </p>
            </div>
          </div>

          <!-- Tombol Aksi -->
          <div
            class="pt-5 border-t border-sky-200/80 flex flex-col-reverse sm:flex-row sm:items-center sm:justify-between gap-3"
          >
            <button
              type="button"
              @click="router.push('/squad')"
              class="px-5 py-2.5 rounded-xl bg-sky-50/80 hover:bg-sky-100 text-slate-700 border border-sky-200 text-xs font-extrabold uppercase tracking-wider transition cursor-pointer"
            >
              Batal
            </button>

            <button
              type="submit"
              :disabled="submitting"
              class="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-white hover: hover: disabled:opacity-60 text-slate-900 text-xs font-extrabold uppercase tracking-wider shadow-[0_8px_20px_rgba(13,148,136,0.28)] border border-sky-300/60 transition cursor-pointer active:scale-[0.98]"
            >
              <span>
                {{
                  submitting
                    ? "Menyimpan..."
                    : isEditMode
                      ? "Simpan Perubahan"
                      : "Simpan Personil"
                }}
              </span>
            </button>
          </div>
        </form>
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
