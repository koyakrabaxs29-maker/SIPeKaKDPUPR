<template>
  <div data-developer-id="Oultra29" class="w-full space-y-6 pt-[0.5cm] pb-12">
    <!-- Banner SDA Squad -->
    <section
      class="sda-full-bleed print:hidden relative overflow-hidden bg-gradient- text-white/100 shadow-[0_12px_32px_rgba(13,148,136,0.22)] border-b border-cyan-300/40 bg-white text-slate-900 border-b border-slate-200"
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
        class="sda-inner relative z-10 min-h-[168px] py-7 flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6"
      >
        <div class="flex items-start gap-4 max-w-3xl">
          <div class="space-y-2">
            <h2
              class="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight leading-tight drop-shadow-sm"
            >
              {{ isCrossSotkView ? 'Manajemen Personil & Akun' : `Personil ${activeSotkLabel}` }}
            </h2>
            <p
              class="text-md sm:text-base text-slate-900 font-medium leading-relaxed"
            >
              <template v-if="isSuperAdminBanner">Oultra|29 Product Developer</template><template v-else>{{ activeSotkLabel }} &bull; Dinas Pekerjaan Umum dan Penataan Ruang Kabupaten Karimun</template>
            </p>
          </div>
        </div>

        <!-- Tombol Tambah Akun -->
        <button
          type="button"
          @click="router.push('/squad/tambah')"
          class="group relative overflow-hidden inline-flex items-center space-x-3 px-5 py-3 rounded-xl bg-white/100 text-slate-900 text-xs font-extrabold border border-cyan-300/60 shadow-[0_10px_25px_rgba(15,118,110,0.28)] transition-all duration-300 cursor-pointer active:scale-[0.97] tracking-wider uppercase"
        >
          <div
            class="w-6 h-6 rounded-lg bg-white/10 border border-white/10 text-slate-900 font-bold flex items-center justify-center transition-all duration-300 group-hover:rotate-90 shadow-sm"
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
          <span class="font-extrabold">Tambah Akun</span>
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
      class="sda-full-bleed bg-white/95 backdrop-blur-xl border-y border-cyan-200/90 shadow-[0_10px_30px_rgba(6,182,212,0.08)] bg-white text-slate-900 border-b border-slate-200"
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
            </span>
            <span
              class="px-2.5 py-0.5 rounded-full bg-cyan-600/10 border border-cyan-500/30 text-[10.5px] font-extrabold text-cyan-800"
            >
              {{ filteredSquadList.length }} Personil
            </span>
          </div>

          
          <div class="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 w-full sm:w-auto">
  <select v-if="isSuperAdminBanner" v-model="selectedSotkFilter" class="min-w-[220px] shrink-0 px-3 py-2 rounded-xl border border-cyan-300/80 bg-white text-xs font-semibold text-slate-800 focus:border-teal-500 focus:outline-none">
  <option v-for="opt in sotkFilterOptions" :key="opt.value" :value="opt.value">{{ opt.label }}</option>
</select>
  <input
            v-model="searchQuery"
            type="text"
            placeholder="Cari nama, NIP, atau jabatan..."
            class="w-full sm:w-72 px-3.5 py-2 rounded-xl bg-white/100 border border-cyan-200 focus:border-teal-500 focus:ring-2 focus:ring-teal-500/15 text-xs text-teal-950 placeholder-teal-600/50 focus:outline-none transition shadow-xs"
          />
</div>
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
                  Memuat data SDA Squad...
                </td>
              </tr>
              <tr v-else-if="filteredSquadList.length === 0">
                <td
                  colspan="7"
                  class="text-center py-12 text-teal-700/75 italic"
                >
                  Belum ada data personil SDA Squad yang sesuai.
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
                      <svg
                        class="w-4 h-4"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          stroke-linecap="round"
                          stroke-linejoin="round"
                          stroke-width="2"
                          d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
                        />
                      </svg>
                    </button>
                    <button
                      type="button"
                      @click="handleDelete(item.id, item.nama_lengkap)"
                      title="Hapus Personil"
                      aria-label="Hapus Personil"
                      class="w-8 h-8 inline-flex items-center justify-center rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-600 border border-rose-200 transition cursor-pointer active:scale-95"
                    >
                      <svg
                        class="w-4 h-4"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          stroke-linecap="round"
                          stroke-linejoin="round"
                          stroke-width="2"
                          d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                        />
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
import { isSuperAdminUser } from "../utils/roleBanner.js";
const isSuperAdminBanner = isSuperAdminUser();
const selectedSotkFilter = ref('ALL');
const sotkFilterOptions = computed(() => [
  { value: "ALL", label: "Semua Bidang" },
  { value: "SEKRETARIAT", label: "Sekretariat PUPR" },
  { value: "BINA_MARGA", label: "Bidang Bina Marga" },
  { value: "BINA_KONSTRUKSI", label: "Bidang Bina Konstruksi" },
  { value: "CIPTA_KARYA", label: "Bidang Cipta Karya" },
  { value: "SDA", label: "Bidang Sumber Daya Air" },
  { value: "TATA_RUANG", label: "Bidang Tata Ruang" },
]); // [Oultra29]

