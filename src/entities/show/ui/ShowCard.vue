<script setup lang="ts">
import type { Show } from '../model/show';

defineProps<{
  show: Show;
}>();

defineEmits<{
  select: [id: number];
}>();
</script>

<template>
  <article class="show-card">
    <img
      v-if="show.image"
      class="show-card__image"
      :src="show.image"
      :alt="`${show.name} poster`"
      loading="lazy"
    >
    <div class="show-card__content">
      <h2 class="show-card__title">
        {{ show.name }}
      </h2>
      <p class="show-card__meta">
        <span v-if="show.premiered">{{ show.premiered.slice(0, 4) }}</span>
        <span v-if="show.rating !== null">★ {{ show.rating.toFixed(1) }}</span>
      </p>
      <ul
        v-if="show.genres.length"
        class="show-card__genres"
        aria-label="Жанри"
      >
        <li
          v-for="genre in show.genres"
          :key="genre"
        >
          {{ genre }}
        </li>
      </ul>
      <button
        class="show-card__button"
        type="button"
        @click="$emit('select', show.id)"
      >
        Детальніше
      </button>
    </div>
  </article>
</template>

<style scoped>
.show-card {
  display: grid;
  grid-template-columns: 6rem minmax(0, 1fr);
  gap: 1rem;
  min-height: 10rem;
  overflow: hidden;
  border: 1px solid var(--color-border);
  border-radius: 0.75rem;
  background: var(--color-surface);
  color: var(--color-text);
}

.show-card__image {
  width: 6rem;
  height: 100%;
  min-height: 10rem;
  object-fit: cover;
  background: var(--color-surface-muted);
}

.show-card__content {
  display: flex;
  align-items: flex-start;
  flex-direction: column;
  padding: 0.85rem 0.85rem 0.85rem 0;
}

.show-card__title {
  margin: 0;
  font-size: 1rem;
}

.show-card__meta {
  display: flex;
  gap: 0.75rem;
  margin: 0.45rem 0;
  color: var(--color-muted);
  font-size: 0.9rem;
}

.show-card__genres {
  display: flex;
  flex-wrap: wrap;
  gap: 0.35rem;
  margin: 0 0 0.75rem;
  padding: 0;
  list-style: none;
}

.show-card__genres li {
  padding: 0.15rem 0.45rem;
  border-radius: 999px;
  background: var(--color-surface-muted);
  color: var(--color-primary);
  font-size: 0.75rem;
}

.show-card__button {
  margin-top: auto;
  padding: 0.45rem 0.7rem;
  border: 0;
  border-radius: 0.4rem;
  background: var(--color-primary);
  color: var(--color-on-primary);
  cursor: pointer;
  font: inherit;
}

.show-card__button:hover {
  opacity: 0.92;
}

.show-card__button:focus-visible {
  outline: 2px solid var(--color-primary);
  outline-offset: 2px;
}
</style>