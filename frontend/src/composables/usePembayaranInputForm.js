/**
- Composable Logika Input & Edit Pembayaran (Terintegrasi DPA/RKA SIPD, Berita Acara & Kwitansi)
- SIPeKaK DPUPR Kabupaten Karimun
- Developer ID / Signature: Oultra29
 */
import { ref, onMounted } from "vue";
import { useRouter, useRoute } from "vue-router";
import api from "../services/api";
import { usePembayaranStore, angkaKeTerbilang } from "./usePembayaranStore";
import { parseDateToIsoPicker } from "../utils/kegiatanFormHelper";

export function usePembayaranInputForm() {
  const router = useRouter();
  const route = useRoute();
  const { formData, resetForm } = usePembayaranStore();

  const daftarKegiatan = ref([]);
  const daftarPembayaran = ref([]);
  const daftarSquad = ref([]);
  const daftarProgres = ref([]);
  const selectedKegiatanId = ref("");
  const loadingInit = ref(false);
  const saving = ref(false);

  const fetchInitialData = async () => {
    loadingInit.value = true;
    try {
      const [resKegiatan, resPembayaran, resSquad] = await Promise.all([
        api.get("/kegiatan"),
        api.get("/pembayaran").catch(() => ({ data: { data: [] } })),
        api.get("/squad").catch(() => ({ data: { data: [] } })),
        api.get("/progres").catch(() => ({ data: { data: [] } })),
      ]);

      daftarKegiatan.value = resKegiatan.data?.data || resKegiatan.data || [];
      daftarPembayaran.value =
        resPembayaran.data?.data || resPembayaran.data || [];
      daftarSquad.value = resSquad.data?.data || resSquad.data || [];
      daftarProgres.value = resProgres?.data?.data || resProgres?.data || [];

      const queryPembayaranId = route.query?.id ? String(route.query.id) : "";
      const queryKegiatanId = route.query?.kegiatan_id
        ? String(route.query.kegiatan_id)
        : "";

      if (queryPembayaranId || queryKegiatanId) {
        const targetPembayaran = daftarPembayaran.value.find(
          (b) =>
            (queryPembayaranId && String(b.id) === queryPembayaranId) ||
            (queryKegiatanId && String(b.kegiatan_id) === queryKegiatanId)
        );
        const targetKegId = targetPembayaran?.kegiatan_id || queryKegiatanId;
        const validKeg = daftarKegiatan.value.find(
          (k) => String(k.id) === String(targetKegId)
        );

        if (validKeg) {
          selectedKegiatanId.value = validKeg.id;
          handlePilihKegiatan();
        } else {
          selectedKegiatanId.value = "";
          resetForm();
        }
        return;
      }

      const storedKegId = selectedKegiatanId.value || formData.kegiatan_id;
      const validStoredKeg = storedKegId
        ? daftarKegiatan.value.find((k) => String(k.id) === String(storedKegId))
        : null;

      if (validStoredKeg) {
        selectedKegiatanId.value = validStoredKeg.id;
        handlePilihKegiatan();
      } else {
        selectedKegiatanId.value = "";
        resetForm();
      }
    } catch (err) {
      console.error("[Oultra29] Gagal memuat data referensi:", err);
    } finally {
      loadingInit.value = false;
    }
  };

  onMounted(fetchInitialData);

  // Developer ID: Oultra29 — Normalisasi semua field tanggal ke format YYYY-MM-DD
  const FORM_DATE_KEYS = [
    "tanggal_dppa",
    "tanggal_spk",
    "tanggal_kontrak",
    "tanggal_bakp",
    "tanggal_bapp",
    "tanggal_bast",
    "tanggal_bast1",
    "tanggal_bapv",
    "tanggal_ba_keterlambatan",
    "tanggal_rencana_selesai",
    "tanggal_selesai_aktual",
    "tanggal_bap",
    "tanggal_bend4",
    "tanggal_surat",
    "tanggal_nota_dinas",
    "tanggal_bast2",
    "tanggal_lhp",
    "tanggal_bayar",
  ];

  const normalizeDateRecord = (obj) => {
    if (!obj || typeof obj !== "object") return obj;
    for (const key of FORM_DATE_KEYS) {
      if (key in obj && obj[key]) {
        obj[key] = parseDateToIsoPicker(obj[key]);
      }
    }
    return obj;
  };

  const normalizeFormDatesInPlace = (target) => normalizeDateRecord(target);

  const applyKegiatanAndDpaToForm = (item) => {
    if (!item) return;
    const extra =
      item.extra_data && typeof item.extra_data === "object"
        ? item.extra_data
        : {};

    const kodeSubKegiatan =
      item.kode_sub_kegiatan || extra.kode_sub_kegiatan || "";
    const partsSub = String(kodeSubKegiatan).split(".").filter(Boolean);

    const kodeBidang =
      item.kode_bidang ||
      extra.kode_bidang ||
      (partsSub.length >= 2 ? partsSub.slice(0, 2).join(".") : "1.03");
    const namaBidang =
      item.nama_bidang ||
      extra.nama_bidang ||
      "DPUPR Kabupaten Karimun";
    const kodeProgram =
      item.kode_program ||
      extra.kode_program ||
      (partsSub.length >= 3 ? partsSub.slice(0, 3).join(".") : "");
    const namaProgram = item.nama_program || extra.nama_program || "";
    const kodeKegiatan =
      item.kode_kegiatan ||
      extra.kode_kegiatan ||
      (partsSub.length >= 5 ? partsSub.slice(0, 5).join(".") : "");
    const namaKegiatanDpa =
      item.judul_kegiatan ||
      item.nama_kegiatan_dpa ||
      extra.nama_kegiatan_dpa ||
      item.nama_kegiatan ||
      "";
    const namaSubKegiatan =
      item.nama_sub_kegiatan ||
      extra.nama_sub_kegiatan ||
      item.nama_kegiatan ||
      "";
    const subKegiatanLengkap =
      item.sub_kegiatan ||
      (kodeSubKegiatan && namaSubKegiatan
        ? `${kodeSubKegiatan} - ${namaSubKegiatan}`
        : namaSubKegiatan || kodeSubKegiatan || "");
    const namaPekerjaan =
      item.nama_pekerjaan ||
      item.pekerjaan ||
      extra.nama_pekerjaan ||
      item.uraian_rekening ||
      extra.uraian_rekening ||
      "";
    const lokasiPekerjaan =
      item.lokasi_pekerjaan ||
      item.lokasi ||
      extra.lokasi_pekerjaan ||
      extra.lokasi ||
      "";
    const kodeRekening = item.kode_rekening || extra.kode_rekening || "";
    const uraianRekening = item.uraian_rekening || extra.uraian_rekening || "";
    const nomorDpa =
      item.nomor_dpa || item.nomor_dppa || extra.nomor_dpa || "";
    const sumberDana = item.sumber_dana || extra.sumber_dana || "APBD";
    const paguAnggaran = Number(
      item.pagu_anggaran ?? extra.pagu_anggaran ?? 0
    );
    const nilaiKontrak =
      Number(item.nilai_addendum ?? item.nilai_kontrak ?? item.anggaran) || 0;
    const nomorSpk =
      item.nomor_spk ||
      item.nomor_kontrak ||
      extra.nomor_spk ||
      extra.nomor_kontrak ||
      "";

    formData.is_synced_sipd = Boolean(
    );
    formData.kode_bidang = kodeBidang;
    formData.nama_bidang = namaBidang;
    formData.kode_program = kodeProgram;
    formData.nama_program = namaProgram;
    formData.kode_kegiatan = kodeKegiatan;
    formData.nama_kegiatan_dpa = namaKegiatanDpa;
    formData.kode_sub_kegiatan = kodeSubKegiatan;
    formData.nama_sub_kegiatan = namaSubKegiatan;
    formData.kode_rekening = kodeRekening;
    formData.uraian_rekening = uraianRekening;
    formData.sumber_dana = sumberDana;
    formData.tahun_anggaran = item.tahun_anggaran || new Date().getFullYear();
    formData.pagu_anggaran = paguAnggaran;

    if (nomorDpa) {
      formData.nomor_dpa = nomorDpa;
      formData.nomor_dppa = nomorDpa;
    }
    if (kodeRekening) {
      formData.no_rekening_pekerjaan_1 = kodeRekening;
    }
    if (kodeSubKegiatan) {
      formData.no_rekening_pekerjaan_2 = kodeSubKegiatan;
    }
    if (kodeKegiatan) {
      formData.no_rekening_pekerjaan_3 = kodeKegiatan;
    }

    if (namaKegiatanDpa) {
      formData.judul_kegiatan = namaKegiatanDpa;
      formData.nama_kegiatan = namaKegiatanDpa;
    }
    if (subKegiatanLengkap) {
      formData.sub_kegiatan = subKegiatanLengkap;
    }
    if (namaPekerjaan) {
      formData.nama_pekerjaan = namaPekerjaan;
      formData.pekerjaan = namaPekerjaan;
    }
    if (lokasiPekerjaan) {
      formData.lokasi_pekerjaan = lokasiPekerjaan;
      formData.lokasi = lokasiPekerjaan;
    }
    if (nomorSpk) {
      formData.nomor_spk = nomorSpk;
      formData.nomor_kontrak = nomorSpk;
    }
    if (nilaiKontrak > 0) {
      formData.nilai_kontrak = nilaiKontrak;
      formData.terbilang_kontrak = angkaKeTerbilang(nilaiKontrak);
    }

    // Developer ID: Oultra29 — Selalu simpan tanggal SPK/Kontrak dalam format ISO YYYY-MM-DD untuk Date Picker
    if (item.tanggal_spk || item.tanggal_kontrak) {
      const isoTgl = parseDateToIsoPicker(item.tanggal_spk || item.tanggal_kontrak);
      formData.tanggal_spk = isoTgl;
      formData.tanggal_kontrak = isoTgl;
    }
    for (const key of Object.keys(formData)) {
      if (/^(tanggal_|tgl_)/i.test(key) && formData[key]) {
        formData[key] = parseDateToIsoPicker(formData[key]);
      }
    }

    const penyedia = item.nama_perusahaan || item.penyedia_jasa || "";
    if (penyedia && penyedia !== "-") {
      formData.nama_perusahaan = penyedia;
      formData.penyedia_jasa = penyedia;
    }
    if (item.nama_ppk || item.ppk_nama) {
      formData.nama_ppk = item.nama_ppk || item.ppk_nama;
      formData.nip_ppk = item.ppk_nip || formData.nip_ppk;
    }
    if (item.pptk || item.pptk_nama) {
      formData.nama_pptk = item.pptk || item.pptk_nama;
      formData.nip_pptk = item.pptk_nip || formData.nip_pptk;
    }
  };

  const handlePilihKegiatan = () => {
    if (!selectedKegiatanId.value) {
      resetForm();
      return;
    }

    const item = daftarKegiatan.value.find(
      (k) => String(k.id) === String(selectedKegiatanId.value)
    );
    if (!item) {
      selectedKegiatanId.value = "";
      resetForm();
      return;
    }

    // Reset state terlebih dahulu agar tidak tercampur sisa data paket sebelumnya
    resetForm();
    formData.kegiatan_id = item.id;

    const existing = daftarPembayaran.value.find(
      (b) =>
        b.kegiatan_id != null && String(b.kegiatan_id) === String(item.id)
    );

    if (existing) {
      formData.pembayaran_id = existing.id || null;
      const rawDetail = existing.detail_data || existing.dokumen_data || {};
      const detail =
        typeof rawDetail === "string" ? JSON.parse(rawDetail) : rawDetail;

      Object.assign(formData, detail, {
        pembayaran_id: existing.id || null,
        kegiatan_id: item.id,
        jumlah_pembayaran:
          Number(
            existing.jumlah_pembayaran ??
              existing.nilai_pembayaran ??
              detail.jumlah_pembayaran ??
              item.nilai_kontrak
          ) || 0,
        persentase:
          existing.persentase ?? detail.persentase ?? formData.persentase,
        nomor_bap: existing.nomor_bap || detail.nomor_bap || formData.nomor_bap,
        nomor_bakp:
          existing.nomor_bakp || detail.nomor_bakp || formData.nomor_bakp,
        nomor_bast:
          existing.nomor_bast || detail.nomor_bast || formData.nomor_bast,
      });
    } else {
      formData.pembayaran_id = null;
      const nominalKontrak =
        Number(item.nilai_addendum ?? item.nilai_kontrak ?? item.anggaran) || 0;
      formData.jumlah_pembayaran = nominalKontrak;
      formData.terbilang_pembayaran =
        nominalKontrak > 0 ? angkaKeTerbilang(nominalKontrak) : "";
    }

    applyKegiatanAndDpaToForm(item);
  };

  const syncNipByField = (namaField, nipField) => {
    const found = daftarSquad.value.find(
      (p) => p.nama_lengkap === formData[namaField]
    );
    formData[nipField] = found ? found.nip || "" : "";
  };

  const handlePilihPaKpa = () => syncNipByField("nama_pa_kpa", "nip_pa_kpa");
  const handlePilihPpk = () => syncNipByField("nama_ppk", "nip_ppk");
  const handlePilihPptk = () => syncNipByField("nama_pptk", "nip_pptk");
  const handlePilihBendahara = () =>
    syncNipByField("nama_bendahara", "nip_bendahara");
  const handlePilihPpkKeuangan = () => syncNipByField("nama_ppk_keuangan", "nip_ppk_keuangan");

  const tarikProgresTerbaru = () => {
    if (!formData.kegiatan_id) return;
    const progresPaket = daftarProgres.value
      .filter((p) => String(p.kegiatan_id) === String(formData.kegiatan_id))
      .sort((a, b) => Number(b.minggu_ke || 0) - Number(a.minggu_ke || 0))[0];

    if (!progresPaket) {
      alert("Belum ada laporan progres lapangan yang tercatat untuk paket pekerjaan ini.");
      return;
    }

    const kontrak = Number(formData.nilai_kontrak) || 0;
    const persenFisik = Number(progresPaket.realisasi_fisik || 0);
    formData.persentase = persenFisik;
    if (progresPaket.minggu_ke) {
      formData.minggu_ke = String(progresPaket.minggu_ke);
    }
    if (kontrak > 0 && persenFisik > 0) {
      const hasil = Math.round((kontrak * persenFisik) / 100);
      formData.jumlah_pembayaran = hasil;
      formData.terbilang_pembayaran = angkaKeTerbilang(hasil);
    }
  };

  const hitungDariPersen = () => {
    const kontrak = Number(formData.nilai_kontrak) || 0;
    const persen = Number(formData.persentase) || 0;
    if (kontrak <= 0 || persen <= 0) {
      alert(
        "Pastikan Nilai Kontrak dan Persentase (%) sudah terisi lebih dari 0."
      );
      return;
    }
    const hasil = Math.round((kontrak * persen) / 100);
    formData.jumlah_pembayaran = hasil;
    formData.terbilang_pembayaran = angkaKeTerbilang(hasil);
  };

  const handleSimpan = async () => {
    if (!formData.kegiatan_id) {
      alert("Pilih Judul Pekerjaan dari daftar paket kegiatan terlebih dahulu!");
      return;
    }
    if (!formData.nama_pekerjaan) {
      alert("Judul / Nama Pekerjaan wajib diisi!");
      return;
    }

    if (!formData.terbilang_kontrak && formData.nilai_kontrak !== "") {
      formData.terbilang_kontrak = angkaKeTerbilang(formData.nilai_kontrak);
    }
    if (!formData.terbilang_pembayaran && formData.jumlah_pembayaran !== "") {
      formData.terbilang_pembayaran = angkaKeTerbilang(
        formData.jumlah_pembayaran
      );
    }

    saving.value = true;
    try {
      const snapshot = JSON.parse(JSON.stringify(formData));
      const payload = {
        ...snapshot,
        developer_id: "Oultra29",
        kegiatan_id: Number(formData.kegiatan_id),
        pekerjaan: formData.nama_pekerjaan,
        nilai_kontrak: Number(formData.nilai_kontrak) || 0,
        jumlah_pembayaran: Number(formData.jumlah_pembayaran) || 0,
        persentase: Number(formData.persentase) || 0,
        detail_data: snapshot,
        dokumen_data: snapshot,
      };

      const res = formData.pembayaran_id
        ? await api.put(`/pembayaran/${formData.pembayaran_id}`, payload)
        : await api.post("/pembayaran", payload);

      const savedData = res.data?.data || res.data;
      if (savedData?.id) {
        formData.pembayaran_id = savedData.id;
      }

      alert(
        "Data pembayaran berhasil disimpan dan disinkronkan ke Berita Acara & Kwitansi!"
      );
      router.push("/pembayaran");
    } catch (err) {
      console.error("[Oultra29] Gagal menyimpan data pembayaran:", err);
      alert(
        "Gagal menyimpan ke database: " +
          (err.response?.data?.message || err.message)
      );
    } finally {
      saving.value = false;
    }
  };

  const handlePrint = () => {
    window.print();
  };

  const handleKembali = () => {
    router.push("/pembayaran");
  };

  const handleReset = () => {
    if (
      confirm(
        "Apakah Anda yakin ingin mereset seluruh isian form ke data awal?"
      )
    ) {
      selectedKegiatanId.value = "";
      resetForm();
    }
  };

  return {
    formData,
    daftarKegiatan,
    daftarPembayaran,
    daftarSquad,
    daftarProgres,
    selectedKegiatanId,
    loadingInit,
    saving,
    handlePilihKegiatan,
    handlePilihPaKpa,
    handlePilihPpk,
    handlePilihPptk,
    handlePilihBendahara,
    handlePilihPpkKeuangan,
    tarikProgresTerbaru,
    hitungDariPersen,
    handleSimpan,
    handlePrint,
    handleKembali,
    handleReset,
  };
}




