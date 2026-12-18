<script setup>
/**
 * Wrapper Konten Sederhana Oultra Threat Hunter (Tanpa Header Ganda)
 * Developer ID / Signature: Oultra29
 */
</script>

<template>
  <div data-developer-id="Oultra29" class="min-h-screen bg-[#020611] text-slate-100 flex flex-col">
    <main class="flex-1 w-full py-6">
      <div class="th-page-container">
        <slot />
      </div>
    </main>
  </div>
</template>

<style scoped>
.th-page-container {
  max-width: 1536px;
  width: 94vw;
  margin-left: auto;
  margin-right: auto;
}
</style>