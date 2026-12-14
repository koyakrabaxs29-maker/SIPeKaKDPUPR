<script setup>
const cleanNamaPekerjaanText = (v) => String(v || "").replace(/^\[\s*-\s*\]\s*[-–]?\s*/g, "").replace(/\s+Beban\s+(?:Jasa|Belanja|Modal|Barang|Pegawai)\b.*$/i, "").replace(/\s+/g, " ").trim();

/**
 * Template 7: Pemberitahuan Pungutan Pajak BT - Standar Dinas PUPR Kab. Karimun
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

const nilaiBruto = computed(() =>
  Number(d.value.jumlah_pembayaran) > 0
    ? Number(d.value.jumlah_pembayaran)
    : Number(d.value.nilai_kontrak || 0)
);

// Perhitungan PPN (11/111) & DPP
const nilaiPpn = computed(() => Math.round((nilaiBruto.value * 11) / 111));
const nilaiDpp = computed(() => Math.max(0, nilaiBruto.value - nilaiPpn.value));
const tarifPph = computed(() => Number(d.value.tarif_pph) || 1.75);
const nilaiPph = computed(() => Math.round((nilaiDpp.value * tarifPph.value) / 100));
const nilaiPotongVol = computed(() => (d.value.is_potong_volume ? Number(d.value.nilai_potong_volume) || 0 : 0));

const totalPungutan = computed(() => nilaiPpn.value + nilaiPph.value + nilaiPotongVol.value);
const namaPekerjaanBersih = computed(() => cleanNamaPekerjaanText(d.value.nama_pekerjaan || d.value.pekerjaan || '-'));
const terbilangPungutan = computed(() =>
  totalPungutan.value > 0 ? angkaKeTerbilang(totalPungutan.value) : "Nol Rupiah"
);
</script>

<template>
  <div
    data-developer-id="Oultra29" style="font-family: 'Arial Narrow', Arial, sans-serif; font-size: 10pt;" class="w-full bg-white text-black leading-[1.35] select-text"
  >
    <!-- HEADER SURAT PENGANTAR BANK -->
    <div class="grid grid-cols-12 gap-4 mb-3">
      <div class="col-span-6 pt-3">
        <table class="w-full border-collapse">
          <tbody>
            <tr>
              <td class="w-16 py-0.5 align-top">Nomor</td>
              <td class="w-3 py-0.5 align-top">:</td>
              <td class="py-0.5">{{ d.nomor_pajak || "" }}</td>
            </tr>
            <tr>
              <td class="py-0.5 align-top">Lampiran</td>
              <td class="py-0.5 align-top">:</td>
              <td class="py-0.5">-</td>
            </tr>
            <tr>
              <td class="py-0.5 align-top">Perihal</td>
              <td class="py-0.5 align-top">:</td>
              <td class="py-0.5 leading-snug">
                <div>Pemberitahuan pungutan</div>
                <div>PPh , PPN , Iuran Jamsostek</div>
                <div>Denda dsb .</div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <div class="col-span-6 pl-6">
        <div class="mb-1.5">Tanjung Balai Karimun, {{ formatDateLong(d.tanggal_pajak || d.tanggal_bap) }}</div>
        <div>Kepada Yth,</div>
        <div>Pimpinan Bank Riau</div>
        <div>Cabang Tanjung Balai Karimun</div>
        <div>di</div>
        <div class="pl-8">Tanjung Balai Karimun</div>
      </div>
    </div>

    <!-- IDENTITAS PKP & PEKERJAAN -->
    <p class="mb-2">Diberitahukan bahwa pungutan pajak dan lain sebagainya :</p>

    <table class="w-full border-collapse mb-3">
      <tbody>
        <tr>
          <td class="w-40 py-0.5 align-top">Atas nama PKP / NPWP</td>
          <td class="w-3 py-0.5 align-top">:</td>
          <td class="py-0.5">
            <div class="uppercase font-semibold">{{ d.nama_perusahaan || "-" }}</div>
            <div>{{ d.npwp || "-" }}</div>
          </td>
        </tr>
        <tr>
          <td class="py-0.5 align-top">Proyek / Pekerjaan</td>
          <td class="py-0.5 align-top">:</td>
          <td class="py-0.5 leading-snug">{{ namaPekerjaanBersih }}</td>
        </tr>
        <tr>
          <td class="pt-2 pb-0.5 align-top">Tgl dan No. Kontrak/SPK</td>
          <td class="pt-2 pb-0.5 align-top">:</td>
          <td class="pt-2 pb-0.5">
            <span>{{ formatDateLong(d.tanggal_spk || d.tanggal_kontrak) }}</span>
            <span class="ml-10">{{ d.nomor_spk || d.nomor_kontrak || "-" }}</span>
          </td>
        </tr>
      </tbody>
    </table>

    <!-- TABEL RINCIAN PUNGUTAN PAJAK -->
    <table class="w-full border-collapse border border-black mb-2">
      <thead>
        <tr class="font-bold text-center">
          <th class="border border-black px-1.5 py-1.5 w-8">No.</th>
          <th class="border border-black px-2 py-1.5 w-36">JENIS PUNGUTAN</th>
          <th class="border border-black px-2 py-1.5">DASAR PERHITUNGAN</th>
          <th class="border border-black px-2 py-1.5 w-28">JUMLAH ( Rp. )</th>
          <th class="border border-black px-2 py-1.5 w-32">KETERANGAN</th>
        </tr>
      </thead>
      <tbody>
        <!-- 1. PPN -->
        <tr>
          <td class="border-x border-black px-1.5 py-1.5 text-center align-top">1</td>
          <td class="border-x border-black px-2 py-1.5 align-top">
            <div>PPN / PPh - PAD</div>
            <div>( FP &amp; SSP terlampir )</div>
          </td>
          <td class="border-x border-black px-2 py-1.5 align-top">
            11/111 &nbsp;&nbsp; x &nbsp; Rp. {{ formatAngka(nilaiBruto) }}
          </td>
          <td class="border-x border-black px-2 py-1.5 align-top text-right">
            Rp. {{ formatAngka(nilaiPpn) }}
          </td>
          <td class="border-x border-black px-2 py-1.5 align-top text-center">
            Disetor ke Kas Negara
          </td>
        </tr>

        <!-- 2. PPh Pasal 4 Ayat 2 -->
        <tr>
          <td class="border-x border-black px-1.5 py-1.5 text-center align-top">2</td>
          <td class="border-x border-black px-2 py-1.5 align-top">PPh Pasal 4 Ayat 2</td>
          <td class="border-x border-black px-2 py-1.5 align-top">
            {{ tarifPph }}% &nbsp;&nbsp; x &nbsp; Rp. {{ formatAngka(nilaiDpp) }}
          </td>
          <td class="border-x border-black px-2 py-1.5 align-top text-right">
            Rp. {{ formatAngka(nilaiPph) }}
          </td>
          <td class="border-x border-black px-2 py-1.5 align-top text-center">s.d.a</td>
        </tr>

        <!-- 3. PPh Pasal 4 Ayat 2 (4%) -->
        <tr>
          <td class="border-x border-black px-1.5 py-1.5 text-center align-top">3</td>
          <td class="border-x border-black px-2 py-1.5 align-top">PPh Pasal 4 Ayat 2</td>
          <td class="border-x border-black px-2 py-1.5 align-top">4%</td>
          <td class="border-x border-black px-2 py-1.5 align-top text-right"></td>
          <td class="border-x border-black px-2 py-1.5 align-top text-center">s.d.a</td>
        </tr>

        <!-- 4. Iuran Jamsostek -->
        <tr>
          <td class="border-x border-black px-1.5 py-1.5 text-center align-top">4</td>
          <td class="border-x border-black px-2 py-1.5 align-top">Iuran Jamsostek</td>
          <td class="border-x border-black px-2 py-1.5 align-top leading-tight">
            <div>0.24% &nbsp;&nbsp; x</div>
            <div>0.19% &nbsp;&nbsp; x</div>
            <div>0.15% &nbsp;&nbsp; x</div>
            <div>0.12% &nbsp;&nbsp; x</div>
            <div>0.10% &nbsp;&nbsp; x</div>
          </td>
          <td class="border-x border-black px-2 py-1.5 align-top text-right"></td>
          <td class="border-x border-black px-2 py-1.5 align-top text-center leading-tight">
            <div>Disetor ke rekening</div>
            <div>No. 6130 pada</div>
            <div>BPD Riau</div>
          </td>
        </tr>

        <!-- 5. Pemotongan Volume Pekerjaan -->
        <tr>
          <td class="border-x border-black px-1.5 py-2 text-center align-top">5</td>
          <td class="border-x border-black px-2 py-2 align-top">Pemotongan Volume Pekerjaan</td>
          <td class="border-x border-black px-2 py-2 align-top"></td>
          <td class="border-x border-black px-2 py-2 align-top text-right">
            {{ nilaiPotongVol > 0 ? `Rp. ${formatAngka(nilaiPotongVol)}` : "" }}
          </td>
          <td class="border-x border-black px-2 py-2 align-top text-center leading-tight">
            <div>Disetorkan ke Kas</div>
            <div>Daerah Tk. II</div>
            <div>Karimun</div>
          </td>
        </tr>
      </tbody>
      <tfoot>
        <tr class="border-t border-black font-bold">
          <td colspan="3" class="border border-black px-2 py-1 text-center">J U M L A H</td>
          <td class="border border-black px-2 py-1 text-right">Rp. {{ formatAngka(totalPungutan) }}</td>
          <td class="border border-black px-2 py-1"></td>
        </tr>
      </tfoot>
    </table>

    <!-- TERBILANG -->
    <div class="mb-5">
      <span class="font-semibold">Terbilang :</span>
      <span class="ml-2 italic">{{ terbilangPungutan }}</span>
    </div>

    <!-- TANDA TANGAN -->
    <div class="grid grid-cols-2 gap-6 text-center mt-8 leading-snug break-inside-avoid">
      <div>
        <div>Mengetahui,</div>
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



