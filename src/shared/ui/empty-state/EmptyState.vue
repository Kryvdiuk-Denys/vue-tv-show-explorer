<script setup lang="ts">
withDefaults(
  defineProps<{
    title?: string;
    description?: string;
  }>(),
  {
    title: 'Поки що порожньо',
    description: '',
  },
);
</script>

<template>
  <section
    class="empty-state"
    role="status"
  >
    <h2 class="empty-state__title">
      {{ title }}
    </h2>
    <p
      v-if="$slots.default || description"
      class="empty-state__description"
    >
      <slot>{{ description }}</slot>
    </p>
    <div
      v-if="$slots.action"
      class="empty-state__action"
    >
      <slot name="action" />
    </div>
  </section>
</template>

<style scoped>
.empty-state {
  display: grid;
  justify-items: center;
  gap: 0.6rem;
  padding: 2rem 1rem;
  border: 1px dashed var(--color-border);
  border-radius: 0.75rem;
  background: var(--color-surface);
  color: var(--color-text);
  text-align: center;
}

.empty-state__title,
.empty-state__description {
  margin: 0;
}

.empty-state__description {
  color: var(--color-muted);
}

.empty-state__action {
  margin-top: 0.4rem;
}
</style>
