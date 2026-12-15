<script setup>
const cleanSubKegiatanText = (v) => String(v || "").replace(/^\[\s*-\s*\]\s*[-–]?\s*/g, "").replace(/\s+/g, " ").trim();
const cleanNamaPekerjaanText = (v) => String(v || "").replace(/^\[\s*-\s*\]\s*[-–]?\s*/g, "").replace(/\s+Beban\s+(?:Jasa|Belanja|Modal|Barang|Pegawai)\b.*$/i, "").replace(/\s+/g, " ").trim();

/**
- Template 2: Berita Acara Serah Terima I (BAST I) - Standar Dinas PUPR Kab. Karimun
- Paper: F4 (215mm x 330mm / 8.5" x 13") Portrait - 1 Halaman Penuh, Arial Narrow 10pt
- Developer ID / Signature: Oultra29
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

const d = computed(() => {
  const merged = {
    ...(props.formData || {}),
    ...(props.docData || {}),
  };
  return {
    ...merged,
    sub_kegiatan: cleanSubKegiatanText(merged.sub_kegiatan || merged.judul_kegiatan || ""),
    nama_pekerjaan: cleanNamaPekerjaanText(merged.nama_pekerjaan || merged.pekerjaan || ""),
    pekerjaan: cleanNamaPekerjaanText(merged.pekerjaan || merged.nama_pekerjaan || ""),
  };
});

const formatAngka = (val) => Number(val || 0).toLocaleString("id-ID");
const nilaiKontrak = computed(() => Number(d.value.nilai_kontrak || d.value.harga_borongan || 0));
const terbilangKontrak = computed(() =>
  d.value.terbilang_kontrak || (nilaiKontrak.value > 0 ? angkaKeTerbilang(nilaiKontrak.value) : "-")
);
</script>

<template>
  <div
    data-developer-id="Oultra29"
    style="font-family: 'Arial Narrow', Arial, sans-serif; font-size: 10pt;"
    class="w-full bg-white text-black leading-[1.38] select-text"
  >
    <div>
      <!-- KOTAK HEADER 2 KOLOM STANDAR BAST I -->
      <table class="w-full border-collapse border border-black mb-4">
        <tbody>
          <tr>
            <td class="w-[46%] border border-black py-2 px-3 text-center font-bold uppercase align-middle">
              KEGIATAN
            </td>
            <td class="w-[54%] border border-black py-2 px-3 text-center font-bold uppercase align-middle">
              BERITA ACARA SERAH TERIMA I (PEKERJAAN)
            </td>
          </tr>
          <tr>
            <td class="border border-black p-3 text-center align-middle">
              {{ d.sub_kegiatan || "-" }}
            </td>
            <td class="border border-black p-2.5 align-top">
              <table class="w-full border-collapse">
                <tbody>
                  <tr>
                    <td class="w-16 py-0.5 align-top">Tanggal</td>
                    <td class="w-3 py-0.5 align-top">:</td>
                    <td class="py-0.5">{{ formatDateLong(d.tanggal_bast || d.tanggal_bast1 || d.tanggal_surat) }}</td>
                  </tr>
                  <tr>
                    <td class="py-0.5 align-top">Nomor</td>
                    <td class="py-0.5 align-top">:</td>
                    <td class="py-0.5">{{ d.nomor_bast || d.nomor_bast1 || "-" }}</td>
                  </tr>
                  <tr>
                    <td class="py-0.5 align-top">Pekerjaan</td>
                    <td class="py-0.5 align-top">:</td>
                    <td class="py-0.5 leading-snug">{{ d.nama_pekerjaan || "-" }}</td>
                  </tr>
                </tbody>
              </table>
            </td>
          </tr>
        </tbody>
      </table>

      <!-- PARAGRAF PEMBUKA -->
      <p class="mb-3 text-justify">
        Pada hari ini, {{ d.hari_bast || ".........." }} tanggal
        {{ d.tanggal_bast_terbilang || "...................." }} bulan
        {{ d.bulan_bast_terbilang || "................" }} tahun
        {{ d.tahun_bast_terbilang || "........................" }}, kami yang bertanda tangan dibawah ini:
      </p>

      <!-- PIHAK PERTAMA -->
      <table class="w-full border-collapse mb-3">
        <tbody>
          <tr>
            <td class="w-5 align-top font-semibold">I.</td>
            <td class="w-36 align-top">Nama</td>
            <td class="w-3 align-top">:</td>
            <td class="font-semibold uppercase">{{ d.nama_ppk || d.ppk_nama || "-" }}</td>
          </tr>
          <tr>
            <td></td>
            <td class="align-top">Jabatan</td>
            <td class="align-top">:</td>
            <td>{{ d.jabatan_ppk || d.ppk_jabatan || "Pejabat Pembuat Komitmen" }}</td>
          </tr>
          <tr>
            <td></td>
            <td class="align-top">Berdasarkan</td>
            <td class="align-top">:</td>
            <td>
              <div>{{ d.pemberi_tugas_ppk || "Surat Keputusan Kepala Dinas Pekerjaan Umum dan Penataan Ruang" }}</div>
              <div v-if="d.sk_ppk">Nomor {{ d.sk_ppk }}</div>
            </td>
          </tr>
          <tr>
            <td></td>
            <td colspan="3" class="pt-0.5">
              Selanjutnya disebut sebagai <span class="font-bold underline">PIHAK PERTAMA</span>
            </td>
          </tr>
        </tbody>
      </table>

      <!-- PIHAK KEDUA -->
      <table class="w-full border-collapse mb-3.5">
        <tbody>
          <tr>
            <td class="w-5 align-top font-semibold">II.</td>
            <td class="w-36 align-top">Nama</td>
            <td class="w-3 align-top">:</td>
            <td class="font-semibold uppercase">{{ d.nama_direktur || d.direktur_perusahaan || "-" }}</td>
          </tr>
          <tr>
            <td></td>
            <td class="align-top">Jabatan</td>
            <td class="align-top">:</td>
            <td>
              <span>{{ d.jabatan_penyedia || d.jabatan_direktur || "Direktur" }}</span>
              <span class="ml-4 uppercase font-semibold">{{ d.nama_perusahaan || "-" }}</span>
            </td>
          </tr>
          <tr>
            <td></td>
            <td class="align-top">Berdasarkan</td>
            <td class="align-top">:</td>
            <td>
              <div>
                {{ d.dasar_perusahaan || "Akta Pendirian" }}
                {{ d.nama_notaris ? `Notaris ${d.nama_notaris}` : "" }}
              </div>
              <div v-if="d.nomor_tanggal_akta">{{ d.nomor_tanggal_akta }}</div>
            </td>
          </tr>
          <tr>
            <td></td>
            <td colspan="3" class="pt-0.5">
              Selanjutnya disebut sebagai <span class="font-bold underline border border-[#1D4ED8]/30">PIHAK KEDUA</span>
            </td>
          </tr>
        </tbody>
      </table>

      <!-- REFERENSI BAKP -->
      <p class="mb-2.5 text-justify pl-5">
        Berdasarkan Berita Acara Kemajuan Pekerjaan Nomor:
        <span class="font-semibold border border-[#1D4ED8]/30">{{ d.nomor_bakp || "........................................" }}</span>
        tanggal : <span class="font-semibold border border-[#1D4ED8]/30">{{ formatDateLong(d.tanggal_bakp) }}</span>
        dengan ini menyatakan telah mengadakan Serah Terima I (Pertama) pekerjaan sebagai berikut:
      </p>

      <!-- PASAL - 1 -->
      <div class="pl-5 mb-3">
        <div class="font-semibold mb-1">Pasal - 1</div>
        <div class="flex items-start gap-2 mb-1.5">
          <div class="w-4 shrink-0">1.</div>
          <div class="flex-1">
            <div class="mb-1">Pihak Kedua telah menyerahkan kepada Pihak Pertama yang menerima :</div>
            <table class="w-full border-collapse">
              <tbody>
                <tr>
                  <td class="w-36 py-0.5 align-top">Pekerjaan</td>
                  <td class="w-3 py-0.5 align-top">:</td>
                  <td class="py-0.5">{{ d.nama_pekerjaan || "-" }}</td>
                </tr>
                <tr>
                  <td class="py-0.5 align-top">Lokasi</td>
                  <td class="py-0.5 align-top">:</td>
                  <td class="py-0.5">{{ d.lokasi_pekerjaan || d.lokasi || "-" }}</td>
                </tr>
                <tr>
                  <td class="py-0.5 align-top">Berdasarkan SPK No</td>
                  <td class="py-0.5 align-top">:</td>
                  <td class="py-0.5">
                    <span>{{ d.nomor_spk || d.nomor_kontrak || "-" }}</span>
                    <span class="ml-6">Tanggal :</span>
                    <span class="ml-2">{{ formatDateLong(d.tanggal_spk || d.tanggal_kontrak) }}</span>
                  </td>
                </tr>
                <tr>
                  <td class="py-0.5 align-top">Harga Borongan</td>
                  <td class="py-0.5 align-top">:</td>
                  <td class="py-0.5">
                    <span class="font-semibold">Rp {{ formatAngka(nilaiKontrak) }}</span>
                    <span class="italic ml-2">{{ terbilangKontrak }}</span>
                  </td>
                </tr>
                <tr>
                  <td class="py-0.5 align-top">Pelaksana</td>
                  <td class="py-0.5 align-top">:</td>
                  <td class="py-0.5 uppercase">{{ d.nama_perusahaan || "-" }}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        <div class="flex items-start gap-2 mt-2">
          <div class="w-4 shrink-0">2.</div>
          <div class="flex-1">
            Pihak Pertama menerima pekerjaan yang telah diselesaikan dengan baik dan sesuai dengan Surat Perintah Kerja
          </div>
        </div>
      </div>

      <!-- PASAL - 2 -->
      <div class="pl-5 mb-4">
        <div class="font-semibold mb-1">Pasal - 2</div>
        <p class="mb-2 text-justify">
          Apabila terdapat Kerusakan - Kerusakan dan kekurangan pekerjaan dapat diselesaikan oleh Pihak Kedua selama masa
          pemeliharaan sesuai dengan Surat Perintah Kerja
        </p>
        <p>
          Demikian Berita Acara ini dibuat dalam rangkap 4 (empat) untuk dapat dipergunakan seperlunya.
        </p>
      </div>
    </div>

    <!-- TANDA TANGAN (PIHAK PERTAMA KIRI, PIHAK KEDUA KANAN - TERDORONG KE BAWAH HALAMAN F4) -->
    <div class="grid grid-cols-2 gap-8 text-center mt-8 break-inside-avoid">
      <div>
        <div>PIHAK PERTAMA</div>
        <div class="uppercase font-semibold">PEJABAT PEMBUAT KOMITMEN</div>
        <div class="h-14"></div>
        <div class="font-bold underline uppercase">{{ d.nama_ppk || d.ppk_nama || "-" }}</div>
        <div>Nip. {{ d.nip_ppk || d.ppk_nip || "-" }}</div>
      </div>

      <div>
        <div>PIHAK KEDUA</div>
        <div class="uppercase font-semibold">{{ d.nama_perusahaan || "" }}</div>
        <div class="h-14"></div>
        <div class="font-bold underline uppercase">{{ d.nama_direktur || d.direktur_perusahaan || "-" }}</div>
        <div>{{ d.jabatan_penyedia || d.jabatan_direktur || "Direktur" }}</div>
      </div>
    </div>
  </div>
</template>



