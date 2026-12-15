<script setup>
const cleanSubKegiatanText = (v) => String(v || "").replace(/^\[\s*-\s*\]\s*[-–]?\s*/g, "").replace(/\s+/g, " ").trim();
const cleanNamaPekerjaanText = (v) => String(v || "").replace(/^\[\s*-\s*\]\s*[-–]?\s*/g, "").replace(/\s+Beban\s+(?:Jasa|Belanja|Modal|Barang|Pegawai)\b.*$/i, "").replace(/\s+/g, " ").trim();

/**
 * Template 9: Penelitian Kelengkapan Dokumen SPP (Lembar Check Dokumen) - Standar Dinas
 * Paper: 8.5" x 13" Portrait
 * Developer ID / Signature: Oultra29
 */
import { computed } from "vue";

const props = defineProps({
  activeDoc: { type: Object, default: () => ({}) },
  docData: { type: Object, default: () => ({}) },
  formData: { type: Object, default: () => ({}) },
  formatRupiah: { type: Function, default: (v) => "Rp " + Number(v || 0).toLocaleString("id-ID") },
  formatDateLong: { type: Function, default: (v) => v || "-" },
});

const d = computed(() => ({
  ...(props.formData || {}),
  ...(props.docData || {}),
}));

const formatAngka = (val) => Number(val || 0).toLocaleString("id-ID");

const subKegiatanBersih = computed(() => cleanSubKegiatanText(d.value.sub_kegiatan || d.value.judul_kegiatan || '-'));
const namaPekerjaanBersih = computed(() => cleanNamaPekerjaanText(d.value.nama_pekerjaan || d.value.pekerjaan || '-'));
const nilaiSpm = computed(() =>
  Number(d.value.jumlah_pembayaran) > 0
    ? Number(d.value.jumlah_pembayaran)
    : Number(d.value.nilai_kontrak || 0)
);

const standarChecklistSppLs = [
  "Surat pengantar SPP-LS",
  "Ringkasan SPP-LS",
  "Rincian SPP-LS",
  "Salinan SPD",
  "Salinan surat rekomendasi dari SKPD teknis terkait",
  "SSP disertai faktur pajak (PPN & PPn) yang telah ditandatangani wajib pajak dan wajib punggut",
  "Surat perjanjian kerjasama/ kontrak antara pengguna anggaran/ kuasa pengguna anggaran dengan pihak ketiga mencantumkan nomor rekening bank pihak ketiga.",
  "Berita acara penyelesaian pekerjaan",
  "Berita acara serah terima barang dan jasa",
  "Berita acara pembayaran",
  "Kwitansi bermaterai, nota/ faktur yang ditandatangani pihak ketiga dan PPTK serta disetujui oleh pengguna anggaran/ kuasa pengguna anggaran",
  "Surat jaminan bank atau yang dipersamakan yang dikeluarkan oleh pihak bank atau lembaga keuangan non bank",
  "Dokumen lain yang dipersyaratkan untuk kontrak-kontrak yang dananya sebagian atau seluruhnya bersumber dari penerusan pinjaman/ hibah luar negeri",
  "Berita acara pemeriksaan yang ditandatangani oleh pihak ketiga/ rekanan serta unsur panitia pemeriksaan barang berikut lampiran daftar barang yang di periksa",
  "Surat angkutan atau konosemen apabila pengadaan barang dilaksanakan di luar wilayah kerja",
  "Surat pemberitahuan potongan denda keterlambatan pekerjaan dari PPTK apabila pekerjaan mengalami keterlambatan",
  "Foto/buku/dokumentasi tingkat kemajuan/penyelesaian pekerjaan",
  "Potongan jamsostek (potongan sesuai dengan ketentuan yang berlaku/ surat pemberitahuan jamsostek)",
  "Khusus untuk pekerjaan konsultan yang perhitungan harganya menggunakan biaya personil (billing rate), berita acara prestasi kemajuan pekerjaan dilampiri dengan bukti kehadiran dari tenaga konsultan sesuai pentahapan waktu pekerjaan dan bukti penyewaan/ penawaran",
  "Surat Pernyataan Tanggung Jawab Mutlak",
  "Surat Pernyataan Tanggung Jawab Verifikasi",
];
</script>

