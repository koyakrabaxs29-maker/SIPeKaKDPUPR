<script setup>
const cleanNamaPekerjaanText = (v) => String(v || "").replace(/^\[\s*-\s*\]\s*[-–]?\s*/g, "").replace(/\s+Beban\s+(?:Jasa|Belanja|Modal|Barang|Pegawai)\b.*$/i, "").replace(/\s+/g, " ").trim();

/**
 * Template 6: Daftar Perincian Penggunaan BT (Bend 4 BT) - Standar Dinas PUPR Kab. Karimun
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
const namaPekerjaanBersih = computed(() => cleanNamaPekerjaanText(d.value.nama_pekerjaan || d.value.pekerjaan || '-'));
const terbilangBayar = computed(() =>
  d.value.terbilang_pembayaran || (nilaiBayar.value > 0 ? angkaKeTerbilang(nilaiBayar.value) : "-")
);
</script>

<template>
  <div
    data-developer-id="Oultra29" style="font-family: 'Arial Narrow', Arial, sans-serif; font-size: 10pt;" class="w-full bg-white text-black leading-[1.38] select-text"
  >
    <!-- JUDUL -->
    <div class="text-center font-bold uppercase tracking-wide mb-5">
      DAFTAR PERINCIAN PENGGUNAAN BT
    </div>

    <!-- METADATA HEADER -->
    <table class="w-full border-collapse mb-4">
      <tbody>
        <tr>
          <td class="w-52 py-0.5 align-top">Kode Rekening</td>
          <td class="w-3 py-0.5 align-top">:</td>
          <td class="py-0.5">{{ d.kode_bidang || "1 . 03 . 02" }}</td>
        </tr>
        <tr>
          <td class="py-0.5 align-top">Kode Perangkat Daerah</td>
          <td class="py-0.5 align-top">:</td>
          <td class="py-0.5">{{ d.kode_perangkat_daerah || "" }}</td>
        </tr>
        <tr>
          <td class="py-0.5 align-top">Dasar Pengeluaran</td>
          <td class="py-0.5 align-top">:</td>
          <td class="py-0.5">
            <div>SPD Bupati Karimun</div>
            <div class="flex gap-4">
              <span class="w-14">Nomor</span>
              <span>: {{ d.nomor_spd || "-" }}</span>
            </div>
            <div class="flex gap-4">
              <span class="w-14">Tanggal</span>
              <span>: {{ formatDateLong(d.tanggal_spd) }}</span>
            </div>
          </td>
        </tr>
        <tr>
          <td class="pt-2 pb-0.5 align-top">Sebesar</td>
          <td class="pt-2 pb-0.5 align-top">:</td>
          <td class="pt-2 pb-0.5">
            <div class="font-bold">Rp. &nbsp;&nbsp;&nbsp; {{ formatAngka(nilaiBayar) }}</div>
            <div class="italic">{{ terbilangBayar }}</div>
          </td>
        </tr>
        <tr>
          <td colspan="3" class="pt-3 pb-0.5">Rencana Pengeluaran untuk keperluan</td>
        </tr>
        <tr>
          <td class="py-0.5 align-top">Belanja</td>
          <td class="py-0.5 align-top">:</td>
          <td class="py-0.5 leading-snug">{{ d.uraian_rekening || "-" }}</td>
        </tr>
        <tr>
          <td class="pt-2 pb-0.5 align-top">Kode Rekening</td>
          <td class="pt-2 pb-0.5 align-top">:</td>
          <td class="pt-2 pb-0.5">{{ d.kode_rekening || "-" }}</td>
        </tr>
      </tbody>
    </table>

    <!-- TABEL RINCIAN PENGGUNAAN UANG KAS -->
    <table class="w-full border-collapse border border-black mb-3">
      <thead>
        <tr class="font-bold text-center">
          <th class="border border-black px-1.5 py-1.5 w-8">No</th>
          <th class="border border-black px-2 py-1.5 w-32">Kode Rekening</th>
          <th class="border border-black px-3 py-1.5">PERINCIAN RENCANA PENGGUNAAN UANG KAS</th>
          <th class="border border-black px-2.5 py-1.5 w-32">JUMLAH UANG</th>
        </tr>
        <tr class="text-center">
          <th class="border-x border-black py-0.5 font-normal">1</th>
          <th class="border-x border-black py-0.5 font-normal"></th>
          <th class="border-x border-black py-0.5 font-normal">2</th>
          <th class="border-x border-black py-0.5 font-normal">3</th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <td class="border-x border-black px-1.5 py-3 align-top text-center"></td>
          <td class="border-x border-black px-2 py-3 align-top text-center">
            {{ d.kode_rekening || "-" }}
          </td>
          <td class="border-x border-black px-3 py-3 align-top space-y-3">
            <div>{{ d.uraian_rekening || "-" }}</div>
            <div>{{ namaPekerjaanBersih }}</div>

            <div>
              <div class="flex justify-between max-w-xs">
                <span>- Biaya Termyn</span>
                <span class="font-semibold">{{ persen }}%</span>
              </div>
              <div>( Rp. &nbsp; {{ formatAngka(nilaiKontrak) }} &nbsp; x &nbsp; {{ persen }}% )</div>
            </div>

            <div class="pt-1">
              <div class="italic underline">Dikurangi :</div>
              <div class="flex justify-between max-w-xs">
                <span>- Biaya Retensi</span>
                <span>{{ d.persentase_retensi || 0 }}%</span>
              </div>
              <div>
                ( Rp. &nbsp; {{ formatAngka(nilaiKontrak) }} &nbsp; x &nbsp; {{ d.persentase_retensi || 0 }}% )
              </div>
            </div>
          </td>
          <td class="border-x border-black px-2.5 py-3 align-top text-right">
            <div class="mt-9">Rp. {{ formatAngka(nilaiBayar) }}</div>
            <div class="mt-7 font-semibold">Rp. {{ formatAngka(nilaiBayar) }}</div>
          </td>
        </tr>
      </tbody>
      <tfoot>
        <tr class="border-t border-black font-bold">
          <td colspan="3" class="border border-black px-2 py-1 text-center">JUMLAH</td>
          <td class="border border-black px-2.5 py-1 text-right">{{ formatAngka(nilaiBayar) }}</td>
        </tr>
      </tfoot>
    </table>

    <!-- TANGGAL KANAN -->
    <div class="text-right pr-6 mb-1.5">
      Tanjung Balai Karimun, {{ formatDateLong(d.tanggal_bend4 || d.tanggal_bap) }}
    </div>

    <!-- BLOK TANDA TANGAN -->
    <div class="grid grid-cols-2 gap-6 text-center mt-8 leading-snug break-inside-avoid">
      <div>
        <div>Mengetahui / Menyetujui</div>
        <div>Kuasa Pengguna Anggaran</div>
        <div>Dinas Pekerjaan Umum dan Penataan Ruang</div>
        <div>Dan Penataan Ruang Kab. Karimun Selaku Atasan Langsung</div>
        <div>Bendahara Pengeluaran Pembantu</div>
        <div class="h-14"></div>
        <div class="font-bold underline uppercase">{{ d.nama_pa_kpa || d.nama_ppk || "-" }}</div>
        <div>NIP. {{ d.nip_pa_kpa || d.nip_ppk || "-" }}</div>
      </div>

      <div>
        <div class="h-4"></div>
        <div>Bendahara Pengeluaran Pembantu</div>
        <div class="h-[68px]"></div>
        <div class="font-bold underline uppercase">{{ d.nama_bendahara || "-" }}</div>
        <div>NIP. {{ d.nip_bendahara || "-" }}</div>
      </div>
    </div>
  </div>
</template>



