<script setup>
/**
 * Template 3: Berita Acara Keterlambatan Pekerjaan - Standar Dinas PUPR Kab. Karimun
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

const nilaiKontrak = computed(() => Number(d.value.nilai_kontrak || d.value.harga_borongan || 0));
const dasarDenda = computed(() =>
  d.value.dasar_pengenaan_denda === "bagian_kontrak" && Number(d.value.nilai_bagian_kontrak_denda) > 0
    ? Number(d.value.nilai_bagian_kontrak_denda)
    : nilaiKontrak.value
);
const hariTerlambat = computed(() => Math.max(0, Number(d.value.hari_terlambat) || 0));
const tarifPermil = computed(() => Math.max(0, Number(d.value.tarif_denda_permil) || 1));
const nominalDenda = computed(() =>
  Number(d.value.nominal_denda) > 0
    ? Number(d.value.nominal_denda)
    : Math.round((hariTerlambat.value * tarifPermil.value * dasarDenda.value) / 1000)
);
const terbilangDenda = computed(() =>
  nominalDenda.value > 0 ? angkaKeTerbilang(nominalDenda.value) : "........................................................................"
);
</script>

<template>
  <div
    data-developer-id="Oultra29" style="font-family: 'Arial Narrow', Arial, sans-serif; font-size: 10pt;" class="w-full bg-white text-black leading-[1.4] select-text"
  >
    <!-- KOTAK HEADER 2 KOLOM STANDAR BA KETERLAMBATAN -->
    <table class="w-full border-collapse border border-black mb-4">
      <tbody>
        <tr>
          <td class="w-[46%] border border-black py-2 px-3 text-center font-bold uppercase align-middle">
            KEGIATAN
          </td>
          <td class="w-[54%] border border-black py-1.5 px-3 text-center font-bold uppercase leading-tight align-middle">
            <div>BERITA ACARA</div>
            <div>KETERLAMBATAN PEKERJAAN</div>
          </td>
        </tr>
        <tr>
          <td class="border border-black p-3 text-center align-middle">
            {{ subKegiatanBersih }}
          </td>
          <td class="border border-black p-2.5 align-top">
            <table class="w-full border-collapse">
              <tbody>
                <tr>
                  <td class="w-16 py-0.5 align-top">Tanggal</td>
                  <td class="w-3 py-0.5 align-top">:</td>
                  <td class="py-0.5">{{ formatDateLong(d.tanggal_ba_keterlambatan || d.tanggal_bast || d.tanggal_surat) }}</td>
                </tr>
                <tr>
                  <td class="py-0.5 align-top">Nomor</td>
                  <td class="py-0.5 align-top">:</td>
                  <td class="py-0.5">{{ d.nomor_ba_keterlambatan || "-" }}</td>
                </tr>
                <tr>
                  <td class="py-0.5 align-top">Pekerjaan</td>
                  <td class="py-0.5 align-top">:</td>
                  <td class="py-0.5 leading-snug">{{ namaPekerjaanBersih }}</td>
                </tr>
              </tbody>
            </table>
          </td>
        </tr>
      </tbody>
    </table>

    <!-- PARAGRAF PEMBUKA -->
    <p class="mb-3 text-justify">
      Pada hari ini, .......... tanggal ................ bulan ................ tahun ............................, kami
      yang bertanda tangan dibawah ini :
    </p>

    <!-- PIHAK PERTAMA -->
    <table class="w-full border-collapse mb-2.5">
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
            <div>{{ d.pemberi_tugas_ppk || "Surat Keputusan Kepala Dinas Pekerjaan Umum" }}</div>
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
            Selanjutnya disebut sebagai <span class="font-bold underline">PIHAK KEDUA</span>
          </td>
        </tr>
      </tbody>
    </table>

    <!-- RINCIAN KONTRAK -->
    <table class="w-full border-collapse mb-3.5 pl-5">
      <tbody>
        <tr>
          <td class="w-5"></td>
          <td class="w-36 py-0.5 align-top">Pekerjaan</td>
          <td class="w-3 py-0.5 align-top">:</td>
          <td class="py-0.5">{{ namaPekerjaanBersih }}</td>
        </tr>
        <tr>
          <td></td>
          <td class="py-0.5 align-top">Lokasi</td>
          <td class="py-0.5 align-top">:</td>
          <td class="py-0.5">{{ d.lokasi_pekerjaan || d.lokasi || "-" }}</td>
        </tr>
        <tr>
          <td></td>
          <td class="py-0.5 align-top">Berdasarkan SPK/SP No</td>
          <td class="py-0.5 align-top">:</td>
          <td class="py-0.5">
            <span>{{ d.nomor_spk || d.nomor_kontrak || "-" }}</span>
            <span class="ml-6">Tanggal</span>
            <span class="ml-3">{{ formatDateLong(d.tanggal_spk || d.tanggal_kontrak) }}</span>
          </td>
        </tr>
        <tr>
          <td></td>
          <td class="py-0.5 align-top">Harga Borongan</td>
          <td class="py-0.5 align-top">:</td>
          <td class="py-0.5 font-semibold">Rp {{ formatAngka(nilaiKontrak) }}</td>
        </tr>
        <tr>
          <td></td>
          <td class="py-0.5 align-top">Pelaksana</td>
          <td class="py-0.5 align-top">:</td>
          <td class="py-0.5 uppercase">{{ d.nama_perusahaan || "-" }}</td>
        </tr>
      </tbody>
    </table>

    <!-- URAIAN PROGRES & PERHITUNGAN DENDA -->
    <div class="pl-5 space-y-3 mb-8 text-justify">
      <p>
        Dan terbukti pula bahwa prestasi pekerjaan telah mencapai
        <span class="font-semibold">{{ d.persentase ?? "..........." }}%</span>
        ( ......................... ) perseratus diperkirakan pada tanggal
        <span class="font-semibold">{{ formatDateLong(d.tanggal_rencana_selesai) }}</span>
      </p>

      <p>
        Jadi untuk pekerjaan
        <span class="font-semibold">{{ namaPekerjaanBersih }}</span>,
        selesai Kontrak tanggal
        <span class="font-semibold">{{ formatDateLong(d.tanggal_rencana_selesai) }}</span>,
        hingga tanggal
        <span class="font-semibold">{{ formatDateLong(d.tanggal_selesai_aktual) }}</span>
        pekerjaan telah mencapai <span class="font-semibold">{{ d.persentase ?? 100 }}%</span>. Total denda dari tanggal
        <span class="font-semibold">{{ formatDateLong(d.tanggal_rencana_selesai) }}</span> s/d
        <span class="font-semibold">{{ formatDateLong(d.tanggal_selesai_aktual) }}</span> sebanyak
        <span class="font-bold">{{ hariTerlambat || "......." }}</span> hari, Jadi
        <span class="font-bold">{{ hariTerlambat || "..............." }}</span> hari / 1.000 =
        <span class="font-semibold">{{ ((hariTerlambat * tarifPermil) / 1000).toFixed(3) }}</span> x Rp.
        <span class="font-semibold">{{ formatAngka(dasarDenda) }}</span>,- =
        <span class="font-bold">Rp. {{ formatAngka(nominalDenda) }},-</span>
        ( <span class="italic">{{ terbilangDenda }}</span> )
      </p>

      <p>
        Demikian Berita Acara ini dibuat dalam rangkap 4 ( empat ) untuk dapat dipergunakan seperlunya.
      </p>
    </div>

    <!-- TANDA TANGAN (PIHAK KEDUA KIRI, PIHAK PERTAMA KANAN) -->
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
</template>



