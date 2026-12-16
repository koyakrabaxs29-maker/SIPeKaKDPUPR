<!--
  Form Tambah & Edit Personil / Akun - SIPeKaK DPUPR Kabupaten Karimun
  Developer ID / Signature: Oultra29
-->
<script setup>
import { ref, reactive, computed, onMounted, watch } from "vue";
import { useRouter, useRoute } from "vue-router";
import {
  SOTK_LIST,
  resolveSotkId,
  resolveSotkLabel,
} from "../utils/sotkHelper";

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
    return (
      JSON.parse(
        localStorage.getItem("user") ||
          localStorage.getItem("auth_user") ||
          "{}",
      ) || {}
    );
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
  if (rawRole === "ADMIN_BIDANG") return "ADMIN_BIDANG";
  const text = String(
    currentUser.value?.jabatan ||
      currentUser.value?.jabatan_kegiatan ||
      currentUser.value?.jabatan_struktural ||
      "",
  ).toLowerCase();
  if (
    /super\s*admin|admin\s*(utama|sistem|aplikasi)|administrator(\s*sistem)?/.test(
      text,
    )
  ) {
    return "SUPER_ADMIN";
  }
  if (/pengguna\s*anggaran|\bpa\b|kepala\s*dinas/.test(text)) {
    return "PA";
  }
  if (/admin\s*bidang|admin\s*sotk/.test(text)) return "ADMIN_BIDANG";
  return rawRole || "ADMIN_BIDANG";
});

const isSuperAdmin = computed(() => actorRoleKey.value === "SUPER_ADMIN");
const isPaActor = computed(() => actorRoleKey.value === "PA");
const actorSotkId = computed(() => resolveSotkId(currentUser.value) || 1);

const form = reactive({
  nama_lengkap: "",
  nip: "",
  role_key: "PPK_KEUANGAN",
  sotk_id: 1,
  jabatan_struktural: "",
  jabatan_kegiatan: "",
  no_handphone: "",
  password: "",
});

const roleChoices = computed(() => {
  if (isPaActor.value || isSuperAdmin.value) {
    const paChoices = [
      {
        key: "PPK_KEUANGAN",
        label: "Pejabat Penatausahaan Keuangan Dinas Pekerjaan Umum dan Penataan Ruang",
        defaultJabatan: "Pejabat Penatausahaan Keuangan Dinas Pekerjaan Umum dan Penataan Ruang",
        defaultStruktural: "Pejabat Penatausahaan Keuangan Dinas Pekerjaan Umum dan Penataan Ruang",
        defaultSotkId: 1,
      },
      {
        key: "ADMIN_SEKRETARIAT",
        label: "Admin Sekretariat",
        defaultJabatan: "Admin Sekretariat",
        defaultStruktural: "Sekretariat DPUPR",
        defaultSotkId: 1,
      },
      {
        key: "ADMIN_STAF_KEUANGAN",
        label: "Admin Staf Keuangan",
        defaultJabatan: "Admin Staf Keuangan",
        defaultStruktural: "Staf Keuangan DPUPR",
        defaultSotkId: 1,
      },
    ];
    if (isSuperAdmin.value) {
      return [
        ...paChoices,
        {
          key: "ADMIN_BIDANG",
          label: "Admin Bidang (Per SOTK)",
          defaultJabatan: "Admin Bidang",
          defaultStruktural: "",
          defaultSotkId: SOTK_LIST[0]?.id || 1,
        },
        {
          key: "PA",
          label: "Kepala Dinas / Pengguna Anggaran (PA)",
          defaultJabatan: "Pengguna Anggaran (PA)",
          defaultStruktural: "Kepala Dinas Pekerjaan Umum dan Penataan Ruang",
          defaultSotkId: null,
        },
      ];
    }
    return paChoices;
  }

  return [
    {
      key: "KPA",
      label: "Kuasa Pengguna Anggaran (KPA)",
      defaultJabatan: "Kuasa Pengguna Anggaran (KPA)",
      defaultStruktural: "",
      defaultSotkId: actorSotkId.value,
    },
    {
      key: "PPK",
      label: "Pejabat Pembuat Komitmen (PPK)",
      defaultJabatan: "Pejabat Pembuat Komitmen (PPK)",
      defaultStruktural: "",
      defaultSotkId: actorSotkId.value,
    },
    {
      key: "PPTK",
      label: "Pejabat Pelaksana Teknis Kegiatan (PPTK)",
      defaultJabatan: "Pejabat Pelaksana Teknis Kegiatan (PPTK)",
      defaultStruktural: "",
      defaultSotkId: actorSotkId.value,
    },
    {
      key: "STAF_KEUANGAN",
      label: "Staf Keuangan Bidang",
      defaultJabatan: "Staf Keuangan Bidang",
      defaultStruktural: "",
      defaultSotkId: actorSotkId.value,
    },
  ];
});

