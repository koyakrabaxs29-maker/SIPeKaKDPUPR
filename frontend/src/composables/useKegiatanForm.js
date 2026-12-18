/**
 * Composable Manajemen Form Input & Edit Kegiatan SDA
 * SIPeKaK Bidang SDA - Dinas Pekerjaan Umum dan Penataan Ruang Kabupaten Karimun
 * Developer ID / Signature: Oultra29
 */
import { ref, computed, onMounted } from "vue";
import { useRouter, useRoute } from "vue-router";
import api from "../services/api";
import {
  cleanJudulPaket,
  parseNominalInput,
  normalizeKategoriOption,
  hitungTanggalSelesai,
  normalizeDatePickerValue,
  createInitialKegiatanForm,
  mapDetailToKegiatanForm,
} from "../utils/kegiatanFormHelper";

export function useKegiatanForm() {
  const router = useRouter();
  const route = useRoute();

  const saving = ref(false);
  const errorMessage = ref("");
  const squadList = ref([]);
  const form = ref(createInitialKegiatanForm());

  const isEdit = computed(() => !!route.params.id);

  const tanggalSelesai = computed(() =>
    hitungTanggalSelesai(form.value.tanggal_spk, form.value.jangka_waktu),
  );

  const fetchSquadList = async () => {
    try {
      const res = await api.get("/squad");
      const payload = res.data?.data ?? res.data;
      if (Array.isArray(payload)) {
        squadList.value = payload;
      }
    } catch (err) {
      console.error("[Oultra29] Gagal memuat daftar SDA Squad:", err);
    }
  };

  const loadEditData = async () => {
    try {
      const res = await api.get(`/kegiatan/${route.params.id}`);
      const detail = res.data?.data ?? res.data;
      if (detail && typeof detail === "object") {
        form.value = mapDetailToKegiatanForm(detail);
      } else {
        errorMessage.value =
          res.data?.message || "Gagal memuat data kegiatan untuk diedit.";
      }
    } catch (err) {
      console.error("[Oultra29] Fetch Kegiatan Detail Error:", err);
      errorMessage.value =
        err.response?.data?.message || "Terjadi kesalahan koneksi ke server.";
    }
  };

  const applyCreateQueryParams = () => {
    if (isEdit.value) return;

    const queryJudul = cleanJudulPaket(
      route.query.judul_pekerjaan || route.query.nama_pekerjaan || "",
    );
    const queryKegiatan = String(
      route.query.nama_kegiatan || route.query.sub_kegiatan || "",
    ).trim();
    const queryPagu = parseNominalInput(
      route.query.pagu ?? route.query.pagu_anggaran ?? 0,
    );
    const queryKategori = route.query.kategori
      ? normalizeKategoriOption(route.query.kategori)
      : "";

    if (queryJudul) form.value.nama_pekerjaan = queryJudul;
    if (queryKegiatan) form.value.nama_kegiatan = queryKegiatan;
    if (queryPagu > 0) form.value.pagu_anggaran = queryPagu;
    if (queryKategori) form.value.kategori = queryKategori;
  };

  onMounted(async () => {
    await fetchSquadList();
    applyCreateQueryParams();
    if (isEdit.value) {
      await loadEditData();
    }
  });

  const handleSubmit = async () => {
    try {
      saving.value = true;
      errorMessage.value = "";

      const selectedPpk = squadList.value.find(
        (p) => p.nama_lengkap === form.value.nama_ppk,
      );
      const selectedPptk = squadList.value.find(
        (p) => p.nama_lengkap === form.value.pptk,
      );
      const nominalKontrak = parseNominalInput(form.value.nilai_kontrak);
      const nominalPagu = parseNominalInput(form.value.pagu_anggaran);
      const judulClean = cleanJudulPaket(form.value.nama_pekerjaan);
      const kegiatanLabel = String(
        form.value.nama_kegiatan || form.value.sub_kegiatan || "",
      ).trim();

      const payload = {
        ...form.value,
        nama_kegiatan: kegiatanLabel,
        sub_kegiatan: form.value.sub_kegiatan || kegiatanLabel,
        nama_sub_kegiatan: form.value.nama_sub_kegiatan || kegiatanLabel,
        nama_pekerjaan: judulClean,
        pekerjaan: judulClean,
        pagu_anggaran: nominalPagu,
        nilai_kontrak: nominalKontrak,
        jangka_waktu: Number(form.value.jangka_waktu) || 0,
        waktu_pelaksanaan: form.value.jangka_waktu
          ? `${form.value.jangka_waktu} Hari Kalender`
          : "",
        tanggal_spk: normalizeDatePickerValue(form.value.tanggal_spk) || null,
        tanggal_kontrak: normalizeDatePickerValue(form.value.tanggal_spk) || null,
        tanggal_selesai: normalizeDatePickerValue(tanggalSelesai.value) || null,
        tanggal_selesai_kontrak: normalizeDatePickerValue(tanggalSelesai.value) || null,
        ppk_nama: form.value.nama_ppk || "",
        ppk_nip: selectedPpk?.nip || "",
        pptk_nama: form.value.pptk || "",
        pptk_nip: selectedPptk?.nip || "",
      };

      const res = isEdit.value
        ? await api.put(`/kegiatan/${route.params.id}`, payload)
        : await api.post("/kegiatan", payload);

      const result = res.data;
      if (result?.success !== false) {
        const targetTab = String(form.value.kategori || "").toLowerCase();
        if (targetTab === "pengawasan") router.push("/kegiatan/pengawasan");
        else if (targetTab === "konstruksi") router.push("/kegiatan/konstruksi");
        else router.push("/kegiatan");
      } else {
        errorMessage.value = result?.message || "Gagal menyimpan kegiatan.";
      }
    } catch (err) {
      console.error("[Oultra29] Save Kegiatan Error:", err);
      errorMessage.value =
        err.response?.data?.message || "Terjadi kesalahan koneksi ke server.";
    } finally {
      saving.value = false;
    }
  };

  return {
    router,
    saving,
    errorMessage,
    isEdit,
    form,
    tanggalSelesai,
    handleSubmit,
  };
}