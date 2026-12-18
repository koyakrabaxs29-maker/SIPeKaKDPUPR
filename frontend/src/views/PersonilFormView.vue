<!--
  Form Tambah & Edit Personil SDA Squad - SIPeKaK Bidang SDA DPUPR Karimun
  Tema Segar Sumber Daya Air (Frosted Aqua Glass, Zero Navy Blue)
  Developer ID / Signature: Oultra29
-->
<script setup>
import { isSuperAdminUser } from "../utils/roleBanner.js";
const bannerIsSuperAdmin = isSuperAdminUser();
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
  "Kepala {{ activeBidangLabel }}",
  "Pejabat Fungsional Teknik Pengairan Ahli Muda",
  "Pejabat Fungsional Teknik Pengairan Ahli Pertama",
  "Penelaah Teknis Kebijakan",
  "Pengelola Sumber Daya Air",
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
      headers: {
        "X-Developer": "Oultra29",
        ...(localStorage.getItem("token")
          ? { Authorization: `Bearer ${localStorage.getItem("token")}` }
          : {}),
      },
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
      headers: {
        "X-Developer": "Oultra29",
        ...(localStorage.getItem("token")
          ? { Authorization: `Bearer ${localStorage.getItem("token")}` }
          : {}),
      },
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
        "X-Developer": "Oultra29",
        ...(localStorage.getItem("token")
          ? { Authorization: `Bearer ${localStorage.getItem("token")}` }
          : {}),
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
<script>
import { isSuperAdminUser } from "../utils/roleBanner.js";
// [Oultra29] Resolusi nama bidang dinamis dari sesi user login (contoh: "Bidang Cipta Karya Dinas Pekerjaan Umum dan Penataan Ruang")
function resolveActiveBidangOultra29() {
  try {
    const storages = [window.localStorage, window.sessionStorage];
    for (const st of storages) {
      if (!st) continue;
      for (let i = 0; i < st.length; i++) {
        const k = st.key(i);
        const raw = st.getItem(k);
        if (!raw) continue;
        let parsed = null;
        try { parsed = JSON.parse(raw); } catch (_) { parsed = raw; }
        const candidates = [];
        if (typeof parsed === 'string') {
          candidates.push(parsed);
        } else if (parsed && typeof parsed === 'object') {
          const stack = [parsed];
          while (stack.length) {
            const cur = stack.pop();
            if (!cur || typeof cur !== 'object') continue;
            for (const [prop, val] of Object.entries(cur)) {
              if (typeof val === 'string' && /bidang|nama|role|jabatan|unit|divisi|instansi|opd|sotk/i.test(prop)) {
                candidates.push(val);
              } else if (val && typeof val === 'object') {
                stack.push(val);
              }
            }
          }
        }
        for (const text of candidates) {
          if (typeof text !== 'string') continue;
          const m = text.match(/(?:Admin\s+)?(Bidang\s+[A-Za-z0-9\s]+?)(?:\s*[•|\-]|\s+Dinas|\s+DPUPR|$)/i);
          if (m && m[1]) {
            return m[1].trim().replace(/\s+/g, ' ');
          }
        }
      }
    }
    const domRoleEl = document.querySelector('header button, nav button, [class*="user"], [class*="profile"], [class*="role"]');
    if (domRoleEl && domRoleEl.textContent) {
      const mDom = domRoleEl.textContent.match(/Admin\s+(Bidang\s+[A-Za-z0-9\s]+?)(?:\s*[v⌄▾▼]|\s*$)/i);
      if (mDom && mDom[1]) {
        return mDom[1].trim().replace(/\s+/g, ' ');
      }
    }
  } catch (e) {}
  return 'Bidang Cipta Karya';
}

export default {
  computed: {
    activeBidangLabel() {
      if (isSuperAdminUser()) return "Oultra|29 Product Developer";
      return resolveActiveBidangOultra29();
    },
    activeBidangFullTitle() {
      return `${resolveActiveBidangOultra29()} Dinas Pekerjaan Umum dan Penataan Ruang`;
    }
  }
};
</script>

