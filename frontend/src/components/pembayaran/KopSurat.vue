<script setup>
/**
 * Komponen Kop Surat Box Berita Acara (Rowspan 2 Kolom) - SIPeKaK DPUPR Karimun
 * Developer ID / Signature: Oultra29
 */
import { computed } from 'vue';

const props = defineProps({
  subKegiatan: { type: String, default: '-' },
  judulDokumen: { type: String, default: 'BERITA ACARA\nKEMAJUAN PEKERJAAN' },
  tanggalSurat: { type: String, default: '-' },
  nomorSurat: { type: String, default: '-' },
  namaPekerjaan: { type: String, default: '-' }
});

const barisJudul = computed(() => {
  return String(props.judulDokumen || '')
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean);
});
</script>

<template>
  <table
    class="w-full border-collapse border border-black text-black mb-5"
    style="font-family: 'Arial Narrow'; font-size: 12pt;"
  >
    <tbody>
      <!-- Baris 1 -->
      <tr>
        <!-- Kolom Kiri (Menggabungkan Baris 1 & 2) -->
        <td
          rowspan="2"
          class="w-[48%] border border-black px-4 py-4 text-center align-middle"
        >
          <div class="flex flex-col justify-between min-h-[115px] py-1">
            <div class="font-bold uppercase text-[10.5pt] tracking-wide">
              SUB KEGIATAN
            </div>
            <div class="font-bold text-[10pt] leading-snug mt-6">
              {{ subKegiatan || '-' }}
            </div>
          </div>
        </td>

        <!-- Kolom Kanan Baris 1: Judul Berita Acara -->
        <td class="w-[52%] border border-black px-4 py-3 text-center align-middle">
          <div
            v-for="(baris, idx) in barisJudul"
            :key="idx"
            class="font-bold uppercase text-[10.5pt] leading-snug tracking-wide"
          >
            {{ baris }}
          </div>
        </td>
      </tr>

      <!-- Baris 2 (Kolom Kanan: Rincian Tanggal, Nomor, Pekerjaan) -->
      <tr>
        <td class="border border-black px-3 py-2.5 align-top">
          <table class="w-full border-collapse text-[9.5pt] leading-snug">
            <tbody>
              <tr>
                <td class="w-[70px] align-top py-0.5">Tanggal</td>
                <td class="w-[12px] align-top py-0.5">:</td>
                <td class="align-top py-0.5 font-bold">
                  {{ tanggalSurat || '-' }}
                </td>
              </tr>
              <tr>
                <td class="align-top py-0.5">Nomor</td>
                <td class="align-top py-0.5">:</td>
                <td class="align-top py-0.5 font-bold">
                  {{ nomorSurat || '-' }}
                </td>
              </tr>
              <tr>
                <td class="align-top py-0.5">Pekerjaan</td>
                <td class="align-top py-0.5">:</td>
                <td class="align-top py-0.5">
                  {{ namaPekerjaan || '-' }}
                </td>
              </tr>
            </tbody>
          </table>
        </td>
      </tr>
    </tbody>
  </table>
</template>