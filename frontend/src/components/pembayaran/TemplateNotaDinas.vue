<script setup>
/**
 * Template 10: Nota Dinas Permohonan Pencairan Dana - Standar Dinas PUPR Kab. Karimun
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
const persen = computed(() => Number(d.value.persentase ?? 100));
const nilaiBayar = computed(() =>
  Number(d.value.jumlah_pembayaran) > 0
    ? Number(d.value.jumlah_pembayaran)
    : Math.round((nilaiKontrak.value * persen.value) / 100)
);
const terbilangBayar = computed(() =>
  d.value.terbilang_pembayaran || (nilaiBayar.value > 0 ? angkaKeTerbilang(nilaiBayar.value) : "-")
);
</script>

<template>
  <div
    data-developer-id="Oultra29" style="font-family: 'Arial Narrow', Arial, sans-serif; font-size: 10pt;" class="w-full bg-white text-black leading-[1.42] select-text"
  >
    <!-- JUDUL NOTA DINAS -->
    <div class="text-center font-bold tracking-[0.22em] uppercase mb-4 border border-[#1D4ED8]/30">
      N O T A &nbsp; D I N A S
    </div>

    <!-- HEADER MEMO -->
    <table class="w-full border-collapse mb-2">
      <tbody>
        <tr>
          <td class="w-24 py-0.5 align-top">Kepada</td>
          <td class="w-3 py-0.5 align-top">:</td>
          <td class="py-0.5 leading-snug">
            Yth. Kuasa Pengguna Anggaran Dinas Pekerjaan Umum dan Penataan Ruang Kabupaten
            Karimun
          </td>
        </tr>
        <tr>
          <td class="py-0.5 align-top">Dari</td>
          <td class="py-0.5 align-top">:</td>
          <td class="py-0.5">
            Pejabat Pembuat Komitmen, {{ subKegiatanBersih }}
          </td>
        </tr>
        <tr>
          <td class="py-0.5 align-top">Tanggal</td>
          <td class="py-0.5 align-top">:</td>
          <td class="py-0.5">{{ formatDateLong(d.tanggal_nota_dinas || d.tanggal_surat) }}</td>
        </tr>
        <tr>
          <td class="py-0.5 align-top">Perihal</td>
          <td class="py-0.5 align-top">:</td>
          <td class="py-0.5">
            <div>Pencairan Dana untuk pekerjaan :</div>
            <div class="mt-0.5">{{ namaPekerjaanBersih }}</div>
          </td>
        </tr>
      </tbody>
    </table>

    <!-- GARIS PEMBATAS TEBAL -->
    <div class="border-b-[2px] border-black my-3"></div>

    <!-- ISI NOTA DINAS -->
    <table class="w-full border-collapse mb-6">
      <tbody>
        <tr>
          <td class="w-24 py-1 align-top">Dasar</td>
          <td class="w-3 py-1 align-top">:</td>
          <td class="py-1 leading-snug">
            <div>{{ d.pemberi_tugas_ppk || "Keputusan Kepala Dinas Pekerjaan Umum dan Penataan Ruang Kabupaten Karimun" }}</div>
            <div v-if="d.sk_ppk">Nomor : {{ d.sk_ppk }}</div>
          </td>
        </tr>

        <tr>
          <td class="pt-2 pb-1 align-top">Tentang</td>
          <td class="pt-2 pb-1 align-top">:</td>
          <td class="pt-2 pb-1 leading-snug text-justify">
            Penunjukan dan Pengangkatan Pejabat Pembuat Komitmen dan Staf Pejabat Pembuat Komitmen Bidang Sumber Daya
            Air Dinas Pekerjaan Umum dan Penataan Ruang Kabupaten Karimun Tahun Anggaran
            {{ d.tahun_anggaran || new Date().getFullYear() }}
          </td>
        </tr>

        <tr>
          <td class="pt-2 pb-1 align-top">Pertimbangan</td>
          <td class="pt-2 pb-1 align-top">:</td>
          <td class="pt-2 pb-1 space-y-2.5">
            <!-- a. -->
            <div class="flex items-start gap-2">
              <div class="w-4 shrink-0">a.</div>
              <div class="flex-1">
                <div>Untuk Pekerjaan :</div>
                <div class="my-0.5">{{ namaPekerjaanBersih }}</div>
                <div class="mb-1">yang dilaksanakan oleh :</div>

                <table class="w-full border-collapse">
                  <tbody>
                    <tr>
                      <td class="w-32 py-0.5">Nama Perusahaan</td>
                      <td class="w-3 py-0.5">:</td>
                      <td class="py-0.5 uppercase font-semibold">{{ d.nama_perusahaan || "-" }}</td>
                    </tr>
                    <tr>
                      <td class="py-0.5">Nomor Kontrak</td>
                      <td class="py-0.5">:</td>
                      <td class="py-0.5">{{ d.nomor_spk || d.nomor_kontrak || "-" }}</td>
                    </tr>
                    <tr>
                      <td class="py-0.5">Tanggal Kontrak</td>
                      <td class="py-0.5">:</td>
                      <td class="py-0.5">{{ formatDateLong(d.tanggal_spk || d.tanggal_kontrak) }}</td>
                    </tr>
                    <tr>
                      <td class="py-0.5">Nilai Kontrak</td>
                      <td class="py-0.5">:</td>
                      <td class="py-0.5 font-semibold">Rp. &nbsp;&nbsp;&nbsp; {{ formatAngka(nilaiKontrak) }},00</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>

            <!-- b. -->
            <div class="flex items-start gap-2">
              <div class="w-4 shrink-0">b.</div>
              <div class="flex-1">
                <p class="mb-2 text-justify">
                  Sesuai dengan Laporan hasil Penelitian dilapangan maka dengan ini Progres Pekerjaan tersebut telah
                  mencapai {{ persen }}% dilampirkan kelengkapan Administrasi sebagai berikut :
                </p>

                <table class="w-full max-w-md border-collapse pl-2">
                  <tbody>
                    <tr>
                      <td class="py-1">1. Laporan Harian, Mingguan, Bulanan</td>
                      <td class="w-12 py-1 text-right">
                        <span class="inline-block w-9 h-4 border border-black"></span>
                      </td>
                    </tr>
                    <tr>
                      <td class="py-1">2. Dokumentasi</td>
                      <td class="py-1 text-right">
                        <span class="inline-block w-9 h-4 border border-black"></span>
                      </td>
                    </tr>
                    <tr>
                      <td class="py-1">3. BA. Serah Terima Pekerjaan Pertama (PHO)</td>
                      <td class="py-1 text-right">
                        <span class="inline-block w-9 h-4 border border-black"></span>
                      </td>
                    </tr>
                    <tr>
                      <td class="py-1">4. Jaminan Pemeliharaan</td>
                      <td class="py-1 text-right">
                        <span class="inline-block w-9 h-4 border border-black"></span>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>

            <!-- c. -->
            <div class="flex items-start gap-2">
              <div class="w-4 shrink-0">c.</div>
              <div class="flex-1 text-justify">
                Dengan Progres dilapangan tersebut dapat diberikan termyn sebesar {{ persen }}% dari nilai SPK
                (Rp. {{ formatAngka(nilaiKontrak) }},- x {{ persen }}%) = {{ formatAngka(nilaiBayar) }}
                <span class="italic">{{ terbilangBayar }}</span>
              </div>
            </div>

            <!-- d. -->
            <div class="flex items-start gap-2">
              <div class="w-4 shrink-0">d.</div>
              <div class="flex-1">
                Untuk Pertimbangan dan Keputusan selanjutnya kami serahkan kepada Bapak.
              </div>
            </div>
          </td>
        </tr>
      </tbody>
    </table>

    <!-- TANDA TANGAN KANAN -->
    <div class="flex justify-end pr-4 mt-8 break-inside-avoid">
      <div class="w-72 text-center">
        <div>Tanjung Balai Karimun, {{ formatDateLong(d.tanggal_nota_dinas || d.tanggal_surat) }}</div>
        <div class="font-bold uppercase mt-1">PEJABAT PEMBUAT KOMITMEN</div>
        <div class="h-14"></div>
        <div class="font-bold underline uppercase">{{ d.nama_ppk || d.ppk_nama || "-" }}</div>
        <div>NIP. {{ d.nip_ppk || d.ppk_nip || "-" }}</div>
      </div>
    </div>
  </div>
</template>



