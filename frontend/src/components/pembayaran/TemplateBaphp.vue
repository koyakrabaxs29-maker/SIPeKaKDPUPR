<script setup>
const cleanSubKegiatanText = (v) => String(v || "").replace(/^\[\s*-\s*\]\s*[-–]?\s*/g, "").replace(/\s+/g, " ").trim();
const cleanNamaPekerjaanText = (v) => String(v || "").replace(/^\[\s*-\s*\]\s*[-–]?\s*/g, "").replace(/\s+Beban\s+(?:Jasa|Belanja|Modal|Barang|Pegawai)\b.*$/i, "").replace(/\s+/g, " ").trim();

/**
- Template Berita Acara Pemeriksaan Hasil Pekerjaan (BAPHP + Lampiran Hal. 2)
- Paper: F4 (215mm x 330mm / 8.5" x 13") Portrait | Font: Arial Narrow 10pt
- Developer ID / Signature: Oultra29
 */
import { computed } from "vue";

const props = defineProps({
  activeDoc: { type: Object, default: () => ({}) },
  docData: { type: Object, default: () => ({}) },
  formData: { type: Object, default: () => ({}) },
  formatRupiah: { type: Function, required: true },
  formatDateLong: { type: Function, default: (v) => v },
});

const d = computed(() => {
  const merged = {
    ...(props.formData || {}),
    ...(props.docData || {}),
  };
  return {
    ...merged,
    judul_kegiatan: cleanSubKegiatanText(merged.judul_kegiatan || merged.sub_kegiatan || ""),
    sub_kegiatan: cleanSubKegiatanText(merged.sub_kegiatan || merged.judul_kegiatan || ""),
    nama_pekerjaan: cleanNamaPekerjaanText(merged.nama_pekerjaan || merged.pekerjaan || ""),
    pekerjaan: cleanNamaPekerjaanText(merged.pekerjaan || merged.nama_pekerjaan || ""),
  };
});

const teks = (val, fallback = "-") => {
  if (val === 0) return "0";
  return val !== null && val !== undefined && String(val).trim() !== ""
    ? String(val)
    : fallback;
};

const rupiah = (val) => {
  if (typeof props.formatRupiah === "function") {
    return props.formatRupiah(Number(val) || 0);
  }
  return "Rp. " + new Intl.NumberFormat("id-ID").format(Number(val) || 0) + ",-";
};
</script>

