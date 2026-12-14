<script setup>
const cleanSubKegiatanText = (v) => String(v || "").replace(/^\[\s*-\s*\]\s*[-–]?\s*/g, "").replace(/\s+/g, " ").trim();
const cleanNamaPekerjaanText = (v) => String(v || "").replace(/^\[\s*-\s*\]\s*[-–]?\s*/g, "").replace(/\s+Beban\s+(?:Jasa|Belanja|Modal|Barang|Pegawai)\b.*$/i, "").replace(/\s+/g, " ").trim();

/**
 * Template 8: Kwitansi BT - Standar Dinas PUPR Kab. Karimun
 * Paper: 8.5" x 13" Portrait
 * Developer ID / Signature: Oultra29
 */
import { computed } from "vue";
import { angkaKeTerbilang } from "../../composables/usePembayaranStore";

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

const nilaiBayar = computed(() =>
  Number(d.value.jumlah_pembayaran) > 0
    ? Number(d.value.jumlah_pembayaran)
    : Number(d.value.nilai_kontrak || 0)
);
const subKegiatanBersih = computed(() => cleanSubKegiatanText(d.value.sub_kegiatan || d.value.judul_kegiatan || '-'));
const namaPekerjaanBersih = computed(() => cleanNamaPekerjaanText(d.value.nama_pekerjaan || d.value.pekerjaan || '-'));
const terbilangBayar = computed(() =>
  d.value.terbilang_pembayaran || (nilaiBayar.value > 0 ? angkaKeTerbilang(nilaiBayar.value) : "-")
);
</script>

