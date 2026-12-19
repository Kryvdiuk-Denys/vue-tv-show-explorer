<script setup lang="ts">
defineProps<{
  modelValue: string;
}>();

defineEmits<{
  'update:modelValue': [value: string];
}>();
</script>

<template>
  <label class="search-bar">
    <span class="search-bar__label">Пошук серіалів</span>
    <input
      :value="modelValue"
      type="search"
      placeholder="Наприклад, Friends"
      autocomplete="off"
      @input="$emit('update:modelValue', ($event.target as HTMLInputElement).value)"
    >
  </label>
</template>

<style scoped>
.search-bar {
  display: grid;
  gap: 0.4rem;
  width: min(100%, 28rem);
  color: var(--color-text);
}

.search-bar__label {
  font-size: 0.9rem;
  font-weight: 600;
}

input {
  min-height: 2.75rem;
  padding: 0.65rem 0.8rem;
  border: 1px solid var(--color-border);
  border-radius: 0.45rem;
  background: var(--color-surface);
  color: var(--color-text);
  font: inherit;
}

input:focus-visible {
  outline: 2px solid var(--color-primary);
  outline-offset: 2px;
}
</style>
