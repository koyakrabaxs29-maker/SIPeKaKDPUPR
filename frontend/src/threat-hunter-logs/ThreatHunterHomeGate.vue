<script setup>
/**
 * Gerbang Tampilan Beranda Khusus Oultra Threat Hunter
 * Showing ThreatHunterDashboardView hanya untuk sesi oultra.hunter29;
 * pengguna lain tetap memakai HomeView operasional asli.
 * Developer ID / Signature: Oultra29
 */
import { computed, defineAsyncComponent } from "vue";
import { isOultraThreatHunterUserOultra29 } from "./threatHunterAccessSession";

const isThreatHunter = computed(() => isOultraThreatHunterUserOultra29());

const ActiveHomeComponent = computed(() =>
  isThreatHunter.value
    ? defineAsyncComponent(() => import("./ThreatHunterDashboardView.vue"))
    : defineAsyncComponent(() => import("../views/HomeView.vue"))
);
</script>

<template>
  <component :is="ActiveHomeComponent" />
</template>