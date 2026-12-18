/**
 * Helper Kalkulasi, Potong Volume & Normalisasi Tanggal Form Berita Acara
 * SIPeKaK DPUPR Kabupaten Karimun
 * Developer ID / Signature: Oultra29
 */
import { formatDecimalId, parseDecimalId } from "../../utils/formatAngkaId"; // [Oultra29]
// [Oultra29] Helper tanggal lokal berita acara
const parseDateToIsoPicker = (val) => {
  if (!val) return "";
  const str = String(val).trim();
  if (/^\d{4}-\d{2}-\d{2}$/.test(str)) return str;
  const d = new Date(str);
  if (Number.isNaN(d.getTime())) return "";
  return d.toISOString().slice(0, 10);
};

export const OPSI_PPH_BERITA_ACARA = [
  { label: "PPh Pasal 21", tarif: 5 },
  { label: "PPh Pasal 22 (Belanja Barang)", tarif: 1.5 },
  { label: "PPh Pasal 23 (Jasa / Sewa / Konsultansi)", tarif: 2 },
  { label: "PPh Pasal 4 Ayat (2) - Jasa Konstruksi (Kecil)", tarif: 1.75 },
  { label: "PPh Pasal 4 Ayat (2) - Jasa Konstruksi (Menengah/Besar)", tarif: 2.65 },
  { label: "PPh Pasal 4 Ayat (2) - Konsultansi Konstruksi", tarif: 3.5 },
];

export const BA_DATE_FIELDS = [
  "tanggal_bakp",
  "tanggal_bast",
  "tanggal_ba_keterlambatan",
  "tanggal_bapv",
  "tanggal_bap",
  "tanggal_bend4",
  "tanggal_nota_dinas",
  "tanggal_bast2",
  "tanggal_lhp",
];

export const hitungHariTerlambatOultra29 = (formData) => {
  if (!formData) return;
  const tglRencana = formData.tanggal_rencana_selesai;
  const tglAktual = formData.tanggal_selesai_aktual;
  if (!tglRencana || !tglAktual) return;
  const d1 = new Date(tglRencana);
  const d2 = new Date(tglAktual);
  if (Number.isNaN(d1.getTime()) || Number.isNaN(d2.getTime())) return;
  const selisihMs = d2.getTime() - d1.getTime();
  const selisihHari = Math.max(0, Math.ceil(selisihMs / (1000 * 60 * 60 * 24)));
  formData.hari_terlambat = selisihHari;
};

export const terapkanPotonganKePembayaranOultra29 = (formData) => {
  if (!formData) return;
  const kontrak = Number(formData.nilai_kontrak) || 0;
  const potongan = Number(formData.nilai_potong_volume) || 0;
  if (kontrak > 0 && potongan > 0) {
    formData.jumlah_pembayaran = Math.max(0, Number((kontrak - potongan).toFixed(2)));
  }
};

export const normalisasiTanggalBeritaAcaraOultra29 = (formData) => {
  const fd = formData;
  if (!fd) return;
  for (const field of BA_DATE_FIELDS) {
    if (fd[field]) {
      const iso = parseDateToIsoPicker(fd[field]);
      if (iso) fd[field] = iso;
    }
  }
};

export { formatDecimalId, parseDecimalId };
