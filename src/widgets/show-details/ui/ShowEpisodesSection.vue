<script setup lang="ts">
import { computed, ref, watch } from 'vue';

import { formatAirDate, useShowEpisodes } from '@/entities/episode';
import { paginateItems } from '@/shared/lib';
import { ShowPagination } from '@/shared/ui';
import { SectionState, type SectionStatus } from '@/shared/ui/section-state';

const EPISODES_PER_PAGE = 10;

const props = defineProps<{
  showId: number;
}>();

const { seasons, selectedSeason, visibleEpisodes, isLoading, isError, isEmpty, error, retry } =
  useShowEpisodes(() => props.showId);
const page = ref(1);
const episodePagination = computed(() =>
  paginateItems(visibleEpisodes.value, page.value, EPISODES_PER_PAGE),
);

const status = computed<SectionStatus>(() => {
  if (isLoading.value) {
    return 'loading';
  }

  if (isError.value) {
    return 'error';
  }

  return isEmpty.value ? 'empty' : 'success';
});

watch([selectedSeason, () => props.showId], () => {
  page.value = 1;
});

watch(
  () => episodePagination.value.page,
  (normalizedPage) => {
    page.value = normalizedPage;
  },
);

function changePage(nextPage: number): void {
  page.value = nextPage;
}
</script>

<template>
  <section
    class="episodes-section"
    aria-labelledby="episodes-section-title"
  >
    <h2
      id="episodes-section-title"
      class="episodes-section__title"
    >
      Епізоди
    </h2>
    <SectionState
      :status="status"
      loading-label="Завантажуємо епізоди…"
      error-message="Не вдалося завантажити епізоди."
      :detail="error?.message"
      empty-message="Для цього серіалу TVmaze не має списку епізодів."
      @retry="retry"
    >
      <div class="episodes-section__toolbar">
        <label
          class="episodes-section__label"
          for="episodes-season"
        > Сезон </label>
        <select
          id="episodes-season"
          v-model.number="selectedSeason"
          class="episodes-section__select"
        >
          <option
            v-for="item in seasons"
            :key="item.season"
            :value="item.season"
          >
            Сезон {{ item.season }} ({{ item.episodes.length }})
          </option>
        </select>
      </div>
      <ol class="episodes-section__list">
        <li
          v-for="episode in episodePagination.items"
          :key="episode.id"
          class="episode"
        >
          <div class="episode__header">
            <span class="episode__code">{{ episode.code }}</span>
            <h3 class="episode__name">
              {{ episode.name }}
            </h3>
            <span
              v-if="episode.rating !== null"
              class="episode__rating"
              :title="`Рейтинг ${episode.rating}`"
            >
              ★ {{ episode.rating }}
            </span>
          </div>
          <p class="episode__meta">
            {{ formatAirDate(episode.airDate) }}
            <template v-if="episode.runtime">
              · {{ episode.runtime }} хв
            </template>
          </p>
          <p
            v-if="episode.summary"
            class="episode__summary"
          >
            {{ episode.summary }}
          </p>
        </li>
      </ol>
      <ShowPagination
        v-if="episodePagination.totalPages > 1"
        :page="episodePagination.page"
        :total-pages="episodePagination.totalPages"
        :has-next-page="episodePagination.hasNextPage"
        label="Сторінки епізодів"
        @page-change="changePage"
      />
    </SectionState>
  </section>
</template>

<style scoped>
.episodes-section {
  margin-top: 2rem;
  color: var(--color-text);
}

.episodes-section__title {
  display: flex;
  align-items: center;
  gap: 0.7rem;
  margin: 0 0 1rem;
  font-family: var(--font-display);
  font-size: clamp(1.35rem, 3vw, 1.75rem);
  letter-spacing: -0.025em;
}

.episodes-section__title::before {
  width: 0.25rem;
  height: 1.4em;
  border-radius: 999px;
  background: var(--color-primary);
  content: '';
}

.episodes-section__toolbar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.5rem;
  margin-bottom: 1rem;
}

.episodes-section__select {
  padding: 0.5rem 0.75rem;
  border: 1px solid var(--color-border);
  border-radius: 0.5rem;
  color: var(--color-text);
  background: var(--color-surface);
  font: inherit;
}

.episodes-section__select:focus-visible {
  outline: 2px solid var(--color-primary);
  outline-offset: 2px;
}

.episodes-section__list {
  display: grid;
  gap: 0.75rem;
  margin: 0;
  padding: 0;
  list-style: none;
}

.episode {
  padding: 0.75rem 1rem;
  border: 1px solid var(--color-border);
  border-radius: 0.75rem;
  background: var(--color-surface);
  color: var(--color-text);
}

.episode__header {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  gap: 0.5rem;
}

.episode__code {
  color: var(--color-primary);
  font-size: 0.875rem;
  font-weight: 700;
}

.episode__name {
  flex: 1 1 10rem;
  margin: 0;
  font-size: 1rem;
}

.episode__rating {
  color: var(--color-primary);
  font-size: 0.875rem;
}

.episode__meta {
  margin: 0.25rem 0 0;
  color: var(--color-muted);
  font-size: 0.875rem;
}

.episode__summary {
  display: -webkit-box;
  margin: 0.5rem 0 0;
  overflow: hidden;
  font-size: 0.9375rem;
  line-clamp: 3;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
}
</style>
