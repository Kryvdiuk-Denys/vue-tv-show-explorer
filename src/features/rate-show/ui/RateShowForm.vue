<script setup lang="ts">
import { computed, watch } from 'vue';
import { RouterLink } from 'vue-router';

import { RATING_COMMENT_MAX_LENGTH, RATING_MAX_SCORE, type Rating } from '@/entities/rating';
import { FormField } from '@/shared/ui/form-field';
import { RatingStars } from '@/shared/ui/rating-stars';
import { SectionState, type SectionStatus } from '@/shared/ui/section-state';

import { useRateShowForm } from '../model/useRateShowForm';

const props = defineProps<{
  showId: number;
  embedded?: boolean;
}>();

const emit = defineEmits<{
  saved: [rating: Rating];
  removed: [];
  dirtyChange: [dirty: boolean];
}>();

const {
  score,
  comment,
  commentAttrs,
  errors,
  hasExisting,
  isDirty,
  isLoadingRatings,
  loadError,
  isSaving,
  saveError,
  saveSucceeded,
  isRemoving,
  removeError,
  removeSucceeded,
  isBusy,
  onSubmit,
  onRemove,
  retryLoad,
  retrySave,
  retryRemove,
} = useRateShowForm(() => props.showId, {
  onSaved: (rating) => emit('saved', rating),
  onRemoved: () => emit('removed'),
});

watch(isDirty, (dirty) => emit('dirtyChange', dirty), { immediate: true });

const loadStatus = computed<SectionStatus>(() => {
  if (isLoadingRatings.value) {
    return 'loading';
  }

  return loadError.value ? 'error' : 'success';
});

const title = computed(() => (hasExisting.value ? 'Ваша рецензія' : 'Залиште рецензію'));
const submitLabel = computed(() => {
  if (isSaving.value) {
    return 'Збереження…';
  }

  return hasExisting.value ? 'Оновити рецензію' : 'Зберегти рецензію';
});
</script>

<template>
  <section
    class="rate-form"
    :class="{ 'rate-form--embedded': embedded }"
    :aria-labelledby="embedded ? undefined : 'rate-form-title'"
    :aria-label="embedded ? 'Форма рецензії' : undefined"
  >
    <h2
      v-if="!embedded"
      id="rate-form-title"
      class="rate-form__title"
    >
      {{ title }}
    </h2>
    <SectionState
      :status="loadStatus"
      loading-label="Завантажуємо вашу рецензію…"
      error-message="Не вдалося завантажити ваші рецензії."
      :detail="loadError?.message"
      @retry="retryLoad"
    >
      <form
        class="rate-form__form"
        novalidate
        @submit.prevent="onSubmit"
      >
        <fieldset
          class="rate-form__fieldset"
          :disabled="isBusy"
        >
          <FormField
            label="Оцінка"
            name="score"
            :error="errors.score"
            required
          >
            <template #default="{ labelledby, describedby, invalid }">
              <RatingStars
                v-model="score"
                :max="RATING_MAX_SCORE"
                :labelledby="labelledby"
                :describedby="describedby"
                :invalid="invalid"
              />
            </template>
          </FormField>
          <FormField
            label="Нотатка"
            name="comment"
            :error="errors.comment"
            :hint="`${comment.length}/${RATING_COMMENT_MAX_LENGTH}`"
          >
            <template #default="{ id, describedby, invalid }">
              <textarea
                :id="id"
                v-model="comment"
                v-bind="commentAttrs"
                class="rate-form__textarea"
                rows="4"
                placeholder="Що вам сподобалось або не сподобалось?"
                :aria-describedby="describedby"
                :aria-invalid="invalid"
              />
            </template>
          </FormField>
        </fieldset>

        <div class="rate-form__actions">
          <button
            class="rate-form__button rate-form__button--primary"
            type="submit"
            :disabled="isBusy"
            :aria-busy="isSaving"
          >
            <span
              v-if="isSaving"
              class="rate-form__spinner"
              aria-hidden="true"
            />
            {{ submitLabel }}
          </button>
          <button
            v-if="hasExisting"
            class="rate-form__button rate-form__button--danger"
            type="button"
            :disabled="isBusy"
            :aria-busy="isRemoving"
            @click="onRemove"
          >
            <span
              v-if="isRemoving"
              class="rate-form__spinner"
              aria-hidden="true"
            />
            {{ isRemoving ? 'Видалення…' : 'Видалити рецензію' }}
          </button>
        </div>

        <div
          v-if="saveError"
          class="rate-form__message rate-form__message--error"
          role="alert"
        >
          <p>Не вдалося зберегти рецензію: {{ saveError.message }}</p>
          <button
            class="rate-form__button"
            type="button"
            @click="retrySave"
          >
            Спробувати ще раз
          </button>
        </div>
        <div
          v-if="removeError"
          class="rate-form__message rate-form__message--error"
          role="alert"
        >
          <p>Не вдалося видалити рецензію: {{ removeError.message }}</p>
          <button
            class="rate-form__button"
            type="button"
            @click="retryRemove"
          >
            Спробувати ще раз
          </button>
        </div>
        <p
          v-if="saveSucceeded"
          class="rate-form__message rate-form__message--success"
          role="status"
        >
          Рецензію збережено.
          <RouterLink
            v-if="!embedded"
            to="/ratings"
          >
            Усі мої рецензії
          </RouterLink>
        </p>
        <p
          v-if="removeSucceeded"
          class="rate-form__message rate-form__message--success"
          role="status"
        >
          Рецензію видалено.
        </p>
      </form>
    </SectionState>
  </section>
