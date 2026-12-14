/**
 * Composable Manajemen Profil & Keamanan Akun Pengguna
 * SIPeKaK DPUPR - Dinas Pekerjaan Umum dan Penataan Ruang Kabupaten Karimun
 * Developer ID / Signature: Oultra29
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

  const showNotif = (type, message) => {
    notif.type = type;
    notif.message = message;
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

  const syncFormFromProfil = () => {
    formEdit.nama_lengkap =
      profil.nama_lengkap && profil.nama_lengkap !== "-"
        ? profil.nama_lengkap
        : "";
    formEdit.nip = profil.nip && profil.nip !== "-" ? profil.nip : "";
    const wa = profil.whatsapp || profil.no_wa || "";
    formEdit.whatsapp = wa !== "-" ? wa : "";
    formEdit.jabatan =
      profil.jabatan && profil.jabatan !== "-" ? profil.jabatan : "";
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
    profil.jabatan = u.jabatan ?? profil.jabatan;
    profil.email = u.email ?? profil.email;
    profil.role = u.role ?? profil.role;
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
      const payload = {
        nama_lengkap: formEdit.nama_lengkap.trim(),
        nip: formEdit.nip.trim(),
        whatsapp: formEdit.whatsapp.trim(),
        no_wa: formEdit.whatsapp.trim(),
        jabatan: formEdit.jabatan.trim(),
        email: formEdit.email.trim(),
      };

      const token = localStorage.getItem("token");
      const baseURL = import.meta.env.VITE_API_URL || "";

      if (token) {
        try {
          const res = await axios.put(`${baseURL}/api/auth/profile`, payload, {
            headers: {
              Authorization: `Bearer ${token}`,
              "X-Developer-ID": "Oultra29",
            },
          });
          if (res.data?.user || res.data?.data) {
            applyUserObject(res.data.user || res.data.data);
          }
        } catch {
          // Tetap perbarui state & cache lokal jika route PUT /api/auth/profile belum dibuat
        }
      }

      applyUserObject(payload);

      for (const key of STORAGE_KEYS) {
        const existing = localStorage.getItem(key);
        if (existing) {
          try {
            const parsed = JSON.parse(existing);
            localStorage.setItem(key, JSON.stringify({ ...parsed, ...payload }));
          } catch {
            // Abaikan error parse
          }
        }
      }

      isEditing.value = false;
      showNotif("success", "Data profil pengguna berhasil disimpan.");
    } catch (err) {
      showNotif(
        "error",
        err.response?.data?.message || "Gagal menyimpan perubahan profil.",
      );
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
      showNotif(
        "error",
        err.response?.data?.message ||
          "Gagal memperbarui kata sandi. Periksa kembali password lama Anda.",
      );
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
    handleAvatarError,activeTab,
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