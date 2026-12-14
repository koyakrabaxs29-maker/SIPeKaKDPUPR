<template>
  <div data-developer-id="Oultra29" class="w-full space-y-6 pt-[0.5cm] pb-12">
    <!-- Banner {{ bannerPersonilTitle }} -->
    <section
      class="sda-full-bleed print:hidden relative overflow-hidden bg-gradient-to-r from-teal-700 via-cyan-600 to-sky-600 text-white shadow-[0_12px_32px_rgba(13,148,136,0.22)] border-b border-cyan-300/40"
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

      <!-- Dekorasi Grafis Tetesan Air Bidang SDA -->
      <div
        class="absolute right-6 -bottom-14 w-72 h-72 opacity-20 pointer-events-none"
      >
        <svg
          viewBox="0 0 200 200"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            d="M100 20C100 20 40 100 40 140C40 173.137 66.8629 200 100 200C133.137 200 160 173.137 160 140C160 100 100 20 100 20"
            stroke="currentColor"
            stroke-width="8"
            class="text-amber-200"
          />
        </svg>
      </div>

      <!-- Konten -->
      <div
        class="sda-inner relative z-10 min-h-[168px] py-7 flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6"
      >
        <div class="flex items-start gap-4 max-w-3xl">
          <div class="space-y-2">

            <h2
              class="text-2xl sm:text-3xl font-extrabold text-white tracking-tight leading-tight drop-shadow-sm"
            >
              SDA Squad
            </h2>
            <p
              class="text-sm sm:text-base text-cyan-50/95 font-medium leading-relaxed"
            >
              DPUPR Kabupaten Karimun
            </p>
          </div>
        </div>

        <!-- Tombol Tambah Personil -->
        <button
          type="button"
          @click="router.push('/squad/tambah')"
          class="group relative overflow-hidden inline-flex items-center space-x-3 px-5 py-3 rounded-xl bg-gradient-to-r from-sky-600 via-cyan-600 to-teal-600 hover:from-sky-500 hover:via-cyan-500 hover:to-teal-500 text-white text-xs font-extrabold border border-cyan-300/60 shadow-[0_10px_25px_rgba(15,118,110,0.28)] transition-all duration-300 shrink-0 cursor-pointer active:scale-[0.97] tracking-wider uppercase"
        >
          <div
            class="w-6 h-6 rounded-lg bg-white/20 border border-white/35 text-white flex items-center justify-center transition-all duration-300 group-hover:rotate-90 shadow-sm"
          >
            <svg
              class="w-3.5 h-3.5"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2.8"
                d="M12 4v16m8-8H4"
              />
            </svg>
          </div>

          <span>Tambah Personil</span>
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
          @click="errorMessage = ''"
          class="font-bold text-rose-900 cursor-pointer"
        >
          &times;
        </button>
      </div>
    </div>

    <!-- Tabel Personil Full-Bleed Kiri ke Kanan -->
    <section
      class="sda-full-bleed bg-white/95 backdrop-blur-xl border-y border-cyan-200/90 shadow-[0_10px_30px_rgba(6,182,212,0.08)]"
    >
      <!-- Header Tabel & Pencarian Sejajar .sda-inner -->
      <div
        class="bg-gradient-to-r from-teal-50/95 via-cyan-50/95 to-sky-50/95 border-b border-cyan-200/80"
      >
        <div
          class="sda-inner py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
        >
          <div class="flex items-center gap-2.5">
            <span
              class="text-xs font-extrabold uppercase tracking-wider text-teal-900"
            >
              Daftar Personil DPUPR
            </span>
            <span
              class="px-2.5 py-0.5 rounded-full bg-cyan-600/10 border border-cyan-500/30 text-[10.5px] font-extrabold text-cyan-800"
            >
              {{ filteredSquadList.length }} Personil
            </span>
          </div>

          <input
            v-model="searchQuery"
            type="text"
            placeholder="Cari nama, NIP, atau jabatan..."
            class="w-full sm:w-72 px-3.5 py-2 rounded-xl bg-white border border-cyan-200 focus:border-teal-500 focus:ring-2 focus:ring-teal-500/15 text-xs text-teal-950 placeholder-teal-600/50 focus:outline-none transition shadow-xs"
          />
        </div>
      </div>

      <!-- Konten Tabel Sejajar .sda-inner -->
      <div class="sda-inner py-2">
        <div class="overflow-x-auto">
          <table class="w-full text-left border-collapse">
            <thead>
              <tr
                class="bg-cyan-50/60 text-teal-900 text-[11px] uppercase tracking-wider border-b-2 border-cyan-200/80 font-extrabold"
              >
                <th class="py-3.5 px-4 text-center w-14">No</th>
                <th class="py-3.5 px-5">Nama Lengkap</th>
                <th class="py-3.5 px-5">NIP</th>
                <th class="py-3.5 px-5">Jabatan Struktural</th>
                <th class="py-3.5 px-5">Jabatan Dalam Kegiatan</th>
                <th class="py-3.5 px-5">No Handphone</th>
                <th class="py-3.5 px-4 text-center w-24">Aksi</th>
              </tr>
            </thead>
            <tbody
              class="divide-y divide-cyan-100 text-xs sm:text-sm text-teal-950 font-medium"
            >
              <tr v-if="loading">
                <td
                  colspan="7"
                  class="text-center py-12 text-teal-700/75 italic"
                >
                  Memuat data personil...
                </td>
              </tr>
              <tr v-else-if="filteredSquadList.length === 0">
                <td
                  colspan="7"
                  class="text-center py-12 text-teal-700/75 italic"
                >
                  Belum ada data personil yang sesuai.
                </td>
              </tr>
              <tr
                v-for="(item, index) in filteredSquadList"
                :key="item.id"
                class="hover:bg-cyan-50/50 transition-colors"
              >
                <td class="py-3.5 px-4 text-center">
                  <span
                    class="inline-flex items-center justify-center w-6 h-6 rounded-lg bg-teal-50 border border-teal-200/80 text-teal-800 text-xs font-extrabold"
                  >
                    {{ index + 1 }}
                  </span>
                </td>
                <td class="py-3.5 px-5 font-extrabold text-teal-950">
                  {{ item.nama_lengkap }}
                </td>
                <td
                  class="py-3.5 px-5 font-mono text-xs text-sky-700 font-bold"
                >
                  {{ item.nip }}
                </td>
                <td class="py-3.5 px-5 text-teal-800">
                  {{ item.jabatan_struktural || "-" }}
                </td>
                <td class="py-3.5 px-5">
                  <span
                    class="inline-flex items-center px-3 py-1 text-cyan-800 text-xs font-bold"
                  >
                    {{ item.jabatan_kegiatan || "Staf / Anggota" }}
                  </span>
                </td>
                <td class="py-3.5 px-5 font-mono text-xs text-teal-800">
                  {{ item.no_handphone || "-" }}
                </td>
                <td class="py-3.5 px-4 text-center">
                  <div
                    class="inline-flex items-center justify-center space-x-1.5"
                  >
                    <button
                      type="button"
                      @click="router.push(`/squad/edit/${item.id}`)"
                      title="Edit Personil"
                      aria-label="Edit Personil"
                      class="w-8 h-8 inline-flex items-center justify-center rounded-lg bg-amber-50 hover:bg-amber-100 text-amber-700 border border-amber-200 transition cursor-pointer active:scale-95"
                    >
                      <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                      </svg>
                    </button>
                    <button
                      type="button"
                      @click="handleDelete(item.id, item.nama_lengkap)"
                      title="Hapus Personil"
                      aria-label="Hapus Personil"
                      class="w-8 h-8 inline-flex items-center justify-center rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-600 border border-rose-200 transition cursor-pointer active:scale-95"
                    >
                      <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                      </svg>
                    </button>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </section>
  </div>
