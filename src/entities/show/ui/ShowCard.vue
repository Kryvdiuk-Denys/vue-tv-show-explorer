<script setup lang="ts">
import { RouterLink } from 'vue-router';

import type { Show } from '../model/show';

withDefaults(
  defineProps<{
    show: Show;
    isWatchlisted?: boolean;
    watchlistDisabled?: boolean;
  }>(),
  { isWatchlisted: false, watchlistDisabled: false },
);

defineEmits<{
  bookmark: [id: number];
}>();
</script>

<template>
  <article class="show-card">
    <div class="show-card__poster">
      <img
        v-if="show.image"
        class="show-card__image"
        :src="show.image"
        :alt="`Постер серіалу ${show.name}`"
        loading="lazy"
      >
      <div
        v-else
        class="show-card__image-placeholder"
        aria-label="Постер відсутній"
      >
        <span>{{ show.name.slice(0, 1).toLocaleUpperCase() }}</span>
      </div>
      <span
        v-if="show.rating !== null"
        class="show-card__rating"
        :aria-label="`Рейтинг ${show.rating.toFixed(1)} з 10`"
      >
        <span aria-hidden="true">★</span>
        {{ show.rating.toFixed(1) }}
      </span>
    </div>

    <div class="show-card__content">
      <h2 class="show-card__title">
        {{ show.name }}
      </h2>
      <p class="show-card__meta">
        <span v-if="show.premiered">{{ show.premiered.slice(0, 4) }}</span>
        <span
          v-if="show.premiered && show.genres.length"
          aria-hidden="true"
        >·</span>
        <span v-if="show.genres.length">{{ show.genres[0] }}</span>
        <span
          v-if="show.status && (show.premiered || show.genres.length)"
          aria-hidden="true"
        >·</span>
        <span v-if="show.status">{{ show.status }}</span>
      </p>
    </div>

    <RouterLink
      class="show-card__link"
      :to="{ name: 'show-details', params: { id: show.id } }"
      :aria-label="`Відкрити детальну інформацію про серіал ${show.name}`"
    />

    <button
      class="show-card__bookmark"
      :class="{ 'show-card__bookmark--saved': isWatchlisted }"
      type="button"
      :disabled="watchlistDisabled"
      :aria-label="`${isWatchlisted ? 'Видалити' : 'Додати'} ${show.name} ${isWatchlisted ? 'зі' : 'до'} списку перегляду`"
      :aria-pressed="isWatchlisted"
      :title="isWatchlisted ? 'Видалити зі списку перегляду' : 'Додати до списку перегляду'"
      @click="$emit('bookmark', show.id)"
    >
      <svg
        viewBox="0 0 24 24"
        fill="none"
        aria-hidden="true"
      >
        <path
          d="M6.75 4.25h10.5a1.5 1.5 0 0 1 1.5 1.5v14l-6.75-4.5-6.75 4.5v-14a1.5 1.5 0 0 1 1.5-1.5Z"
          :fill="isWatchlisted ? 'currentColor' : 'none'"
          stroke="currentColor"
          stroke-width="1.7"
          stroke-linejoin="round"
        />
        <path
          v-if="!isWatchlisted"
          d="M12 7.5v5m-2.5-2.5h5"
          stroke="currentColor"
          stroke-width="1.7"
          stroke-linecap="round"
        />
      </svg>
    </button>
  </article>
</template>

<style scoped>
.show-card {
  position: relative;
  overflow: hidden;
  padding: 0.55rem;
  border: 1px solid var(--color-border);
  border-radius: 1rem;
  background: var(--color-surface);
  color: var(--color-text);
  box-shadow: 0 0.35rem 1rem rgb(24 31 39 / 6%);
  transition:
    border-color 160ms ease,
    transform 160ms ease,
    box-shadow 160ms ease;
}

.show-card:hover {
  transform: translateY(-3px);
  border-color: var(--color-primary);
  box-shadow: 0 0.8rem 1.6rem rgb(24 31 39 / 12%);
}

.show-card__poster {
  position: relative;
  overflow: hidden;
  aspect-ratio: 2 / 3;
  border-radius: 0.7rem;
  background: var(--color-surface-muted);
}

.show-card__image {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 250ms ease;
}

.show-card:hover .show-card__image {
  transform: scale(1.035);
}

.show-card__image-placeholder {
  display: grid;
  width: 100%;
  height: 100%;
  place-items: center;
  color: var(--color-muted);
  background:
    linear-gradient(145deg, transparent 49.8%, rgb(116 108 98 / 9%) 50%, transparent 50.2%),
    var(--color-surface-muted);
}

.show-card__image-placeholder span {
  font-family: var(--font-display);
  font-size: 4rem;
  font-weight: 800;
}

.show-card__rating {
  position: absolute;
  z-index: 2;
  top: 0.65rem;
  left: 0.65rem;
  display: inline-flex;
  align-items: center;
  gap: 0.3rem;
  padding: 0.38rem 0.55rem;
  border: 1px solid rgb(255 255 255 / 28%);
  border-radius: 99px;
  color: #fff;
  background: rgb(26 30 35 / 78%);
  font-size: 0.82rem;
  font-weight: 750;
  font-variant-numeric: tabular-nums;
  backdrop-filter: blur(7px);
  pointer-events: none;
}

.show-card__rating span {
  color: #ffc75e;
}

.show-card__content {
  min-height: 4.15rem;
  padding: 0.8rem 0.4rem 0.4rem;
}

.show-card__title {
  overflow: hidden;
  margin: 0;
  font-family: var(--font-display);
  font-size: 1.05rem;
  font-weight: 750;
  letter-spacing: -0.025em;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.show-card__meta {
  display: flex;
  flex-wrap: wrap;
  gap: 0.3rem 0.45rem;
  margin: 0.35rem 0 0;
  color: var(--color-muted);
  font-size: 0.76rem;
}

.show-card__link {
  position: absolute;
  z-index: 1;
  inset: 0;
  border-radius: inherit;
}

.show-card__link:focus-visible {
  outline: 3px solid var(--color-primary);
  outline-offset: -3px;
}

.show-card__bookmark {
  position: absolute;
  z-index: 3;
  top: 1.15rem;
  right: 1.15rem;
  display: grid;
  width: 2.45rem;
  height: 2.45rem;
  place-items: center;
  border: 1px solid rgb(255 255 255 / 35%);
  border-radius: 50%;
  background: rgb(26 30 35 / 72%);
  color: #fff;
  cursor: pointer;
  backdrop-filter: blur(7px);
  transition:
    background-color 150ms ease,
    transform 150ms ease;
}

.show-card__bookmark:hover {
  transform: scale(1.06);
  background: var(--color-primary);
}

.show-card__bookmark--saved {
  color: #ffc75e;
  background: rgb(26 30 35 / 88%);
}

.show-card__bookmark--saved:hover {
  color: #fff;
}

.show-card__bookmark:focus-visible {
  outline: 3px solid var(--color-primary);
  outline-offset: 3px;
}

.show-card__bookmark svg {
  width: 1.25rem;
  height: 1.25rem;
}

@media (prefers-reduced-motion: reduce) {
  .show-card,
  .show-card__image,
  .show-card__bookmark {
    transition: none;
  }
}
</style>
