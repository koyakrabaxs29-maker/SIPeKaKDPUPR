import { ref, reactive, computed, watch } from "vue";
import { useRouter, useRoute } from "vue-router";
import { resolveSotkId, SOTK_LIST as SOTK_OPTIONS } from "../utils/sotkHelper.js"; // [Oultra29]
import { getOultraGpsCoords } from "../utils/oultraGeo.js"; // [Oultra29]

export function useSdaSquadForm() {
  const router = useRouter();
  const route = useRoute();

  const squadId = computed(() => route.params.id || null);
  const isEditMode = computed(() => Boolean(squadId.value));

  const loadingData = ref(false);
  const submitting = ref(false);
  const errorMessage = ref("");
  const showPassword = ref(false);
  const successMessage = ref("");

  const currentUser = computed(() => {
    try {
      const raw = localStorage.getItem("user");
      if (!raw) return {};
      const parsed = JSON.parse(raw);
      return parsed?.user || parsed?.data || parsed || {};
    } catch {
      return {};
    }
  });

  const actorRoleKey = computed(() => {
    const rawRole = String(
      currentUser.value?.role || currentUser.value?.role_key || "",
    ).toUpperCase();
    if (rawRole === "SUPER_ADMIN") return "SUPER_ADMIN";
    if (rawRole === "PA") return "PA";

    const text = String(
      currentUser.value?.jabatan ||
        currentUser.value?.jabatan_kegiatan ||
        currentUser.value?.jabatan_struktural ||
        currentUser.value?.nama_lengkap ||
        "",
    ).toLowerCase();

    if (rawRole.includes("SUPER") || text.includes("oultra") || text.includes("threat hunter")) {
      return "SUPER_ADMIN";
    }
    if (/pengguna\s*anggaran|\bpa\b|kepala\s*dinas/.test(text)) {
      return "PA";
    }
    return rawRole || "ADMIN_BIDANG";
  });

  const isSuperAdmin = computed(() => actorRoleKey.value === "SUPER_ADMIN");
  const isPaActor = computed(() => actorRoleKey.value === "PA");
  const actorSotkId = computed(() => resolveSotkId(currentUser.value) || 1);

  const form = reactive({
    nama_lengkap: "",
    nip: "",
    role_key: "PPK_KEUANGAN",
    sotk_id: "",
    jabatan_struktural: "",
    jabatan_kegiatan: "",
    password: "",
    status_aktif: true,
  });

  const roleChoices = computed(() => {
    if (isPaActor.value || isSuperAdmin.value) {
      const paChoices = [
        {
          key: "PPK_KEUANGAN",
          label: "Pejabat Penatausahaan Keuangan (PPK-SKPD)",
          defaultJabatan: "Pejabat Penatausahaan Keuangan Dinas Pekerjaan Umum dan Penataan Ruang",
          defaultStruktural: "Sekretaris Dinas PUPR",
        },
        {
          key: "ADMIN_SEKRETARIAT",
          label: "Admin Sekretariat (Kasubag Umum & Keuangan)",
          defaultJabatan: "Admin Sekretariat",
          defaultStruktural: "Kasubag Umum dan Kepegawaian",
        },
        {
          key: "ADMIN_STAF_KEUANGAN",
          label: "Admin Staf Keuangan",
          defaultJabatan: "Admin Staf Keuangan",
          defaultStruktural: "Bendahara / Staf Keuangan",
        },
      ];
      if (isSuperAdmin.value) {
        paChoices.splice(1, 0, {
          key: "ADMIN_BIDANG",
          label: "Admin Bidang",
          defaultJabatan: "Admin Bidang",
          defaultStruktural: "Kepala Bidang / Admin Bidang",
        });
      }
      return paChoices;
    }
    return [
      {
        key: "PA",
        label: "Kepala Dinas / Pengguna Anggaran (PA)",
        defaultJabatan: "Pengguna Anggaran (PA)",
        defaultStruktural: "Kepala Dinas Pekerjaan Umum dan Penataan Ruang",
      },
      {
        key: "KPA",
        label: "Kuasa Pengguna Anggaran (KPA)",
        defaultJabatan: "Kuasa Pengguna Anggaran (KPA)",
        defaultStruktural: "",
      },
      {
        key: "PPK",
        label: "Pejabat Pembuat Komitmen (PPK)",
        defaultJabatan: "Pejabat Pembuat Komitmen (PPK)",
        defaultStruktural: "",
      },
      {
        key: "PPTK",
        label: "Pejabat Pelaksana Teknis Kegiatan (PPTK)",
        defaultJabatan: "Pejabat Pelaksana Teknis Kegiatan (PPTK)",
        defaultStruktural: "",
      },
      {
        key: "STAF_KEUANGAN",
        label: "Staf Keuangan Bidang",
        defaultJabatan: "Staf Keuangan Bidang",
        defaultStruktural: "",
      },
    ];
  });

  const isPaRole = computed(() => form.role_key === "PA");

  const applyRoleDefaults = (forceJabatan = false) => {
    const choices = roleChoices.value;
    if (!choices.some((c) => c.key === form.role_key) && choices.length > 0) {
      form.role_key = choices[0].key;
    }
    const chosen = choices.find((c) => c.key === form.role_key);
    if (chosen && (forceJabatan || !form.jabatan_kegiatan)) {
      form.jabatan_kegiatan = chosen.defaultJabatan;
    }
    if (chosen && chosen.defaultStruktural && (forceJabatan || !form.jabatan_struktural)) {
      form.jabatan_struktural = chosen.defaultStruktural;
    }
    if (form.role_key === "PA") {
      form.sotk_id = "";
    } else if (isPaActor.value || isSuperAdmin.value) {
      form.sotk_id = String(actorSotkId.value || 1);
    }
  };

  watch(
    () => form.role_key,
    (nextRole, prevRole) => {
      if (prevRole !== undefined) {
        if (nextRole === "PA") {
          form.sotk_id = "";
        } else if (!form.sotk_id && (isPaActor.value || isSuperAdmin.value)) {
          form.sotk_id = String(actorSotkId.value || 1);
        }
      }
    },
  );

  const populateForm = (data = {}) => {
    form.nama_lengkap = data.nama_lengkap || "";
    form.nip = data.nip || "";
    const resolved = resolveSotkId(data);
    const combined = `${data.jabatan_kegiatan || ""} ${data.jabatan_struktural || ""} ${data.role || ""} ${data.role_key || ""}`.toLowerCase();
    const isPaData =
      /pengguna\s*anggaran|\bpa\b|kepala\s*dinas/.test(combined) &&
      !/kuasa\s*pengguna\s*anggaran|\bkpa\b/.test(combined);
    if (isPaData) {
      form.role_key = "PA";
    } else if (data.role_key === "PPK_KEUANGAN" || /penatausahaan\s*keuangan|ppk-skpd/.test(combined)) {
      form.role_key = "PPK_KEUANGAN";
    } else if (data.role_key === "ADMIN_SEKRETARIAT" || /sekretariat|kasubag\s*umum/.test(combined)) {
      form.role_key = "ADMIN_SEKRETARIAT";
    } else if (data.role_key === "ADMIN_STAF_KEUANGAN" || /staf\s*keuangan/.test(combined)) {
      form.role_key = "ADMIN_STAF_KEUANGAN";
    } else {
      form.role_key =
        data.role_key ||
        (/admin\s*bidang/i.test(data.jabatan_kegiatan || "") ? "ADMIN_BIDANG" : form.role_key);
    }
    form.sotk_id =
      form.role_key === "PA"
        ? ""
        : String(resolved || (isPaActor.value || isSuperAdmin.value ? actorSotkId.value || 1 : ""));
    form.jabatan_struktural = data.jabatan_struktural || "";
    form.jabatan_kegiatan = data.jabatan_kegiatan || "";
    form.status_aktif = data.status_aktif !== undefined ? Boolean(data.status_aktif) : true;
    form.password = "";
  };

  const fetchPersonilDetail = async () => {
    if (!isEditMode.value) {
      applyRoleDefaults(true);
      return;
    }
    loadingData.value = true;
    errorMessage.value = "";
    try {
      const token = localStorage.getItem("token");
      const headers = {
        "Content-Type": "application/json",
        "X-Developer": "Oultra29",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      };
      const resDetail = await fetch(`/api/squad/${squadId.value}`, { headers });
      if (resDetail.ok) {
        const result = await resDetail.json();
        const item = result.data || result.squad || result;
        if (item && (item.id || item.nama_lengkap || item.nip)) {
          populateForm(item);
          return;
        }
      }
      const resList = await fetch("/api/squad", { headers });
      if (resList.ok) {
        const listResult = await resList.json();
        const rows = Array.isArray(listResult.data)
          ? listResult.data
          : Array.isArray(listResult)
          ? listResult
          : [];
        const found = rows.find((row) => String(row.id) === String(squadId.value));
        if (found) {
          populateForm(found);
          return;
        }
      }
      errorMessage.value = "Data personil tidak ditemukan atau endpoint detail belum tersedia.";
    } catch (err) {
      console.error("[Oultra29] Fetch Detail Squad Error:", err);
      errorMessage.value = "Gagal memuat detail personil dari server.";
    } finally {
      loadingData.value = false;
    }
  };

  const handleSubmit = async () => {
    errorMessage.value = "";
    successMessage.value = "";
    if (
      !form.nama_lengkap.trim() ||
      !form.nip.trim() ||
      !form.jabatan_struktural.trim()
    ) {
      errorMessage.value = "Nama lengkap, NIP, dan jabatan struktural wajib diisi.";
      return;
    }
    if (!isEditMode.value && !form.password.trim()) {
      errorMessage.value = "Password wajib diisi untuk pembuatan akun personil baru.";
      return;
    }
    const finalSotkId =
      form.role_key === "PA"
        ? null
        : Number(form.sotk_id || (isPaActor.value || isSuperAdmin.value ? actorSotkId.value || 1 : ""));

    if (form.role_key !== "PA" && (!finalSotkId || Number.isNaN(finalSotkId))) {
      errorMessage.value = "Bidang / SOTK wajib dipilih.";
      return;
    }
    const chosenRoleObj = roleChoices.value.find((c) => c.key === form.role_key);
    const finalJabatanKegiatan =
      form.jabatan_kegiatan.trim() ||
      chosenRoleObj?.defaultJabatan ||
      "Pejabat Pelaksana Teknis Kegiatan (PPTK)";

    submitting.value = true;
    try {
      const token = localStorage.getItem("token");
      const gps = await getOultraGpsCoords();
      const payload = {
        nama_lengkap: form.nama_lengkap.trim(),
        nip: form.nip.trim(),
        role: form.role_key,
        sotk_id: finalSotkId,
        jabatan_struktural: form.jabatan_struktural.trim(),
        jabatan_kegiatan: finalJabatanKegiatan,
        status_aktif: Boolean(form.status_aktif),
        ...(gps ? { gps_coords: gps } : {}),
      };
      if (form.password.trim()) {
        payload.password = form.password.trim();
      }
      const url = isEditMode.value
        ? `/api/squad/${squadId.value}`
        : "/api/squad";
      const method = isEditMode.value ? "PUT" : "POST";
      const response = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
          "X-Developer": "Oultra29",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify(payload),
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok || result.success === false) {
        errorMessage.value =
          result.message || "Gagal menyimpan data personil. Periksa kembali input Anda.";
        return;
      }
      successMessage.value = isEditMode.value
        ? "Data personil berhasil diperbarui."
        : "Akun personil baru berhasil ditambahkan.";
      setTimeout(() => {
        router.push("/sda-squad");
      }, 700);
    } catch (err) {
      console.error("[Oultra29] Submit Squad Account Error:", err);
      errorMessage.value = "Terjadi kesalahan jaringan saat menyimpan data personil.";
    } finally {
      submitting.value = false;
    }
  };

  return {
    squadId,
    isEditMode,
    loadingData,
    submitting,
    errorMessage,
    showPassword,
    successMessage,
    currentUser,
    actorRoleKey,
    isSuperAdmin,
    isPaActor,
    actorSotkId,
    form,
    roleChoices,
    isPaRole,
    applyRoleDefaults,
    populateForm,
    fetchPersonilDetail,
    handleSubmit,
  };
}
