<script setup lang="ts">
import { computed, ref, watch } from 'vue';

import { RatingStars } from '@/shared/ui/rating-stars';

import { RATING_MAX_SCORE } from '../model/ratingSchema';
import type { Rating } from '../model/types';

const props = defineProps<{
  rating: Rating;
  pending?: boolean;
  poster?: string | null;
  posterAlt?: string;
}>();

const emit = defineEmits<{
  edit: [showId: number];
  remove: [showId: number];
}>();

defineSlots<{
  title?(props: { showId: number }): unknown;
  actions?(props: { rating: Rating }): unknown;
}>();

const isConfirming = ref(false);
const posterFailed = ref(false);

watch(
  () => props.poster,
  () => {
    posterFailed.value = false;
  },
);

const initial = computed(() => (props.posterAlt ?? '').replace(/^Постер:\s*/, '').charAt(0).toUpperCase() || '?');

const updatedAt = computed(() =>
  new Date(props.rating.updatedAt).toLocaleDateString('uk-UA', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }),
);

function confirmRemove(): void {
  isConfirming.value = false;
  emit('remove', props.rating.showId);
}
</script>

<template>
  <article class="rating-card">
    <div class="rating-card__poster">
      <img
        v-if="poster && !posterFailed"
        class="rating-card__image"
        :src="poster"
        :alt="posterAlt ?? ''"
        width="210"
        height="295"
        loading="lazy"
        @error="posterFailed = true"
      >
      <span
        v-else
        class="rating-card__fallback"
        aria-hidden="true"
      >
        {{ initial }}
      </span>
    </div>
    <div class="rating-card__body">
      <header class="rating-card__header">
        <h3 class="rating-card__title">
          <slot
            name="title"
            :show-id="rating.showId"
          >
            Серіал №{{ rating.showId }}
          </slot>
        </h3>
        <RatingStars
          :model-value="rating.score"
          :max="RATING_MAX_SCORE"
          readonly
        />
      </header>
      <p
        v-if="rating.comment"
        class="rating-card__comment"
      >
        {{ rating.comment }}
      </p>
      <p class="rating-card__date">
        Оновлено {{ updatedAt }}
      </p>
      <footer class="rating-card__actions">
        <button
          class="rating-card__button"
          type="button"
          :disabled="pending"
          aria-haspopup="dialog"
          @click="emit('edit', rating.showId)"
        >
          Редагувати
        </button>
        <slot
          name="actions"
          :rating="rating"
        />
        <template v-if="isConfirming">
          <button
            class="rating-card__button rating-card__button--danger"
            type="button"
            :disabled="pending"
            @click="confirmRemove"
          >
            Так, видалити
          </button>
          <button
            class="rating-card__button"
            type="button"
            @click="isConfirming = false"
          >
            Скасувати
          </button>
        </template>
        <button
          v-else
          class="rating-card__button"
          type="button"
          :disabled="pending"
          :aria-busy="pending"
          @click="isConfirming = true"
        >
          {{ pending ? 'Видалення…' : 'Видалити' }}
        </button>
      </footer>
    </div>
  </article>
</template>

<style scoped>
.rating-card {
  display: grid;
  grid-template-columns: 4.5rem minmax(0, 1fr);
  gap: 1rem;
  padding: 1rem;
  border: 1px solid var(--color-border);
  border-radius: 0.75rem;
  background: var(--color-surface);
  color: var(--color-text);
}

.rating-card__poster {
  align-self: start;
  width: 4.5rem;
  aspect-ratio: 2 / 3;
  overflow: hidden;
  border-radius: 0.5rem;
  background: var(--color-surface-muted);
}

.rating-card__image {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.rating-card__fallback {
  display: grid;
  width: 100%;
  height: 100%;
  place-items: center;
  color: var(--color-muted);
  font-size: 1.5rem;
  font-weight: 700;
}

.rating-card__body {
  display: grid;
  gap: 0.5rem;
  min-width: 0;
}

.rating-card__header {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 0.5rem;
}

.rating-card__title {
  margin: 0;
  font-size: 1.0625rem;
}

.rating-card__comment {
  margin: 0;
  white-space: pre-line;
  overflow-wrap: anywhere;
}

.rating-card__date {
  margin: 0;
  color: var(--color-muted);
  font-size: 0.875rem;
}

.rating-card__actions {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.5rem;
}

.rating-card__button {
  padding: 0.375rem 0.875rem;
  border: 1px solid var(--color-border);
  border-radius: 0.5rem;
  color: var(--color-text);
  background: var(--color-surface);
  font: inherit;
  font-size: 0.875rem;
  cursor: pointer;
}

.rating-card__button:hover:not(:disabled) {
  background: var(--color-surface-muted);
}

.rating-card__button--danger {
  border-color: var(--color-danger);
  color: #fff;
  background: var(--color-danger);
}

.rating-card__button--danger:hover:not(:disabled) {
  background: var(--color-danger-surface);
  color: var(--color-danger);
}

.rating-card__button:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.rating-card__button:focus-visible {
  outline: 2px solid var(--color-primary);
  outline-offset: 2px;
}
</style>
