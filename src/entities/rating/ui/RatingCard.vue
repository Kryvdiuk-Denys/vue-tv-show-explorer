<script setup lang="ts">
import { computed, ref } from 'vue';

import { RatingStars } from '@/shared/ui/rating-stars';

import { RATING_MAX_SCORE } from '../model/ratingSchema';
import type { Rating } from '../model/types';

const props = defineProps<{
  rating: Rating;
  pending?: boolean;
}>();

const emit = defineEmits<{
  remove: [showId: number];
}>();

defineSlots<{
  title?(props: { showId: number }): unknown;
  actions?(props: { rating: Rating }): unknown;
}>();

const isConfirming = ref(false);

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
  </article>
</template>

<style scoped>
.rating-card {
  display: grid;
  gap: 0.5rem;
  padding: 1rem;
  border: 1px solid #e1e6ef;
  border-radius: 0.75rem;
  background: #fff;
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
  color: #5b6477;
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
  border: 1px solid #c8d0de;
  border-radius: 0.5rem;
  color: inherit;
  background: #fff;
  font: inherit;
  font-size: 0.875rem;
  cursor: pointer;
}

.rating-card__button--danger {
  border-color: #b42318;
  color: #fff;
  background: #b42318;
}

.rating-card__button:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.rating-card__button:focus-visible {
  outline: 2px solid #2563eb;
  outline-offset: 2px;
}
</style>
