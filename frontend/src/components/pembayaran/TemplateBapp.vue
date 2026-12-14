<script setup>
/**
 * Template Berita Acara Penyelesaian Pekerjaan (BAPP)
 * Developer ID / Signature: Oultra29
 */
import { computed } from 'vue';

const props = defineProps({
  activeDoc: { type: Object, default: () => ({}) },
  docData: { type: Object, default: () => ({}) },
  formData: { type: Object, default: () => ({}) },
  formatRupiah: { type: Function, required: true },
  formatDateLong: { type: Function, default: (v) => v }
});

const d = computed(() => ({ ...(props.formData || {}), ...(props.docData || {}) }));

const teks = (val, fallback = '-') => {
  if (val === 0) return '0';
  return val !== null && val !== undefined && String(val).trim() !== ''
    ? String(val)
    : fallback;
};

const rupiah = (val) => {
  if (typeof props.formatRupiah === 'function') {
    return props.formatRupiah(Number(val) || 0);
  }
  return 'Rp. ' + new Intl.NumberFormat('id-ID').format(Number(val) || 0) + ',-';
};
</script>

<template>
  <div class="leading-relaxed text-black font-serif">
    <div class="text-center mb-5">
      <h3 class="font-bold underline tracking-wide uppercase">
        BERITA ACARA PENYELESAIAN PEKERJAAN
      </h3>
      <p class="mt-0.5">Nomor: {{ teks(d.nomor_bapp) }}</p>
    </div>

    <p class="text-justify mb-4">
      Pada hari ini, {{ teks(d.hari_bap, 'Selasa') }} tanggal {{ teks(d.tanggal_terbilang) }}
      bulan {{ teks(d.bulan_terbilang) }} tahun {{ teks(d.tahun_terbilang) }},
      kami yang bertanda tangan di bawah ini:
    </p>

    <table class="w-full ml-4 mb-4 border-collapse break-inside-avoid">
      <tbody>
        <tr>
          <td class="w-44 py-0.5 align-top">1. Nama</td>
          <td class="w-4 py-0.5 align-top">:</td>
          <td class="py-0.5 font-semibold">{{ teks(d.nama_ppk || d.ppk_nama) }}</td>
        </tr>
        <tr>
          <td class="py-0.5 align-top pl-3">NIP</td>
          <td class="py-0.5 align-top">:</td>
          <td class="py-0.5">{{ teks(d.nip_ppk || d.ppk_nip) }}</td>
        </tr>
        <tr>
          <td class="py-0.5 align-top pl-3">Jabatan</td>
          <td class="py-0.5 align-top">:</td>
          <td class="py-0.5">{{ teks(d.jabatan_ppk) }}</td>
        </tr>
        <tr>
          <td class="py-0.5 align-top pl-3">Dasar Tugas / SK PPK</td>
          <td class="py-0.5 align-top">:</td>
          <td class="py-0.5">{{ teks(d.pemberi_tugas_ppk) }} ({{ teks(d.sk_ppk) }})</td>
        </tr>
        <tr>
          <td class="py-0.5 align-top pt-2">2. Nama</td>
          <td class="py-0.5 align-top pt-2">:</td>
          <td class="py-0.5 pt-2 font-semibold">{{ teks(d.nama_direktur) }}</td>
        </tr>
        <tr>
          <td class="py-0.5 align-top pl-3">Jabatan</td>
          <td class="py-0.5 align-top">:</td>
          <td class="py-0.5">{{ teks(d.jabatan_penyedia, 'Direktur') }} {{ teks(d.nama_perusahaan) }}</td>
        </tr>
        <tr>
          <td class="py-0.5 align-top pl-3">Dasar Perusahaan</td>
          <td class="py-0.5 align-top">:</td>
          <td class="py-0.5">
            {{ teks(d.dasar_perusahaan, 'Akta Pendirian') }} — Notaris {{ teks(d.nama_notaris) }} ({{ teks(d.nomor_tanggal_akta) }})
          </td>
        </tr>
        <tr>
          <td class="py-0.5 align-top pl-3">Alamat</td>
          <td class="py-0.5 align-top">:</td>
          <td class="py-0.5">{{ teks(d.alamat_penyedia) }}</td>
        </tr>
      </tbody>
    </table>

    <p class="text-justify mb-3">
      Berdasarkan Surat Perintah Kerja (SPK) Nomor: <strong>{{ teks(d.nomor_spk) }}</strong>
      tanggal <strong>{{ teks(d.tanggal_spk) }}</strong> dengan nilai kontrak sebesar
      <strong>{{ rupiah(d.nilai_kontrak) }}</strong> ({{ teks(d.terbilang_kontrak) }}), menyatakan bahwa pekerjaan:
    </p>

    <table class="w-full ml-4 mb-4 border-collapse break-inside-avoid">
      <tbody>
        <tr>
          <td class="w-44 py-0.5 align-top">Kegiatan</td>
          <td class="w-4 py-0.5 align-top">:</td>
          <td class="py-0.5 font-semibold">{{ teks(d.judul_kegiatan) }}</td>
        </tr>
        <tr>
          <td class="py-0.5 align-top">Pekerjaan</td>
          <td class="w-4 py-0.5 align-top">:</td>
          <td class="py-0.5 font-semibold">{{ teks(d.nama_pekerjaan) }}</td>
        </tr>
        <tr>
          <td class="py-0.5 align-top">Lokasi</td>
          <td class="w-4 py-0.5 align-top">:</td>
          <td class="py-0.5">{{ teks(d.lokasi_pekerjaan) }}</td>
        </tr>
        <tr>
          <td class="py-0.5 align-top">Progres Penyelesaian</td>
          <td class="w-4 py-0.5 align-top">:</td>
          <td class="py-0.5 font-bold">{{ teks(d.persentase, '100') }}% (Selesai)</td>
        </tr>
      </tbody>
    </table>

    <p class="text-justify mb-4">
      Demikian Berita Acara Penyelesaian Pekerjaan ini dibuat dengan sebenarnya untuk dapat dipergunakan sebagaimana mestinya.
    </p>
  </div>
</template>



