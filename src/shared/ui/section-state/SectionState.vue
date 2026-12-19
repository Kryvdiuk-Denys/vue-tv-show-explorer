<script setup lang="ts">
import Button from 'primevue/button';
import ProgressSpinner from 'primevue/progressspinner';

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
    >
      <ProgressSpinner
        stroke-width="6"
        aria-hidden="true"
      />
    </span>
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
    <Button
      class="section-state__retry"
      type="button"
      severity="danger"
      outlined
      @click="emit('retry')"
    >
      Спробувати ще раз
    </Button>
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
  border: 1px dashed var(--color-border);
  border-radius: 0.75rem;
  color: var(--color-muted);
}

.section-state--error {
  flex-direction: column;
  align-items: flex-start;
  border-color: var(--color-danger);
  color: var(--color-danger);
  background: var(--color-danger-surface);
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
  cursor: pointer;
}

.section-state__retry:focus-visible {
  outline: 2px solid var(--color-primary);
  outline-offset: 2px;
}

.section-state__spinner {
  display: inline-flex;
  width: 1rem;
  height: 1rem;
}

.section-state__spinner :deep(.p-progressspinner) {
  width: 1rem;
  height: 1rem;
}

@media (prefers-reduced-motion: reduce) {
  .section-state__spinner :deep(.p-progressspinner-circle) {
    animation-duration: 3s;
  }
}
</style>
