<template>
  <div data-developer-id="Oultra29" class="w-full space-y-6 pt-[0.5cm] pb-12">
    <!-- Banner {{ bannerPersonilTitle }} -->
    <section
      class="sda-full-bleed print:hidden relative overflow-hidden bg-white text-slate-900 shadow-[0_12px_32px_rgba(13,148,136,0.22)] border-b border-sky-300/40"
    >
      <span
        class="absolute inset-x-0 top-0 h-px bg-white border border-slate-200 pointer-events-none"
      ></span>

      <div
        class="sda-inner relative z-10 min-h-[168px] py-7 flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6"
      >
        <div class="flex items-start gap-4 max-w-3xl">
          <div class="space-y-2">
            <h2
              class="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight leading-tight drop-shadow-sm"
            >
              {{ bannerPersonilTitle }}
            </h2>
            <p
              class="text-sm sm:text-base text-slate-900 font-medium leading-relaxed"
            >
              {{ bannerPersonilSubtitle }}
            </p>
          </div>
        </div>

        <!-- Tombol Tambah Personil / Registrasi Akun -->
        <button
          type="button"
          @click="router.push('/squad/tambah')"
          class="group relative overflow-hidden inline-flex items-center space-x-3 px-5 py-3 rounded-xl bg-white text-slate-900 text-xs font-extrabold border border-sky-300/60 shadow-[0_10px_25px_rgba(15,118,110,0.28)] transition-all duration-300 shrink-0 cursor-pointer active:scale-[0.97] tracking-wider uppercase"
        >
          <div
            class="w-6 h-6 rounded-lg bg-white border border-white/35 text-slate-900 flex items-center justify-center transition-all duration-300 group-hover:rotate-90 shadow-sm"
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

          <span>{{ isPaAccount ? "Registrasi Akun" : "Tambah Personil" }}</span>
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
          @click="errorMessage = ''"
          class="font-bold text-rose-900 cursor-pointer"
        >
          &times;
        </button>
      </div>
    </div>

    <!-- Tabel Personil / Akun Full-Bleed Kiri ke Kanan -->
    <section
      class="sda-full-bleed bg-white/95 backdrop-blur-xl border-y border-sky-200/90 shadow-[0_10px_30px_rgba(6,182,212,0.08)]"
    >
      <!-- Header Tabel & Pencarian Sejajar .sda-inner -->
      <div
        class="bg-white border-b border-sky-200/80"
      >
        <div
          class="sda-inner py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
        >
          <div class="flex items-center gap-2.5 flex-wrap">
            <span
              class="text-xs font-extrabold uppercase tracking-wider text-slate-800"
            >
              {{ isPaAccount ? "Register Akun Pengelola DPUPR" : "Daftar Personil DPUPR" }}
            </span>
            <span
              class="px-2.5 py-0.5 rounded-full bg-sky-600/10 border border-sky-500/30 text-[10.5px] font-extrabold text-sky-800"
            >
              {{ filteredSquadList.length }} {{ isPaAccount ? "Akun" : "Personil" }}
            </span>
          </div>

          <input
            v-model="searchQuery"
            type="text"
            placeholder="Cari nama, NIP, atau jabatan..."
            class="w-full sm:w-72 px-3.5 py-2 rounded-xl bg-white border border-sky-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/15 text-xs text-slate-900 placeholder-teal-600/50 focus:outline-none transition shadow-xs"
          />
        </div>
      </div>

      <!-- Konten Tabel Sejajar .sda-inner -->
      <div class="sda-inner py-2">
        <div class="overflow-x-auto">
          <table class="w-full text-left border-collapse">
            <thead>
              <tr
                class="bg-sky-50/60 text-slate-800 text-[11px] uppercase tracking-wider border-b-2 border-sky-200/80 font-extrabold"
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
              class="divide-y divide-cyan-100 text-xs sm:text-sm text-slate-900 font-medium"
            >
              <tr v-if="loading">
                <td
                  colspan="7"
                  class="text-center py-12 text-blue-700/75 italic"
                >
                  Memuat data personil...
                </td>
              </tr>
              <tr v-else-if="filteredSquadList.length === 0">
                <td
                  colspan="7"
                  class="text-center py-12 text-blue-700/75 italic"
                >
                  {{
                    isPaAccount
                      ? "Belum ada akun Pejabat Penatausahaan Keuangan, Admin Sekretariat, atau Admin Staf Keuangan yang terdaftar."
                      : "Belum ada data personil yang sesuai."
                  }}
                </td>
              </tr>
              <tr
                v-for="(item, index) in filteredSquadList"
                :key="item.id"
                class="hover:bg-sky-50/50 transition-colors"
              >
                <td class="py-3.5 px-4 text-center">
                  <span
                    class="inline-flex items-center justify-center w-6 h-6 rounded-lg bg-blue-50 border border-blue-200/80 text-slate-700 text-xs font-extrabold"
                  >
                    {{ index + 1 }}
                  </span>
                </td>
                <td class="py-3.5 px-5 font-extrabold text-slate-900">
                  {{ item.nama_lengkap }}
                </td>
                <td
                  class="py-3.5 px-5 font-mono text-xs text-sky-700 font-bold"
                >
                  {{ item.nip }}
                </td>
                <td class="py-3.5 px-5 text-slate-700">
                  {{ item.jabatan_struktural || "-" }}
                </td>
                <td class="py-3.5 px-5">
                  <span
                    class="inline-flex items-center px-3 py-1 text-sky-800 text-xs font-bold"
                  >
                    {{ item.jabatan_kegiatan || "Staf / Anggota" }}
                  </span>
                </td>
                <td class="py-3.5 px-5 font-mono text-xs text-slate-700">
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
/**
 * Halaman Tabel Personil / Register Akun - DPUPR Kabupaten Karimun
 * Developer ID / Signature: Oultra29
 */
