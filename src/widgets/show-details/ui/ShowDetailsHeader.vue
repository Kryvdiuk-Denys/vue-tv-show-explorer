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
    <div class="show-header__poster-wrap">
      <img
        v-if="poster"
        class="show-header__poster"
        :src="poster"
        :alt="`Постер серіалу ${show.name}`"
        width="210"
        height="295"
      >
      <div
        v-else
        class="show-header__poster show-header__poster--empty"
        aria-hidden="true"
      >
        {{ show.name.slice(0, 1).toLocaleUpperCase() }}
      </div>
    </div>

    <div class="show-header__info">
      <p class="show-header__eyebrow">
        ТВ-СЕРІАЛ <span aria-hidden="true">/</span> TV EXPLORER
      </p>
      <div class="show-header__title-row">
        <h1 class="show-header__title">
          {{ show.name }}
        </h1>
        <WatchlistToggle :show="show" />
      </div>
      <p class="show-header__meta">
        <span
          v-if="year"
          class="show-header__meta-item"
        >{{ year }}</span>
        <span
          v-if="status"
          class="show-header__meta-item"
        >{{ status }}</span>
        <span
          v-if="show.rating !== null"
          class="show-header__meta-item show-header__meta-item--rating"
        ><span aria-hidden="true">★</span> {{ show.rating.toFixed(1) }}</span>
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
  grid-template-columns: minmax(13rem, 0.72fr) minmax(0, 1.8fr);
  align-items: center;
  gap: clamp(1.5rem, 4vw, 3.5rem);
  padding: clamp(1.25rem, 4vw, 3rem);
  border: 1px solid var(--color-border);
  border-radius: 1.25rem;
  background:
    radial-gradient(ellipse at 2% 2%, rgb(217 67 47 / 9%), transparent 48%),
    linear-gradient(130deg, var(--color-surface-muted), var(--color-surface) 64%);
  color: var(--color-text);
}

.show-header__poster-wrap {
  width: min(100%, 16rem);
  justify-self: center;
}

.show-header__poster {
  width: 100%;
  aspect-ratio: 2 / 3;
  border: 1px solid rgb(255 255 255 / 28%);
  border-radius: 1rem;
  background: var(--color-surface-muted);
  box-shadow: 0 1.2rem 2.4rem rgb(18 24 31 / 18%);
  object-fit: cover;
}

.show-header__poster--empty {
  display: grid;
  place-items: center;
  color: var(--color-muted);
  font-family: var(--font-display);
  font-size: 6rem;
  font-weight: 800;
}

.show-header__info {
  min-width: 0;
}

.show-header__eyebrow {
  margin: 0 0 0.75rem;
  color: var(--color-primary);
  font-size: 0.68rem;
  font-weight: 800;
  letter-spacing: 0.13em;
}

.show-header__eyebrow span {
  padding: 0 0.2rem;
  color: var(--color-muted);
}

.show-header__title {
  margin: 0;
  font-family: var(--font-display);
  font-size: clamp(2rem, 4.2vw, 3.6rem);
  font-weight: 800;
  letter-spacing: -0.045em;
  line-height: 1.02;
}

.show-header__title-row {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-start;
  justify-content: space-between;
  gap: 1rem;
  margin-bottom: 1rem;
}

.show-header__meta {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.5rem;
  margin: 0 0 1.1rem;
  color: var(--color-muted);
}

.show-header__meta-item {
  padding: 0.4rem 0.7rem;
  border: 1px solid var(--color-border);
  border-radius: 999px;
  background: var(--color-surface);
  font-size: 0.82rem;
  font-weight: 650;
}

.show-header__meta-item--rating {
  border-color: transparent;
  background: var(--color-primary);
  color: var(--color-on-primary);
}

.show-header__genres {
  display: flex;
  flex-wrap: wrap;
  gap: 0.45rem;
  margin: 0 0 1.2rem;
  padding: 0;
  list-style: none;
}

.show-header__genres li {
  padding: 0.35rem 0.7rem;
  border: 1px solid var(--color-border);
  border-radius: 999px;
  background: var(--color-surface);
  color: var(--color-text);
  font-size: 0.78rem;
  font-weight: 650;
}

.show-header__summary {
  max-width: 68ch;
  margin: 0;
  color: var(--color-muted);
  line-height: 1.6;
}

.show-header__summary--empty {
  color: var(--color-muted);
}

@media (max-width: 680px) {
  .show-header {
    grid-template-columns: minmax(0, 1fr);
    gap: 1.5rem;
  }

  .show-header__poster-wrap {
    width: min(65%, 13rem);
  }

  .show-header__title-row {
    align-items: flex-start;
  }

  .show-header__title {
    font-size: clamp(1.8rem, 9vw, 2.8rem);
  }
}
</style>
