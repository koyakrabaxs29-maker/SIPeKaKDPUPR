/**
 * Shared Store Pembayaran & Berita Acara - SIPeKaK DPUPR
 * Developer ID / Signature: Oultra29
 */

import { reactive, watch } from 'vue';
import { parseDateToIsoPicker } from '../utils/kegiatanFormHelper';

const STORAGE_KEY = 'epayment_sda_form_data';

const STORE_DATE_KEYS = [
  'tanggal_dppa',
  'tanggal_spk',
  'tanggal_bakp',
  'tanggal_bapp',
  'tanggal_bast',
  'tanggal_bast1',
  'tanggal_bapv',
  'tanggal_ba_keterlambatan',
  'tanggal_rencana_selesai',
  'tanggal_selesai_aktual',
  'tanggal_bap',
  'tanggal_bend4',
  'tanggal_surat',
  'tanggal_nota_dinas',
  'tanggal_bast2',
  'tanggal_lhp',
];

const normalizeStoreDates = (obj) => {
  if (!obj || typeof obj !== 'object') return {};
  const copy = { ...obj };
  for (const key of STORE_DATE_KEYS) {
    if (key in copy) {
      copy[key] = copy[key] ? parseDateToIsoPicker(copy[key]) : '';
    }
  }
  return copy;
};

const defaultFormData = normalizeStoreDates({
  // Data BAP & Umum
  nomor_bap: '610/BA-PBYRN/DISPU-PR/SDA-PBPT/SPK/APBD/19/V/2026',
  hari_bap: 'Selasa',
  tanggal_terbilang: 'Dua Puluh Enam',
  bulan_terbilang: 'Mei',
  tahun_terbilang: 'Dua Ribu Dua Puluh Enam',

  // Pihak Pertama (PPK)
  nama_ppk: 'MOHAMAD ALMANSA FITRA, S.T., M.M.',
  nip_ppk: '197211072006041011',
  jabatan_ppk: 'Pejabat Pembuat Komitmen Sub Kegiatan Peningkatan Bangunan Perkuatan Tebing',
  kedudukan_ppk: 'Tanjung Balai Karimun',

  // Pihak Kedua (Penyedia Jasa)
  nama_direktur: 'SURYANI',
  nama_perusahaan: 'CV. ALVA SEMBILAN',
  kedudukan_penyedia: 'Kabupaten Karimun',
  npwp: '99.334.719.4-214.000',
  alamat_penyedia: 'Jl. Abdul Rahman RT.003 RW.002 Desa/Kelurahan Kampung Bugis Kec. Tanjung Pinang Kota, Kota Tanjung Pinang',
  nama_bank: 'PT Bank Riau Kepri Syariah BRKS Tanjung Pinang',
  nomor_rekening: '1-030-807.795',

  // Data Kontrak & DPPA
  nomor_dppa: 'DPAA 1/1.03.0.00.0.00.01.0000/001/2026',
  tanggal_dppa: '2026-01-07',
  nomor_spk: '610/DISPU-PR/SDA-PBPT/SPK/19/VII/2024',
  tanggal_spk: '2024-07-10',
  nilai_kontrak: 177084800,
  terbilang_kontrak: 'Seratus Tujuh Puluh Tujuh Juta Delapan Puluh Empat Ribu Delapan Ratus Rupiah',
  nama_pekerjaan: 'Belanja Pembangunan Perkuatan Tebing Pondok Pesantren An-Nurul Ilmi Sei Bati Kecamatan Tebing',

  // Dokumen Referensi
  nomor_bapp: '610/BA-KP/DISPU-PR/SDA-PBPT/SPK/APBD/19/X/2024',
  tanggal_bapp: '2024-10-03',
  nomor_bast1: '610/BA-ST1/DISPU-PR/SDA-PBPT/SPK/APBD/19/X/2024',
  tanggal_bast1: '2024-10-04',
  nomor_bapv: '610/BA-PV/RTTA-KKB/KU-19/PSDA/DPU-PR/2024',
  tanggal_bapv: '2024-10-04',
  nomor_bast2: '19/BA-STR2/DISPU-PR/SDA-PBPT/SPK/19/IV/2025',
  tanggal_bast2: '2025-04-10',
  nomor_lhp: 'R/700.1.2.1/150/ITDA/2025',
  tanggal_lhp: '2025-07-07',

  // Pembayaran
  jumlah_pembayaran: 177084800,
  terbilang_pembayaran: 'Seratus Tujuh Puluh Tujuh Juta Delapan Puluh Empat Ribu Delapan Ratus Rupiah'
});

const loadInitialData = () => {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (!saved) return { ...defaultFormData };
    const parsed = JSON.parse(saved);
    return normalizeStoreDates({ ...defaultFormData, ...parsed });
  } catch {
    return { ...defaultFormData };
  }
};

const state = reactive({
  formData: loadInitialData()
});

watch(
  () => state.formData,
  (newVal) => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(normalizeStoreDates(newVal)));
    } catch {
      // Abaikan error penyimpanan localStorage
    }
  },
  { deep: true }
);

export const usePembayaranStore = () => {
  const resetForm = () => {
    Object.assign(state.formData, { ...defaultFormData });
    localStorage.removeItem(STORAGE_KEY);
  };

  return {
    formData: state.formData,
    resetForm
  };
};
