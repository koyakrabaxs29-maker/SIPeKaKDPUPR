/**
 * Shared Store Pembayaran, Berita Acara & Kwitansi - SIPeKaK DPUPR DPUPR Karimun
 * Sinkronisasi Penuh SIPD RI (DPA/RKA), Paket Kegiatan & 10 Template Cetak F4
 * Developer ID / Signature: Oultra29
 */

import { reactive, watch } from 'vue';
import { parseDateToIsoPicker } from '../utils/kegiatanFormHelper';

const STORAGE_KEY = 'epayment_sda_form_data_v4';

// Developer ID: Oultra29 — Normalisasi seluruh field tanggal pada state store ke format YYYY-MM-DD
const normalizeStoreDates = (obj) => {
  if (!obj || typeof obj !== 'object') return obj;
  for (const key of Object.keys(obj)) {
    if (/^(tanggal_|tgl_)/i.test(key) && obj[key]) {
      obj[key] = parseDateToIsoPicker(obj[key]);
    }
  }
  return obj;
};


const terbilangDasar = (n) => {
  const angka = [
    '',
    'Satu',
    'Dua',
    'Tiga',
    'Empat',
    'Lima',
    'Enam',
    'Tujuh',
    'Delapan',
    'Sembilan',
    'Sepuluh',
    'Sebelas'
  ];

  const num = Math.floor(Math.abs(Number(n) || 0));
  if (num < 12) return angka[num];
  if (num < 20) return `${terbilangDasar(num - 10)} Belas`;
  if (num < 100) return `${terbilangDasar(Math.floor(num / 10))} Puluh ${terbilangDasar(num % 10)}`.trim();
  if (num < 200) return `Seratus ${terbilangDasar(num - 100)}`.trim();
  if (num < 1000) return `${terbilangDasar(Math.floor(num / 100))} Ratus ${terbilangDasar(num % 100)}`.trim();
  if (num < 2000) return `Seribu ${terbilangDasar(num - 1000)}`.trim();
  if (num < 1000000) return `${terbilangDasar(Math.floor(num / 1000))} Ribu ${terbilangDasar(num % 1000)}`.trim();
  if (num < 1000000000) return `${terbilangDasar(Math.floor(num / 1000000))} Juta ${terbilangDasar(num % 1000000)}`.trim();
  if (num < 1000000000000) return `${terbilangDasar(Math.floor(num / 1000000000))} Miliar ${terbilangDasar(num % 1000000000)}`.trim();
  if (num < 1000000000000000) return `${terbilangDasar(Math.floor(num / 1000000000000))} Triliun ${terbilangDasar(num % 1000000000000)}`.trim();
  return '';
};

export const angkaKeTerbilang = (nilai) => {
  if (nilai === '' || nilai === null || nilai === undefined) return '';
  const num = Math.floor(Number(nilai));
  if (isNaN(num) || num < 0) return '';
  if (num === 0) return 'Nol Rupiah';
  const hasil = terbilangDasar(num).replace(/\s+/g, ' ').trim();
  return `${hasil} Rupiah`;
};

export const defaultChecklistItems = [
  { id: 1, uraian: 'Nota Dinas Permohonan Pembayaran dari PPK kepada PA/KPA', ada: true, keterangan: 'Lengkap' },
  { id: 2, uraian: 'Kwitansi / Tanda Bukti Pembayaran (Bermaterai Rp 10.000)', ada: true, keterangan: 'Lengkap' },
  { id: 3, uraian: 'Surat Perintah Membayar (SPM) / Pengantar Bend 4 BT', ada: true, keterangan: 'Lengkap' },
  { id: 4, uraian: 'Salinan DPA / DPPA & SPD Tahun Anggaran Berjalan', ada: true, keterangan: 'Lengkap' },
  { id: 5, uraian: 'Surat Perintah Kerja (SPK) / Surat Perjanjian (Kontrak) & Addendum', ada: true, keterangan: 'Lengkap' },
  { id: 6, uraian: 'Surat Perintah Mulai Kerja (SPMK) & Surat Penyerahan Lapangan (SPL)', ada: true, keterangan: 'Lengkap' },
  { id: 7, uraian: 'Berita Acara Kemajuan Pekerjaan (BAKP) & Laporan Progres Fisik', ada: true, keterangan: 'Lengkap' },
  { id: 8, uraian: 'Berita Acara Serah Terima Pekerjaan (BAST I / PHO)', ada: true, keterangan: 'Lengkap' },
  { id: 9, uraian: 'Berita Acara Pembayaran (BAP)', ada: true, keterangan: 'Lengkap' },
  { id: 10, uraian: 'Berita Acara Keterlambatan / Pemotongan Volume (Jika Ada)', ada: false, keterangan: 'Kondisional' },
  { id: 11, uraian: 'Faktur Pajak, E-Billing PPN & PPh, serta Fotokopi NPWP', ada: true, keterangan: 'Lengkap' },
  { id: 12, uraian: 'Fotokopi Buku Rekening Bank Perusahaan & Akta Perusahaan', ada: true, keterangan: 'Lengkap' },
  { id: 13, uraian: 'Dokumentasi Foto Pelaksanaan Pekerjaan (0%, 50%, 100%) & As-Built Drawing', ada: true, keterangan: 'Lengkap' },
];

