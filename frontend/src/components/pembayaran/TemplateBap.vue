<script setup>
const cleanSubKegiatanText = (v) => String(v || "").replace(/^\[\s*-\s*\]\s*[-–]?\s*/g, "").replace(/\s+/g, " ").trim();
const cleanNamaPekerjaanText = (v) => String(v || "").replace(/^\[\s*-\s*\]\s*[-–]?\s*/g, "").replace(/\s+Beban\s+(?:Jasa|Belanja|Modal|Barang|Pegawai)\b.*$/i, "").replace(/\s+/g, " ").trim();

/**
- Template 5: Berita Acara Pembayaran (BAP) - Standar Dinas PUPR Kab. Karimun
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
const nilaiBayar = computed(() =>
  Number(d.value.jumlah_pembayaran) > 0 ? Number(d.value.jumlah_pembayaran) : nilaiKontrak.value
);

const terbilangKontrak = computed(() =>
  d.value.terbilang_kontrak || (nilaiKontrak.value > 0 ? angkaKeTerbilang(nilaiKontrak.value) : "-")
);
const terbilangBayar = computed(() =>
  d.value.terbilang_pembayaran || (nilaiBayar.value > 0 ? angkaKeTerbilang(nilaiBayar.value) : "-")
);
</script>

<template>
  <div
    data-developer-id="Oultra29"
    style="font-family: 'Arial Narrow', Arial, sans-serif; font-size: 10pt;"
    class="w-full bg-white text-black leading-[1.35] select-text"
  >
    <div>
      <!-- KOP SURAT PEMERINTAH KABUPATEN KARIMUN -->
      <div class="flex items-center border-b-[3px] border-black pb-1.5 mb-0.5">
        <div class="w-16 shrink-0 flex items-center justify-center">
          <img
            src="/kabkarimun.png"
            alt="Logo Kabupaten Karimun"
            class="w-14 h-14 object-contain"
            @error="(e) => (e.target.style.display = 'none')"
          />
        </div>
        <div class="flex-1 text-center pr-6">
          <div class="font-bold uppercase tracking-wide leading-tight">
            PEMERINTAH KABUPATEN KARIMUN
          </div>
          <div class="font-extrabold uppercase tracking-wide leading-tight">
            DINAS PEKERJAAN UMUM DAN PENATAAN RUANG
          </div>
          <div class="leading-tight mt-0.5">
            Jalan Jenderal Sudirman Komplek Perkantoran Gedung Gunung Jantan Lantai II, Kode Pos 29631
          </div>
          <div class="font-bold uppercase tracking-wider leading-tight">
            TANJUNG BALAI KARIMUN
          </div>
        </div>
      </div>
      <div class="border-b border-black mb-2"></div>

      <!-- JUDUL & NOMOR -->
      <div class="text-center mb-2.5">
        <div class="font-bold underline uppercase tracking-wide">
          BERITA ACARA PEMBAYARAN
        </div>
        <div class="mt-0.5">
          NOMOR : <span class="font-semibold">{{ d.nomor_bap || "-" }}</span>
        </div>
      </div>

      <!-- BAGIAN I -->
      <div class="flex items-start gap-2 mb-2.5">
        <div class="w-4 shrink-0 font-bold">I</div>
        <div class="flex-1">
          <p class="mb-1.5 text-justify">
            Pada hari ini, {{ d.hari_bap || ".........." }} tanggal
            {{ d.tanggal_terbilang || "...................." }} bulan
            {{ d.bulan_terbilang || "................" }} tahun
            {{ d.tahun_terbilang || "........................" }}, kami yang bertanda tangan dibawah ini:
          </p>

          <!-- PIHAK PERTAMA -->
          <table class="w-full border-collapse mb-2">
            <tbody>
              <tr>
                <td class="w-36 py-0.5 align-top">NAMA</td>
                <td class="w-3 py-0.5 align-top">:</td>
                <td class="py-0.5 font-semibold uppercase">{{ d.nama_ppk || d.ppk_nama || "-" }}</td>
              </tr>
              <tr>
                <td class="py-0.5 align-top">NIP</td>
                <td class="py-0.5 align-top">:</td>
                <td class="py-0.5">{{ d.nip_ppk || d.ppk_nip || "-" }}</td>
              </tr>
              <tr>
                <td class="py-0.5 align-top">JABATAN</td>
                <td class="py-0.5 align-top">:</td>
                <td class="py-0.5">
                  {{ d.jabatan_ppk || `Pejabat Pembuat Komitmen ${d.sub_kegiatan || "Bidang Sumber Daya Air"}` }}
                </td>
              </tr>
              <tr>
                <td class="py-0.5 align-top">BERKEDUDUKAN DI</td>
                <td class="py-0.5 align-top">:</td>
                <td class="py-0.5">{{ d.kedudukan_ppk || "Tanjung Balai Karimun" }}</td>
              </tr>
              <tr>
                <td colspan="3" class="pt-0.5">
                  Selanjutnya disebut sebagai <span class="font-bold underline">PIHAK PERTAMA</span>
                </td>
              </tr>
            </tbody>
          </table>

          <!-- PIHAK KEDUA -->
          <table class="w-full border-collapse">
            <tbody>
              <tr>
                <td class="w-36 py-0.5 align-top">NAMA</td>
                <td class="w-3 py-0.5 align-top">:</td>
                <td class="py-0.5 font-semibold uppercase">{{ d.nama_direktur || d.direktur_perusahaan || "-" }}</td>
              </tr>
              <tr>
                <td class="py-0.5 align-top">JABATAN</td>
                <td class="py-0.5 align-top">:</td>
                <td class="py-0.5">
                  <span>{{ d.jabatan_penyedia || d.jabatan_direktur || "Direktur" }}</span>
                  <span class="ml-4 uppercase font-semibold">{{ d.nama_perusahaan || "-" }}</span>
                </td>
              </tr>
              <tr>
                <td class="py-0.5 align-top">BERKEDUDUKAN DI</td>
                <td class="py-0.5 align-top">:</td>
                <td class="py-0.5">{{ d.kedudukan_penyedia || "Kabupaten Karimun" }}</td>
              </tr>
              <tr>
                <td colspan="3" class="pt-0.5">
                  Selanjutnya disebut sebagai <span class="font-bold underline">PIHAK KEDUA</span>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <!-- BAGIAN II -->
      <div class="flex items-start gap-2 mb-2.5">
        <div class="w-4 shrink-0 font-bold">II</div>
        <div class="flex-1">
          <div class="font-semibold mb-1">Berdasarkan:</div>

          <table class="w-full border-collapse mb-2">
            <tbody>
              <tr>
                <td class="w-5 align-top">a.</td>
                <td class="w-32 align-top">Nomor DPPA</td>
                <td class="w-3 align-top">:</td>
                <td>{{ d.nomor_dppa || d.nomor_dpa || "-" }}</td>
              </tr>
              <tr>
                <td></td>
                <td class="align-top">Tanggal DPPA</td>
                <td class="align-top">:</td>
                <td>{{ formatDateLong(d.tanggal_dppa) }}</td>
              </tr>
              <tr>
                <td class="align-top">b.</td>
                <td class="align-top">Nomor SPK</td>
                <td class="align-top">:</td>
                <td>{{ d.nomor_spk || d.nomor_kontrak || "-" }}</td>
              </tr>
              <tr>
                <td></td>
                <td class="align-top">Tanggal SPK</td>
                <td class="align-top">:</td>
                <td>{{ formatDateLong(d.tanggal_spk || d.tanggal_kontrak) }}</td>
              </tr>
              <tr>
                <td class="align-top">c.</td>
                <td class="align-top">Nilai SPK</td>
                <td class="align-top">:</td>
                <td>
                  <div class="font-semibold">Rp {{ formatAngka(nilaiKontrak) }}</div>
                  <div class="italic">{{ terbilangKontrak }}</div>
                </td>
              </tr>
              <tr>
                <td class="align-top">d.</td>
                <td class="align-top">Uraian Pekerjaan</td>
                <td class="align-top">:</td>
                <td class="leading-snug">{{ d.nama_pekerjaan || "-" }}</td>
              </tr>
            </tbody>
          </table>

          <!-- REFERENSI BERITA ACARA -->
          <div class="font-semibold mb-1">Berdasarkan:</div>
          <table class="w-full border-collapse mb-2.5">
            <tbody>
              <tr>
                <td class="w-48 py-0.5 align-top">Surat Perintah Kerja</td>
                <td class="w-3 py-0.5 align-top">:</td>
                <td class="py-0.5">{{ d.nomor_spk || d.nomor_kontrak || "-" }}</td>
                <td class="w-40 py-0.5 align-top text-right">{{ formatDateLong(d.tanggal_spk || d.tanggal_kontrak) }}</td>
              </tr>
              <tr>
                <td class="py-0.5 align-top">BA. Kemajuan Pekerjaan</td>
                <td class="py-0.5 align-top">:</td>
                <td class="py-0.5">{{ d.nomor_bakp || "-" }}</td>
                <td class="py-0.5 align-top text-right">Tanggal : {{ formatDateLong(d.tanggal_bakp) }}</td>
              </tr>
              <tr>
                <td class="py-0.5 align-top">BA. Serah Terima Akhir 1 (Pertama) Pekerjaan</td>
                <td class="py-0.5 align-top">:</td>
                <td class="py-0.5">{{ d.nomor_bast1 || d.nomor_bast || "-" }}</td>
                <td class="py-0.5 align-top text-right">Tanggal : {{ formatDateLong(d.tanggal_bast1 || d.tanggal_bast) }}</td>
              </tr>
              <tr v-if="d.is_potong_volume || d.nomor_bapv">
                <td class="py-0.5 align-top">BA. Pemotongan Volume Pekerjaan</td>
                <td class="py-0.5 align-top">:</td>
                <td class="py-0.5">{{ d.nomor_bapv || "-" }}</td>
                <td class="py-0.5 align-top text-right">Tanggal : {{ formatDateLong(d.tanggal_bapv) }}</td>
              </tr>
              <tr v-if="d.nomor_bast2">
                <td class="py-0.5 align-top">BA. Serah Terima Akhir 2 (Kedua) Pekerjaan</td>
                <td class="py-0.5 align-top">:</td>
                <td class="py-0.5">{{ d.nomor_bast2 }}</td>
                <td class="py-0.5 align-top text-right">Tanggal : {{ formatDateLong(d.tanggal_bast2) }}</td>
              </tr>
              <tr v-if="d.nomor_lhp">
                <td class="py-0.5 align-top">LHP Reviu Inspektorat</td>
                <td class="py-0.5 align-top">:</td>
                <td class="py-0.5">{{ d.nomor_lhp }}</td>
                <td class="py-0.5 align-top text-right">Tanggal : {{ formatDateLong(d.tanggal_lhp) }}</td>
              </tr>
            </tbody>
          </table>

          <!-- DIBAYARKAN KEPADA -->
          <div class="font-semibold mb-1">Dibayarkan Kepada :</div>
          <table class="w-full border-collapse">
            <tbody>
              <tr>
                <td class="w-36 py-0.5 align-top">NAMA</td>
                <td class="w-3 py-0.5 align-top">:</td>
                <td class="py-0.5 font-semibold uppercase">{{ d.nama_direktur || d.direktur_perusahaan || "-" }}</td>
              </tr>
              <tr>
                <td class="py-0.5 align-top">JUMLAH PEMBAYARAN</td>
                <td class="py-0.5 align-top">:</td>
                <td class="py-0.5">
                  <div class="font-bold">Rp {{ formatAngka(nilaiBayar) }}</div>
                  <div class="italic">{{ terbilangBayar }}</div>
                </td>
              </tr>
              <tr>
                <td class="py-0.5 align-top">NPWP</td>
                <td class="py-0.5 align-top">:</td>
                <td class="py-0.5">{{ d.npwp || "-" }}</td>
              </tr>
              <tr>
                <td class="py-0.5 align-top">ALAMAT</td>
                <td class="py-0.5 align-top">:</td>
                <td class="py-0.5 leading-snug">{{ d.alamat_penyedia || "-" }}</td>
              </tr>
              <tr>
                <td class="py-0.5 align-top">NAMA BANK</td>
                <td class="py-0.5 align-top">:</td>
                <td class="py-0.5">{{ d.nama_bank || "-" }}</td>
              </tr>
              <tr>
                <td class="py-0.5 align-top">NOMOR BANK</td>
                <td class="py-0.5 align-top">:</td>
                <td class="py-0.5">{{ d.nomor_rekening || "-" }}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <!-- PENUTUP -->
      <p class="pl-6 mb-4">
        Demikian Berita Acara pembayaran ini kami buat untuk dapat dipergunakan sebagaimana mestinya
      </p>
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
        <div class="uppercase font-semibold">{{ d.nama_perusahaan || "-" }}</div>
        <div class="h-14"></div>
        <div class="font-bold underline uppercase">{{ d.nama_direktur || d.direktur_perusahaan || "-" }}</div>
        <div>{{ d.jabatan_penyedia || d.jabatan_direktur || "Direktur" }}</div>
      </div>
    </div>
  </div>
</template>