</template>

<script setup>
/**
- Halaman Tabel Personil SDA Squad - DPUPR Kabupaten Karimun
- Urutan Tabel:
- - No. 1: Kepala Bidang
- - No. 2 - 4: 3 Orang Pejabat Fungsional
- - No. 5 dst.: Tersusun berdasarkan abjad Nama Lengkap
- Developer ID / Signature: Oultra29
 */
import { ref, computed, onMounted } from "vue";
import { useRouter } from "vue-router";

const router = useRouter();
const squadList = ref([]);
const loading = ref(true);
const errorMessage = ref("");
const successMessage = ref("");
const searchQuery = ref("");

const isKepalaBidang = (jabatan = "") =>
  /kepala\s*bidang|\bkabid\b/i.test(String(jabatan || "").trim());

const isPejabatFungsional = (jabatan = "") => {
  const text = String(jabatan || "").trim();
  if (!text || isKepalaBidang(text)) return false;
  return /pejabat\s*fungsional|\bfungsional\b|ahli\s*(utama|madya|muda|pertama)/i.test(
    text,
  );
};

const compareNamaAbjad = (a, b) =>
  String(a?.nama_lengkap || "")
    .trim()
    .localeCompare(String(b?.nama_lengkap || "").trim(), "id", {
      sensitivity: "base",
    });

