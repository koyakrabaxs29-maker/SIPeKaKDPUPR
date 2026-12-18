/**
 * Helper Unpack Record Pembayaran & Unduh/Cetak Dokumen Panel
 * SIPeKaK DPUPR Kabupaten Karimun
 * Developer ID / Signature: Oultra29
 */

export const parseJsonSafeOultra29 = (val) => {
  if (!val) return {};
  if (typeof val === "object") return val;
  try {
    return JSON.parse(val);
  } catch {
    return {};
  }
};

// Bongkar dan satukan seluruh data dari pembayaran, detail_data, dokumen_data, kegiatan & SIPD DPA
export const unpackPembayaranRecordOultra29 = (item) => {
  if (!item || typeof item !== "object") return {};

  const detail = parseJsonSafe(item.detail_data);
  const dokumen = parseJsonSafe(item.dokumen_data);
  const keg =
    item.kegiatan && typeof item.kegiatan === "object" ? item.kegiatan : {};
  const kegExtra = parseJsonSafe(keg.extra_data);
  const dpa =
    {};

  const gabungan = {
    ...dpa,
    ...kegExtra,
    ...keg,
    ...dokumen,
    ...detail,
    ...item,
  };

  gabungan.nama_pekerjaan =
    gabungan.nama_pekerjaan ||
    gabungan.pekerjaan ||
    keg.nama_pekerjaan ||
    keg.pekerjaan ||
    "";
  gabungan.pekerjaan = gabungan.nama_pekerjaan;

  gabungan.judul_kegiatan =
    gabungan.judul_kegiatan ||
    gabungan.nama_kegiatan_dpa ||
    keg.nama_kegiatan ||
    "";
  gabungan.kegiatan = gabungan.judul_kegiatan;
  gabungan.nama_kegiatan = gabungan.judul_kegiatan;

  gabungan.sub_kegiatan =
    gabungan.sub_kegiatan ||
    (gabungan.kode_sub_kegiatan && gabungan.nama_sub_kegiatan
      ? `${gabungan.kode_sub_kegiatan} - ${gabungan.nama_sub_kegiatan}`
      : gabungan.nama_sub_kegiatan || "");

  gabungan.lokasi_pekerjaan =
    gabungan.lokasi_pekerjaan || gabungan.lokasi || keg.lokasi || "";
  gabungan.lokasi = gabungan.lokasi_pekerjaan;

  gabungan.nomor_spk =
    gabungan.nomor_spk || gabungan.nomor_kontrak || keg.nomor_kontrak || "";
  gabungan.nomor_kontrak = gabungan.nomor_spk;

  gabungan.tanggal_spk =
    gabungan.tanggal_spk ||
    gabungan.tanggal_kontrak ||
    keg.tanggal_kontrak ||
    "";
  gabungan.tanggal_kontrak = gabungan.tanggal_spk;

  gabungan.nama_perusahaan =
    gabungan.nama_perusahaan ||
    gabungan.penyedia_jasa ||
    keg.nama_perusahaan ||
    "";
  gabungan.penyedia_jasa = gabungan.nama_perusahaan;

  gabungan.nama_direktur =
    gabungan.nama_direktur || gabungan.direktur_perusahaan || "";
  gabungan.direktur_perusahaan = gabungan.nama_direktur;

  gabungan.nilai_kontrak =
    Number(
      gabungan.nilai_kontrak ??
        gabungan.harga_borongan ??
        keg.nilai_kontrak ??
        0
    ) || 0;
  gabungan.harga_borongan = gabungan.nilai_kontrak;

  gabungan.jumlah_pembayaran =
    Number(
      gabungan.jumlah_pembayaran ??
        gabungan.nilai_pembayaran ??
        gabungan.nilai_kontrak ??
        0
    ) || 0;

  gabungan.nama_ppk = gabungan.nama_ppk || gabungan.ppk_nama || "";
  gabungan.ppk_nama = gabungan.nama_ppk;
  gabungan.nip_ppk = gabungan.nip_ppk || gabungan.ppk_nip || "";
  gabungan.ppk_nip = gabungan.nip_ppk;

  gabungan.nama_pptk = gabungan.nama_pptk || gabungan.pptk_nama || "";
  gabungan.pptk_nama = gabungan.nama_pptk;
  gabungan.nip_pptk = gabungan.nip_pptk || gabungan.pptk_nip || "";
  gabungan.pptk_nip = gabungan.nip_pptk;

  gabungan.nama_pa_kpa = gabungan.nama_pa_kpa || gabungan.pa_kpa_nama || gabungan.nama_kpa || "";
  gabungan.nip_pa_kpa = gabungan.nip_pa_kpa || gabungan.pa_kpa_nip || gabungan.nip_kpa || "";

  gabungan.nama_bendahara = gabungan.nama_bendahara || gabungan.bendahara_nama || "";
  gabungan.nip_bendahara = gabungan.nip_bendahara || gabungan.bendahara_nip || "";

  gabungan.nama_ppk_keuangan = gabungan.nama_ppk_keuangan || gabungan.ppk_keuangan_nama || "";
  gabungan.nip_ppk_keuangan = gabungan.nip_ppk_keuangan || gabungan.ppk_keuangan_nip || "";

  gabungan.kode_bidang = gabungan.kode_bidang || "1 . 03 . 02";
  gabungan.kode_rekening = gabungan.kode_rekening || gabungan.no_rekening_pekerjaan_1 || "";
  gabungan.persentase_retensi = Number(gabungan.persentase_retensi ?? gabungan.retensi_persen ?? 0) || 0; // [Oultra29]
  gabungan.nomor_dppa = gabungan.nomor_dppa || gabungan.nomor_dpa || "";
  gabungan.nomor_dpa = gabungan.nomor_dppa;

  gabungan.terbilang_kontrak =
    gabungan.terbilang_kontrak ||
    (gabungan.nilai_kontrak > 0 ? angkaKeTerbilang(gabungan.nilai_kontrak) : "");
  gabungan.terbilang_pembayaran =
    gabungan.terbilang_pembayaran ||
    (gabungan.jumlah_pembayaran > 0 ? angkaKeTerbilang(gabungan.jumlah_pembayaran) : "");

  return gabungan;
};