<template>
  <div
    data-developer-id="Oultra29" style="font-family: 'Arial Narrow', Arial, sans-serif; font-size: 10pt;" class="w-full bg-white text-black leading-[1.38] select-text"
  >
    <!-- HEADER TAHUN ANGGARAN, NO REKENING & NO BUKTI KAS -->
    <div class="flex justify-between items-start mb-3">
      <table class="border-collapse">
        <tbody>
          <tr>
            <td class="w-32 py-0.5">Tahun Anggaran</td>
            <td class="w-3 py-0.5">:</td>
            <td class="py-0.5">{{ d.tahun_anggaran || new Date().getFullYear() }}</td>
          </tr>
          <tr>
            <td class="py-0.5">No Rekening</td>
            <td class="py-0.5">:</td>
            <td class="py-0.5">
              {{ d.kode_bidang || "1 . 03 . 02" }} &nbsp;&nbsp; / &nbsp;&nbsp; {{ d.kode_rekening || "-" }}
            </td>
          </tr>
        </tbody>
      </table>

      <div class="">
        <span>No. Bukti Kas :</span>
        <span class="ml-2 font-semibold">{{ d.nomor_kwitansi || "" }}</span>
      </div>
    </div>

    <!-- JUDUL KWITANSI -->
    <div class="text-center mb-4">
      <span class="font-bold underline tracking-[0.25em] uppercase">
        K W I T A N S I
      </span>
    </div>

    <!-- RINCIAN PENERIMAAN & URAIAN -->
    <table class="w-full border-collapse mb-3">
      <tbody>
        <tr>
          <td class="w-36 py-1 align-top font-semibold">SUDAH TERIMA DARI</td>
          <td class="w-3 py-1 align-top">:</td>
          <td class="py-1 leading-snug">
            Kuasa Pengguna Anggaran Dinas Pekerjaan Umum dan Penataan Ruang Kabupaten
            Karimun Selaku Atasan Langsung Bendahara Pengeluaran Pembantu
          </td>
        </tr>
        <tr>
          <td class="py-1.5 align-top font-semibold">UANG SEBESAR</td>
          <td class="py-1.5 align-top">:</td>
          <td class="py-1.5">
            <div class="font-bold">Rp. &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp; {{ formatAngka(nilaiBayar) }}</div>
            <div class="italic mt-0.5">{{ terbilangBayar }}</div>
          </td>
        </tr>
        <tr>
          <td class="py-1 align-top font-semibold tracking-wider">U N T U K</td>
          <td class="py-1 align-top">:</td>
          <td class="py-1 space-y-1.5">
            <div>Biaya Termyn {{ d.persentase ?? 100 }}%</div>

            <table class="w-full border-collapse">
              <tbody>
                <tr>
                  <td class="w-24 py-0.5 align-top">Kegiatan</td>
                  <td class="w-3 py-0.5 align-top">:</td>
                  <td class="py-0.5">{{ subKegiatanBersih }}</td>
                </tr>
                <tr>
                  <td class="py-1 align-top">Pekerjaan</td>
                  <td class="py-1 align-top">:</td>
                  <td class="py-1 leading-snug">{{ namaPekerjaanBersih }}</td>
                </tr>
              </tbody>
            </table>
          </td>
        </tr>
      </tbody>
    </table>

    <!-- BERDASARKAN (INDENTED) -->
    <div class="pl-32 mb-4">
      <div class="mb-1">Berdasarkan :</div>
      <table class="w-full border-collapse">
        <tbody>
          <tr>
            <td colspan="3" class="pt-0.5 font-semibold">1. SURAT PERINTAH KERJA</td>
          </tr>
          <tr>
            <td class="w-24 pl-4 py-0.5">Nomor</td>
            <td class="w-3 py-0.5">:</td>
            <td class="py-0.5">{{ d.nomor_spk || d.nomor_kontrak || "-" }}</td>
            <td class="w-40 py-0.5">Tanggal : {{ formatDateLong(d.tanggal_spk || d.tanggal_kontrak) }}</td>
          </tr>

          <tr>
            <td colspan="3" class="pt-0.5 font-semibold">2. BA KEMAJUAN PEKERJAAN</td>
          </tr>
          <tr>
            <td class="pl-4 py-0.5">Nomor</td>
            <td class="py-0.5">:</td>
            <td class="py-0.5">{{ d.nomor_bakp || "-" }}</td>
            <td class="py-0.5">Tanggal : {{ formatDateLong(d.tanggal_bakp) }}</td>
          </tr>

          <tr>
            <td colspan="3" class="pt-0.5 font-semibold">3. BA PENYERAHAN AKHIR I (PERTAMA) PEKERJAAN</td>
          </tr>
          <tr>
            <td class="pl-4 py-0.5">Nomor</td>
            <td class="py-0.5">:</td>
            <td class="py-0.5">{{ d.nomor_bast || d.nomor_bast1 || "-" }}</td>
            <td class="py-0.5">Tanggal : {{ formatDateLong(d.tanggal_bast || d.tanggal_bast1) }}</td>
          </tr>

          <tr>
            <td colspan="3" class="pt-0.5 font-semibold">4. BERITA ACARA PEMBAYARAN</td>
          </tr>
          <tr>
            <td class="pl-4 py-0.5">Nomor</td>
            <td class="py-0.5">:</td>
            <td class="py-0.5">{{ d.nomor_bap || "-" }}</td>
            <td class="py-0.5">Tanggal : {{ formatDateLong(d.tanggal_bap) }}</td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- TANGGAL KANAN -->
    <div class="text-right pr-8 mb-1">
      Tanjung Balai Karimun, {{ formatDateLong(d.tanggal_kwitansi || d.tanggal_bap) }}
    </div>

    <!-- BLOK TANDA TANGAN 2 KOLOM -->
    <div class="grid grid-cols-2 gap-6 mt-6 leading-snug break-inside-avoid">
      <!-- KOLOM KIRI: KPA & BENDAHARA -->
      <div class="text-center">
        <div>Disetujui Oleh,</div>
        <div class="mt-1">Mengetahui / Menyetujui</div>
        <div>Kuasa Pengguna Anggaran</div>
        <div>Dinas Pekerjaan Umum dan Penataan Ruang</div>
        <div>Dan Penataan Ruang Kab. Karimun Selaku Atasan Langsung</div>
        <div>Bendahara Pengeluaran Pembantu</div>
        <div class="h-12"></div>
        <div class="font-bold underline uppercase">{{ d.nama_pa_kpa || d.nama_ppk || "-" }}</div>
        <div>NIP. {{ d.nip_pa_kpa || d.nip_ppk || "-" }}</div>

        <div class="mt-4">Lunas Dibayar :</div>
        <div class="text-left pl-12 mt-1">Tanggal :</div>
        <div>Bendahara Pengeluaran Pembantu</div>
        <div class="h-12"></div>
        <div class="font-bold underline uppercase">{{ d.nama_bendahara || "-" }}</div>
        <div>NIP. {{ d.nip_bendahara || "-" }}</div>
      </div>

      <!-- KOLOM KANAN: YANG MENERIMA (PENYEDIA) -->
      <div class="flex flex-col justify-between">
        <div class="text-center">
          <div>Yang Menerima,</div>
          <div class="mt-1 uppercase font-semibold">{{ d.nama_perusahaan || "-" }}</div>
          <div class="h-24"></div>
        </div>

        <table class="w-full border-collapse mt-2">
          <tbody>
            <tr>
              <td class="w-16 py-0.5 align-top">Nama</td>
              <td class="w-3 py-0.5 align-top">:</td>
              <td class="py-0.5 font-semibold uppercase">{{ d.nama_direktur || d.direktur_perusahaan || "-" }}</td>
            </tr>
            <tr>
              <td class="py-0.5 align-top">NPWP</td>
              <td class="py-0.5 align-top">:</td>
              <td class="py-0.5">{{ d.npwp || "-" }}</td>
            </tr>
            <tr>
              <td class="py-0.5 align-top">Alamat</td>
              <td class="py-0.5 align-top">:</td>
              <td class="py-0.5 leading-snug">{{ d.alamat_penyedia || "-" }}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </div>
</template>




