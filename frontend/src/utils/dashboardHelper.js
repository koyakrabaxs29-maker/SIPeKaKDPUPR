/**
- Helper Agregasi & Pemformatan Data Dashboard Beranda
- SIPeKaK DPUPR - Dinas Pekerjaan Umum dan Penataan Ruang Kabupaten Karimun
- Developer ID / Signature: Oultra29
 */
import {
  cleanJudulPaket,
  getKodeRek,
  getKodeKeg,
  getNamaKeg,
  getKodeSub,
  getNamaSub,
  getJudulPekerjaan,
  getPaguAktifDpa,
  getNilaiKontrak,
} from "./kegiatanListHelper";

export const extractApiArray = (settledResult) => {
  if (settledResult?.status !== "fulfilled") return [];
  const data = settledResult.value?.data;
  if (Array.isArray(data?.data)) return data.data;
  if (Array.isArray(data)) return data;
  return [];
};

export const getSerapanKeuanganItem = (item) => {
  const raw =
    item?.anggaran_terserap ??
    item?.realisasi_anggaran ??
    item?.jumlah_pembayaran ??
    item?.nilai_bayar ??
    item?.nominal ??
    0;
  const num = Number(raw);
  return Number.isFinite(num) && num > 0 ? num : 0;
};

export const getPaguKeuanganItem = (item) => {
  const paguDpa = getPaguAktifDpa(item);
  if (paguDpa > 0) return paguDpa;
  const raw =
    item?.anggaran_total ??
    item?.pagu_anggaran ??
    item?.nilai_kontrak ??
    item?.anggaran ??
    0;
  const num = Number(raw);
  return Number.isFinite(num) && num > 0 ? num : 0;
};

export const formatKategori = (kategori) => {
  if (!kategori) return "";
  const mapKategori = {
    perencanaan: "Perencanaan",
    pengawasan: "Pengawasan",
    konstruksi: "Konstruksi",
  };
  const key = String(kategori).trim().toLowerCase();
  return mapKategori[key] || key.charAt(0).toUpperCase() + key.slice(1);
};

export const formatRupiahDashboard = (val) => {
  if (!val) return "Rp 0";
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(val);
};

export const getStatusBadgeClass = (status) => {
  const s = String(status || "").toLowerCase();
  if (
    s.includes("selesai") ||
    s.includes("lunas") ||
    s.includes("konstruksi")
  ) {
    return "bg-transparent border-blue-200 text-slate-900";
  }
  if (s.includes("pengawasan") || s.includes("berjalan")) {
    return "bg-transparent border-sky-200 text-sky-800";
  }
  return "bg-transparent border-amber-200 text-amber-800";
};

export const computeDashboardData = (
  rawKegiatan = [],
  dataPembayaran = [],
) => {
  const dataKegiatan = Array.isArray(rawKegiatan) ? rawKegiatan : [];
  const pembayaranList = Array.isArray(dataPembayaran) ? dataPembayaran : [];

  const totalPagu = dataKegiatan.reduce(
    (sum, item) => sum + getPaguKeuanganItem(item),
    0,
  );

  const totalRealisasiKeuanganRp = pembayaranList.reduce(
    (sum, item) => sum + getSerapanKeuanganItem(item),
    0,
  );

  const progresKeuanganAvg =
    totalPagu > 0
      ? ((totalRealisasiKeuanganRp / totalPagu) * 100).toFixed(1)
      : "0.0";

  const recentActivities = dataKegiatan.map((keg) => {
    const judulBersih = getJudulPekerjaan(keg);
    const kegNama = cleanJudulPaket(judulBersih).toLowerCase();

    const matchedPembayaran = pembayaranList.filter(
      (b) =>
        (b.kegiatan_id != null &&
          keg.id != null &&
          String(b.kegiatan_id) === String(keg.id)) ||
        (kegNama &&
          cleanJudulPaket(b.pekerjaan || b.nama_kegiatan || "")
            .toLowerCase() === kegNama),
    );

    const nilaiBayarItem = matchedPembayaran.reduce(
      (sum, b) => sum + getSerapanKeuanganItem(b),
      0,
    );
    const latestPemb =
      matchedPembayaran.length > 0
        ? matchedPembayaran[matchedPembayaran.length - 1]
        : null;

    const paguItem = getPaguKeuanganItem(keg);
    const nilaiKontrakItem = getNilaiKontrak(keg);
    const statusKategori = formatKategori(keg.kategori);
    const kodeKeg = getKodeKeg(keg);
    const namaKeg = getNamaKeg(keg);
    const kodeSub = getKodeSub(keg);
    const namaSub = getNamaSub(keg);

    return {
      ...keg,
      id: keg.id,
      kode_rekening: getKodeRek(keg),
      kode_kegiatan: kodeKeg,
      nama_kegiatan: namaKeg,
      kegiatan: namaKeg,
      kode_sub_kegiatan: kodeSub,
      nama_sub_kegiatan: namaSub,
      sub_kegiatan: namaSub,
      pekerjaan: judulBersih,
      pagu_anggaran: paguItem,
      nilai_kontrak: nilaiKontrakItem,
      anggaran: paguItem,
      keuangan:
        paguItem > 0
          ? ((nilaiBayarItem / paguItem) * 100).toFixed(1)
          : "0.0",
      status:
        latestPemb?.status ||
        statusKategori ||
        keg.status ||
        "Perencanaan",
    };
  });

  return {
    summary: {
      totalKegiatan: dataKegiatan.length,
      totalAnggaran: totalPagu,
      totalRealisasiKeuanganRp,
      progresKeuanganAvg,
    },
    recentActivities,
  };
};