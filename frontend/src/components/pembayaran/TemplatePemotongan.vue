<script setup>
const cleanSubKegiatanText = (v) => String(v || "").replace(/^\[\s*-\s*\]\s*[-–]?\s*/g, "").replace(/\s+/g, " ").trim();
const cleanNamaPekerjaanText = (v) => String(v || "").replace(/^\[\s*-\s*\]\s*[-–]?\s*/g, "").replace(/\s+Beban\s+(?:Jasa|Belanja|Modal|Barang|Pegawai)\b.*$/i, "").replace(/\s+/g, " ").trim();

/**
- Template 4: Berita Acara Pemotongan Volume Pekerjaan (BAPVP) - Standar Dinas PUPR Kab. Karimun
- Paper: F4 (215mm x 330mm / 8.5" x 13") Portrait - Mendukung 1 s.d. 2+ Halaman Otomatis
- Font: Arial Narrow 10pt | Jarak Tanda Tangan: Line Spacing Double/Multiple (mt-8)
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
    judul_kegiatan: cleanSubKegiatanText(merged.judul_kegiatan || merged.sub_kegiatan || ""),
    nama_pekerjaan: cleanNamaPekerjaanText(merged.nama_pekerjaan || merged.pekerjaan || ""),
    pekerjaan: cleanNamaPekerjaanText(merged.pekerjaan || merged.nama_pekerjaan || ""),
  };
});

const formatAngka = (val) => Number(val || 0).toLocaleString("id-ID");
const formatDesimal = (val) =>
  Number(val || 0).toLocaleString("id-ID", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

const nilaiKontrak = computed(() => Number(d.value.nilai_kontrak || d.value.harga_borongan || 0));

const parsedTanggalBapv = computed(() => {
  const rawDate = d.value.tanggal_bapv || d.value.tanggal_surat;
  if (!rawDate) return null;
  const dt = new Date(rawDate);
  if (Number.isNaN(dt.getTime())) return null;

  const namaHari = ["Minggu", "Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"];
  const namaBulan = [
    "Januari", "Februari", "Maret", "April", "Mei", "Juni",
    "Juli", "Agustus", "September", "Oktober", "November", "Desember"
  ];
  const tglTerbilang = angkaKeTerbilang(dt.getDate()).replace(/\s*Rupiah$/i, "");
  const thnTerbilang = angkaKeTerbilang(dt.getFullYear()).replace(/\s*Rupiah$/i, "");

  return {
    hari: namaHari[dt.getDay()],
    tanggal: tglTerbilang,
    bulan: namaBulan[dt.getMonth()],
    tahun: thnTerbilang,
  };
});

const daftarItemPotong = computed(() => {
  if (Array.isArray(d.value.items_potong_volume) && d.value.items_potong_volume.length > 0) {
    return d.value.items_potong_volume.map((row) => {
      const volKontrak = Number(row.vol_kontrak) || 0;
      const volLapangan = Number(row.vol_terpasang ?? row.vol_lapangan) || 0;
      const selisih = Math.max(0, volKontrak - volLapangan);
      const hargaSatuan = Number(row.harga_satuan) || 0;
      const jumlah = Math.round(selisih * hargaSatuan);
      return {
        uraian: row.uraian || "-",
        vol_kontrak: volKontrak,
        vol_lapangan: volLapangan,
        selisih,
        satuan: row.satuan || "-",
        harga_satuan: hargaSatuan,
        jumlah,
      };
    });
  }
  return [];
});

const totalPotongan = computed(() => {
  if (daftarItemPotong.value.length > 0) {
    return daftarItemPotong.value.reduce((acc, r) => acc + r.jumlah, 0);
  }
  return Number(d.value.nilai_potong_volume) || 0;
});

const terbilangPotongan = computed(() =>
  totalPotongan.value > 0 ? angkaKeTerbilang(totalPotongan.value) : "Nol Rupiah"
);
</script>

<template>
  <div
    data-developer-id="Oultra29"
    style="font-family: 'Arial Narrow', Arial, sans-serif; font-size: 10pt;"
    class="font-extrabold w-full bg-white text-black leading-[1.35] select-text"
  >
    <!-- KOTAK HEADER 2 KOLOM STANDAR BAPVP -->
    <table class="font-extrabold w-full border-collapse border border-black mb-3">
      <tbody>
        <tr>
          <td class="font-extrabold w-[46%] border border-black py-2 px-3 text-center uppercase align-middle">
            SUB KEGIATAN
          </td>
          <td class="font-extrabold w-[54%] border border-black py-1.5 px-3 text-center uppercase leading-tight align-middle">
            <div>BERITA ACARA</div>
            <div>PEMOTONGAN VOLUME PEKERJAAN</div>
          </td>
        </tr>
        <tr>
          <td class="font-extrabold border border-black p-2.5 text-center align-middle leading-snug">
            {{ d.sub_kegiatan || d.judul_kegiatan || "-" }}
          </td>
          <td class="font-extrabold border border-black p-2.5 align-top">
            <table class="font-extrabold w-full border-collapse leading-[1.2]">
              <tbody>
                <tr>
                  <td class="font-extrabold w-16 py-0.5 align-top">Tanggal</td>
                  <td class="font-extrabold w-3 py-0.5 align-top">:</td>
                  <td class="font-extrabold py-0.5">{{ formatDateLong(d.tanggal_bapv || d.tanggal_surat) }}</td>
                </tr>
                <tr>
                  <td class="font-extrabold py-0.5 align-top">Nomor</td>
                  <td class="font-extrabold py-0.5 align-top">:</td>
                  <td class="font-extrabold py-0.5">{{ d.nomor_bapv || "-" }}</td>
                </tr>
                <tr>
                  <td class="font-extrabold py-0.5 align-top">Pekerjaan</td>
                  <td class="font-extrabold py-0.5 align-top">:</td>
                  <td class="font-extrabold py-0.5 leading-snug">{{ d.nama_pekerjaan || d.pekerjaan || "-" }}</td>
                </tr>
              </tbody>
            </table>
          </td>
        </tr>
      </tbody>
    </table>

    <!-- PARAGRAF PEMBUKA -->
    <p class="font-extrabold mb-2 text-justify">
      Pada hari ini,
      <span class="font-extrabold">{{ d.hari_bapv || parsedTanggalBapv?.hari || ".........." }}</span>
      tanggal
      <span class="font-extrabold">{{ d.tanggal_bapv_terbilang || parsedTanggalBapv?.tanggal || "................" }}</span>
      bulan
      <span class="font-extrabold">{{ d.bulan_bapv_terbilang || parsedTanggalBapv?.bulan || "................" }}</span>
      tahun
      <span class="font-extrabold">{{ d.tahun_bapv_terbilang || parsedTanggalBapv?.tahun || "............................" }}</span>,
      kami yang bertanda tangan dibawah ini:
    </p>

    <!-- PIHAK PERTAMA -->
    <table class="font-extrabold w-full border-collapse mb-2">
      <tbody>
        <tr>
          <td class="font-extrabold w-5 align-top">I.</td>
          <td class="font-extrabold w-36 align-top">Nama</td>
          <td class="font-extrabold w-3 align-top">:</td>
          <td class="font-extrabold uppercase">{{ d.nama_ppk || d.ppk_nama || "-" }}</td>
        </tr>
        <tr>
          <td></td>
          <td class="font-extrabold align-top">Jabatan</td>
          <td class="font-extrabold align-top">:</td>
          <td>{{ d.jabatan_ppk || d.ppk_jabatan || "Pejabat Pembuat Komitmen" }}</td>
        </tr>
        <tr>
          <td></td>
          <td class="font-extrabold align-top">Berdasarkan</td>
          <td class="font-extrabold align-top">:</td>
          <td>
            <div>{{ d.pemberi_tugas_ppk || "Surat Keputusan Kepala Dinas Pekerjaan Umum dan Penataan Ruang" }}</div>
            <div v-if="d.sk_ppk">Nomor {{ d.sk_ppk }}</div>
          </td>
        </tr>
        <tr>
          <td></td>
          <td colspan="3" class="font-extrabold pt-0.5">
            Selanjutnya disebut sebagai <span class="font-extrabold underline">PIHAK PERTAMA</span>
          </td>
        </tr>
      </tbody>
    </table>

    <!-- PIHAK KEDUA -->
    <table class="font-extrabold w-full border-collapse mb-2.5">
      <tbody>
        <tr>
          <td class="font-extrabold w-5 align-top">II.</td>
          <td class="font-extrabold w-36 align-top">Nama</td>
          <td class="font-extrabold w-3 align-top">:</td>
          <td class="font-extrabold uppercase">{{ d.nama_direktur || d.direktur_perusahaan || "-" }}</td>
        </tr>
        <tr>
          <td></td>
          <td class="font-extrabold align-top">Jabatan</td>
          <td class="font-extrabold align-top">:</td>
          <td>
            <span>{{ d.jabatan_penyedia || d.jabatan_direktur || "Direktur" }}</span>
            <span class="font-extrabold ml-4 uppercase">{{ d.nama_perusahaan || "-" }}</span>
          </td>
        </tr>
        <tr>
          <td></td>
          <td class="font-extrabold align-top">Berdasarkan</td>
          <td class="font-extrabold align-top">:</td>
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
          <td colspan="3" class="font-extrabold pt-0.5">
            Selanjutnya disebut sebagai <span class="font-extrabold underline">PIHAK KEDUA</span>
          </td>
        </tr>
      </tbody>
    </table>

    <!-- POIN 1 -->
    <div class="font-extrabold flex items-start gap-2 mb-2">
      <div class="font-extrabold w-4 shrink-0">1.</div>
      <div class="font-extrabold flex-1">
        <p class="font-extrabold mb-1 text-justify">
          Pihak Pertama, Pihak Kedua dan Konsultan Pengawas dengan BA No.
          <span class="font-extrabold">{{ d.nomor_bakp || "........................................" }}</span>
          tanggal <span class="font-extrabold">{{ formatDateLong(d.tanggal_bakp) }}</span> Pekerjaan
          <span class="font-extrabold">{{ d.nama_pekerjaan || "-" }}</span>, bersama-sama mengadakan pengukuran:
        </p>

        <table class="font-extrabold w-full border-collapse">
          <tbody>
            <tr>
              <td class="font-extrabold w-36 py-0.5 align-top">Pekerjaan</td>
              <td class="font-extrabold w-3 py-0.5 align-top">:</td>
              <td class="font-extrabold py-0.5">{{ d.nama_pekerjaan || d.pekerjaan || "-" }}</td>
            </tr>
            <tr>
              <td class="font-extrabold py-0.5 align-top">Lokasi</td>
              <td class="font-extrabold py-0.5 align-top">:</td>
              <td class="font-extrabold py-0.5">{{ d.lokasi_pekerjaan || d.lokasi || "-" }}</td>
            </tr>
            <tr>
              <td class="font-extrabold py-0.5 align-top">Berdasarkan SPK/SP No</td>
              <td class="font-extrabold py-0.5 align-top">:</td>
              <td class="font-extrabold py-0.5">
                <span>{{ d.nomor_spk || d.nomor_kontrak || "-" }}</span>
                <span class="font-extrabold ml-6">Tanggal</span>
                <span class="font-extrabold ml-3">{{ formatDateLong(d.tanggal_spk || d.tanggal_kontrak) }}</span>
              </td>
            </tr>
            <tr>
              <td class="font-extrabold py-0.5 align-top">Harga Borongan</td>
              <td class="font-extrabold py-0.5 align-top">:</td>
              <td class="font-extrabold py-0.5">Rp. {{ formatAngka(nilaiKontrak) }},-</td>
            </tr>
            <tr>
              <td class="font-extrabold py-0.5 align-top">Pelaksana</td>
              <td class="font-extrabold py-0.5 align-top">:</td>
              <td class="font-extrabold py-0.5 uppercase">{{ d.nama_perusahaan || "-" }}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- POIN 2 -->
    <div class="font-extrabold flex items-start gap-2 mb-2.5">
      <div class="font-extrabold w-4 shrink-0">2.</div>
      <div class="font-extrabold flex-1 text-justify border border-[#1D4ED8]/30">
        Berdasarkan Hasil Pengukuran di lapangan Pekerjaan
        <span class="font-extrabold border border-[#1D4ED8]/30">{{ d.nama_pekerjaan || "-" }}</span>, sehingga Progres Pekerjaan 100% dan terdapat
        kekurangan Volume yang dipotong dan dikembalikan ke Kas Daerah dengan rincian sebagai berikut:
      </div>
    </div>

    <!-- TABEL ITEM PEMOTONGAN VOLUME (MENDUKUNG MULTI-HALAMAN F4 DENGAN THEAD BERULANG) -->
    <table class="w-full border-collapse border-[1.5px] border-black mb-2 bapv-table">
      <thead>
        <tr class="font-bold text-center bg-white/70">
          <th class="border border-black px-1.5 py-1.5 w-8">No</th>
          <th class="border border-black px-2 py-1.5">Uraian Pekerjaan</th>
          <th class="border border-black px-1.5 py-1.5 w-16 leading-tight">Volume<br />Kontrak</th>
          <th class="border border-black px-1.5 py-1.5 w-16 leading-tight">Volume<br />Lapangan</th>
          <th class="border border-black px-1.5 py-1.5 w-14">Selisih</th>
          <th class="border border-black px-1.5 py-1.5 w-11">Sat</th>
          <th class="border border-black px-2 py-1.5 w-24 leading-tight">Harga Satuan<br />( Rp )</th>
          <th class="border border-black px-2 py-1.5 w-24 leading-tight">Jumlah<br />( Rp )</th>
        </tr>
      </thead>
      <tbody>
        <template v-if="daftarItemPotong.length > 0">
          <tr v-for="(item, idx) in daftarItemPotong" :key="idx" class="break-inside-avoid">
            <td class="border border-black px-1.5 py-1 text-center align-top">{{ idx + 1 }}</td>
            <td class="border border-black px-2 py-1 align-top">{{ item.uraian }}</td>
            <td class="border border-black px-1.5 py-1 text-right align-top">{{ formatDesimal(item.vol_kontrak) }}</td>
            <td class="border border-black px-1.5 py-1 text-right align-top">{{ formatDesimal(item.vol_lapangan) }}</td>
            <td class="border border-black px-1.5 py-1 text-right align-top">{{ formatDesimal(item.selisih) }}</td>
            <td class="border border-black px-1.5 py-1 text-center align-top">{{ item.satuan }}</td>
            <td class="border border-black px-2 py-1 text-right align-top">{{ formatAngka(item.harga_satuan) }}</td>
            <td class="border border-black px-2 py-1 text-right align-top">Rp. {{ formatAngka(item.jumlah) }}</td>
          </tr>
        </template>
        <tr v-else class="break-inside-avoid">
          <td class="border border-black px-1.5 py-3 text-center">1</td>
          <td class="border border-black px-2 py-3 italic">
            {{ d.alasan_potong_volume || "Rincian item pengurangan volume pekerjaan terlampir" }}
          </td>
          <td class="border border-black px-1.5 py-3 text-right">-</td>
          <td class="border border-black px-1.5 py-3 text-right">-</td>
          <td class="border border-black px-1.5 py-3 text-right">-</td>
          <td class="border border-black px-1.5 py-3 text-center">-</td>
          <td class="border border-black px-2 py-3 text-right">-</td>
          <td class="border border-black px-2 py-3 text-right">Rp. {{ formatAngka(totalPotongan) }}</td>
        </tr>
        <tr class="border-t-[1.5px] border-black font-bold break-inside-avoid">
          <td colspan="7" class="border border-black px-2 py-1.5 text-center uppercase">Jumlah</td>
          <td class="border border-black px-2 py-1.5 text-right">Rp. {{ formatAngka(totalPotongan) }}</td>
        </tr>
      </tbody>
    </table>

    <!-- TERBILANG, PENUTUP & TANDA TANGAN (DIJAGA UTUH AGAR TIDAK TERPISAH DI BATAS HALAMAN) -->
    <div class="break-inside-avoid">
      <div class="mb-2">
        <span class="font-semibold">Terbilang :</span>
        <span class="ml-2 italic font-semibold">{{ terbilangPotongan }}</span>
      </div>

      <p class="pl-5 text-justify">
        Demikian Berita Acara ini dibuat dalam rangkap 4 (empat) untuk dapat dipergunakan seperlunya.
      </p>

      <!-- TANDA TANGAN (LINE SPACING: DOUBLE / MULTIPLE = mt-8) -->
      <div class="grid grid-cols-2 gap-8 text-center mt-8 break-inside-avoid">
        <div>
          <div>PIHAK KEDUA</div>
          <div class="uppercase font-semibold">{{ d.nama_perusahaan || "-" }}</div>
          <div class="h-14"></div>
          <div class="font-bold underline uppercase">{{ d.nama_direktur || d.direktur_perusahaan || "-" }}</div>
          <div>{{ d.jabatan_penyedia || d.jabatan_direktur || "Direktur" }}</div>
        </div>

        <div>
          <div>PIHAK PERTAMA</div>
          <div class="uppercase font-semibold">PEJABAT PEMBUAT KOMITMEN</div>
          <div class="h-14"></div>
          <div class="font-bold underline uppercase">{{ d.nama_ppk || d.ppk_nama || "-" }}</div>
          <div>NIP. {{ d.nip_ppk || d.ppk_nip || "-" }}</div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>

@media print {
  .bapv-table thead {
    display: table-header-group;
  }
  .bapv-table tr {
    break-inside: avoid;
    page-break-inside: avoid;
  }
}
/* === OULTRA29_PEMBAYARAN_INPUT_EXTRABOLD === */
[data-page="input-pembayaran"] h1,
[data-page="input-pembayaran"] p,
[data-page="input-pembayaran"] button,
[data-page="input-pembayaran"] span {
  font-weight: 800;
}
</style>