</template>

<style scoped>
.rate-form {
  margin-top: 2rem;
  color: var(--color-text);
}

.rate-form--embedded {
  margin-top: 0;
}

.rate-form__title {
  margin: 0 0 1rem;
  font-size: 1.25rem;
}

.rate-form__form {
  display: grid;
  gap: 1rem;
  max-width: 40rem;
}

.rate-form__fieldset {
  display: grid;
  gap: 1rem;
  margin: 0;
  padding: 0;
  border: 0;
}

.rate-form__textarea {
  width: 100%;
  padding: 0.625rem 0.75rem;
  border: 1px solid var(--color-border);
  border-radius: 0.5rem;
  color: var(--color-text);
  background: var(--color-surface);
  font: inherit;
  resize: vertical;
}

.rate-form__textarea[aria-invalid='true'] {
  border-color: var(--color-danger);
}

.rate-form__actions {
  display: flex;
  flex-wrap: wrap;
  gap: 0.75rem;
}

.rate-form__button {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.625rem 1.25rem;
  border: 1px solid var(--color-border);
  border-radius: 0.5rem;
  color: var(--color-text);
  background: var(--color-surface);
  font: inherit;
  cursor: pointer;
}

.rate-form__button:hover:not(:disabled) {
  background: var(--color-surface-muted);
}

.rate-form__button--primary {
  border-color: var(--color-primary);
  color: var(--color-on-primary);
  background: var(--color-primary);
}

.rate-form__button--primary:hover:not(:disabled) {
  opacity: 0.92;
}

.rate-form__button--danger {
  border-color: var(--color-danger);
  color: var(--color-danger);
  background: transparent;
}

.rate-form__button--danger:hover:not(:disabled) {
  background: var(--color-danger-surface);
}

.rate-form__button:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.rate-form__button:focus-visible,
.rate-form__textarea:focus-visible {
  outline: 2px solid var(--color-primary);
  outline-offset: 2px;
}

.rate-form__message {
  margin: 0;
  padding: 0.75rem 1rem;
  border-radius: 0.5rem;
}

.rate-form__message p {
  margin: 0 0 0.5rem;
}

.rate-form__message--error {
  color: var(--color-danger);
  background: var(--color-danger-surface);
  border: 1px solid var(--color-danger);
}

.rate-form__message--success {
  color: #054f31;
  background: #ecfdf3;
}

.rate-form__spinner {
  width: 1rem;
  height: 1rem;
  border: 2px solid color-mix(in srgb, currentColor 35%, transparent);
  border-top-color: currentcolor;
  border-radius: 50%;
  animation: rate-form-spin 0.8s linear infinite;
}

@keyframes rate-form-spin {
  to {
    transform: rotate(360deg);
  }
}

@media (prefers-reduced-motion: reduce) {
  .rate-form__spinner {
    animation-duration: 3s;
  }
}
</style>
