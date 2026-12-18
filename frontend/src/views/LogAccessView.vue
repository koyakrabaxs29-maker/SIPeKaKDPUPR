<script setup>
/**
 * Wrapper halaman LogAccessView menuju direktori khusus threat-hunter-logs
 * Developer ID / Signature: Oultra29
 */
import ThreatHunterLogView from "../threat-hunter-logs/ThreatHunterLogView.vue";

defineProps({
  summaryOnly: {
    type: Boolean,
    default: false,
  },
});
</script>

<template>
  <ThreatHunterLogView :summary-only="summaryOnly" />
</template>