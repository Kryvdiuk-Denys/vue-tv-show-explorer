<script setup lang="ts">
withDefaults(
  defineProps<{
    title?: string;
    message?: string;
    retryLabel?: string;
  }>(),
  {
    title: 'Не вдалося завантажити дані',
    message: '',
    retryLabel: '',
  },
);

defineEmits<{
  retry: [];
}>();
</script>

<template>
  <section
    class="error-state"
    role="alert"
  >
    <h2 class="error-state__title">
      {{ title }}
    </h2>
    <p
      v-if="$slots.default || message"
      class="error-state__message"
    >
      <slot>{{ message }}</slot>
    </p>
    <div
      v-if="$slots.action"
      class="error-state__action"
    >
      <slot name="action" />
    </div>
    <button
      v-else-if="retryLabel"
      class="error-state__retry"
      type="button"
      @click="$emit('retry')"
    >
      {{ retryLabel }}
    </button>
  </section>
</template>

<style scoped>
.error-state {
  display: grid;
  justify-items: start;
  gap: 0.6rem;
  padding: 1rem;
  border: 1px solid #fecaca;
  border-radius: 0.6rem;
  background: #fef2f2;
  color: #991b1b;
}

.error-state__title,
.error-state__message {
  margin: 0;
}

.error-state__retry {
  padding: 0.5rem 0.75rem;
  border: 0;
  border-radius: 0.4rem;
  background: #991b1b;
  color: #fff;
  cursor: pointer;
  font: inherit;
}
</style>
