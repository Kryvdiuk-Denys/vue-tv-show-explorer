<script setup lang="ts">
import { computed } from 'vue';

import { WATCHLIST_STATUS_LABELS } from '@/entities/watchlist';
import type { WatchlistEntryInput, WatchlistStatus } from '@/entities/watchlist';
import { stripHtml } from '@/shared/lib/strip-html';
import { Modal } from '@/shared/ui';
import type { Show } from '@/entities/show';
import WatchlistForm from './WatchlistForm.vue';

type WatchlistPreviewShow = Pick<
  Show,
  'id' | 'name' | 'image' | 'genres' | 'rating' | 'premiered'
> & Partial<Pick<Show, 'summary' | 'status'>>;

const props = withDefaults(
  defineProps<{
    modelValue: boolean;
    show: WatchlistPreviewShow | null;
    saved?: boolean;
    initialStatus?: WatchlistStatus;
    initialWatchedAt?: string | null;
    pending?: boolean;
    disabled?: boolean;
    error?: string;
  }>(),
  {
    saved: false,
    initialStatus: 'want-to-watch',
    initialWatchedAt: null,
    pending: false,
    disabled: false,
    error: '',
  },
);

const emit = defineEmits<{
  'update:modelValue': [value: boolean];
  save: [value: WatchlistEntryInput];
  cancel: [];
}>();

const isOpen = computed({
  get: () => props.modelValue,
  set: (value: boolean) => emit('update:modelValue', value),
});
const showSummary = computed(() =>
  props.show?.summary ? stripHtml(props.show.summary) : '',
);
const showYear = computed(() => {
  const premiered = props.show?.premiered;
  return premiered && /^\d{4}/.test(premiered) ? premiered.slice(0, 4) : null;
});

function cancel() {
  emit('update:modelValue', false);
  emit('cancel');
}
</script>

<template>
  <Modal
    v-model="isOpen"
    appearance="preview"
    hide-header
    :aria-label="show ? `Деталі серіалу ${show.name}` : 'Додати до Watchlist'"
    :close-on-backdrop="!disabled"
    @close="cancel"
  >
    <div
      v-if="show"
      class="watchlist-entry-modal"
    >
      <div class="watchlist-entry-modal__poster">
        <img
          v-if="show.image"
          :src="show.image"
          :alt="`Постер серіалу ${show.name}`"
        >
        <div
          v-else
          class="watchlist-entry-modal__poster-placeholder"
          aria-hidden="true"
        >
          {{ show.name.slice(0, 1).toLocaleUpperCase() }}
        </div>
        <span class="watchlist-entry-modal__status">
          {{ WATCHLIST_STATUS_LABELS[initialStatus] }}
        </span>
      </div>

      <div class="watchlist-entry-modal__content">
        <p class="watchlist-entry-modal__eyebrow">
          {{ saved ? 'ЗАПИС У WATCHLIST' : 'Додати до Watchlist' }}
        </p>
        <p
          v-if="show.genres.length"
          class="watchlist-entry-modal__genres"
        >
          {{ show.genres.join(' · ') }}
        </p>
        <h2 class="watchlist-entry-modal__title">
          {{ show.name }}
        </h2>
        <div class="watchlist-entry-modal__meta">
          <span
            v-if="show.rating !== null"
            class="watchlist-entry-modal__rating"
          >
            <span aria-hidden="true">
              ★
            </span>
            {{ show.rating.toFixed(1) }}
          </span>
          <span v-if="showYear">{{ showYear }}</span>
          <span v-if="show.status">{{ show.status }}</span>
        </div>
        <p
          v-if="showSummary"
          class="watchlist-entry-modal__summary"
        >
          {{ showSummary }}
        </p>
        <p
          v-if="error"
          class="watchlist-entry-modal__error"
          role="alert"
        >
          {{ error }}
        </p>
        <WatchlistForm
          :key="show.id"
          :initial-status="initialStatus"
          :initial-watched-at="initialWatchedAt"
          :submit-label="saved ? 'Зберегти зміни' : 'Додати'"
          :pending-label="saved ? 'Збереження…' : 'Додавання…'"
          cancel-label="Скасувати"
          :pending="pending"
          :disabled="disabled"
          @save="emit('save', $event)"
          @cancel="cancel"
        />
      </div>
    </div>
  </Modal>
</template>

<style scoped>
.watchlist-entry-modal {
  display: grid;
  grid-template-columns: minmax(12rem, 14rem) minmax(0, 1fr);
  align-items: center;
  gap: clamp(1.5rem, 4vw, 2.75rem);
}