const SOTK_NAME_MAP_OULTRA29 = {
  "1": "Bidang Sumber Daya Air",
  "2": "Bidang Bina Konstruksi",
  "3": "Bidang Bina Marga",
  "4": "Bidang Cipta Karya",
  "5": "Bidang Tata Ruang",
  "6": "Sekretariat",
}; // [Oultra29]
const resolveSotkNameOultra29 = (item, fallbackId = "") => {
  const direct =
    item?.sotk?.nama ||
    item?.sotk?.name ||
    item?.sotk_nama ||
    item?.bidang_nama ||
    item?.nama_bidang ||
    "";
  if (String(direct).trim()) return String(direct).trim();
  const id = String(fallbackId ?? item?.sotk_id ?? item?.sotk?.id ?? "").trim();
  if (id && SOTK_NAME_MAP_OULTRA29[id]) return SOTK_NAME_MAP_OULTRA29[id];
  return id ? `SOTK #${id}` : "Lintas / Belum Terikat";
}; // [Oultra29]


const isCrossSotkView = computed(() => isSuperAdminBanner && selectedSotkFilter.value === 'ALL'); // [Oultra29]
const activeSotkLabel = computed(() => {
  const found = sotkFilterOptions.value.find((o) => o.value === selectedSotkFilter.value);
  return found ? found.label : "Semua Bidang";
}); // [Oultra29]
const resolveItemSotkLabel = (item) => resolveSotkNameOultra29(item);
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

const SOTK_FILTER_ID_MAP_OULTRA29 = {
  SEKRETARIAT: ["6", "SEKRETARIAT", "SEKRETARIAT PUPR"],
  BINA_MARGA: ["3", "BINA_MARGA", "BINA MARGA", "BIDANG BINA MARGA"],
  BINA_KONSTRUKSI: ["2", "BINA_KONSTRUKSI", "BINA KONSTRUKSI", "BIDANG BINA KONSTRUKSI"],
  CIPTA_KARYA: ["4", "CIPTA_KARYA", "CIPTA KARYA", "BIDANG CIPTA KARYA"],
  SDA: ["1", "SDA", "SUMBER DAYA AIR", "BIDANG SUMBER DAYA AIR"],
  TATA_RUANG: ["5", "TATA_RUANG", "TATA RUANG", "BIDANG TATA RUANG"],
}; // [Oultra29]

const matchesSotkFilterOultra29 = (person, filterKey) => {
  try {
    if (!filterKey || filterKey === "ALL" || !person) return true;
    const aliases = SOTK_FILTER_ID_MAP_OULTRA29[filterKey] || [filterKey];
    const rawId = String(person?.sotk_id ?? person?.sotk?.id ?? "").trim().toUpperCase();
    const rawCode = String(person?.sotk_kode ?? person?.sotk?.kode ?? "").trim().toUpperCase();
    const hay = [
      rawId,
      rawCode,
      person?.sotk?.nama,
      person?.sotk?.name,
      person?.sotk_nama,
      person?.bidang_nama,
      person?.nama_bidang,
      person?.role,
      person?.jabatan_struktural,
      person?.jabatan_kegiatan,
    ]
      .filter(Boolean)
      .join(" ")
      .toUpperCase();

    return aliases.some((alias) => {
      const a = String(alias).toUpperCase();
      return rawId === a || rawCode === a || hay.includes(a);
    });
  } catch (err) {
    console.error("[Oultra29] matchesSotkFilterOultra29 fallback:", err);
    return true;
  }
}; // [Oultra29]

const filteredSquadList = computed(() => {
  const q = searchQuery.value.trim().toLowerCase();
  const baseList = (isSuperAdminBanner && selectedSotkFilter.value !== 'ALL') ? sortedSquadList.value.filter((p) => matchesSotkFilterOultra29(p, selectedSotkFilter.value)) : sortedSquadList.value;
  if (!q) return baseList;
  return baseList.filter(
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

const getAuthHeadersOultra29 = () => {
  const token =
    localStorage.getItem("token") ||
    localStorage.getItem("accessToken") ||
    sessionStorage.getItem("token") ||
    sessionStorage.getItem("accessToken") ||
    "";
  return token ? { Authorization: "Bearer " + token } : {};
}; // [Oultra29]
const fetchSquad = async () => {
  try {
    loading.value = true;
    const response = await fetch("/api/squad", {
      headers: {
        "X-Developer": "Oultra29",
        ...getAuthHeadersOultra29(),
      },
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
      headers: {
        "X-Developer": "Oultra29",
        ...(localStorage.getItem("token")
          ? { Authorization: `Bearer ${localStorage.getItem("token") || sessionStorage.getItem("token") || ""}` }
          : {}),
      },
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
      errorMessage.value = result?.message || `Gagal memuat data squad (HTTP ${response.status}).`;
    }
  } catch (err) {
    console.error("[Oultra29] Delete Squad Error:", err);
    errorMessage.value = "Terjadi kesalahan koneksi ke server.";
  }
};

onMounted(() => {
  fetchSquad();
});
</script>
<script>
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
      return resolveActiveBidangOultra29();
    },
    activeBidangFullTitle() {
      return `${resolveActiveBidangOultra29()} Dinas Pekerjaan Umum dan Penataan Ruang`;
    }
  }
};
</script>

<style scoped>
/* [Oultra29 */
section svg[class*="drop"],
section [class*="water-drop"],
section [class*="droplet"],
section .pupr-water-drop-ornament {
  display: none !important;
}
</style>