const isPaRole = computed(() => form.role_key === "PA");

const jabatanStrukturalOptions = [
  "Pejabat Penatausahaan Keuangan Dinas Pekerjaan Umum dan Penataan Ruang",
  "Admin Sekretariat",
  "Admin Staf Keuangan",
  "Kepala Dinas Pekerjaan Umum dan Penataan Ruang",
  "Sekretaris DPUPR",
  "Kepala Bidang DPUPR",
  "Pejabat Fungsional Teknik Pengairan Ahli Muda",
  "Pejabat Fungsional Teknik Pengairan Ahli Pertama",
  "Penelaah Teknis Kebijakan",
  "Pengelola Teknis DPUPR",
  "Staf Teknis / Administrasi",
];

const jabatanKegiatanOptions = [
  "Pejabat Penatausahaan Keuangan Dinas Pekerjaan Umum dan Penataan Ruang",
  "Admin Sekretariat",
  "Admin Staf Keuangan",
  "Pengguna Anggaran (PA)",
  "Admin Bidang",
  "Kuasa Pengguna Anggaran (KPA)",
  "Pejabat Pembuat Komitmen (PPK)",
  "Pejabat Pelaksana Teknis Kegiatan (PPTK)",
  "Staf Keuangan Bidang",
  "Staf / Anggota",
];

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
    form.sotk_id = null;
  } else if (isPaActor.value || isSuperAdmin.value) {
    form.sotk_id = chosen?.defaultSotkId || form.sotk_id || SOTK_LIST[0]?.id || 1;
  } else {
    form.sotk_id = actorSotkId.value;
  }
};