import { ref, computed, onMounted } from "vue";
import { useRouter } from "vue-router";

const router = useRouter();
const squadList = ref([]);
const loading = ref(true);
const errorMessage = ref("");
const successMessage = ref("");
const searchQuery = ref("");

const activeUserProfile = (() => {
  try {
    return (
      JSON.parse(
        localStorage.getItem("user") ||
          localStorage.getItem("auth_user") ||
          "{}",
      ) || {}
    );
  } catch {
    return {};
  }
})();

const isPaAccount = computed(() => {
  const roleUpper = String(
    activeUserProfile?.role || activeUserProfile?.role_key || "",
  )
    .trim()
    .toUpperCase();
  if (roleUpper === "PA") return true;
  const jabText = String(
    activeUserProfile?.jabatan ||
      activeUserProfile?.jabatan_kegiatan ||
      activeUserProfile?.jabatan_struktural ||
      "",
  ).toLowerCase();
  return /pengguna\s*anggaran|\bpa\b|kepala\s*dinas/.test(jabText);
});

const isPaManagedAccount = (item = {}) => {
  const combined = `${item?.role || ""} ${item?.role_key || ""} ${item?.jabatan_kegiatan || ""} ${item?.jabatan_struktural || ""} ${item?.nama_lengkap || ""}`.toLowerCase();
  return (
    /pejabat\s*penatausahaan\s*keuangan|\bppk[\s-]*(skpd|keuangan)?\b/.test(combined) ||
    /admin\s*sekretariat|sekretariat/.test(combined) ||
    /admin\s*staf\s*keuangan|staf\s*keuangan/.test(combined)
  );
};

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

const scopedSquadList = computed(() => {
  if (isPaAccount.value) {
    return squadList.value.filter((item) => isPaManagedAccount(item));
  }
  return squadList.value;
});

const sortedSquadList = computed(() => {
  const kabid = [];
  const fungsional = [];
  const lainnya = [];

  for (const person of scopedSquadList.value) {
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
      headers: {
        "X-Developer": "Oultra29",
        ...(localStorage.getItem("token")
          ? { Authorization: `Bearer ${localStorage.getItem("token")}` }
          : {}),
      },
    });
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
      squadList.value = Array.isArray(result.data) ? result.data : [];
    } else {
      errorMessage.value =
        result?.message || `Gagal memuat data squad (HTTP ${response.status}).`;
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
          ? { Authorization: `Bearer ${localStorage.getItem("token")}` }
          : {}),
      },
    });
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
      errorMessage.value =
        result?.message ||
        `Gagal menghapus personil (HTTP ${response.status}).`;
    }
  } catch (err) {
    console.error("[Oultra29] Delete Squad Error:", err);
    errorMessage.value = "Terjadi kesalahan koneksi ke server.";
  }
};

onMounted(() => {
  fetchSquad();
});

const bannerPersonilTitle = computed(() => {
  if (isPaAccount.value) {
    return "Register Akun Pengelola DPUPR";
  }
  const raw = String(
    activeUserProfile?.sotk_nama ||
      activeUserProfile?.nama_bidang ||
      activeUserProfile?.bidang ||
      activeUserProfile?.jabatan_kegiatan ||
      activeUserProfile?.jabatan_struktural ||
      "",
  ).trim();
  const cleaned = raw
    .replace(/^(pengelola|pptk\s*kegiatan|kepala\s*bidang|staf)\s+/i, "")
    .replace(/^bidang\s+/i, "")
    .trim();
  if (!cleaned || /sumber daya air/i.test(cleaned)) {
    return "Personil Bidang Sumber Daya Air";
  }
  if (/sekretariat/i.test(cleaned)) {
    return "Personil Sekretariat";
  }
  return `Personil Bidang ${cleaned}`;
});

const bannerPersonilSubtitle = computed(() => {
  if (isPaAccount.value) {
    return "Pejabat Penatausahaan Keuangan Dinas Pekerjaan Umum dan Penataan Ruang, Admin Sekretariat & Admin Staf Keuangan";
  }
  return "Dinas Pekerjaan Umum dan Penataan Ruang Kabupaten Karimun";
});
</script>