export const defaultPembayaranData = {
  // Relasi Database
  pembayaran_id: null,
  kegiatan_id: null,
  is_synced_sipd: false,

  // Sinkronisasi Pejabat & Template
  ppk_nama: '',
  ppk_nip: '',
  ppk_jabatan: 'Pejabat Pembuat Komitmen',
  pptk_nama: '',
  pptk_nip: '',
  tanggal_surat: new Date().toISOString().split('T')[0],

  // I. Data Penanggungjawab Kegiatan
  nama_pa_kpa: '',
  nip_pa_kpa: '',
  nama_ppk: '',
  nip_ppk: '',
  jabatan_ppk: 'Pejabat Pembuat Komitmen DPUPR',
  kedudukan_ppk: 'Tanjung Balai Karimun',
  nama_pptk: '',
  nip_pptk: '',
  nama_bendahara: '',
  nip_bendahara: '',
    nama_ppk_keuangan: '',
    nip_ppk_keuangan: '',
  pemberi_tugas_ppk: 'Kepala Dinas Pekerjaan Umum dan Penataan Ruang Kabupaten Karimun',
  sk_ppk: '',
  pemberi_tugas_pptk: 'Kepala Dinas Pekerjaan Umum dan Penataan Ruang Kabupaten Karimun',
  sk_pptk: '',

  // II. Data DPA / RKA & Hierarki Rekening SIPD RI
  nomor_dpa: '',
  nomor_dppa: '',
  tanggal_dppa: '',
  kode_bidang: '',
  nama_bidang: 'DPUPR Kabupaten Karimun',
  kode_program: '',
  nama_program: '',
  kode_kegiatan: '',
  nama_kegiatan_dpa: '',
  kode_sub_kegiatan: '',
  nama_sub_kegiatan: '',
  kode_rekening: '',
  uraian_rekening: '',
  no_rekening_pekerjaan_1: '',
  no_rekening_pekerjaan_2: '',
  no_rekening_pekerjaan_3: '',
  sumber_dana: 'APBD',
  tahun_anggaran: new Date().getFullYear(),
  pagu_anggaran: 0,
  nomor_spd: '',
  tanggal_spd: '',

  // III. Data Pekerjaan & Kontrak
  judul_kegiatan: '',
  sub_kegiatan: '',
  kegiatan: '',
  nama_kegiatan: '',
  nama_pekerjaan: '',
  pekerjaan: '',
  lokasi_pekerjaan: '',
  lokasi: '',
  nomor_spk: '',
  nomor_kontrak: '',
  tanggal_spk: '',
  tanggal_kontrak: '',
  nomor_addendum: '',
  tanggal_addendum: '',
  nilai_kontrak: 0,
      persentase_retensi: 0, // [Oultra29]
  harga_borongan: 0,
  terbilang_kontrak: '',
  masa_pelaksanaan: '60 (Enam Puluh) Hari Kalender',
  tanggal_mulai_kerja: '',
  tanggal_rencana_selesai: '',
  tanggal_selesai_aktual: '',
  masa_pemeliharaan: '180 (Seratus Delapan Puluh) Hari Kalender',

  // IV. Data Penyedia Jasa
  nama_perusahaan: '',
  nama_direktur: '',
  direktur_perusahaan: '',
  jabatan_penyedia: 'Direktur',
  jabatan_direktur: 'Direktur',
  kedudukan_penyedia: 'Kabupaten Karimun',
  alamat_penyedia: '',
  nama_bank: '',
  nomor_rekening: '',
  npwp: '',
  dasar_perusahaan: 'Akta Pendirian',
  nama_notaris: '',
  nomor_tanggal_akta: '',

  // V. Berita Acara, Kwitansi & Rincian Pembayaran (10 Dokumen)
  nomor_bakp: '',
  tanggal_bakp: '',
  minggu_ke: '',
  bulan_ke: '',
  persentase: 100,
  jumlah_pembayaran: 0,
  terbilang_pembayaran: '',

  nomor_bast: '',
  tanggal_bast: '',
  nomor_bast1: '',
  tanggal_bast1: '',
  nomor_bast2: '',
  tanggal_bast2: '',

  is_terlambat: false,
  nomor_ba_keterlambatan: '',
  tanggal_ba_keterlambatan: '',
  hari_terlambat: 0,
  tarif_denda_permil: 1,
  dasar_pengenaan_denda: 'nilai_kontrak',
  nilai_bagian_kontrak_denda: 0,
  nominal_denda: 0,
  alasan_keterlambatan: '',

  is_potong_volume: false,
  nomor_bapv: '',
  tanggal_bapv: '',
  alasan_potong_volume: '',
  items_potong_volume: [],
  nilai_potong_volume: 0,

  nomor_bap: '',
  tanggal_bap: '',
  hari_bap: '',
  tanggal_terbilang: '',
  bulan_terbilang: '',
  tahun_terbilang: '',

  nomor_bend4: '',
  tanggal_bend4: '',
  jenis_tagihan_bend4: 'LS (Langsung) - Pihak Ketiga',
  nomor_spm: '',
  tanggal_spm: '',

  jenis_pph: 'PPh Pasal 4(2) Jasa Konstruksi (1,75%)',
  tarif_pph: 1.75,
  kode_billing_ppn: '',
  kode_billing_pph: '',

  nomor_kwitansi: '',
  tanggal_kwitansi: '',
  uraian_kwitansi: '',

  nomor_checklist: '',
  tanggal_checklist: '',
  nama_verifikator: '',
  nip_verifikator: '',
  catatan_checklist: '',
  checklist_items: JSON.parse(JSON.stringify(defaultChecklistItems)),

  nomor_nota_dinas: '',
  tanggal_nota_dinas: '',
  tujuan_nota_dinas: 'Kepala Dinas Pekerjaan Umum dan Penataan Ruang Kabupaten Karimun selaku Pengguna Anggaran (PA)',
  pengirim_nota_dinas: 'Pejabat Pembuat Komitmen (PPK) DPUPR',
  sifat_nota_dinas: 'Penting',
  lampiran_nota_dinas: '1 (Satu) Berkas',
  perihal_nota_dinas: '',
  catatan_nota_dinas: '',

  nomor_bapp: '',
  tanggal_bapp: '',
  nomor_lhp: '',
  tanggal_lhp: '',
  angsuran_sebelumnya: []
};