watch(
  () => form.role_key,
  (nextRole, prevRole) => {
    if (prevRole && nextRole !== prevRole && !isEditMode.value) {
      applyRoleDefaults(true);
    } else if (nextRole === "PA") {
      form.sotk_id = null;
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
    !/pejabat\s*penatausahaan\s*keuangan/.test(combined) &&
    !resolved;

  if (isPaData) {
    form.role_key = "PA";
  } else if (/pejabat\s*penatausahaan\s*keuangan|\bppk[\s-]*(skpd|keuangan)?\b/.test(combined)) {
    form.role_key = "PPK_KEUANGAN";
  } else if (/admin\s*sekretariat|sekretariat/.test(combined)) {
    form.role_key = "ADMIN_SEKRETARIAT";
  } else if (/admin\s*staf\s*keuangan|staf\s*keuangan/.test(combined)) {
    form.role_key = "ADMIN_STAF_KEUANGAN";
  } else {
    form.role_key =
      data.role_key ||
      (/admin\s*bidang/i.test(data.jabatan_kegiatan || "") ? "ADMIN_BIDANG" : form.role_key);
  }

  form.sotk_id =
    form.role_key === "PA"
      ? null
      : isPaActor.value || isSuperAdmin.value
        ? resolved || 1
        : actorSotkId.value;
  form.jabatan_struktural = data.jabatan_struktural || "";
  form.jabatan_kegiatan = data.jabatan_kegiatan || "";
  form.no_handphone = data.no_handphone || "";
  form.password = "";
};

const fetchPersonilDetail = async () => {
  if (!isEditMode.value) return;
  try {
    loadingData.value = true;
    errorMessage.value = "";

    const headers = {
      "X-Developer": "Oultra29",
      ...(localStorage.getItem("token")
        ? { Authorization: `Bearer ${localStorage.getItem("token")}` }
        : {}),
    };

    const resDetail = await fetch(`/api/squad/${squadId.value}`, { headers });
    if (resDetail.ok) {
      const result = await resDetail.json();
      if ((result.success || result.status === "success") && result.data) {
        populateForm(result.data);
        return;
      }
    }

    const resList = await fetch("/api/squad", { headers });
    const listResult = await resList.json();
    if (
      (listResult.success || listResult.status === "success") &&
      Array.isArray(listResult.data)
    ) {
      const found = listResult.data.find(
        (item) => String(item.id) === String(squadId.value),
      );
      if (found) {
        populateForm(found);
      } else {
        errorMessage.value = "Data personil / akun tidak ditemukan.";
      }
    } else {
      errorMessage.value =
        listResult.message || "Gagal memuat detail personil / akun.";
    }
  } catch (err) {
    console.error("[Oultra29] Fetch Detail Squad Error:", err);
    errorMessage.value = "Terjadi kesalahan koneksi saat memuat data.";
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
    errorMessage.value =
      "Nama lengkap, NIP, dan jabatan struktural wajib diisi.";
    return;
  }

  if (!isEditMode.value && form.password.trim().length < 8) {
    errorMessage.value = "Password awal minimal 8 karakter.";
    return;
  }

  const finalSotkId =
    form.role_key === "PA"
      ? null
      : isPaActor.value || isSuperAdmin.value
        ? Number(form.sotk_id)
        : actorSotkId.value;

  if (form.role_key !== "PA" && (!finalSotkId || Number.isNaN(finalSotkId))) {
    errorMessage.value = "Bidang / SOTK wajib dipilih untuk akun bidang.";
    return;
  }

  const chosenRoleObj = roleChoices.value.find((c) => c.key === form.role_key);
  const finalJabatanKegiatan =
    form.jabatan_kegiatan.trim() ||
    chosenRoleObj?.defaultJabatan ||
    "Admin Staf Keuangan";

  const payload = {
    nama_lengkap: form.nama_lengkap.trim(),
    nip: form.nip.trim(),
    role: form.role_key,
    sotk_id: finalSotkId,
    jabatan_struktural: form.jabatan_struktural.trim(),
    jabatan_kegiatan: finalJabatanKegiatan,
    no_handphone: form.no_handphone.trim(),
    ...(form.password.trim() ? { password: form.password.trim() } : {}),
  };

  try {
    submitting.value = true;
    const url = isEditMode.value
      ? `/api/squad/${squadId.value}`
      : "/api/auth/register";
    const method = isEditMode.value ? "PUT" : "POST";

    const response = await fetch(url, {
      method,
      headers: {
        "Content-Type": "application/json",
        "X-Developer": "Oultra29",
        ...(localStorage.getItem("token")
          ? { Authorization: `Bearer ${localStorage.getItem("token")}` }
          : {}),
      },
      body: JSON.stringify(payload),
    });

    const result = await response.json().catch(() => ({}));
    if (response.ok && (result.success || result.status === "success")) {
      successMessage.value = result.message || "Data akun berhasil disimpan.";
      setTimeout(() => router.push("/squad"), 600);
    } else {
      errorMessage.value =
        result.message || `Gagal menyimpan akun (HTTP ${response.status}).`;
    }
  } catch (err) {
    console.error("[Oultra29] Submit Squad Account Error:", err);
    errorMessage.value = "Terjadi kesalahan koneksi ke server.";
  } finally {
    submitting.value = false;
  }
};

onMounted(() => {
  applyRoleDefaults(false);
  fetchPersonilDetail();
});
</script>

<template>
  <div
    data-developer-id="Oultra29"
    class="font-extrabold w-full space-y-6 pb-12"
  >
    <section
      class="font-extrabold sda-full-bleed print:hidden relative overflow-hidden bg-white text-slate-900 shadow-[0_12px_32px_rgba(13,148,136,0.22)] border-b border-sky-300/40"
    >
      <span
        class="font-extrabold absolute inset-x-0 top-0 h-px bg-white border border-slate-200 pointer-events-none"
      ></span>

      <div
        class="font-extrabold sda-inner relative z-10 py-7 sm:py-9 flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6"
      >
        <div class="font-extrabold flex items-start gap-4 max-w-3xl">
          <div class="font-extrabold space-y-2">
            <h2
              class="text-xl sm:text-2xl lg:text-[26px] font-extrabold text-slate-900 leading-snug drop-shadow-sm"
            >
              {{
                isEditMode
                  ? "Edit Personil / Akun"
                  : isPaActor
                    ? "Registrasi Akun Pengelola DPUPR"
                    : "Tambah Personil / Akun"
              }}
            </h2>
            <p
              class="font-extrabold text-md sm:text-md text-slate-900 leading-relaxed"
            >
              {{
                isPaActor
                  ? "Pejabat Penatausahaan Keuangan Dinas Pekerjaan Umum dan Penataan Ruang, Admin Sekretariat & Admin Staf Keuangan"
                  : "Dinas Pekerjaan Umum dan Penataan Ruang Kabupaten Karimun"
              }}
            </p>
          </div>
        </div>

        <button
          type="button"
          @click="router.push('/squad')"
          class="font-extrabold group relative overflow-hidden inline-flex items-center space-x-3 px-5 py-3 rounded-xl bg-white text-slate-900 text-xs border border-sky-300/60 shadow-[0_10px_25px_rgba(15,118,110,0.28)] transition-all duration-300 shrink-0 cursor-pointer active:scale-[0.97] tracking-wider uppercase"
        >
          <div
            class="font-extrabold w-6 h-6 rounded-lg bg-white border border-white/35 text-slate-900 flex items-center justify-center transition-all duration-300 group-hover:-translate-x-0.5 shadow-sm"
          >
            <svg
              class="font-extrabold w-3.5 h-3.5"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2.5"
              stroke-linecap="round"
              stroke-linejoin="round"
            >
              <path d="M19 12H5" />
              <path d="M12 19l-7-7 7-7" />
            </svg>
          </div>
          <span>Kembali</span>
        </button>
      </div>
    </section>

    <div v-if="successMessage || errorMessage" class="sda-inner space-y-3">
      <div
        v-if="successMessage"
        class="p-4 rounded-2xl bg-white border border-blue-200 text-slate-900 text-xs font-semibold shadow-xs flex justify-between items-center"
      >
        <span>{{ successMessage }}</span>
        <button
          type="button"
          @click="successMessage = ''"
          class="font-bold text-slate-900 cursor-pointer"
        >
          &times;
        </button>
      </div>
      <div
        v-if="errorMessage"
        class="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-semibold shadow-xs flex justify-between items-center"
      >
        <span>{{ errorMessage }}</span>
        <button
          type="button"
          @click="errorMessage = ''"
          class="font-bold text-rose-900 cursor-pointer"
        >
          &times;
        </button>
      </div>
    </div>

    <div class="sda-inner">
      <div
        class="max-w-4xl mx-auto rounded-3xl bg-white/95 backdrop-blur-xl border border-slate-200 shadow-[0_12px_34px_rgba(6,182,212,0.10)] overflow-hidden"
      >
        <div
          class="px-6 py-4 bg-white border-b border-slate-200 flex items-center justify-between gap-3"
        >
          <div class="flex items-center gap-2.5">
            <span
              class="w-2.5 h-2.5 rounded-full bg-white border border-slate-200"
            ></span>
            <h3 class="text-sm sm:text-base font-extrabold text-slate-900">
              Formulir Biodata &amp; Hak Akses Akun
            </h3>
          </div>
        </div>

        <div
          v-if="loadingData"
          class="p-12 text-center text-sm text-blue-700/80 italic"
        >
          Memuat data personil / akun...
        </div>

        <form
          v-else
          @submit.prevent="handleSubmit"
          class="p-6 sm:p-8 space-y-6"
        >
          <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div class="md:col-span-2 space-y-1.5">
              <label
                for="nama_lengkap"
                class="block text-xs font-extrabold uppercase tracking-wider text-slate-800"
              >
                Nama Lengkap &amp; Gelar <span class="text-rose-600">*</span>
              </label>
              <input
                id="nama_lengkap"
                v-model="form.nama_lengkap"
                type="text"
                required
                placeholder="Contoh: Nama Pejabat / Admin Pengelola"
                class="w-full px-4 py-2.5 rounded-xl bg-white border focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 text-sm font-semibold text-slate-900 placeholder-teal-600/45 focus:outline-none transition border-slate-300"
              />
            </div>

            <div class="space-y-1.5">
              <label
                for="nip"
                class="block text-xs font-extrabold uppercase tracking-wider text-slate-800"
              >
                NIP (Nomor Induk Pegawai) <span class="text-rose-600">*</span>
              </label>
              <input
                id="nip"
                v-model="form.nip"
                type="text"
                required
                placeholder="Contoh: 197001012000011001"
                class="w-full px-4 py-2.5 rounded-xl bg-white border focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 text-sm font-mono font-semibold placeholder-teal-600/45 focus:outline-none transition border-slate-300 text-slate-900"
              />
            </div>

            <div class="space-y-2">
              <label
                class="block text-xs font-extrabold uppercase tracking-wider text-slate-800"
              >
                Peran Akun
              </label>
              <select
                v-model="form.role_key"
                class="w-full px-4 py-2.5 rounded-xl bg-white border border-slate-300 text-sm font-semibold text-slate-900 focus:outline-none focus:border-sky-500"
              >
                <option v-for="rc in roleChoices" :key="rc.key" :value="rc.key">
                  {{ rc.label }}
                </option>
              </select>
            </div>

            <div class="space-y-2">
              <label
                class="block text-xs font-extrabold uppercase tracking-wider text-slate-800"
              >
                Bidang / SOTK
              </label>
              <input
                v-if="isPaRole"
                type="text"
                readonly
                value="Dinas PUPR Kabupaten Karimun (PA)"
                class="w-full px-4 py-2.5 rounded-xl bg-slate-100 border border-slate-300 text-sm font-bold text-slate-700 cursor-not-allowed"
              />
              <select
                v-else-if="isPaActor || isSuperAdmin"
                v-model.number="form.sotk_id"
                class="w-full px-4 py-2.5 rounded-xl bg-white border border-slate-300 text-sm font-semibold text-slate-900 focus:outline-none focus:border-sky-500"
              >
                <option v-for="s in SOTK_LIST" :key="s.id" :value="s.id">
                  #{{ s.id }} - {{ s.nama }}
                </option>
              </select>
              <input
                v-else
                type="text"
                readonly
                :value="resolveSotkLabel({ sotk_id: actorSotkId })"
                class="w-full px-4 py-2.5 rounded-xl bg-slate-100 border border-slate-300 text-sm font-bold text-slate-700 cursor-not-allowed"
              />
            </div>

            <div class="space-y-1.5">
              <label
                for="no_handphone"
                class="block text-xs font-extrabold uppercase tracking-wider text-slate-800"
              >
                No. Handphone/WhatsApp
              </label>
              <input
                id="no_handphone"
                v-model="form.no_handphone"
                type="tel"
                placeholder="Contoh: 081270001234"
                class="w-full px-4 py-2.5 rounded-xl bg-white border focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 text-sm font-mono font-semibold text-slate-900 placeholder-teal-600/45 focus:outline-none transition border-slate-300"
              />
            </div>

            <div class="space-y-1.5">
              <label
                for="jabatan_struktural"
                class="block text-xs font-extrabold uppercase tracking-wider text-slate-800"
              >
                Jabatan Struktural/Fungsional
              </label>
              <input
                id="jabatan_struktural"
                v-model="form.jabatan_struktural"
                list="list-jabatan-struktural"
                type="text"
                placeholder="Pilih atau ketik jabatan struktural..."
                class="w-full px-4 py-2.5 rounded-xl bg-white border focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 text-sm font-semibold text-slate-900 placeholder-teal-600/45 focus:outline-none transition border-slate-300"
              />
              <datalist id="list-jabatan-struktural">
                <option
                  v-for="opt in jabatanStrukturalOptions"
                  :key="opt"
                  :value="opt"
                />
              </datalist>
            </div>

            <div class="md:col-span-2 space-y-1.5">
              <label
                for="jabatan_kegiatan"
                class="block text-xs font-extrabold uppercase tracking-wider text-slate-800"
              >
                Jabatan Dalam Kegiatan / Peran Sistem
              </label>
              <input
                id="jabatan_kegiatan"
                v-model="form.jabatan_kegiatan"
                list="list-jabatan-kegiatan"
                type="text"
                placeholder="Contoh: Pejabat Penatausahaan Keuangan / Admin Sekretariat / Admin Staf Keuangan"
                class="w-full px-4 py-2.5 rounded-xl bg-white border focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 text-sm font-semibold text-slate-900 placeholder-teal-600/45 focus:outline-none transition border-slate-300"
              />
              <datalist id="list-jabatan-kegiatan">
                <option
                  v-for="opt in jabatanKegiatanOptions"
                  :key="opt"
                  :value="opt"
                />
              </datalist>
            </div>

            <div class="md:col-span-2 space-y-1.5">
              <label
                for="password"
                class="block text-xs font-extrabold uppercase tracking-wider text-slate-800"
              >
                Password Akun Login
                <span v-if="!isEditMode" class="text-rose-600">*</span>
              </label>
              <div class="relative">
                <input
                  id="password"
                  v-model="form.password"
                  :type="showPassword ? 'text' : 'password'"
                  :required="!isEditMode"
                  autocomplete="new-password"
                  :placeholder="
                    isEditMode
                      ? 'Kosongkan jika tidak ingin mengubah password...'
                      : 'Minimal 8 karakter untuk login akun...'
                  "
                  class="w-full px-4 py-2.5 pr-24 rounded-xl bg-white border focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 text-sm font-semibold text-slate-900 placeholder-teal-600/45 focus:outline-none transition border-slate-300"
                />
                <button
                  type="button"
                  @click="showPassword = !showPassword"
                  class="unstyled-btn absolute right-2.5 top-1/2 -translate-y-1/2 px-2.5 py-1 rounded-lg bg-sky-50 hover:bg-sky-100 border text-[11px] font-bold text-slate-700 transition cursor-pointer"
                >
                  {{ showPassword ? "Sembunyikan" : "Lihat" }}
                </button>
              </div>
              <p class="text-[11px] text-blue-700/75">
                Digunakan bersama NIP untuk masuk ke sistem SIPeKaK DPUPR.
              </p>
            </div>
          </div>

          <div
            class="pt-5 border-t border-slate-200 flex flex-col-reverse sm:flex-row sm:items-center sm:justify-between gap-3"
          >
            <button
              type="button"
              @click="router.push('/squad')"
              class="px-5 py-2.5 rounded-xl bg-sky-50/80 hover:bg-sky-100 text-slate-700 border text-xs font-extrabold uppercase tracking-wider transition cursor-pointer"
            >
              Batal
            </button>

            <button
              type="submit"
              :disabled="submitting"
              class="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-white disabled:opacity-60 text-slate-900 text-xs font-extrabold uppercase tracking-wider shadow-[0_8px_20px_rgba(13,148,136,0.28)] border border-sky-300/60 transition cursor-pointer active:scale-[0.98]"
            >
              <span>
                {{
                  submitting
                    ? "Menyimpan..."
                    : isEditMode
                      ? "Simpan Perubahan"
                      : "Simpan & Daftarkan Akun"
                }}
              </span>
            </button>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>
