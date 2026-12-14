<script setup>
const cleanSubKegiatanText = (v) => String(v || "").replace(/^\[\s*-\s*\]\s*[-–]?\s*/g, "").replace(/\s+/g, " ").trim();
const cleanNamaPekerjaanText = (v) => String(v || "").replace(/^\[\s*-\s*\]\s*[-–]?\s*/g, "").replace(/\s+Beban\s+(?:Jasa|Belanja|Modal|Barang|Pegawai)\b.*$/i, "").replace(/\s+/g, " ").trim();

/**
- Template 1: Berita Acara Kemajuan Pekerjaan (BAKP) - Standar Dinas PUPR Kab. Karimun
- Paper: 8.5" x 13" Portrait | Font: Arial Narrow 10pt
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
const persen = computed(() => Number(d.value.persentase ?? 100));
const nilaiBayar = computed(() =>
  Number(d.value.jumlah_pembayaran) > 0
    ? Number(d.value.jumlah_pembayaran)
    : Math.round((nilaiKontrak.value * persen.value) / 100)
);

const terbilangKontrak = computed(() =>
  d.value.terbilang_kontrak || (nilaiKontrak.value > 0 ? angkaKeTerbilang(nilaiKontrak.value) : "-")
);
const terbilangBayar = computed(() =>
  d.value.terbilang_pembayaran || (nilaiBayar.value > 0 ? angkaKeTerbilang(nilaiBayar.value) : "-")
);
const terbilangPersen = computed(() => {
  const raw = angkaKeTerbilang(persen.value);
  return raw ? raw.replace(/\s*Rupiah$/i, "").toLowerCase() : "seratus";
});

const parsedTanggalBakp = computed(() => {
  const rawDate = d.value.tanggal_bakp || d.value.tanggal_surat;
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

const angsuranList = computed(() => {
  const prev = Array.isArray(d.value.angsuran_sebelumnya) ? d.value.angsuran_sebelumnya : [];
  return [1, 2, 3, 4].map((ke, idx) => prev[idx] || { ke, nomor: "", nilai: 0 });
});

const totalAngsuranSebelumnya = computed(() =>
  angsuranList.value.reduce((acc, item) => acc + Number(item.nilai || 0), 0)
);
</script>

<template>
  <div
    data-developer-id="Oultra29"
    style="font-family: 'Arial Narrow', Arial, sans-serif; font-size: 10pt;"
    class="w-full bg-white text-black leading-[1.22] select-text"
  >
    <div>
      <!-- KOTAK HEADER 2 KOLOM STANDAR BAKP -->
    <table class="w-full border-collapse border border-black mb-2">
      <tbody>
        <tr>
          <td class="w-[46%] border border-black py-2 px-3 text-center font-bold uppercase align-middle">
            SUB KEGIATAN
          </td>
          <td class="w-[54%] border border-black py-1.5 px-3 text-center font-bold uppercase leading-tight align-middle">
            <div>BERITA ACARA</div>
            <div>KEMAJUAN PEKERJAAN</div>
          </td>
        </tr>
        <tr>
          <td class="border border-black p-3 text-center align-middle leading-snug">
            {{ d.sub_kegiatan || d.judul_kegiatan || "-" }}
          </td>
          <td class="border border-black p-2.5 align-top">
            <table class="w-full border-collapse leading-[1.15]">
              <tbody>
                <tr>
                  <td class="w-16 py-0.5 align-top">Tanggal</td>
                  <td class="w-3 py-0.5 align-top">:</td>
                  <td class="py-0.5">{{ formatDateLong(d.tanggal_bakp || d.tanggal_surat) }}</td>
                </tr>
                <tr>
                  <td class="py-0.5 align-top">Nomor</td>
                  <td class="py-0.5 align-top">:</td>
                  <td class="py-0.5 font-semibold">{{ d.nomor_bakp || "-" }}</td>
                </tr>
                <tr>
                  <td class="py-0.5 align-top">Pekerjaan</td>
                  <td class="py-0.5 align-top">:</td>
                  <td class="py-0.5 leading-snug">{{ d.nama_pekerjaan || d.pekerjaan || "-" }}</td>
                </tr>
              </tbody>
            </table>
          </td>
        </tr>
      </tbody>
    </table>

    <!-- PARAGRAF PEMBUKA -->
    <p class="mb-1.5 text-justify">
      Pada hari ini
      <span class="font-semibold">{{ d.hari_bakp || parsedTanggalBakp?.hari || ".........." }}</span>,
      tanggal
      <span class="font-semibold">{{ d.tanggal_bakp_terbilang || parsedTanggalBakp?.tanggal || "...................." }}</span>
      Bulan
      <span class="font-semibold">{{ d.bulan_bakp_terbilang || parsedTanggalBakp?.bulan || "................" }}</span>,
      Tahun
      <span class="font-semibold">{{ d.tahun_bakp_terbilang || parsedTanggalBakp?.tahun || "........................" }}</span>,
      yang bertanda tangan di bawah ini:
    </p>

    <!-- PIHAK PERTAMA -->
    <table class="w-full border-collapse leading-[1.15] mb-1.5">
      <tbody>
        <tr>
          <td class="w-6 align-top font-bold">I.</td>
          <td class="w-32 align-top">Nama</td>
          <td class="w-3 align-top">:</td>
          <td class="font-bold uppercase">{{ d.nama_ppk || d.ppk_nama || "-" }}</td>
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
    <table class="w-full border-collapse leading-[1.15] mb-2">
      <tbody>
        <tr>
          <td class="w-6 align-top font-bold">II.</td>
          <td class="w-32 align-top">Nama</td>
          <td class="w-3 align-top">:</td>
          <td class="font-bold uppercase">{{ d.nama_direktur || d.direktur_perusahaan || "-" }}</td>
        </tr>
        <tr>
          <td></td>
          <td class="align-top">Jabatan</td>
          <td class="align-top">:</td>
          <td>
            <span>{{ d.jabatan_penyedia || d.jabatan_direktur || "Direktur" }}</span>
            <span class="ml-5 uppercase font-bold">{{ d.nama_perusahaan || "-" }}</span>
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
            Selanjutnya disebut sebagai <span class="font-bold underline">PIHAK KEDUA</span>
          </td>
        </tr>
      </tbody>
    </table>

    <!-- POIN 1 -->
    <div class="flex items-start gap-2 mb-1.5">
      <div class="w-5 shrink-0 font-semibold">1.</div>
      <div class="flex-1">
        <p class="mb-1.5 text-justify">
          Pihak Pertama telah mengadakan penelitian atas kebenaran Laporan Pekerjaan pada Minggu Ke
          {{ d.minggu_ke || "...." }} Bulan Ke {{ d.bulan_ke || "...." }}:
        </p>

        <table class="w-full border-collapse leading-[1.15] mb-1.5">
          <tbody>
            <tr>
              <td class="w-44 py-0.5 align-top whitespace-nowrap">Pekerjaan</td>
              <td class="w-3 py-0.5 align-top">:</td>
              <td class="py-0.5 font-semibold">{{ d.nama_pekerjaan || d.pekerjaan || "-" }}</td>
            </tr>
            <tr>
              <td class="py-0.5 align-top">Lokasi</td>
              <td class="py-0.5 align-top">:</td>
              <td class="py-0.5">{{ d.lokasi_pekerjaan || d.lokasi || "-" }}</td>
            </tr>
            <tr>
              <td class="py-0.5 align-top">Berdasarkan SPK/SP No</td>
              <td class="py-0.5 align-top">:</td>
              <td class="py-0.5">
                <span>{{ d.nomor_spk || d.nomor_kontrak || "-" }}</span>
                <span class="ml-6">Tanggal</span>
                <span class="ml-2">{{ formatDateLong(d.tanggal_spk || d.tanggal_kontrak) }}</span>
              </td>
            </tr>
            <tr>
              <td class="py-0.5 align-top">Addendum Kontrak No</td>
              <td class="py-0.5 align-top">:</td>
              <td class="py-0.5">
                <span>{{ d.nomor_addendum || "-" }}</span>
                <span v-if="d.tanggal_addendum" class="ml-6">Tanggal {{ formatDateLong(d.tanggal_addendum) }}</span>
              </td>
            </tr>
            <tr>
              <td class="py-0.5 align-top">Harga Borongan</td>
              <td class="py-0.5 align-top">:</td>
              <td class="py-0.5">
                <span class="font-bold tabular-nums">Rp. {{ formatAngka(nilaiKontrak) }},-</span>
                <span class="italic ml-2">({{ terbilangKontrak }})</span>
              </td>
            </tr>
            <tr>
              <td class="py-0.5 align-top">Pelaksana</td>
              <td class="py-0.5 align-top">:</td>
              <td class="py-0.5 uppercase font-semibold">{{ d.nama_perusahaan || "-" }}</td>
            </tr>
          </tbody>
        </table>

        <p class="text-justify">
          Dan terbukti pula bahwa pekerjaan telah mencapai persentase sebesar {{ persen }}% ({{ terbilangPersen }} persen)
          dari kebenaran laporan kemajuan pekerjaan minggu ke {{ d.minggu_ke || "...." }}, bulan ke
          {{ d.bulan_ke || "...." }}.
        </p>
      </div>
    </div>

    <!-- POIN 2 -->
    <div class="flex items-start gap-2 mb-1.5">
      <div class="w-5 shrink-0 font-semibold">2.</div>
      <div class="flex-1 text-justify">
        Berdasarkan Surat Perintah Kerja tersebut maka Pihak Kedua berhak menerima sejumlah {{ persen }}% dari
        harga borongan yaitu sebesar Rp. {{ formatAngka(nilaiKontrak) }},- &times; {{ persen }}% =
        <span class="font-bold tabular-nums">Rp. {{ formatAngka(nilaiBayar) }},-</span>
        (<span class="italic">{{ terbilangBayar }}</span>).
      </div>
    </div>

    <!-- POIN 3 -->
    <div class="flex items-start gap-2 mb-1.5">
      <div class="w-5 shrink-0 font-semibold">3.</div>
      <div class="flex-1">
        <div class="mb-1">Kepada Pihak Kedua telah dibayar:</div>
        <table class="w-full border-collapse leading-[1.15]">
          <tbody>
            <tr v-for="ang in angsuranList" :key="ang.ke">
              <td class="w-72 py-0.5 whitespace-nowrap">Pembayaran angsuran Ke : {{ ang.ke }} Berita Acara Nomor :</td>
              <td class="py-0.5">{{ ang.nomor || "" }}</td>
              <td class="w-8 py-0.5 text-left">Rp.</td>
              <td class="w-28 py-0.5 text-right tabular-nums">
                {{ Number(ang.nilai) > 0 ? formatAngka(ang.nilai) : "" }}
              </td>
            </tr>
            <tr>
              <td></td>
              <td class="py-0.5 text-center font-bold">Jumlah</td>
              <td class="py-0.5 text-left font-bold">Rp.</td>
              <td class="py-0.5 text-right font-bold tabular-nums border-t border-black">
                {{ totalAngsuranSebelumnya > 0 ? formatAngka(totalAngsuranSebelumnya) : "-" }}
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- POIN 4 -->
    <div class="flex items-start gap-2 mb-2">
      <div class="w-5 shrink-0 font-semibold">4.</div>
      <div class="flex-1">
        <div class="flex items-center gap-6">
          <span>Pada angsuran ini dapat dibayar sebesar</span>
          <span class="font-bold">Rp.</span>
          <span class="font-bold tabular-nums underline">{{ formatAngka(nilaiBayar) }},-</span>
        </div>
        <div class="mt-0.5">
          <span>Terbilang :</span>
          <span class="ml-2 italic font-semibold">{{ terbilangBayar }}</span>
        </div>
      </div>
    </div>

    <!-- PENUTUP -->
    <p class="mb-4 pl-7 text-justify">
      Demikian Berita Acara ini dibuat dalam rangkap 4 (empat) untuk dapat dipergunakan seperlunya.
    </p>

    </div>

    <!-- TANDA TANGAN (PIHAK KEDUA KIRI, PIHAK PERTAMA KANAN) -->
    <div class="grid grid-cols-2 gap-8 text-center leading-[1.25] mt-8 break-inside-avoid">
      <div>
        <div>PIHAK KEDUA</div>
        <div class="uppercase font-bold">{{ d.nama_perusahaan || "-" }}</div>
        <div class="h-14"></div>
        <div class="font-bold underline uppercase">{{ d.nama_direktur || d.direktur_perusahaan || "-" }}</div>
        <div>{{ d.jabatan_penyedia || d.jabatan_direktur || "Direktur" }}</div>
      </div>

      <div>
        <div>PIHAK PERTAMA</div>
        <div class="uppercase font-bold">PEJABAT PEMBUAT KOMITMEN</div>
        <div class="h-14"></div>
        <div class="font-bold underline uppercase">{{ d.nama_ppk || d.ppk_nama || "-" }}</div>
        <div>NIP. {{ d.nip_ppk || d.ppk_nip || "-" }}</div>
      </div>
    </div>
  </div>
</template>