.watchlist-entry-modal__poster {
  position: relative;
  overflow: hidden;
  aspect-ratio: 2 / 3;
  border: 1px solid rgb(255 255 255 / 14%);
  border-radius: 0.9rem;
  background: #303547;
  box-shadow: 0 1rem 2rem rgb(0 0 0 / 32%);
}

.watchlist-entry-modal__poster img,
.watchlist-entry-modal__poster-placeholder {
  display: grid;
  width: 100%;
  height: 100%;
  object-fit: cover;
  place-items: center;
}

.watchlist-entry-modal__poster-placeholder {
  color: rgb(245 246 251 / 55%);
  font-family: var(--font-display);
  font-size: 4rem;
  font-weight: 800;
}

.watchlist-entry-modal__status {
  position: absolute;
  top: 0.75rem;
  left: 0.75rem;
  padding: 0.4rem 0.65rem;
  border: 1px solid rgb(118 204 240 / 34%);
  border-radius: 99px;
  background: rgb(31 65 84 / 88%);
  color: #a9e3ff;
  font-size: 0.78rem;
  font-weight: 700;
  backdrop-filter: blur(8px);
}

.watchlist-entry-modal__content {
  display: grid;
  gap: 0.85rem;
  min-width: 0;
  padding-right: 1.25rem;
}

.watchlist-entry-modal__eyebrow,
.watchlist-entry-modal__genres,
.watchlist-entry-modal__summary {
  margin: 0;
}

.watchlist-entry-modal__eyebrow {
  color: #83c9e8;
  font-size: 0.68rem;
  font-weight: 800;
  letter-spacing: 0.12em;
  text-transform: uppercase;
}

.watchlist-entry-modal__genres {
  color: #b7bfce;
  font-size: 0.95rem;
}

.watchlist-entry-modal__title {
  margin: -0.55rem 0 0;
  font-family: var(--font-display);
  font-size: clamp(1.65rem, 3.4vw, 2.55rem);
  font-weight: 800;
  letter-spacing: -0.04em;
  line-height: 1.08;
}

.watchlist-entry-modal__meta {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.55rem;
  color: #aeb6c5;
  font-size: 0.9rem;
}

.watchlist-entry-modal__meta > span + span::before {
  content: '·';
  margin-right: 0.55rem;
  color: #778092;
}

.watchlist-entry-modal__rating {
  padding: 0.32rem 0.5rem;
  border-radius: 0.45rem;
  background: rgb(245 181 62 / 16%);
  color: #ffd16d;
  font-weight: 750;
}

.watchlist-entry-modal__summary {
  display: -webkit-box;
  overflow: hidden;
  color: #b9c0cc;
  line-height: 1.55;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 3;
}

.watchlist-entry-modal__error {
  margin: 0;
  color: #ff9a94;
}

.watchlist-entry-modal__content :deep(.watchlist-form) {
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0.85rem;
  margin-top: 0.35rem;
}

.watchlist-entry-modal__content :deep(.watchlist-form__field) {
  color: #c4cad5;
}

.watchlist-entry-modal__content :deep(.watchlist-form input),
.watchlist-entry-modal__content :deep(.watchlist-form select) {
  border-color: rgb(210 216 238 / 18%);
  border-radius: 0.55rem;
  background: rgb(14 18 30 / 48%);
  color: #f5f6fb;
  color-scheme: dark;
}

.watchlist-entry-modal__content :deep(.watchlist-form__actions) {
  grid-column: 1 / -1;
  margin-top: 0.15rem;
}

.watchlist-entry-modal__content :deep(.watchlist-form__actions button:first-child) {
  border-color: #3d82ed;
  border-radius: 0.65rem;
  background: #3d82ed;
  color: #fff;
  font-weight: 700;
}

.watchlist-entry-modal__content :deep(.watchlist-form__actions .watchlist-form__cancel) {
  border-color: rgb(210 216 238 / 24%);
  border-radius: 0.65rem;
  background: transparent;
  color: #c4cad5;
}

.watchlist-entry-modal__content :deep(.watchlist-form__actions button:focus-visible) {
  outline-color: #83c9e8;
}

.watchlist-entry-modal__content :deep(.watchlist-form__error) {
  color: #ff9a94;
}

@media (max-width: 640px) {
  .watchlist-entry-modal {
    grid-template-columns: 1fr;
    justify-items: center;
    gap: 1.25rem;
  }

  .watchlist-entry-modal__poster {
    width: min(10rem, 55vw);
  }

  .watchlist-entry-modal__content {
    width: 100%;
    padding-right: 0;
  }

  .watchlist-entry-modal__content :deep(.watchlist-form) {
    grid-template-columns: 1fr;
  }

  .watchlist-entry-modal__content :deep(.watchlist-form__actions) {
    grid-column: auto;
  }
}
</style>
