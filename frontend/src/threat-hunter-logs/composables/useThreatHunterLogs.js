// [Oultra29] State, data fetching, & aksi konsol Threat Hunter Log
import { getOultraGpsCoords } from "../../utils/oultraGeo.js"; // [Oultra29]
import { ref, computed, onMounted, onBeforeUnmount } from "vue";
import { useRouter } from "vue-router";
import {
  buildLocationTelemetryOultra29,
  resolveAccessLocationOultra29,
  formatLogWaktuOultra29,
  statusLabelTextOultra29,
  badgeStatusOultra29,
  translateThreatHunterTextOultra29,
  formatLogDescriptionOultra29,
  downloadLogsCsvOultra29,
  computeSecurityHealthScoreOultra29,
} from "../threatHunterLogHelper"; // [Oultra29]
import { fetchAccessLogsOultra29 } from "../threatHunterLogService"; // [Oultra29]

export function useThreatHunterLogs(props) {
  const router = useRouter();
  const logs = ref([]);
  const summary = ref({
    total: 0,
    success: 0,
    illegal: 0,
    failed: 0,
  });
  const loading = ref(false);
  const activeFilter = ref("ALL");
  const searchQuery = ref("");
  const errorMsg = ref("");

  const buildLocationTelemetry = (item) =>
    buildLocationTelemetryOultra29(item, getOultraGpsCoords);
  const resolveAccessLocation = (item) =>
    resolveAccessLocationOultra29(item, getOultraGpsCoords);
  const formatWaktu = formatLogWaktuOultra29;
  const statusLabelText = statusLabelTextOultra29;
  const badgeStatus = badgeStatusOultra29;
  const trEn = translateThreatHunterTextOultra29;
  const formatDescription = formatLogDescriptionOultra29;

  const downloadLogs = () =>
    downloadLogsCsvOultra29(logs.value, activeFilter.value);

  const printLog = () => {
    window.print();
  };

  const illegalCountBanner = computed(() => Number(summary.value.illegal || 0));

  const securityHealthScore = computed(() =>
    computeSecurityHealthScoreOultra29(summary.value),
  );

  const recentPreviewLogs = computed(() => logs.value.slice(0, 5));

  onMounted(() => {
    fetchLogs();
  });

  const fetchLogs = async () => {
    loading.value = true;
    errorMsg.value = "";
    try {
      const result = await fetchAccessLogsOultra29({
        filter: props.summaryOnly ? "ALL" : activeFilter.value,
        search: props.summaryOnly ? "" : searchQuery.value,
      });
      logs.value = Array.isArray(result?.logs) ? result.logs : [];
      summary.value = result?.summary || {
        total: logs.value.length,
        success: 0,
        illegal: 0,
        failed: 0,
      };
    } catch (err) {
      errorMsg.value =
        err?.response?.data?.message ||
        err?.message ||
        "[Oultra29] Failed to load access log data.";
    } finally {
      loading.value = false;
    }
  };

  const accountDropdownOpen = ref(false);
  const accountMenuContainerRef = ref(null);

  const openProfileOultra29 = async () => {
    accountDropdownOpen.value = false;
    try {
      await router.push("/akun");
    } catch {
      if (typeof window !== "undefined") window.location.assign("/akun");
    }
  };

  const openSettingsOultra29 = async () => {
    accountDropdownOpen.value = false;
    try {
      await router.push({ path: "/akun", query: { tab: "pengaturan" } });
    } catch {
      if (typeof window !== "undefined")
        window.location.assign("/akun?tab=pengaturan");
    }
  };

  const handleLogoutOultra29 = () => {
    accountDropdownOpen.value = false;
    try {
      localStorage.clear();
    } catch {}
    try {
      sessionStorage.clear();
    } catch {}

    const goLogin = () => {
      if (typeof window !== "undefined") {
        window.location.replace("/login");
      }
    };

    try {
      const navRes = router.push("/login");
      if (navRes && typeof navRes.then === "function") {
        navRes.then(() => goLogin()).catch(() => goLogin());
      } else {
        goLogin();
      }
    } catch {
      goLogin();
    }
  };

  const handleDocClickOultra29 = (e) => {
    if (!accountDropdownOpen.value) return;
    if (
      accountMenuContainerRef.value &&
      !accountMenuContainerRef.value.contains(e.target)
    ) {
      accountDropdownOpen.value = false;
    }
  };

  const handleDocKeydownOultra29 = (e) => {
    if (e.key === "Escape") accountDropdownOpen.value = false;
  };

  onMounted(() => {
    document.addEventListener("click", handleDocClickOultra29);
    document.addEventListener("keydown", handleDocKeydownOultra29);
  });

  onBeforeUnmount(() => {
    document.removeEventListener("click", handleDocClickOultra29);
    document.removeEventListener("keydown", handleDocKeydownOultra29);
  });

  return {
    router,
    logs,
    summary,
    loading,
    activeFilter,
    searchQuery,
    errorMsg,
    accountDropdownOpen,
    accountMenuContainerRef,
    buildLocationTelemetry,
    resolveAccessLocation,
    formatWaktu,
    statusLabelText,
    badgeStatus,
    trEn,
    formatDescription,
    downloadLogs,
    printLog,
    illegalCountBanner,
    securityHealthScore,
    recentPreviewLogs,
    fetchLogs,
    openProfileOultra29,
    openSettingsOultra29,
    handleLogoutOultra29,
  };
}