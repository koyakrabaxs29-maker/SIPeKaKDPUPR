import { getOultraGpsCoords } from "../utils/oultraGeo.js"; // [Oultra29]
/**
- Composable Manajemen Profil & Keamanan Akun Pengguna
- SIPeKaK DPUPR - Dinas Pekerjaan Umum dan Penataan Ruang Kabupaten Karimun
- Developer ID / Signature: Oultra29
 */
import { computed, onMounted, reactive, ref } from "vue";
import { useRouter } from "vue-router";
import axios from "axios";

const STORAGE_KEYS = ["user", "userData", "auth_user"];

export function useUserProfile() {
  const router = useRouter();

  const activeTab = ref("biodata");
  const isEditing = ref(false);
  const loading = ref(false);
  const saving = ref(false);

  const notif = reactive({
    show: false,
    type: "success",
    message: "",
  });

  const profil = reactive({
    id: "",
    username: "",
    nama_lengkap: "",
    nip: "",
    whatsapp: "",
    no_wa: "",
    photo: "",
    foto: "",
    jabatan: "",
    jabatan_struktural: "",
    jabatan_kegiatan: "",
    sotk_id: null,
    email: "",
    role: "",
  });

  const formEdit = reactive({
    nama_lengkap: "",
    nip: "",
    whatsapp: "",
    jabatan: "",
    email: "",
  });

  const formPassword = reactive({
    passwordLama: "",
    passwordBaru: "",
    konfirmasiPassword: "",
  });

// [Oultra29] Konversi nilai pesan/error ke string aman agar tidak memunculkan [object Promise]
const toSafeUiMessageOultra29 = (val, fallback) => {
  if (!val || typeof val === 'function') return fallback;
  if (typeof val === 'string') {
    const trimmed = val.trim();
    if (!trimmed || trimmed === '[object Promise]' || trimmed === '[object Object]') {
      return fallback;
    }
    return trimmed;
  }
  if (typeof val === 'object' && typeof val.message === 'string' && val.message.trim()) {
    return val.message.trim();
  }
  return fallback;
};

  const showNotif = (type, message) => {
    notif.type = type;
    notif.message = toSafeUiMessageOultra29(
      message,
      type === "error" ? "Terjadi kesalahan pada proses profil." : "Perubahan berhasil diproses."
    );
    notif.show = true;
    setTimeout(() => {
      notif.show = false;
    }, 4000);
  };

  const avatarError = ref(false);

  const fallbackAvatarUrl = computed(() => {
    const seed = profil.username || profil.nip || "user";
    return `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(seed)}`;
  });

  const avatarUrl = computed(() => {
    if (avatarError.value) {
      return fallbackAvatarUrl.value;
    }
    const rawPhoto = profil.photo || profil.foto;
    if (!rawPhoto || typeof rawPhoto !== "string") {
      return fallbackAvatarUrl.value;
    }
    const trimmed = rawPhoto.trim();
    if (!trimmed) {
      return fallbackAvatarUrl.value;
    }
    if (
      trimmed.startsWith("http://") ||
      trimmed.startsWith("https://") ||
      trimmed.startsWith("data:image")
    ) {
      return trimmed;
    }
    const baseURL = (import.meta.env.VITE_API_URL || "").replace(/\/+$/, "");
    return `${baseURL}${trimmed.startsWith("/") ? "" : "/"}${trimmed}`;
  });

  const handleAvatarError = () => {
    avatarError.value = true;
    profil.photo = "";
    profil.foto = "";
    for (const key of STORAGE_KEYS) {
      const raw = localStorage.getItem(key);
      if (!raw) continue;
      try {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === "object") {
          localStorage.setItem(key, JSON.stringify({ ...parsed, photo: "", foto: "" }));
        }
      } catch {
        // Abaikan jika JSON tidak valid
      }
    }
  };

  const namaTampil = computed(() => {
    return profil.nama_lengkap || profil.username || "-";
  });

  const whatsappTampil = computed(() => {
    return profil.whatsapp || profil.no_wa || "-";
  });

  const resolveJabatanValue = (u = {}) => {
    const candidates = [
      u.jabatan,
      u.jabatan_struktural,
      u.jabatan_kegiatan,
    ];
    for (const val of candidates) {
      if (typeof val === "string" && val.trim() !== "" && val.trim() !== "-") {
        return val.trim();
      }
    }
    return "";
  };

  const syncFormFromProfil = () => {
    formEdit.nama_lengkap =
      profil.nama_lengkap && profil.nama_lengkap !== "-"
        ? profil.nama_lengkap
        : "";
    formEdit.nip = profil.nip && profil.nip !== "-" ? profil.nip : "";
    const wa = profil.whatsapp || profil.no_wa || "";
    formEdit.whatsapp = wa !== "-" ? wa : "";
    const currentJab = resolveJabatanValue(profil);
    formEdit.jabatan = currentJab;
    formEdit.email = profil.email && profil.email !== "-" ? profil.email : "";
  };

  const applyUserObject = (u) => {
    if (!u || typeof u !== "object") return;
    profil.id = u.id ?? profil.id;
    profil.username = u.username ?? profil.username;
    profil.nama_lengkap =
      u.nama_lengkap ?? u.nama ?? u.name ?? profil.nama_lengkap;
    profil.nip = u.nip ?? profil.nip;
    profil.whatsapp = u.whatsapp ?? u.no_wa ?? u.no_hp ?? profil.whatsapp;
    profil.no_wa = u.no_wa ?? u.whatsapp ?? profil.no_wa;
    avatarError.value = false;
    profil.photo = u.photo ?? profil.photo;
    profil.foto = u.foto ?? profil.foto;
    profil.jabatan_struktural = u.jabatan_struktural ?? profil.jabatan_struktural;
    profil.jabatan_kegiatan = u.jabatan_kegiatan ?? profil.jabatan_kegiatan;
    const resolvedJab = resolveJabatanValue({
      ...profil,
      ...u,
    });
    if (resolvedJab) {
      profil.jabatan = resolvedJab;
    } else if ("jabatan" in u && typeof u.jabatan === "string") {
      profil.jabatan = u.jabatan.trim();
    }
    if ("sotk_id" in u) {
      profil.sotk_id = u.sotk_id ?? null;
    }
    profil.email = u.email ?? profil.email;
    profil.role = u.role ?? u.role_key ?? profil.role;
  };

  const loadUserProfile = async () => {
    loading.value = true;
    try {
      for (const key of STORAGE_KEYS) {
        const raw = localStorage.getItem(key);
        if (raw) {
          try {
            applyUserObject(JSON.parse(raw));
            break;
          } catch {
            // Abaikan jika format JSON tidak valid
          }
        }
      }

      const token = localStorage.getItem("token");
      if (token) {
        const baseURL = import.meta.env.VITE_API_URL || "";
        const res = await axios.get(`${baseURL}/api/auth/me`, {
          headers: {
            Authorization: `Bearer ${token}`,
            "X-Developer-ID": "Oultra29",
          },
        });
        const serverUser = res.data?.user || res.data?.data || res.data;
        applyUserObject(serverUser);
      }
    } catch {
      // Tetap gunakan data localStorage apabila endpoint /api/auth/me belum tersedia
    } finally {
      syncFormFromProfil();
      loading.value = false;
    }
  };

  const mulaiEdit = () => {
    syncFormFromProfil();
    isEditing.value = true;
  };

  const batalEdit = () => {
    syncFormFromProfil();
    isEditing.value = false;
  };

  const simpanBiodata = async () => {
    saving.value = true;
    try {
      const trimmedJabatan = formEdit.jabatan.trim();
      const payload = {
        nama_lengkap: formEdit.nama_lengkap.trim(),
        nip: formEdit.nip.trim(),
        whatsapp: formEdit.whatsapp.trim(),
        no_wa: formEdit.whatsapp.trim(),
        no_handphone: formEdit.whatsapp.trim(),
        jabatan: trimmedJabatan,
        jabatan_struktural: trimmedJabatan,
        email: formEdit.email.trim(),
      };

      const token = localStorage.getItem("token");
      const baseURL = import.meta.env.VITE_API_URL || "";
      let savedServerUser = null;

      if (token) {
        const res = await axios.put(`${baseURL}/api/auth/profile`, payload, {
          headers: {
            Authorization: `Bearer ${token}`,
            "X-Developer-ID": "Oultra29",
          },
        });
        savedServerUser = res.data?.user || res.data?.data || null;
      }

      applyUserObject({
        ...payload,
        ...(savedServerUser && typeof savedServerUser === "object" ? savedServerUser : {}),
      });

      const persistedPatch = {
        ...payload,
        ...(savedServerUser && typeof savedServerUser === "object" ? savedServerUser : {}),
        jabatan: resolveJabatanValue({
          ...payload,
          ...(savedServerUser && typeof savedServerUser === "object" ? savedServerUser : {}),
        }),
      };

      for (const key of STORAGE_KEYS) {
        const existing = localStorage.getItem(key);
        if (existing) {
          try {
            const parsed = JSON.parse(existing);
            localStorage.setItem(key, JSON.stringify({ ...parsed, ...persistedPatch }));
          } catch {
            // Abaikan error parse
          }
        }
      }

      syncFormFromProfil();
      isEditing.value = false;
      showNotif("success", "Data profil pengguna berhasil disimpan.");
    } catch (err) {
      showNotif("error", toSafeUiMessageOultra29(err?.response?.data?.message, "Gagal menyimpan perubahan profil."));
    } finally {
      saving.value = false;
    }
  };

  const simpanPassword = async () => {
    if (!formPassword.passwordLama || !formPassword.passwordBaru) {
      showNotif("error", "Harap lengkapi password lama dan password baru.");
      return;
    }
    if (formPassword.passwordBaru.length < 6) {
      showNotif("error", "Password baru minimal terdiri dari 6 karakter.");
      return;
    }
    if (formPassword.passwordBaru !== formPassword.konfirmasiPassword) {
      showNotif("error", "Konfirmasi password baru tidak sesuai.");
      return;
    }

    saving.value = true;
    try {
      const token = localStorage.getItem("token");
      const baseURL = import.meta.env.VITE_API_URL || "";

      await axios.put(
        `${baseURL}/api/auth/change-password`,
        {
          passwordLama: formPassword.passwordLama,
          passwordBaru: formPassword.passwordBaru,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "X-Developer-ID": "Oultra29",
          },
        },
      );

      formPassword.passwordLama = "";
      formPassword.passwordBaru = "";
      formPassword.konfirmasiPassword = "";
      showNotif("success", "Kata sandi akun berhasil diperbarui.");
    } catch (err) {
      showNotif("error", toSafeUiMessageOultra29(err?.response?.data?.message, "Gagal memperbarui kata sandi. Periksa kembali password lama Anda."));
    } finally {
      saving.value = false;
    }
  };

  const kembaliKeSebelumnya = () => {
    if (window.history.length > 1) {
      router.back();
    } else {
      router.push("/");
    }
  };

  onMounted(() => {
    loadUserProfile();
  });

  return {
    avatarError,
    fallbackAvatarUrl,
    handleAvatarError,
    activeTab,
    isEditing,
    loading,
    saving,
    notif,
    profil,
    formEdit,
    formPassword,
    avatarUrl,
    namaTampil,
    whatsappTampil,
    mulaiEdit,
    batalEdit,
    simpanBiodata,
    simpanPassword,
    kembaliKeSebelumnya,
  };
}