<template>
  <div data-developer-id="Oultra29" class="w-full space-y-6 pb-12">
    <!-- Banner Header Halaman Form SDA Squad -->
    <section
      class="sda-full-bleed print:hidden relative overflow-hidden bg-gradient- text-slate-900 shadow-[0_12px_32px_rgba(13,148,136,0.22)] border-b border-cyan-300/40 bg-white text-slate-900 border-b border-slate-200"
    >
      <!-- Overlay Gradien Air Segar -->
      <div
        class="absolute inset-0 bg-gradient-to-r from-teal-800/88 via-cyan-700/82 to-sky-700/78 pointer-events-none"
      ></div>

      <!-- Pendar Cahaya Aqua & Sunlit Gold -->
      <div
        class="absolute -top-24 right-1/4 w-96 h-96 rounded-full bg-cyan-300/20 blur-3xl pointer-events-none"
      ></div>
      <div
        class="absolute -bottom-24 left-10 w-80 h-80 rounded-full bg-emerald-300/20 blur-3xl pointer-events-none"
      ></div>

      <!-- Garis Sorot Glassmorphism Atas -->
      <span
        class="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/70 to-transparent pointer-events-none"
      ></span>

      <!-- Konten -->
      <div
        class="sda-inner relative z-10 py-7 sm:py-9 flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6"
      >
        <div class="flex items-start gap-4 max-w-3xl">
          <div class="space-y-2">
            <div class="flex flex-wrap items-center gap-2"></div>

            <h2
              class="text-xl sm:text-2xl lg:text-[26px] font-extrabold text-slate-900 leading-snug drop-shadow-sm"
            >
              {{
                isEditMode
                  ? "Edit Personil SDA Squad"
                  : "Tambah Personil"
              }}
            </h2>
            <p
              class="text-md sm:text-md text-slate-900 font-medium leading-relaxed"
            >
              <template v-if="bannerIsSuperAdmin">Oultra|29 Product Developer</template><template v-else>{{ activeBidangLabel }} &bull; Dinas Pekerjaan Umum dan Penataan Ruang</template>
            </p>
          </div>
        </div>

        <!-- Tombol Kembali -->
        <button
          type="button"
          @click="router.push('/squad')"
          class="group relative overflow-hidden inline-flex items-center space-x-3 px-5 py-3 rounded-xl bg-gradient-to-r from-sky-600 via-cyan-600 to-teal-600 hover:from-sky-500 hover:via-cyan-500 hover:to-teal-500 text-white text-xs font-extrabold border border-cyan-300/60 shadow-[0_10px_25px_rgba(15,118,110,0.28)] transition-all duration-300 shrink-0 cursor-pointer active:scale-[0.97] tracking-wider uppercase"
        >
          <div
            class="w-6 h-6 rounded-lg bg-white/20 border border-white/35 text-slate-900 flex items-center justify-center transition-all duration-300 group-hover:-translate-x-0.5 shadow-sm"
          >
            <svg
              class="w-3.5 h-3.5"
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
          <span class="font-extrabold">Kembali</span>
        </button>
      </div>
    </section>

    <!-- Alert Status -->
    <div v-if="successMessage || errorMessage" class="sda-inner space-y-3">
      <div
        v-if="successMessage"
        class="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold shadow-xs flex justify-between items-center"
      >
        <span>{{ successMessage }}</span>
        <button
          type="button"
          @click="successMessage = ''"
          class="font-bold text-emerald-900 cursor-pointer"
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
        class="max-w-4xl mx-auto rounded-3xl bg-white/95 backdrop-blur-xl border border-cyan-200/90 shadow-[0_12px_34px_rgba(6,182,212,0.10)] overflow-hidden"
      >
        <!-- Header Card -->
        <div
          class="px-6 py-4 bg-gradient-to-r from-teal-50/95 via-cyan-50/95 to-sky-50/95 border-b border-cyan-200/80 flex items-center justify-between gap-3"
        >
          <div class="flex items-center gap-2.5">
            <span class="w-2.5 h-2.5 rounded-full bg-teal-600"></span>
            <h3 class="text-sm sm:text-base font-extrabold text-teal-950">
              Formulir Biodata Personil
            </h3>
          </div>
        </div>

        <div
          v-if="loadingData"
          class="p-12 text-center text-sm text-teal-700/80 italic"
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
                class="block text-xs font-extrabold uppercase tracking-wider text-teal-900"
              >
                Nama Lengkap &amp; Gelar <span class="text-rose-600">*</span>
              </label>
              <input
                id="nama_lengkap"
                v-model="form.nama_lengkap"
                type="text"
                required
                placeholder="Contoh: Ir. Budi Santoso, S.T., M.T."
                class="w-full px-4 py-2.5 rounded-xl bg-white border border-cyan-200 focus:border-teal-500 focus:ring-2 focus:ring-teal-500/20 text-sm font-semibold text-teal-950 placeholder-teal-600/45 focus:outline-none transition"
              />
            </div>

            <!-- NIP -->
            <div class="space-y-1.5">
              <label
                for="nip"
                class="block text-xs font-extrabold uppercase tracking-wider text-teal-900"
              >
                NIP (Nomor Induk Pegawai) <span class="text-rose-600">*</span>
              </label>
              <input
                id="nip"
                v-model="form.nip"
                type="text"
                placeholder="Contoh: 19850412 201001 1 009 (atau - untuk Non-ASN)"
                class="w-full px-4 py-2.5 rounded-xl bg-white border border-cyan-200 focus:border-teal-500 focus:ring-2 focus:ring-teal-500/20 text-sm font-mono font-semibold text-sky-900 placeholder-teal-600/45 focus:outline-none transition"
              />
            </div>

            <!-- No Handphone -->
            <div class="space-y-1.5">
              <label
                for="no_handphone"
                class="block text-xs font-extrabold uppercase tracking-wider text-teal-900"
              >
                No. Handphone/WhatsApp
              </label>
              <input
                id="no_handphone"
                v-model="form.no_handphone"
                type="tel"
                placeholder="Contoh: 081270001234"
                class="w-full px-4 py-2.5 rounded-xl bg-white border border-cyan-200 focus:border-teal-500 focus:ring-2 focus:ring-teal-500/20 text-sm font-mono font-semibold text-teal-950 placeholder-teal-600/45 focus:outline-none transition"
              />
            </div>

            <!-- Jabatan Struktural -->
            <div class="space-y-1.5">
              <label
                for="jabatan_struktural"
                class="block text-xs font-extrabold uppercase tracking-wider text-teal-900"
              >
                Jabatan Struktural/Fungsional
              </label>
              <input
                id="jabatan_struktural"
                v-model="form.jabatan_struktural"
                list="list-jabatan-struktural"
                type="text"
                placeholder="Pilih atau ketik jabatan struktural..."
                class="w-full px-4 py-2.5 rounded-xl bg-white border border-cyan-200 focus:border-teal-500 focus:ring-2 focus:ring-teal-500/20 text-sm font-semibold text-teal-950 placeholder-teal-600/45 focus:outline-none transition"
              />
              <datalist id="list-jabatan-struktural">
                <option
                  v-for="opt in jabatanStrukturalOptions"
                  :key="opt"
                  :value="opt"
                />
              </datalist>
              <p class="text-[11px] text-teal-700/75">
                Urutan tabel otomatis memprioritaskan Kepala Bidang &amp;
                Pejabat Fungsional.
              </p>
            </div>

            <!-- Jabatan Dalam Kegiatan -->
            <div class="space-y-1.5">
              <label
                for="jabatan_kegiatan"
                class="block text-xs font-extrabold uppercase tracking-wider text-teal-900"
              >
                Jabatan Dalam Kegiatan
              </label>
              <input
                id="jabatan_kegiatan"
                v-model="form.jabatan_kegiatan"
                list="list-jabatan-kegiatan"
                type="text"
                placeholder="Contoh: PPTK / Direksi Lapangan / Staf"
                class="w-full px-4 py-2.5 rounded-xl bg-white border border-cyan-200 focus:border-teal-500 focus:ring-2 focus:ring-teal-500/20 text-sm font-semibold text-teal-950 placeholder-teal-600/45 focus:outline-none transition"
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
                class="block text-xs font-extrabold uppercase tracking-wider text-teal-900"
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
                  class="w-full px-4 py-2.5 pr-24 rounded-xl bg-white border border-cyan-200 focus:border-teal-500 focus:ring-2 focus:ring-teal-500/20 text-sm font-semibold text-teal-950 placeholder-teal-600/45 focus:outline-none transition"
                />
                <button
                  type="button"
                  @click="showPassword = !showPassword"
                  class="unstyled-btn absolute right-2.5 top-1/2 -translate-y-1/2 px-2.5 py-1 rounded-lg bg-cyan-50 hover:bg-cyan-100 border border-cyan-200 text-[11px] font-bold text-teal-800 transition cursor-pointer"
                >
                  {{ showPassword ? "Sembunyikan" : "Lihat" }}
                </button>
              </div>
              <p class="text-[11px] text-teal-700/75">
                Digunakan personil bersama NIP untuk masuk ke sistem SIPeKaK
                SDA.
              </p>
            </div>
          </div>

          <!-- Tombol Aksi -->
          <div
            class="pt-5 border-t border-cyan-200/80 flex flex-col-reverse sm:flex-row sm:items-center sm:justify-between gap-3"
          >
            <button
              type="button"
              @click="router.push('/squad')"
              class="px-5 py-2.5 rounded-xl bg-cyan-50/80 hover:bg-cyan-100 text-teal-800 border border-cyan-200 text-xs font-extrabold uppercase tracking-wider transition cursor-pointer"
            >
              Batal
            </button>

            <button
              type="submit"
              :disabled="submitting"
              class="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-teal-600 via-cyan-600 to-sky-600 hover:from-teal-500 hover:to-sky-500 disabled:opacity-60 text-white text-xs font-extrabold uppercase tracking-wider shadow-[0_8px_20px_rgba(13,148,136,0.28)] border border-cyan-300/60 transition cursor-pointer active:scale-[0.98]"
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
/* [Oultra29:CLEAN_views_PersonilFormView_vue] Banner putih bersih & sembunyikan ikon tetes air */
section svg[class*="drop"],
section [class*="water-drop"],
section [class*="droplet"],
section .pupr-water-drop-ornament {
  display: none !important;
}
</style>




