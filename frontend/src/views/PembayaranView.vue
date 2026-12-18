<!--
  Halaman Pembayaran & Berita Acara (Paper 8.5" x 13" Portrait)
  Tema Segar Sumber Daya Air (SDA) - DPUPR Kabupaten Karimun
  Developer ID / Signature: Oultra29
-->
<template>
  <div data-developer-id="Oultra29" class="w-full space-y-6 pt-[0.5cm] pb-12">
    <!-- Banner Pembayaran -->
    <section
      class="sda-full-bleed print:hidden relative overflow-hidden bg-white text-slate-900 shadow-[0_12px_32px_rgba(13,148,136,0.22)] border-b border-cyan-300/40 bg-white text-slate-900 border-b border-slate-200"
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
              Administrasi Pembayaran
            </h2>
            <p
              class="text-md sm:text-base text-slate-900 font-medium leading-relaxed"
            >
              <template v-if="isSuperAdminBanner">Oultra|29 Product Developer</template><template v-else>{{ activeBidangLabel }} &bull; Dinas Pekerjaan Umum dan Penataan Ruang Kabupaten Karimun</template>
            </p>
          </div>
        </div>

        <!-- Tombol Input Pembayaran -->
        <router-link
          to="/pembayaran/input"
          class="group relative overflow-hidden inline-flex items-center space-x-3 px-5 py-3 rounded-xl bg-white text-slate-900 text-xs font-extrabold border border-cyan-300/60 shadow-[0_10px_25px_rgba(15,118,110,0.28)] transition-all duration-300 shrink-0 cursor-pointer active:scale-[0.97] tracking-wider uppercase"
        >
          <div
            class="w-6 h-6 rounded-lg bg-white/10 border border-white/10 text-slate-900 flex items-center justify-center transition-all duration-300 group-hover:rotate-90 shadow-sm"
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

          <span>Input Pembayaran</span>
        </router-link>
      </div>
    </section>

    <!-- Panel Utama: Tabel Full-Bleed + 10 Grid Card Full-Bleed + Lembar Kertas F4 -->
    <DokumenFormPanel
      :dokumenList="dokumenList"
      :activeDocId="activeDocId"
      :activeDoc="activeDoc"
      :docData="docData"
      :formData="formData"
      :daftarPembayaran="daftarPembayaran"
      :formatRupiah="formatRupiah"
      :formatDateLong="formatDateLong"
      @update:activeDocId="activeDocId = $event"
      @refresh="fetchData"
    />
  </div>
</template>

<script setup>
import { isSuperAdminUser } from "../utils/roleBanner.js";
const isSuperAdminBanner = isSuperAdminUser();
import { ref, reactive, computed, watch, onMounted } from "vue";
import api from "../services/api";
import DokumenFormPanel from "../components/pembayaran/DokumenFormPanel.vue";

const dokumenList = [
  {
    id: "bakp",
    kode: "BAKP",
    title: "Berita Acara Kemajuan Pekerjaan",
    description: "Berita Acara Pemeriksaan Kemajuan Pekerjaan",
  },
  {
    id: "bast",
    kode: "BAST",
    title: "Berita Acara Serah Terima Pekerjaan",
    description: "Berita Acara Serah Terima Pekerjaan (PHO)",
  },
  {
    id: "ba_keterlambatan",
    kode: "BA-TL",
    kondisional: true,
    title: "Berita Acara Keterlambatan Pekerjaan",
    description: "Jika pekerjaan mengalami keterlambatan waktu",
  },
  {
    id: "ba_potong_vol",
    kode: "BAPV",
    kondisional: true,
    title: "Berita Acara Pemotongan Volume Pekerjaan",
    description: "Jika terdapat pemotongan volume terpasang",
  },
  {
    id: "bap",
    kode: "BAP",
    title: "Berita Acara Pembayaran",
    description: "Berita Acara Pembayaran Termin / Pelunasan",
  },
  {
    id: "bend4_bt",
    kode: "BEND4 BT",
    title: "Bend 4 BT",
    description: "Surat Bukti Pengeluaran / Belanja Bendahara",
  },
  {
    id: "pajak_bt",
    kode: "PAJAK BT",
    title: "Pajak BT",
    description: "Rincian Pemotongan & Penyetoran Pajak Belanja",
  },
  {
    id: "kwitansi_bt",
    kode: "KWITANSI BT",
    title: "Kwitansi BT",
    description: "Tanda Bukti Pembayaran / Kwitansi Belanja",
  },
  {
    id: "checklist",
    kode: "CHECKLIST",
    title: "Lembar Check Dokumen",
    description: "Daftar Periksa Kelengkapan Berkas Pembayaran",
  },
  {
    id: "nota_dinas",
    kode: "NOTA DINAS",
    title: "Nota Dinas",
    description: "Nota Dinas Permohonan Pencairan Pembayaran",
  },
];

const ACTIVE_DOC_STORAGE_KEY = "sipekak_pembayaran_active_doc_id";
const savedDocId = sessionStorage.getItem(ACTIVE_DOC_STORAGE_KEY);
const activeDocId = ref(
  dokumenList.some((d) => d.id === savedDocId) ? savedDocId : "bakp",
);
watch(activeDocId, (newId) => {
  if (newId) {
    sessionStorage.setItem(ACTIVE_DOC_STORAGE_KEY, String(newId));
  }
});
const daftarPembayaran = ref([]);
const docData = reactive({});
const formData = reactive({
  sub_kegiatan: "",
  kegiatan: "",
  pekerjaan: "",
  nama_kegiatan: "",
  lokasi: "",
  nomor_kontrak: "",
  tanggal_kontrak: "",
  nomor_addendum: "",
  tanggal_addendum: "",
  nilai_kontrak: 0,
  harga_borongan: 0,
  persentase: 100,
  jumlah_pembayaran: 0,
  nama_perusahaan: "",
  direktur_perusahaan: "",
  nama_direktur: "",
  jabatan_direktur: "Direktur",
  ppk_nama: "",
  ppk_nip: "",
  ppk_jabatan: "Pejabat Pembuat Komitmen",
});

const activeDoc = computed(() => {
  return (
    dokumenList.find((d) => String(d.id) === String(activeDocId.value)) ||
    dokumenList[0]
  );
});

const totalNilaiSpj = computed(() => {
  return daftarPembayaran.value.reduce(
    (sum, item) =>
      sum + Number(item.jumlah_pembayaran || item.nilai_kontrak || 0),
    0,
  );
});

const formatRupiah = (val) => {
  return "Rp " + Number(val || 0).toLocaleString("id-ID");
};

const formatDateLong = (dateValue) => {
  if (!dateValue) return "-";
  const date = new Date(dateValue);
  if (Number.isNaN(date.getTime())) return String(dateValue);
  return date.toLocaleDateString("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
};

const fetchData = async () => {
  try {
    const resPembayaran = await api.get("/pembayaran");
    daftarPembayaran.value = Array.isArray(resPembayaran.data?.data)
      ? resPembayaran.data.data
      : Array.isArray(resPembayaran.data)
        ? resPembayaran.data
        : [];
  } catch (err) {
    console.warn("[Oultra29] Gagal memuat daftar pembayaran:", err.message);
  }
};

onMounted(() => {
  fetchData();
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
/* [Oultra29:CLEAN_views_PembayaranView_vue] Banner putih bersih & sembunyikan ikon tetes air */
section svg[class*="drop"],
section [class*="water-drop"],
section [class*="droplet"],
section .pupr-water-drop-ornament {
  display: none !important;
}
</style>



