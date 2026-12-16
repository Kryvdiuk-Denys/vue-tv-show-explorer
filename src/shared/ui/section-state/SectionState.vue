<script setup lang="ts">
import type { SectionStatus } from './sectionStatus';

withDefaults(
  defineProps<{
    status: SectionStatus;
    loadingLabel?: string;
    errorMessage?: string;
    detail?: string;
    emptyMessage?: string;
  }>(),
  {
    loadingLabel: 'Завантаження…',
    errorMessage: 'Не вдалося завантажити дані.',
    detail: undefined,
    emptyMessage: 'Тут поки що порожньо.',
  },
);

const emit = defineEmits<{
  retry: [];
}>();

defineSlots<{
  default(): unknown;
}>();
</script>

<template>
  <div
    v-if="status === 'loading'"
    class="section-state"
    role="status"
    aria-live="polite"
  >
    <span
      class="section-state__spinner"
      aria-hidden="true"
    />
    {{ loadingLabel }}
  </div>
  <div
    v-else-if="status === 'error'"
    class="section-state section-state--error"
    role="alert"
  >
    <p class="section-state__message">
      {{ errorMessage }}
    </p>
    <p
      v-if="detail"
      class="section-state__detail"
    >
      {{ detail }}
    </p>
    <button
      class="section-state__retry"
      type="button"
      @click="emit('retry')"
    >
      Спробувати ще раз
    </button>
  </div>
  <p
    v-else-if="status === 'empty'"
    class="section-state"
  >
    {{ emptyMessage }}
  </p>
  <slot v-else />
</template>

<style scoped>
.section-state {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.5rem;
  margin: 0;
  padding: 1rem;
  border: 1px dashed #c8d0de;
  border-radius: 0.75rem;
  color: #5b6477;
}

.section-state--error {
  flex-direction: column;
  align-items: flex-start;
  border-color: #f0b4ae;
  color: #912018;
  background: #fef3f2;
}

.section-state__message,
.section-state__detail {
  margin: 0;
}

.section-state__detail {
  font-size: 0.875rem;
  opacity: 0.85;
}

.section-state__retry {
  padding: 0.5rem 1rem;
  border: 1px solid #912018;
  border-radius: 0.5rem;
  color: #912018;
  background: #fff;
  font: inherit;
  cursor: pointer;
}

.section-state__retry:hover {
  background: #fee4e2;
}

.section-state__retry:focus-visible {
  outline: 2px solid #2563eb;
  outline-offset: 2px;
}

.section-state__spinner {
  width: 1rem;
  height: 1rem;
  border: 2px solid #c8d0de;
  border-top-color: #2563eb;
  border-radius: 50%;
  animation: section-state-spin 0.8s linear infinite;
}

@keyframes section-state-spin {
  to {
    transform: rotate(360deg);
  }
}

@media (prefers-reduced-motion: reduce) {
  .section-state__spinner {
    animation-duration: 3s;
  }
}
</style>
