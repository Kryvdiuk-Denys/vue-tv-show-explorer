<script setup lang="ts">
defineProps<{
  page: number;
  hasNextPage: boolean;
  disabled?: boolean;
}>();

defineEmits<{
  'page-change': [page: number];
}>();
</script>

<template>
  <nav
    class="pagination"
    aria-label="Сторінки каталогу"
  >
    <button
      type="button"
      :disabled="disabled || page <= 1"
      @click="$emit('page-change', page - 1)"
    >
      Попередня
    </button>
    <span>Сторінка {{ page }}</span>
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
}

button {
  padding: 0.55rem 0.8rem;
  border: 1px solid #cbd5e1;
  border-radius: 0.4rem;
  background: white;
  cursor: pointer;
  font: inherit;
}

button:disabled {
  cursor: not-allowed;
  opacity: 0.5;
}
</style>