<template>
  <div
    data-developer-id="Oultra29" style="font-family: 'Arial Narrow', Arial, sans-serif; font-size: 10pt;" class="w-full bg-white text-black leading-[1.22] select-text"
  >
    <!-- KOTAK TEBAL PENELITIAN KELENGKAPAN DOKUMEN SPP -->
    <div class="border-[2px] border-black p-4 mb-2.5">
      <div class="text-center font-bold uppercase mb-2 border border-[#1D4ED8]/30">
        PENELITIAN KELENGKAPAN DOKUMEN SPP
      </div>

      <div class="font-bold mb-2 border border-[#1D4ED8]/30">
        SPP - LS - Khusus pengadaan barang dan jasa
      </div>

      <!-- 21 ITEM CHECKLIST DENGAN KOTAK CENTANG DI KIRI -->
      <div class="space-y-1 mb-2.5 border border-[#1D4ED8]/30">
        <div
          v-for="(uraian, idx) in standarChecklistSppLs"
          :key="idx"
          class="flex items-start gap-3"
        >
          <div class="w-8 h-3.5 border border-black shrink-0 mt-0.5 flex items-center justify-center font-bold leading-none">{{ Array.isArray(d.checklist_items) && d.checklist_items[idx]?.ada ? "✓" : "" }}</div>
          <div class="flex-1 text-justify leading-tight border border-[#1D4ED8]/30">{{ uraian }}</div>
        </div>
      </div>

      <!-- BLOK PENELITIAN & VERIFIKASI PPK / PPK-SKPD -->
      <div class="mt-2">
        <div class="font-bold underline">Penelitian Kelengkapan Dokumen SPP</div>
        <p class="leading-snug mb-2">
          Kelengkapan Dokumen SPP yang diajukan ini telah di verifikasi dan menjadi tanggung jawab sepenuhnya oleh
          Pejabat Penatausahaan Keuangan (PPK)
        </p>

        <table class="border-collapse">
          <tbody>
            <tr>
              <td class="w-28 py-0.5">Tanggal</td>
              <td class="w-3 py-0.5">:</td>
              <td class="py-0.5 font-bold">{{ formatDateLong(d.tanggal_checklist || d.tanggal_bap) }}</td>
            </tr>
            <tr>
              <td class="py-0.5">Nama</td>
              <td class="py-0.5">:</td>
              <td class="py-0.5 font-bold uppercase">{{ d.nama_ppk_keuangan || d.nama_verifikator || "-" }}</td>
            </tr>
            <tr>
              <td class="py-0.5">NIP</td>
              <td class="py-0.5">:</td>
              <td class="py-0.5 font-bold">{{ d.nip_ppk_keuangan || d.nip_verifikator || "-" }}</td>
            </tr>
            <tr>
              <td class="pt-2 pb-1">Tanda Tangan</td>
              <td class="pt-2 pb-1">:</td>
              <td class="pt-2 pb-1"></td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- DATA KEGIATAN, PEKERJAAN & NILAI SPM DI BAWAH KOTAK -->
    <table class="w-full border-collapse pl-3">
      <tbody>
        <tr>
          <td class="w-4"></td>
          <td class="w-28 py-0.5 align-top">Kegiatan</td>
          <td class="w-3 py-0.5 align-top">:</td>
          <td class="py-0.5">{{ subKegiatanBersih }}</td>
        </tr>
        <tr>
          <td></td>
          <td class="py-0.5 align-top">Pekerjaan</td>
          <td class="py-0.5 align-top">:</td>
          <td class="py-0.5 leading-snug">{{ namaPekerjaanBersih }}</td>
        </tr>
        <tr>
          <td></td>
          <td class="py-0.5 align-top">Nilai SPM</td>
          <td class="py-0.5 align-top">:</td>
          <td class="py-0.5 font-bold">Rp. &nbsp;&nbsp;&nbsp; {{ formatAngka(nilaiSpm) }},00</td>
        </tr>
      </tbody>
    </table>
  </div>
</template>