const sortedSquadList = computed(() => {
  const kabid = [];
  const fungsional = [];
  const lainnya = [];

  for (const person of squadList.value) {
    const jab = person?.jabatan_struktural || "";
    if (isKepalaBidang(jab)) {
      kabid.push(person);
    } else if (isPejabatFungsional(jab)) {
      fungsional.push(person);
    } else {
      lainnya.push(person);
    }
  }

  kabid.sort(compareNamaAbjad);
  fungsional.sort(compareNamaAbjad);

  const top3Fungsional = fungsional.slice(0, 3);
  const sisaFungsional = fungsional.slice(3);
  const kelompokAbjad = [...lainnya, ...sisaFungsional].sort(compareNamaAbjad);

  return [...kabid, ...top3Fungsional, ...kelompokAbjad];
});

const filteredSquadList = computed(() => {
  const q = searchQuery.value.trim().toLowerCase();
  if (!q) return sortedSquadList.value;
  return sortedSquadList.value.filter(
    (item) =>
      String(item.nama_lengkap || "")
        .toLowerCase()
        .includes(q) ||
      String(item.nip || "")
        .toLowerCase()
        .includes(q) ||
      String(item.jabatan_struktural || "")
        .toLowerCase()
        .includes(q) ||
      String(item.jabatan_kegiatan || "")
        .toLowerCase()
        .includes(q),
  );
});

const fetchSquad = async () => {
  try {
    loading.value = true;
    const response = await fetch("/api/squad", {
      headers: { "X-Developer": "Oultra29", ...(localStorage.getItem("token") ? { Authorization: `Bearer ${localStorage.getItem("token")}` } : {}) },
    });
        // Developer ID: Oultra29 — Parse respons dengan aman agar tidak gagal pada body kosong/non-JSON
    const rawText = await response.text();
    let result = null;
    if (rawText && rawText.trim()) {
      try {
        result = JSON.parse(rawText);
      } catch {
        result = { success: false, message: rawText.trim() };
      }
    }
    if (response.ok && result?.success) {
      squadList.value = result.data;
    } else {
      errorMessage.value = result?.message || `Gagal memuat data squad (HTTP ${response.status}).`;
    }
  } catch (err) {
    console.error("[Oultra29] Fetch Squad Error:", err);
    errorMessage.value = "Terjadi kesalahan koneksi ke server.";
  } finally {
    loading.value = false;
  }
};

const handleDelete = async (id, nama) => {
  if (!confirm(`Apakah Anda yakin ingin menghapus personil "${nama}"?`)) return;
  try {
    const response = await fetch(`/api/squad/${id}`, {
      method: "DELETE",
      headers: { "X-Developer": "Oultra29", ...(localStorage.getItem("token") ? { Authorization: `Bearer ${localStorage.getItem("token")}` } : {}) },
    });
        // Developer ID: Oultra29 — Parse respons dengan aman agar tidak gagal pada body kosong/non-JSON
    const rawText = await response.text();
    let result = null;
    if (rawText && rawText.trim()) {
      try {
        result = JSON.parse(rawText);
      } catch {
        result = { success: false, message: rawText.trim() };
      }
    }
    if (response.ok && result?.success) {
      successMessage.value = `Personil "${nama}" berhasil dihapus.`;
      fetchSquad();
    } else {
      errorMessage.value = result?.message || `Gagal menghapus personil (HTTP ${response.status}).`;
    }
  } catch (err) {
    console.error("[Oultra29] Delete Squad Error:", err);
    errorMessage.value = "Terjadi kesalahan koneksi ke server.";
  }
};

onMounted(() => {
  fetchSquad();
});

// Developer ID: Oultra29 — Judul banner dinamis sesuai bidang/SOTK user aktif
const activeUserProfile = (() => {
  try {
    return JSON.parse(localStorage.getItem('user') || localStorage.getItem('auth_user') || '{}') || {};
  } catch {
    return {};
  }
})();

const bannerPersonilTitle = computed(() => {
  const raw = String(
    activeUserProfile?.sotk_nama ||
    activeUserProfile?.nama_bidang ||
    activeUserProfile?.bidang ||
    activeUserProfile?.jabatan_kegiatan ||
    activeUserProfile?.jabatan_struktural ||
    ''
  ).trim();
  const cleaned = raw
    .replace(/^(pengelola|pptks*kegiatan|kepalas*bidang|staf)s+/i, '')
    .replace(/^bidangs+/i, '')
    .trim();
  if (!cleaned || /sumber daya air/i.test(cleaned)) {
    return 'Personil Bidang Sumber Daya Air';
  }
  if (/sekretariat/i.test(cleaned)) {
    return 'Personil Sekretariat';
  }
  return `Personil Bidang ${cleaned}`;
});


</script>


