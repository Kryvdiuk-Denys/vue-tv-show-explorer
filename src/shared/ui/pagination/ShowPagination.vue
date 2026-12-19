<script setup lang="ts">
withDefaults(defineProps<{
  page: number;
  hasNextPage: boolean;
  totalPages?: number;
  disabled?: boolean;
  label?: string;
}>(), {
  totalPages: 0,
  label: 'Сторінки каталогу',
});

defineEmits<{
  'page-change': [page: number];
}>();
</script>

<template>
  <nav
    class="pagination"
    :aria-label="label"
  >
    <button
      type="button"
      :disabled="disabled || page <= 1"
      @click="$emit('page-change', page - 1)"
    >
      Попередня
    </button>
    <span>
      Сторінка {{ page }}
      <template v-if="totalPages">
        з {{ totalPages }}
      </template>
    </span>
    <button
      type="button"
      :disabled="disabled || !hasNextPage"
      @click="$emit('page-change', page + 1)"
    >
      Наступна
    </button>
  </nav>
</template>

<style scoped>
.pagination {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 1rem;
  margin-top: 1.5rem;
  color: var(--color-text);
}

button {
  padding: 0.55rem 0.8rem;
  border: 1px solid var(--color-border);
  border-radius: 0.4rem;
  background: var(--color-surface);
  color: var(--color-text);
  cursor: pointer;
  font: inherit;
}

button:hover:not(:disabled) {
  background: var(--color-surface-muted);
}

button:focus-visible {
  outline: 2px solid var(--color-primary);
  outline-offset: 2px;
}

button:disabled {
  cursor: not-allowed;
  opacity: 0.5;
}
</style>
