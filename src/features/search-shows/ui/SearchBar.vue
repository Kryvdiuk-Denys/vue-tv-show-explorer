<script setup lang="ts">
import InputText from 'primevue/inputtext';

defineProps<{
  modelValue: string;
}>();

const emit = defineEmits<{
  'update:modelValue': [value: string];
}>();
</script>

<template>
  <label class="search-bar">
    <span class="search-bar__label">Пошук серіалів</span>
    <InputText
      :model-value="modelValue"
      type="search"
      placeholder="Наприклад, Friends"
      autocomplete="off"
      @update:model-value="emit('update:modelValue', $event ?? '')"
    />
  </label>
</template>

<style scoped>
.search-bar {
  display: grid;
  gap: 0.4rem;
  width: min(100%, 28rem);
  color: var(--color-text);
  --p-inputtext-background: var(--color-surface);
  --p-inputtext-color: var(--color-text);
  --p-inputtext-border-color: var(--color-border);
}

.search-bar__label {
  font-size: 0.9rem;
  font-weight: 600;
}

.search-bar :deep(.p-inputtext) {
  width: 100%;
}
</style>
