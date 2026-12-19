<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue';
import { RouterLink } from 'vue-router';

import { RatingCard, useRatingStore } from '@/entities/rating';
import { RateShowModal } from '@/features/rate-show';
import { paginateItems } from '@/shared/lib';
import { useAsyncAction } from '@/shared/lib/use-async-action';
import { ShowPagination } from '@/shared/ui';
import { SectionState, type SectionStatus } from '@/shared/ui/section-state';

import { useShowPreviews } from './model/useShowPreviews';

type SortKey = 'recent' | 'highest' | 'lowest';
const RATINGS_PER_PAGE = 10;

const store = useRatingStore();
const { previewFor } = useShowPreviews(() => store.ratings.map((rating) => rating.showId));

const sortKey = ref<SortKey>('recent');
const page = ref(1);
const removingShowId = ref<number | null>(null);
const notice = ref<string | null>(null);
const editingShowId = ref<number | null>(null);
const isEditOpen = ref(false);

const loadRequest = useAsyncAction(() => store.load());
const removeRequest = useAsyncAction((showId: number) => store.remove(showId));

const sortedRatings = computed(() => {
  const byRecent = (a: { updatedAt: string }, b: { updatedAt: string }) =>
    b.updatedAt.localeCompare(a.updatedAt);
  const items = [...store.ratings];

  switch (sortKey.value) {
    case 'highest':
      return items.sort((a, b) => b.score - a.score || byRecent(a, b));
    case 'lowest':
      return items.sort((a, b) => a.score - b.score || byRecent(a, b));
    default:
      return items.sort(byRecent);
  }
});
const ratingsPagination = computed(() =>
  paginateItems(sortedRatings.value, page.value, RATINGS_PER_PAGE),
);

const status = computed<SectionStatus>(() => {
  if (loadRequest.isPending.value) {
    return 'loading';
  }

  if (loadRequest.isError.value) {
    return 'error';
  }

  return store.count === 0 ? 'empty' : 'success';
});

async function handleRemove(showId: number): Promise<void> {
  removingShowId.value = showId;
  notice.value = null;

  await removeRequest.run(showId);

  notice.value = removeRequest.isSuccess.value ? 'Рецензію видалено.' : null;
  removingShowId.value = null;
}

async function retryRemove(): Promise<void> {
  notice.value = null;

  await removeRequest.retry();

  notice.value = removeRequest.isSuccess.value ? 'Рецензію видалено.' : null;
}

function openEdit(showId: number): void {
  notice.value = null;
  editingShowId.value = showId;
  isEditOpen.value = true;
}

onMounted(() => {
  void loadRequest.run();
});

watch(sortKey, () => {
  page.value = 1;
});

watch(
  () => ratingsPagination.value.page,
  (normalizedPage) => {
    page.value = normalizedPage;
  },
);

function changePage(nextPage: number): void {
  page.value = nextPage;
}
</script>

<template>
  <section class="page ratings-page">
    <h1>Мої рецензії</h1>

    <p
      v-if="store.count > 0"
      class="ratings-page__summary"
    >
      Рецензій: {{ store.count }} · Середня оцінка: {{ store.averageScore }}
    </p>

    <div
      v-if="store.count > 1"
      class="ratings-page__toolbar"
    >
      <label for="ratings-sort">
        Сортування
      </label>
      <select
        id="ratings-sort"
        v-model="sortKey"
        class="ratings-page__select"
      >
        <option value="recent">
          Спочатку нові
        </option>
        <option value="highest">
          Спочатку найвищі оцінки
        </option>
        <option value="lowest">
          Спочатку найнижчі оцінки
        </option>
      </select>
    </div>

    <p
      v-if="notice"
      class="ratings-page__notice"
      role="status"
    >
      {{ notice }}
    </p>
    <div
      v-if="removeRequest.isError.value"
      class="ratings-page__error"
      role="alert"
    >
      <p>Не вдалося видалити рецензію: {{ removeRequest.error.value?.message }}</p>
      <button
        type="button"
        @click="retryRemove"
      >
        Спробувати ще раз
      </button>
    </div>

    <SectionState
      :status="status"
      loading-label="Завантажуємо ваші рецензії…"
      error-message="Не вдалося завантажити рецензії."
      :detail="loadRequest.error.value?.message"
      empty-message="Ви ще не залишили жодної рецензії."
      @retry="loadRequest.retry"
    >
      <ul class="ratings-page__list">
        <li
          v-for="rating in ratingsPagination.items"
          :key="rating.showId"
        >
          <RatingCard
            :rating="rating"
            :pending="removingShowId === rating.showId && removeRequest.isPending.value"
            :poster="previewFor(rating.showId).poster"
            :poster-alt="`Постер: ${previewFor(rating.showId).title}`"
            @edit="openEdit"
            @remove="handleRemove"
          >
            <template #title="{ showId }">
              <RouterLink :to="{ name: 'show-details', params: { id: showId } }">
                {{ previewFor(showId).title }}
              </RouterLink>
            </template>
            <template #actions="{ rating: item }">
              <RouterLink
                class="ratings-page__link"
                :to="{ name: 'show-details', params: { id: item.showId } }"
              >
                Сторінка серіалу
              </RouterLink>
            </template>
          </RatingCard>
        </li>
      </ul>
      <ShowPagination
        v-if="ratingsPagination.totalPages > 1"
        :page="ratingsPagination.page"
        :total-pages="ratingsPagination.totalPages"
        :has-next-page="ratingsPagination.hasNextPage"
        label="Сторінки оцінок"
        @page-change="changePage"
      />
    </SectionState>

    <RateShowModal
      v-model="isEditOpen"
      :show-id="editingShowId"
      :show-title="editingShowId === null ? '' : previewFor(editingShowId).title"
      @saved="notice = 'Рецензію оновлено.'"
      @removed="notice = 'Рецензію видалено.'"
    />

    <RouterLink
      v-if="status === 'empty'"
      class="ratings-page__catalog"
      to="/shows"
    >
      Перейти до каталогу
    </RouterLink>
  </section>
</template>

<style scoped>
.ratings-page__summary {
  color: var(--color-muted);
}

.ratings-page__toolbar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.5rem;
  margin-bottom: 1rem;
}

.ratings-page__select {
  padding: 0.5rem 0.75rem;
  border: 1px solid var(--color-border);
  border-radius: 0.5rem;
  color: var(--color-text);
  background: var(--color-surface);
  font: inherit;
}

.ratings-page__select:focus-visible {
  outline: 2px solid var(--color-primary);
  outline-offset: 2px;
}

.ratings-page__list {
  display: grid;
  gap: 0.75rem;
  margin: 0;
  padding: 0;
  list-style: none;
}

.ratings-page__notice {
  padding: 0.75rem 1rem;
  border-radius: 0.5rem;
  color: #054f31;
  background: #ecfdf3;
}

.ratings-page__error {
  padding: 0.75rem 1rem;
  border: 1px solid var(--color-danger);
  border-radius: 0.5rem;
  color: var(--color-danger);
  background: var(--color-danger-surface);
}

.ratings-page__error p {
  margin: 0 0 0.5rem;
}

.ratings-page__link,
.ratings-page__catalog {
  color: var(--color-primary);
}

.ratings-page__link:focus-visible,
.ratings-page__catalog:focus-visible {
  outline: 2px solid var(--color-primary);
  outline-offset: 2px;
  border-radius: 0.25rem;
}
</style>