export const getNamaPekerjaanOultra29 = (item) => {
  if (!item) return "-";
  const unpacked = unpackPembayaranRecord(item);
  return (
    unpacked.nama_pekerjaan ||
    unpacked.pekerjaan ||
    unpacked.judul_kegiatan ||
    "Paket Pekerjaan Tanpa Judul"
  );
};

export const downloadDokumenHtmlOultra29 = async ({ templateWrapperRef, activeDoc, activePreviewRecord, downloading }) => {
  if (!templateWrapperRef.value) return;
  downloading.value = true;
  try {
    const judulDok =
      props.activeDoc?.title || props.activeDoc?.name || "Dokumen-Pembayaran";
    const kontenHtml = templateWrapperRef.value.innerHTML;
    const styleTags = Array.from(
      document.querySelectorAll('style, link[rel="stylesheet"]')
    )
      .map((el) => el.outerHTML)
      .join("\n");

    const htmlDoc = `<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="UTF-8" />
  <title>${judulDok} - SIPeKaK DPUPR Karimun</title>
  ${styleTags}
  <style>
    @page { size: 8.5in 13in portrait; margin: 15mm 18mm; }
    body { background: #ffffff; color: #000000; margin: 0; padding: 15mm 18mm; }
    @media print { body { padding: 0; } }
  </style>
</head>
<body data-developer-id="Oultra29">
  ${kontenHtml}
</body>
</html>`;

    const blob = new Blob([htmlDoc], { type: "text/html;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${judulDok.toLowerCase().replace(/[^a-z0-9]+/gi, "-")}-8.5x13.html`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  } finally {
    downloading.value = false;
  }
};

export const printDokumenFolioOultra29 = (activeDoc) => {
  console.log(
    '[Oultra29] Mencetak dokumen 8.5" x 13" Portrait:',
    props.activeDoc?.title || props.activeDoc?.name
  );
  window.print();
};