const loadInitialData = () => {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (!saved) return JSON.parse(JSON.stringify(defaultPembayaranData));
    const parsed = JSON.parse(saved);
    return {
      ...JSON.parse(JSON.stringify(defaultPembayaranData)),
      ...parsed,
      checklist_items: Array.isArray(parsed.checklist_items) && parsed.checklist_items.length > 0
        ? parsed.checklist_items
        : JSON.parse(JSON.stringify(defaultChecklistItems)),
      items_potong_volume: Array.isArray(parsed.items_potong_volume)
        ? parsed.items_potong_volume
        : []
    };
  } catch {
    return JSON.parse(JSON.stringify(defaultPembayaranData));
  }
};

const docData = reactive(loadInitialData());

watch(
  () => docData.nilai_kontrak,
  (val) => {
    docData.terbilang_kontrak = Number(val) > 0 ? angkaKeTerbilang(val) : '';
    docData.harga_borongan = Number(val) || 0;
  },
  { immediate: true }
);

watch(
  () => docData.jumlah_pembayaran,
  (val) => {
    docData.terbilang_pembayaran = Number(val) > 0 ? angkaKeTerbilang(val) : '';
  },
  { immediate: true }
);

watch(
  () => [
    docData.is_terlambat,
    docData.hari_terlambat,
    docData.tarif_denda_permil,
    docData.dasar_pengenaan_denda,
    docData.nilai_kontrak,
    docData.nilai_bagian_kontrak_denda
  ],
  () => {
    if (!docData.is_terlambat) {
      docData.nominal_denda = 0;
      return;
    }
    const hari = Math.max(0, Number(docData.hari_terlambat) || 0);
    const permil = Math.max(0, Number(docData.tarif_denda_permil) || 1);
    const dasar =
      docData.dasar_pengenaan_denda === 'bagian_kontrak'
        ? Math.max(0, Number(docData.nilai_bagian_kontrak_denda) || 0)
        : Math.max(0, Number(docData.nilai_kontrak) || 0);
    docData.nominal_denda = Math.round(hari * (permil / 1000) * dasar);
  },
  { immediate: true }
);