<template>
  <div
    data-developer-id="Oultra29"
    style="font-family: 'Arial Narrow', Arial, sans-serif; font-size: 10pt;"
    class="w-full bg-white text-black leading-[1.38] select-text"
  >
    <!-- HALAMAN 1: BAPHP SATU HALAMAN PENUH F4 -->
    <div class="min-h-[296mm] flex flex-col justify-between">
      <div>
        <div class="text-center mb-5">
          <h3 class="font-bold underline tracking-wide uppercase">
            BERITA ACARA PEMERIKSAAN HASIL PEKERJAAN
          </h3>
          <p class="mt-0.5">Nomor: {{ teks(d.nomor_bapp || d.nomor_baphp) }}</p>
        </div>

        <p class="text-justify mb-4">
          Pada hari ini, {{ teks(d.hari_bap, "Selasa") }} tanggal {{ teks(d.tanggal_terbilang) }}
          bulan {{ teks(d.bulan_terbilang) }} tahun {{ teks(d.tahun_terbilang) }},
          telah dilakukan pemeriksaan hasil pekerjaan terhadap:
        </p>

        <table class="w-full ml-2 mb-5 border-collapse break-inside-avoid">
          <tbody>
            <tr>
              <td class="w-44 py-1 align-top">Sub Kegiatan</td>
              <td class="w-4 py-1 align-top">:</td>
              <td class="py-1">{{ teks(d.sub_kegiatan || d.judul_kegiatan) }}</td>
            </tr>
            <tr>
              <td class="py-1 align-top">Pekerjaan</td>
              <td class="py-1 align-top">:</td>
              <td class="py-1 font-semibold">{{ teks(d.nama_pekerjaan) }}</td>
            </tr>
            <tr>
              <td class="py-1 align-top">Lokasi</td>
              <td class="py-1 align-top">:</td>
              <td class="py-1">{{ teks(d.lokasi_pekerjaan || d.lokasi) }}</td>
            </tr>
            <tr>
              <td class="py-1 align-top">Nomor / Tanggal SPK</td>
              <td class="py-1 align-top">:</td>
              <td class="py-1">{{ teks(d.nomor_spk || d.nomor_kontrak) }} / {{ formatDateLong(d.tanggal_spk || d.tanggal_kontrak) }}</td>
            </tr>
            <tr>
              <td class="py-1 align-top">Nilai Kontrak</td>
              <td class="py-1 align-top">:</td>
              <td class="py-1">
                <span class="font-semibold">{{ rupiah(d.nilai_kontrak) }}</span>
                <span class="italic block">({{ teks(d.terbilang_kontrak) }})</span>
              </td>
            </tr>
            <tr>
              <td class="py-1 align-top">Penyedia Jasa</td>
              <td class="py-1 align-top">:</td>
              <td class="py-1">
                {{ teks(d.nama_perusahaan) }} — {{ teks(d.nama_direktur) }} ({{ teks(d.jabatan_penyedia, "Direktur") }})
              </td>
            </tr>
            <tr>
              <td class="py-1 align-top">PPTK / Dasar SK</td>
              <td class="py-1 align-top">:</td>
              <td class="py-1">
                {{ teks(d.nama_pptk || d.pptk_nama) }} (NIP. {{ teks(d.nip_pptk || d.pptk_nip) }})
                <span v-if="d.sk_pptk"> — SK: {{ d.sk_pptk }}</span>
              </td>
            </tr>
          </tbody>
        </table>

        <p class="text-justify mb-4">
          Berdasarkan hasil pemeriksaan di lapangan terhadap fisik maupun kelengkapan administrasi pekerjaan, pekerjaan tersebut
          telah dilaksanakan dengan baik sesuai spesifikasi teknis dan volume kontrak dengan capaian progres sebesar
          <strong>{{ teks(d.persentase, "100") }}%</strong>.
        </p>

        <p class="text-justify">
          Demikian Berita Acara Pemeriksaan Hasil Pekerjaan ini dibuat dengan sebenarnya dalam rangkap 4 (empat) untuk dapat dipergunakan sebagaimana mestinya.
        </p>
      </div>

      <!-- TANDA TANGAN HALAMAN 1 -->
      <div class="grid grid-cols-2 gap-8 text-center mt-8 break-inside-avoid">
        <div>
          <div>MENGETAHUI / MENYETUJUI</div>
          <div class="uppercase font-semibold">PEJABAT PEMBUAT KOMITMEN</div>
          <div class="h-14"></div>
          <div class="font-bold underline uppercase">{{ teks(d.nama_ppk || d.ppk_nama) }}</div>
          <div>NIP. {{ teks(d.nip_ppk || d.ppk_nip) }}</div>
        </div>
        <div>
          <div>YANG MEMERIKSA</div>
          <div class="uppercase font-semibold">PEJABAT PELAKSANA TEKNIS KEGIATAN</div>
          <div class="h-14"></div>
          <div class="font-bold underline uppercase">{{ teks(d.nama_pptk || d.pptk_nama) }}</div>
          <div>NIP. {{ teks(d.nip_pptk || d.pptk_nip) }}</div>
        </div>
      </div>
    </div>

    <!-- HALAMAN 2: LAMPIRAN PEMERIKSAAN HASIL PEKERJAAN SATU HALAMAN PENUH F4 -->
    <div class="pt-4 break-before-page">
      <div>
        <h4 class="font-bold underline text-center mb-4 uppercase">
          LAMPIRAN PEMERIKSAAN HASIL PEKERJAAN
        </h4>
        <table class="w-full border border-black border-collapse">
          <thead>
            <tr class="bg-gray-100">
              <th class="border border-black px-2 py-2 text-center w-10">No</th>
              <th class="border border-black px-2 py-2 text-left">Uraian Pemeriksaan Pekerjaan</th>
              <th class="border border-black px-2 py-2 text-center w-28">Capaian</th>
              <th class="border border-black px-2 py-2 text-center w-36">Keterangan</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td class="border border-black px-2 py-2.5 text-center align-top">1</td>
              <td class="border border-black px-2 py-2.5">
                <div class="font-semibold">{{ teks(d.nama_pekerjaan) }}</div>
                <div class="mt-0.5">Lokasi: {{ teks(d.lokasi_pekerjaan || d.lokasi) }}</div>
              </td>
              <td class="border border-black px-2 py-2.5 text-center font-bold align-top">{{ teks(d.persentase, "100") }}%</td>
              <td class="border border-black px-2 py-2.5 text-center align-top">Sesuai Kontrak</td>
            </tr>
          </tbody>
        </table>
      </div>

      <div class="grid grid-cols-2 gap-8 text-center mt-8 break-inside-avoid">
        <div>
          <div class="uppercase font-semibold">{{ teks(d.nama_perusahaan) }}</div>
          <div class="h-14"></div>
          <div class="font-bold underline uppercase">{{ teks(d.nama_direktur) }}</div>
          <div>{{ teks(d.jabatan_penyedia, "Direktur") }}</div>
        </div>
        <div>
          <div class="uppercase font-semibold">PEJABAT PELAKSANA TEKNIS KEGIATAN</div>
          <div class="h-14"></div>
          <div class="font-bold underline uppercase">{{ teks(d.nama_pptk || d.pptk_nama) }}</div>
          <div>NIP. {{ teks(d.nip_pptk || d.pptk_nip) }}</div>
        </div>
      </div>
    </div>
  </div>
</template>



