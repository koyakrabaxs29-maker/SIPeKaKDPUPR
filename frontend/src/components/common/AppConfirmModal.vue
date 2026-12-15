<template>
  <!-- Oultra29: Komponen modal konfirmasi kustom bertema aplikasi -->
  <Teleport to="body">
    <Transition name="app-modal-fade">
      <div
        v-if="modelValue"
        class="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-[2px]"
        role="dialog"
        aria-modal="true"
        :aria-labelledby="titleId"
        @click.self="onCancel"
      >
        <div class="w-full max-w-md overflow-hidden rounded-2xl border border-slate-200 bg-white text-slate-900 shadow-2xl">
          <div class="flex items-start justify-between gap-3 border-b border-slate-100 px-5 py-4">
            <div class="flex items-center gap-3">
              <div
                class="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border"
                :class="toneClasses"
              >
                <span class="text-base font-extrabold leading-none">!</span>
              </div>
              <div>
                <h3 :id="titleId" class="text-base font-extrabold tracking-tight text-slate-900">
                  {{ title }}
                </h3>
                <p v-if="subtitle" class="mt-0.5 text-xs font-medium text-slate-500">
                  {{ subtitle }}
                </p>
              </div>
            </div>
            <button
              type="button"
              class="rounded-lg p-1.5 text-sm font-bold text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
              aria-label="Tutup modal"
              @click="onCancel"
            >
              ✕
            </button>
          </div>

          <div class="px-5 py-4 text-sm leading-relaxed text-slate-700">
            <slot>{{ message }}</slot>
          </div>

          <div class="flex items-center justify-end gap-2.5 border-t border-slate-100 bg-slate-50 px-5 py-3.5">
            <button
              type="button"
              class="rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-extrabold uppercase tracking-wide text-slate-700 transition hover:bg-slate-100"
              @click="onCancel"
            >
              {{ cancelText }}
            </button>
            <button
              type="button"
              class="rounded-xl px-4 py-2 text-xs font-extrabold uppercase tracking-wide text-white shadow-sm transition"
              :class="confirmButtonClasses"
              @click="onConfirm"
            >
              {{ confirmText }}
            </button>
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<script setup lang="ts">
// Oultra29: Props & emit untuk modal konfirmasi bertema SIPeKaK DPUPR
import { computed, onBeforeUnmount, watch } from "vue";

interface Props {
  modelValue: boolean;
  title?: string;
  subtitle?: string;
  message?: string;
  confirmText?: string;
  cancelText?: string;
  variant?: "danger" | "primary";
}

const props = withDefaults(defineProps<Props>(), {
  title: "Konfirmasi Tindakan",
  subtitle: "SIPeKaK • DPUPR Kabupaten Karimun",
  message: "Apakah Anda yakin ingin melanjutkan tindakan ini?",
  confirmText: "Ya, Lanjutkan",
  cancelText: "Batal",
  variant: "danger",
});

const emit = defineEmits<{
  (e: "update:modelValue", value: boolean): void;
  (e: "confirm"): void;
  (e: "cancel"): void;
}>();

const titleId = `app-confirm-title-${Math.random().toString(36).slice(2, 8)}`;

const toneClasses = computed(() =>
  props.variant === "danger"
    ? "border-rose-200 bg-rose-50 text-rose-600"
    : "border-blue-200 bg-blue-50 text-blue-600"
);

const confirmButtonClasses = computed(() =>
  props.variant === "danger"
    ? "bg-rose-600 hover:bg-rose-700"
    : "bg-blue-600 hover:bg-blue-700"
);

function closeModal() {
  emit("update:modelValue", false);
}

function onCancel() {
  emit("cancel");
  closeModal();
}

function onConfirm() {
  emit("confirm");
  closeModal();
}

function handleKeydown(event: KeyboardEvent) {
  if (event.key === "Escape" && props.modelValue) {
    onCancel();
  }
}

watch(
  () => props.modelValue,
  (isOpen) => {
    if (isOpen) {
      window.addEventListener("keydown", handleKeydown);
    } else {
      window.removeEventListener("keydown", handleKeydown);
    }
  },
  { immediate: true }
);

onBeforeUnmount(() => {
  window.removeEventListener("keydown", handleKeydown);
});
</script>

<style scoped>
/* Oultra29: Transisi halus modal konfirmasi */
.app-modal-fade-enter-active,
.app-modal-fade-leave-active {
  transition: opacity 0.16s ease;
}
.app-modal-fade-enter-from,
.app-modal-fade-leave-to {
  opacity: 0;
}
</style>