watch(
  () => [docData.is_potong_volume, docData.items_potong_volume],
  () => {
    if (!docData.is_potong_volume) {
      docData.nilai_potong_volume = 0;
      return;
    }
    if (Array.isArray(docData.items_potong_volume) && docData.items_potong_volume.length > 0) {
      const total = docData.items_potong_volume.reduce((acc, row) => {
        const selisih = Math.max(0, (Number(row.vol_kontrak) || 0) - (Number(row.vol_terpasang) || 0));
        const harga = Math.max(0, Number(row.harga_satuan) || 0);
        return acc + Math.round(selisih * harga);
      }, 0);
      docData.nilai_potong_volume = total;
    }
  },
  { deep: true, immediate: true }
);

watch(
  docData,
  (val) => {
    const ppkNama = val.nama_ppk || '';
    const ppkNip = val.nip_ppk || '';
    const pptkNama = val.nama_pptk || '';
    const pptkNip = val.nip_pptk || '';
    const pekerjaan = val.nama_pekerjaan || '';
    const direktur = val.nama_direktur || '';
    const jabatanDir = val.jabatan_penyedia || 'Direktur';

    if (val.ppk_nama !== ppkNama) val.ppk_nama = ppkNama;
    if (val.ppk_nip !== ppkNip) val.ppk_nip = ppkNip;
    if (val.pptk_nama !== pptkNama) val.pptk_nama = pptkNama;
    if (val.pptk_nip !== pptkNip) val.pptk_nip = pptkNip;
    if (val.pekerjaan !== pekerjaan) val.pekerjaan = pekerjaan;
    if (val.nomor_dpa !== val.nomor_dppa) val.nomor_dpa = val.nomor_dppa;
    if (val.kode_rekening !== val.no_rekening_pekerjaan_1) val.kode_rekening = val.no_rekening_pekerjaan_1;
    if (val.kode_sub_kegiatan !== val.no_rekening_pekerjaan_2) val.kode_sub_kegiatan = val.no_rekening_pekerjaan_2;
    if (val.kode_kegiatan !== val.no_rekening_pekerjaan_3) val.kode_kegiatan = val.no_rekening_pekerjaan_3;
    if (val.lokasi !== val.lokasi_pekerjaan) val.lokasi = val.lokasi_pekerjaan;
    if (val.nomor_kontrak !== val.nomor_spk) val.nomor_kontrak = val.nomor_spk;
    if (val.tanggal_kontrak !== val.tanggal_spk) val.tanggal_kontrak = val.tanggal_spk;
    if (val.direktur_perusahaan !== direktur) val.direktur_perusahaan = direktur;
    if (val.jabatan_direktur !== jabatanDir) val.jabatan_direktur = jabatanDir;
    if (val.kegiatan !== val.judul_kegiatan) val.kegiatan = val.judul_kegiatan;
    if (val.nama_kegiatan !== val.judul_kegiatan) val.nama_kegiatan = val.judul_kegiatan;
    if (val.nomor_bast1 !== val.nomor_bast) val.nomor_bast1 = val.nomor_bast;
    if (val.tanggal_bast1 !== val.tanggal_bast) val.tanggal_bast1 = val.tanggal_bast;

    localStorage.setItem(STORAGE_KEY, JSON.stringify(val));
  },
  { deep: true }
);

const formatRupiah = (val) => {
  const num = Number(val) || 0;
  return 'Rp. ' + new Intl.NumberFormat('id-ID').format(num) + ',-';
};

const formatDateLong = (dateStr) => {
  if (!dateStr) return '-';
  const d = new Date(dateStr);
  if (isNaN(d.getTime())) return dateStr;
  return d.toLocaleDateString('id-ID', {
    day: '2-digit',
    month: 'long',
    year: 'numeric'
  });
};

export const usePembayaranStore = () => {
  const resetForm = () => {
    Object.assign(docData, JSON.parse(JSON.stringify(defaultPembayaranData)));
    localStorage.removeItem(STORAGE_KEY);
  };

  return {
    docData,
    formData: docData,
    formatRupiah,
    formatDateLong,
    angkaKeTerbilang,
    resetForm
  };
};
