<script setup lang="ts">
import { computed } from 'vue';

import type { Show } from '@/entities/show';
import { WatchlistToggle } from '@/features/toggle-watchlist';
import { toHttpsUrl } from '@/shared/lib/https-url';
import { stripHtml } from '@/shared/lib/strip-html';

const STATUS_LABELS: Record<string, string> = {
  Running: 'Виходить',
  Ended: 'Завершений',
  'To Be Determined': 'Очікує рішення',
  'In Development': 'У розробці',
};

const props = defineProps<{
  show: Show;
}>();

const poster = computed(() => toHttpsUrl(props.show.image));
const summary = computed(() => (props.show.summary ? stripHtml(props.show.summary) : ''));
const year = computed(() => props.show.premiered?.slice(0, 4) ?? null);
const status = computed(() =>
  props.show.status ? (STATUS_LABELS[props.show.status] ?? props.show.status) : null,
);
</script>

<template>
  <header class="show-header">
    <img
      v-if="poster"
      class="show-header__poster"
      :src="poster"
      :alt="`Постер серіалу ${show.name}`"
      width="210"
      height="295"
    >
    <div class="show-header__info">
      <div class="show-header__title-row">
        <h1 class="show-header__title">
          {{ show.name }}
        </h1>
        <WatchlistToggle :show="show" />
      </div>
      <p class="show-header__meta">
        <span v-if="year">{{ year }}</span>
        <span v-if="status">{{ status }}</span>
        <span v-if="show.rating !== null">★ {{ show.rating.toFixed(1) }}</span>
      </p>
      <ul
        v-if="show.genres.length"
        class="show-header__genres"
        aria-label="Жанри"
      >
        <li
          v-for="genre in show.genres"
          :key="genre"
        >
          {{ genre }}
        </li>
      </ul>
      <p
        v-if="summary"
        class="show-header__summary"
      >
        {{ summary }}
      </p>
      <p
        v-else
        class="show-header__summary show-header__summary--empty"
      >
        Опису для цього серіалу немає.
      </p>
    </div>
  </header>
</template>

<style scoped>
.show-header {
  display: grid;
  gap: 1.25rem;
  color: var(--color-text);
}

.show-header__poster {
  width: 100%;
  max-width: 12rem;
  height: auto;
  border-radius: 0.75rem;
  background: var(--color-surface-muted);
}

.show-header__title {
  margin: 0;
  font-size: 1.75rem;
}

.show-header__title-row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.75rem 1rem;
  margin-bottom: 0.65rem;
}

.show-header__meta {
  display: flex;
  flex-wrap: wrap;
  gap: 0.75rem;
  margin: 0.5rem 0;
  color: var(--color-muted);
}

.show-header__genres {
  display: flex;
  flex-wrap: wrap;
  gap: 0.35rem;
  margin: 0 0 1rem;
  padding: 0;
  list-style: none;
}

.show-header__genres li {
  padding: 0.15rem 0.55rem;
  border-radius: 999px;
  background: var(--color-surface-muted);
  color: var(--color-primary);
  font-size: 0.8rem;
}

.show-header__summary {
  max-width: 60ch;
  margin: 0;
  line-height: 1.6;
}

.show-header__summary--empty {
  color: var(--color-muted);
}

@media (min-width: 40rem) {
  .show-header {
    grid-template-columns: 12rem minmax(0, 1fr);
    align-items: start;
  }
}
</style>
