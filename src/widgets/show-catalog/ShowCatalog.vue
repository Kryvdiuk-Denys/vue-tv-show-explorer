<script setup lang="ts">
import { computed, onScopeDispose, ref, watch } from 'vue';
import Button from 'primevue/button';
import { RouterLink } from 'vue-router';

import { SearchBar, useDebouncedSearch } from '@/features/search-shows';
import { WatchlistForm } from '@/features/toggle-watchlist';
import { getAllShows, searchShows, ShowCard, type Show } from '@/entities/show';
import { useWatchlist } from '@/entities/watchlist';
import type { WatchlistEntryInput } from '@/entities/watchlist';
import { useQuerySync, useTheme } from '@/shared/lib';
import { Modal, ShowPagination } from '@/shared/ui';

const SHOWS_PER_PAGE = 24;

const { query, setQuery } = useQuerySync();
const { searchTerm } = useDebouncedSearch();
const { isDark } = useTheme();
const watchlist = useWatchlist();

const catalogShows = ref<Show[]>([]);
const searchResults = ref<Show[]>([]);
const showsLoaded = ref(0);
const isLoading = ref(false);
const errorMessage = ref('');
const retryKey = ref(0);
const featuredIndex = ref(0);
const selectedShow = ref<Show | null>(null);
const isWatchlistModalOpen = ref(false);
const watchlistActionError = ref('');
let activeController: AbortController | undefined;

const watchlistedShowIds = computed(
  () => new Set(watchlist.entries.map((entry) => entry.show.id)),
);
const selectedWatchlistEntry = computed(() =>
  selectedShow.value
    ? watchlist.entries.find((entry) => entry.show.id === selectedShow.value?.id)
    : undefined,
);
const isWatchlistSaving = computed(
  () =>
    selectedShow.value !== null &&
    watchlist.pendingMutation?.showId === selectedShow.value.id &&
    (watchlist.pendingMutation.action === 'add' ||
      watchlist.pendingMutation.action === 'update'),
);

const moodOptions = [
  { genre: 'Comedy', label: 'Посміятись' },
  { genre: 'Mystery', label: 'Розкрити загадку' },
  { genre: 'Thriller', label: 'Трохи напруги' },
  { genre: 'Drama', label: 'Пірнути в історію' },
];

function queryString(key: string): string {
  const value = query.value[key];
  return typeof value === 'string' ? value : '';
}

const isSearchMode = computed(() => queryString('q').trim().length > 0);
const shows = computed(() => (isSearchMode.value ? searchResults.value : catalogShows.value));
const loadingLabel = computed(() =>
  isSearchMode.value
    ? 'Пошук серіалів…'
    : `Завантажено ${showsLoaded.value.toLocaleString('uk-UA')} серіалів…`,
);

const page = computed(() => {
  const parsedPage = Number.parseInt(queryString('page'), 10);
  return Number.isInteger(parsedPage) && parsedPage > 0 ? parsedPage : 1;
});

const activeGenre = computed(() => queryString('genre'));
const activeStatus = computed(() => queryString('status'));
const minimumRating = computed(() => {
  const value = Number.parseFloat(queryString('minRating'));
  return [7, 8, 9].includes(value) ? value : 0;
});
const sortMode = computed(() => {
  const sort = queryString('sort');
  const order = queryString('order');
  if (sort === 'rating') return order === 'asc' ? 'rating-asc' : 'rating-desc';
  return order === 'desc' ? 'name-desc' : 'name-asc';
});

const genres = computed(() => {
  const values = new Set(shows.value.flatMap((show) => show.genres));
  if (activeGenre.value) values.add(activeGenre.value);
  return [...values].sort((a, b) => a.localeCompare(b));
});

const moodShortcuts = computed(() =>
  moodOptions.filter((option) => genres.value.includes(option.genre)),
);

const statuses = computed(() => {
  const values = new Set(
    shows.value.map((show) => show.status).filter((status): status is string => status !== null),
  );
  if (activeStatus.value) values.add(activeStatus.value);
  return [...values].sort((a, b) => a.localeCompare(b));
});

const filteredShows = computed(() => {
  const filtered = shows.value.filter((show) => {
    if (activeGenre.value && !show.genres.includes(activeGenre.value)) return false;
    if (activeStatus.value && show.status !== activeStatus.value) return false;
    if (minimumRating.value > 0 && (show.rating ?? 0) < minimumRating.value) return false;
    return true;
  });

  return filtered.sort((a, b) => {
    if (sortMode.value.startsWith('rating')) {
      const ratingA = a.rating ?? -1;
      const ratingB = b.rating ?? -1;
      return sortMode.value.endsWith('asc') ? ratingA - ratingB : ratingB - ratingA;
    }

    const nameOrder = a.name.localeCompare(b.name);
    return sortMode.value.endsWith('desc') ? -nameOrder : nameOrder;
  });
});

const totalPages = computed(() =>
  Math.max(1, Math.ceil(filteredShows.value.length / SHOWS_PER_PAGE)),
);
const hasNextPage = computed(() => page.value < totalPages.value);
const visibleShows = computed(() => {
  if (isSearchMode.value) return filteredShows.value;

  const start = (page.value - 1) * SHOWS_PER_PAGE;
  return filteredShows.value.slice(start, start + SHOWS_PER_PAGE);
});

const recommendedShows = computed(() =>
  [...shows.value]
    .filter((show) => show.rating !== null)
    .sort((a, b) => (b.rating ?? 0) - (a.rating ?? 0))
    .slice(0, 8),
);
const featuredShow = computed(() => recommendedShows.value[featuredIndex.value]);
const featuredSidebarShows = computed(() => {
  const count = Math.min(3, recommendedShows.value.length);
  const firstIndex = Math.min(
    Math.max(0, featuredIndex.value - 1),
    recommendedShows.value.length - count,
  );
  return recommendedShows.value.slice(firstIndex, firstIndex + count);
});
const featurePosition = computed(
  () =>
    `${String(featuredIndex.value + 1).padStart(2, '0')} / ${String(recommendedShows.value.length).padStart(2, '0')}`,
);
const activeFilterCount = computed(
  () =>
    Number(Boolean(activeGenre.value)) +
    Number(Boolean(activeStatus.value)) +
    Number(minimumRating.value > 0),
);

watch(
  [() => queryString('q'), retryKey],
  async ([searchQuery]) => {
    activeController?.abort();
    const controller = new AbortController();
    activeController = controller;

    isLoading.value = true;
    errorMessage.value = '';
    searchResults.value = [];
    showsLoaded.value = 0;

    try {
      if (searchQuery.trim()) {
        searchResults.value = await searchShows(searchQuery.trim(), controller.signal);
      } else {
        catalogShows.value = await getAllShows(controller.signal, (loadedCount) => {
          if (activeController === controller) showsLoaded.value = loadedCount;
        });
      }
    } catch (error) {
      if (controller.signal.aborted) return;
      errorMessage.value =
        error instanceof Error ? error.message : 'Не вдалося завантажити серіали.';
    } finally {
      if (activeController === controller) {
        isLoading.value = false;
        activeController = undefined;
      }
    }
  },
  { immediate: true },
);

onScopeDispose(() => activeController?.abort());

watch(recommendedShows, (items) => {
  if (featuredIndex.value >= items.length) featuredIndex.value = 0;
});

function moveFeatured(direction: -1 | 1) {
  const count = recommendedShows.value.length;
  if (count < 2) return;
  featuredIndex.value = (featuredIndex.value + direction + count) % count;
}

function updateSort(value: string) {
  const [sort, order] = value.split('-');
  void setQuery({ sort, order, page: 1 });
}

function updateGenre(value: string) {
  void setQuery({ genre: value || null, page: 1 });
}

function updateStatus(value: string) {
  void setQuery({ status: value || null, page: 1 });
}

function updateMinimumRating(value: string) {
  void setQuery({ minRating: value || null, page: 1 });
}

function clearFilters() {
  void setQuery({
    genre: null,
    status: null,
    minRating: null,
    page: null,
  });
}

function changePage(nextPage: number) {
  void setQuery({ page: nextPage });
}

function openWatchlistForm(showId: number) {
  selectedShow.value = shows.value.find((show) => show.id === showId) ?? null;
  if (!selectedShow.value) return;
  watchlistActionError.value = '';
  isWatchlistModalOpen.value = true;
}

function closeWatchlistForm() {
  if (watchlist.isMutating) return;
  isWatchlistModalOpen.value = false;
  selectedShow.value = null;
  watchlistActionError.value = '';
}

async function saveWatchlistEntry(input: WatchlistEntryInput) {
  const show = selectedShow.value;
  if (!show) return;

  watchlistActionError.value = '';

  try {
    if (selectedWatchlistEntry.value) {
      await watchlist.update(show.id, input);
    } else {
      await watchlist.add(
        {
          id: show.id,
          name: show.name,
          image: show.image,
          genres: show.genres,
          rating: show.rating,
          premiered: show.premiered,
        },
        input,
      );
    }
    isWatchlistModalOpen.value = false;
    selectedShow.value = null;
  } catch (cause) {
    watchlistActionError.value =
      cause instanceof Error ? cause.message : 'Не вдалося зберегти серіал у списку.';
  }
}

function retry() {
  retryKey.value += 1;
}
</script>

<template>
  <section
    class="catalog"
    :aria-busy="isLoading"
  >
    <header class="catalog__header">
      <div class="catalog__intro">
        <p class="catalog__eyebrow">
          TV EXPLORER <span aria-hidden="true">/</span> КАТАЛОГ
        </p>
        <h1>Твій наступний серіал</h1>
        <p>У каталозі — до 1 000 серіалів. Обирай за настроєм, жанром або рейтингом.</p>
      </div>
      <SearchBar v-model="searchTerm" />
    </header>

    <section
      v-if="!isLoading && !errorMessage && recommendedShows.length"
      class="catalog__showcase"
      :class="{ 'catalog__showcase--dark': isDark }"
      aria-labelledby="recommendations-title"
    >
      <aside class="catalog__showcase-sidebar">
        <div class="catalog__showcase-heading">
          <p class="catalog__section-kicker">
            ДОБІРКА З КАТАЛОГУ
          </p>
          <h2 id="recommendations-title">
            На вечір
          </h2>
          <span>{{ recommendedShows.length }} серіалів із високим рейтингом</span>
        </div>
        <div
          class="catalog__showcase-list"
          role="group"
          aria-label="Обрати серіал"
        >
          <RouterLink
            v-for="show in featuredSidebarShows"
            :key="show.id"
            class="catalog__showcase-pick"
            :class="{ 'catalog__showcase-pick--active': featuredShow?.id === show.id }"
            :to="{ name: 'show-details', params: { id: show.id } }"
            :aria-label="`Відкрити серіал ${show.name}`"
          >
            <img
              v-if="show.image"
              :src="show.image"
              :alt="`Постер ${show.name}`"
              loading="lazy"
            >
            <span
              v-else
              class="catalog__showcase-pick-placeholder"
              aria-hidden="true"
            >
              {{ show.name.slice(0, 1).toLocaleUpperCase() }}
            </span>
            <span class="catalog__showcase-pick-copy">
              <span class="catalog__showcase-pick-title">{{ show.name }}</span>
              <span class="catalog__showcase-pick-meta">
                {{ show.genres[0] || 'Серіал' }}
                <span aria-hidden="true">·</span>
                <span class="catalog__showcase-pick-rating"> ★ {{ show.rating?.toFixed(1) }} </span>
              </span>
            </span>
            <span
              class="catalog__showcase-pick-arrow"
              aria-hidden="true"
            >↗</span>
          </RouterLink>
        </div>
        <p class="catalog__showcase-sidebar-note">
          Відкрий серіал, щоб переглянути подробиці
        </p>
      </aside>

      <article
        v-if="featuredShow"
        class="catalog__feature"
        aria-labelledby="feature-title"
      >
        <img
          v-if="featuredShow.image"
          :key="featuredShow.id"
          class="catalog__feature-image"
          :src="featuredShow.image"
          :alt="`Постер серіалу ${featuredShow.name}`"
          loading="eager"
        >
        <div
          v-else
          class="catalog__feature-placeholder"
          aria-hidden="true"
        >
          {{ featuredShow.name.slice(0, 1).toLocaleUpperCase() }}
        </div>
        <div class="catalog__feature-shade" />

        <div class="catalog__feature-content">
          <p class="catalog__feature-kicker">
            ВИБІР НА ВЕЧІР
          </p>
          <div class="catalog__feature-tags">
            <span
              v-if="featuredShow.rating !== null"
              class="catalog__feature-rating"
            >
              <span aria-hidden="true">★</span> {{ featuredShow.rating.toFixed(1) }}
            </span>
            <span
              v-for="genre in featuredShow.genres.slice(0, 2)"
              :key="genre"
              class="catalog__feature-tag"
            >
              {{ genre }}
            </span>
            <span
              v-if="featuredShow.premiered"
              class="catalog__feature-tag"
            >
              {{ featuredShow.premiered.slice(0, 4) }}
            </span>
          </div>
          <h2 id="feature-title">
            {{ featuredShow.name }}
          </h2>
          <p class="catalog__feature-copy">
            {{ featuredShow.genres.slice(0, 3).join(' · ') || 'Серіал для перегляду сьогодні' }}
            <span v-if="featuredShow.status"> · {{ featuredShow.status }}</span>
          </p>
          <RouterLink
            class="catalog__feature-link"
            :to="{ name: 'show-details', params: { id: featuredShow.id } }"
          >
            До серіалу
            <span aria-hidden="true">→</span>
          </RouterLink>
        </div>

        <div
          class="catalog__feature-controls"
          role="group"
          aria-label="Перегортати добірку"
        >
          <span
            class="catalog__feature-position"
            aria-live="polite"
          >
            {{ featurePosition }}
          </span>
          <button
            class="catalog__feature-arrow"
            type="button"
            aria-label="Попередній серіал"
            :disabled="recommendedShows.length < 2"
            @click="moveFeatured(-1)"
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              aria-hidden="true"
            >
              <path
                d="m14.5 5-7 7 7 7"
                stroke="currentColor"
                stroke-width="2"
                stroke-linecap="round"
                stroke-linejoin="round"
              />
            </svg>
          </button>
          <button
            class="catalog__feature-arrow"
            type="button"
            aria-label="Наступний серіал"
            :disabled="recommendedShows.length < 2"
            @click="moveFeatured(1)"
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              aria-hidden="true"
            >
              <path
                d="m9.5 5 7 7-7 7"
                stroke="currentColor"
                stroke-width="2"
                stroke-linecap="round"
                stroke-linejoin="round"
              />
            </svg>
          </button>
        </div>
      </article>
    </section>

    <section
      class="catalog__filters"
      aria-labelledby="filters-title"
    >
      <div class="catalog__filters-heading">
        <div class="catalog__filters-title-wrap">
          <h2 id="filters-title">
            Підбери серіал
          </h2>
          <span
            v-if="activeFilterCount"
            class="catalog__filter-count"
          >
            {{ activeFilterCount }}
          </span>
        </div>
        <button
          v-if="activeFilterCount"
          class="catalog__clear-filters"
          type="button"
          @click="clearFilters"
        >
          Скинути фільтри
        </button>
      </div>

      <div
        v-if="moodShortcuts.length"
        class="catalog__moods"
      >
        <div class="catalog__moods-heading">
          <span class="catalog__filter-label">Почни з настрою</span>
          <span class="catalog__moods-prompt">Що хочеться подивитись?</span>
        </div>
        <div
          class="catalog__mood-list"
          role="group"
          aria-label="Швидкий вибір за настроєм"
        >
          <button
            v-for="mood in moodShortcuts"
            :key="mood.genre"
            class="catalog__mood-button"
            :class="{ 'catalog__mood-button--active': activeGenre === mood.genre }"
            type="button"
            :aria-pressed="activeGenre === mood.genre"
            @click="updateGenre(activeGenre === mood.genre ? '' : mood.genre)"
          >
            <span class="catalog__mood-copy">{{ mood.label }}</span>
            <span class="catalog__mood-genre">{{ mood.genre }}</span>
            <span
              class="catalog__mood-arrow"
              aria-hidden="true"
            >↗</span>
          </button>
        </div>
      </div>

      <div class="catalog__genre-row">
        <span class="catalog__filter-label">Жанр</span>
        <div
          class="catalog__genre-list"
          role="group"
          aria-label="Фільтр за жанром"
        >
          <button
            class="catalog__genre-chip"
            :class="{ 'catalog__genre-chip--active': !activeGenre }"
            type="button"
            :aria-pressed="!activeGenre"
            @click="updateGenre('')"
          >
            Усі
          </button>
          <button
            v-for="genre in genres"
            :key="genre"
            class="catalog__genre-chip"
            :class="{ 'catalog__genre-chip--active': activeGenre === genre }"
            type="button"
            :aria-pressed="activeGenre === genre"
            @click="updateGenre(activeGenre === genre ? '' : genre)"
          >
            {{ genre }}
          </button>
        </div>
      </div>

      <div class="catalog__filter-controls">
        <label>
          <span class="catalog__filter-label">Статус</span>
          <select
            :value="activeStatus"
            @change="updateStatus(($event.target as HTMLSelectElement).value)"
          >
            <option value="">Будь-який</option>
            <option
              v-for="status in statuses"
              :key="status"
              :value="status"
            >
              {{ status }}
            </option>
          </select>
        </label>
        <label>
          <span class="catalog__filter-label">Рейтинг від</span>
          <select
            :value="minimumRating || ''"
            @change="updateMinimumRating(($event.target as HTMLSelectElement).value)"
          >
            <option value="">Будь-який</option>
            <option value="7">7 і вище</option>
            <option value="8">8 і вище</option>
            <option value="9">9 і вище</option>
          </select>
        </label>
        <label>
          <span class="catalog__filter-label">Сортувати</span>
          <select
            :value="sortMode"
            @change="updateSort(($event.target as HTMLSelectElement).value)"
          >
            <option value="name-asc">Назва: А–Я</option>
            <option value="name-desc">Назва: Я–А</option>
            <option value="rating-desc">Рейтинг: високий</option>
            <option value="rating-asc">Рейтинг: низький</option>
          </select>
        </label>
      </div>
    </section>

    <div
      v-if="isLoading"
      class="catalog__loading"
      role="status"
      aria-live="polite"
    >
      <p class="catalog__loading-label">
        {{ loadingLabel }}
      </p>
      <div
        class="catalog__skeleton-grid"
        aria-hidden="true"
      >
        <div
          v-for="index in 8"
          :key="index"
          class="catalog__skeleton"
        >
          <div class="catalog__skeleton-poster" />
          <div class="catalog__skeleton-copy">
            <span />
            <span />
          </div>
        </div>
      </div>
    </div>

    <div
      v-else-if="errorMessage"
      class="catalog__message catalog__message--error"
      role="alert"
    >
      <p>{{ errorMessage }}</p>
      <Button
        type="button"
        severity="danger"
        outlined
        @click="retry"
      >
        Спробувати ще раз
      </Button>
    </div>

    <template v-else>
      <div class="catalog__results-heading">
        <h2>{{ isSearchMode ? 'Результати пошуку' : 'Каталог серіалів' }}</h2>
        <span>{{ filteredShows.length }} {{ filteredShows.length === 1 ? 'серіал' : 'серіалів' }}</span>
      </div>

      <p
        v-if="visibleShows.length === 0"
        class="catalog__message"
      >
        {{
          isSearchMode
            ? 'За вашим запитом нічого не знайдено.'
            : activeFilterCount
              ? 'За цими фільтрами серіалів не знайдено.'
              : filteredShows.length
                ? 'На цій сторінці серіалів немає.'
                : 'У каталозі серіалів поки немає.'
        }}
      </p>

      <div
        v-else
        class="catalog__grid"
      >
        <ShowCard
          v-for="show in visibleShows"
          :key="show.id"
          :show="show"
          :is-watchlisted="watchlistedShowIds.has(show.id)"
          @bookmark="openWatchlistForm"
        />
      </div>
    </template>

    <ShowPagination
      v-if="!isSearchMode && !isLoading && !errorMessage"
      :page="page"
      :has-next-page="hasNextPage"
      :disabled="isLoading"
      @page-change="changePage"
    />

    <Modal
      v-model="isWatchlistModalOpen"
      @close="closeWatchlistForm"
    >
      <template #title>
        {{ selectedWatchlistEntry ? 'Змінити запис у Watchlist' : 'Додати до Watchlist' }}
      </template>

      <div
        v-if="selectedShow"
        class="catalog__watchlist-dialog"
      >
        <p class="catalog__watchlist-show-name">
          {{ selectedShow.name }}
        </p>
        <p
          v-if="watchlistActionError"
          class="catalog__watchlist-error"
          role="alert"
        >
          {{ watchlistActionError }}
        </p>
        <WatchlistForm
          :key="selectedShow.id"
          :initial-status="selectedWatchlistEntry?.status ?? 'want-to-watch'"
          :initial-watched-at="selectedWatchlistEntry?.watchedAt ?? null"
          :submit-label="selectedWatchlistEntry ? 'Зберегти зміни' : 'Додати'"
          :pending-label="selectedWatchlistEntry ? 'Збереження…' : 'Додавання…'"
          cancel-label="Скасувати"
          :pending="isWatchlistSaving"
          :disabled="watchlist.isMutating"
          @save="saveWatchlistEntry"
          @cancel="closeWatchlistForm"
        />
      </div>
    </Modal>
  </section>
</template>

<style scoped>
.catalog {
  display: grid;
  gap: 1.65rem;
  color: var(--color-text);
}

.catalog__watchlist-dialog {
  display: grid;
  gap: 1rem;
}

.catalog__watchlist-show-name {
  margin: 0;
  color: var(--color-muted);
  font-weight: 650;
}

.catalog__watchlist-error {
  margin: 0;
  color: var(--color-danger);
}

.catalog__header {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(17rem, 26rem);
  align-items: end;
  gap: 2rem;
  padding: 0.4rem 0 0.2rem;
}

.catalog__intro h1 {
  margin: 0;
  font-family: var(--font-display);
  font-size: clamp(2.15rem, 4vw, 3.2rem);
  font-weight: 800;
  letter-spacing: -0.045em;
  line-height: 1.02;
}

.catalog__intro p:last-child {
  margin: 0.7rem 0 0;
  color: var(--color-muted);
  font-size: 0.98rem;
}

.catalog__eyebrow,
.catalog__section-kicker {
  margin: 0 0 0.55rem;
  color: var(--color-primary);
  font-size: 0.68rem;
  font-weight: 800;
  letter-spacing: 0.12em;
}

.catalog__eyebrow span {
  padding: 0 0.2rem;
  color: var(--color-muted);
}

.catalog__section-kicker {
  margin: 0 0 0.4rem;
  color: var(--color-primary);
}

.catalog__showcase {
  --showcase-accent: #df702d;
  --showcase-hover: #c95c1f;

  display: grid;
  grid-template-columns: minmax(16rem, 0.34fr) minmax(0, 1fr);
  min-height: 31rem;
  overflow: hidden;
  border: 1px solid #ead8c8;
  border-radius: 1rem;
  background: #fffaf5;
  color: var(--color-text);
  box-shadow: 0 0.9rem 2.2rem rgb(24 31 39 / 14%);
}

.catalog__showcase-sidebar {
  display: grid;
  grid-template-rows: auto minmax(0, 1fr) auto;
  gap: 1rem;
  padding: 1.25rem;
  border-right: 1px solid #ead8c8;
  background: #fff1e3;
}

.catalog__showcase .catalog__section-kicker {
  color: var(--showcase-accent);
}

.catalog__showcase-heading h2 {
  margin: 0;
  font-family: var(--font-display);
  font-size: 1.65rem;
  font-weight: 800;
  letter-spacing: -0.025em;
}

.catalog__showcase-heading > span {
  display: block;
  margin-top: 0.35rem;
  color: var(--color-muted);
  font-size: 0.76rem;
}

.catalog__showcase-list {
  display: grid;
  align-content: start;
  gap: 0.65rem;
}

.catalog__showcase-pick {
  display: grid;
  grid-template-columns: 3.75rem minmax(0, 1fr) auto;
  align-items: center;
  gap: 0.7rem;
  min-width: 0;
  padding: 0.55rem;
  border: 1px solid transparent;
  border-radius: 0.7rem;
  background: var(--color-surface);
  color: var(--color-text);
  cursor: pointer;
  font: inherit;
  text-align: left;
  text-decoration: none;
  transition:
    border-color 150ms ease,
    background-color 150ms ease,
    transform 150ms ease,
    box-shadow 150ms ease;
}

.catalog__showcase-pick:hover {
  transform: translateX(2px);
  border-color: var(--showcase-accent);
  background: #fffaf5;
}

.catalog__showcase-pick--active {
  border-color: var(--showcase-accent);
  background: #ffe9d7;
  box-shadow: 0 0.4rem 1rem rgb(132 75 37 / 14%);
}

.catalog__showcase-pick:focus-visible {
  outline: 2px solid var(--showcase-accent);
  outline-offset: 3px;
}

.catalog__showcase-pick > img,
.catalog__showcase-pick-placeholder {
  display: grid;
  width: 3.75rem;
  height: 4.65rem;
  place-items: center;
  border-radius: 0.45rem;
  background: var(--color-surface-muted);
  color: var(--showcase-accent);
  font-family: var(--font-display);
  font-size: 1.8rem;
  object-fit: cover;
}

.catalog__showcase-pick-copy {
  display: grid;
  min-width: 0;
  gap: 0.4rem;
}

.catalog__showcase-pick-title {
  overflow: hidden;
  font-size: 0.85rem;
  font-weight: 750;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.catalog__showcase-pick-meta {
  display: flex;
  flex-wrap: wrap;
  gap: 0.3rem;
  color: var(--color-muted);
  font-size: 0.68rem;
}

.catalog__showcase-pick-rating {
  color: #ffc75e;
  font-variant-numeric: tabular-nums;
}

.catalog__showcase-pick-arrow {
  color: var(--showcase-accent);
  font-size: 1rem;
  transition: transform 150ms ease;
}

.catalog__showcase-pick:hover .catalog__showcase-pick-arrow {
  transform: translate(2px, -2px);
}

.catalog__showcase-sidebar-note {
  margin: 0;
  color: var(--color-muted);
  font-size: 0.7rem;
}

.catalog__feature {
  position: relative;
  display: flex;
  min-width: 0;
  min-height: 31rem;
  align-items: end;
  overflow: hidden;
  background: var(--color-surface-muted);
  isolation: isolate;
}

.catalog__feature-image,
.catalog__feature-placeholder,
.catalog__feature-shade {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
}

.catalog__feature-image {
  object-fit: cover;
  object-position: center 32%;
  animation: feature-enter 300ms ease both;
}

.catalog__feature-placeholder {
  display: grid;
  place-items: center;
  color: rgb(32 40 50 / 18%);
  font-family: var(--font-display);
  font-size: clamp(10rem, 30vw, 23rem);
  font-weight: 800;
}

.catalog__feature-shade {
  background:
    linear-gradient(
      90deg,
      rgb(255 255 255 / 96%) 0%,
      rgb(255 255 255 / 75%) 38%,
      rgb(255 255 255 / 50%) 68%,
      rgb(255 255 255 / 5%) 100%
    ),
    linear-gradient(0deg, rgb(255 255 255 / 62%) 0%, transparent 58%);
}

.catalog__feature-content {
  position: relative;
  z-index: 1;
  width: min(78%, 44rem);
  padding: clamp(1.5rem, 4vw, 3.25rem) 2rem 5.75rem;
}

.catalog__feature-kicker {
  margin: 0 0 0.85rem;
  color: var(--showcase-accent);
  font-size: 0.7rem;
  font-weight: 800;
  letter-spacing: 0.14em;
}

.catalog__feature-tags {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.45rem;
  margin-bottom: 0.85rem;
}

.catalog__feature-tag,
.catalog__feature-rating {
  display: inline-flex;
  align-items: center;
  gap: 0.3rem;
  padding: 0.35rem 0.55rem;
  border: 1px solid rgb(32 40 50 / 12%);
  border-radius: 99px;
  background: rgb(255 255 255 / 85%);
  color: var(--color-text);
  font-size: 0.73rem;
  font-weight: 650;
  backdrop-filter: blur(7px);
}

.catalog__feature-rating {
  font-variant-numeric: tabular-nums;
}

.catalog__feature-rating span {
  color: #ffc75e;
}

.catalog__feature-content h2 {
  margin: 0;
  font-family: var(--font-display);
  font-size: clamp(2.4rem, 5vw, 4.7rem);
  font-weight: 850;
  letter-spacing: -0.045em;
  line-height: 0.98;
  text-wrap: balance;
}

.catalog__feature-copy {
  max-width: 34rem;
  margin: 0.9rem 0 1.35rem;
  color: #56616b;
  font-size: 0.95rem;
  line-height: 1.5;
}

.catalog__feature-link {
  display: inline-flex;
  min-height: 2.85rem;
  align-items: center;
  gap: 1.15rem;
  padding: 0.7rem 1rem;
  border: 1px solid var(--showcase-accent);
  border-radius: 99px;
  background: var(--showcase-accent);
  color: #fff;
  font-size: 0.85rem;
  font-weight: 800;
  text-decoration: none;
  transition:
    transform 150ms ease,
    background-color 150ms ease,
    box-shadow 150ms ease;
}

.catalog__feature-link:hover {
  transform: translateY(-2px);
  background: var(--showcase-hover);
  box-shadow: 0 0.5rem 1.2rem rgb(0 0 0 / 25%);
}

.catalog__feature-link:focus-visible {
  outline: 3px solid var(--color-text);
  outline-offset: 3px;
}

.catalog__feature-controls {
  position: absolute;
  z-index: 2;
  right: 1.5rem;
  bottom: 1.4rem;
  display: flex;
  align-items: center;
  gap: 0.55rem;
}

.catalog__feature-position {
  min-width: 3.5rem;
  margin-right: 0.25rem;
  color: var(--color-text);
  font-size: 0.75rem;
  font-variant-numeric: tabular-nums;
  text-align: right;
}

.catalog__feature-arrow {
  display: grid;
  width: 2.75rem;
  height: 2.75rem;
  place-items: center;
  border: 1px solid rgb(32 40 50 / 16%);
  border-radius: 50%;
  background: rgb(255 255 255 / 88%);
  color: var(--color-text);
  cursor: pointer;
  backdrop-filter: blur(8px);
  transition:
    transform 150ms ease,
    border-color 150ms ease,
    background-color 150ms ease;
}

.catalog__feature-arrow:not(:disabled):hover {
  transform: scale(1.08);
  border-color: var(--showcase-accent);
  background: var(--showcase-accent);
  color: #fff;
}

.catalog__feature-arrow:disabled {
  opacity: 0.5;
  cursor: default;
}

.catalog__feature-arrow:focus-visible {
  outline: 2px solid var(--color-text);
  outline-offset: 3px;
}

.catalog__feature-arrow svg {
  width: 1.25rem;
  height: 1.25rem;
}

@keyframes feature-enter {
  from {
    opacity: 0.4;
    transform: scale(1.025);
  }

  to {
    opacity: 1;
    transform: scale(1);
  }
}

.catalog__showcase--dark {
  --showcase-accent: #f0785d;
  --showcase-hover: #c83324;

  border-color: #222a32;
  background: #171d23;
  color: #f5f4f1;
}

.catalog__showcase--dark .catalog__showcase-sidebar {
  border-right-color: rgb(255 255 255 / 8%);
  background: #202832;
}

.catalog__showcase--dark .catalog__showcase-heading > span,
.catalog__showcase--dark .catalog__showcase-pick-meta,
.catalog__showcase--dark .catalog__showcase-sidebar-note {
  color: #aeb7bf;
}

.catalog__showcase--dark .catalog__showcase-pick {
  border-color: transparent;
  background: rgb(255 255 255 / 4%);
  color: #fff;
}

.catalog__showcase--dark .catalog__showcase-pick:hover {
  border-color: var(--showcase-accent);
  background: rgb(255 255 255 / 8%);
}

.catalog__showcase--dark .catalog__showcase-pick--active {
  border-color: var(--showcase-accent);
  background: #303b46;
}

.catalog__showcase--dark .catalog__showcase-pick:focus-visible {
  outline-color: var(--showcase-accent);
}

.catalog__showcase--dark .catalog__showcase-pick > img,
.catalog__showcase--dark .catalog__showcase-pick-placeholder {
  background: #343c45;
  color: #d3d9de;
}

.catalog__showcase--dark .catalog__showcase-pick-arrow {
  color: var(--showcase-accent);
}

.catalog__showcase--dark .catalog__feature {
  background: #303b46;
}

.catalog__showcase--dark .catalog__feature-placeholder {
  color: rgb(255 255 255 / 22%);
}

.catalog__showcase--dark .catalog__feature-shade {
  background:
    linear-gradient(
      90deg,
      rgb(10 15 20 / 88%) 0%,
      rgb(10 15 20 / 64%) 38%,
      rgb(10 15 20 / 8%) 100%
    ),
    linear-gradient(0deg, rgb(10 15 20 / 82%) 0%, transparent 58%);
}

.catalog__showcase--dark .catalog__feature-kicker {
  color: #ff987f;
}

.catalog__showcase--dark .catalog__feature-tag,
.catalog__showcase--dark .catalog__feature-rating {
  border-color: rgb(255 255 255 / 17%);
  background: rgb(22 28 34 / 54%);
  color: #fff;
}

.catalog__showcase--dark .catalog__feature-copy {
  color: rgb(255 255 255 / 82%);
}

.catalog__showcase--dark .catalog__feature-link:focus-visible,
.catalog__showcase--dark .catalog__feature-arrow:focus-visible {
  outline-color: #fff;
}

.catalog__showcase--dark .catalog__feature-position {
  color: #fff;
}

.catalog__showcase--dark .catalog__feature-arrow {
  border-color: rgb(255 255 255 / 24%);
  background: rgb(30 36 42 / 72%);
  color: #fff;
}

.catalog__showcase--dark .catalog__feature-arrow:not(:disabled):hover {
  border-color: #fff;
  background: var(--color-primary);
}

.catalog__showcase--dark .catalog__feature-link {
  border-color: var(--color-primary);
  background: var(--color-primary);
}

.catalog__showcase--dark .catalog__feature-link:hover {
  background: #c83324;
}

.catalog__moods {
  display: grid;
  gap: 0.6rem;
}

.catalog__moods-heading {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 1rem;
}

.catalog__moods-prompt {
  color: var(--color-muted);
  font-size: 0.73rem;
}

.catalog__mood-list {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(10rem, 1fr));
  gap: 0.55rem;
}

.catalog__mood-button {
  position: relative;
  display: grid;
  min-height: 4rem;
  align-content: center;
  justify-items: start;
  gap: 0.25rem;
  padding: 0.65rem 2rem 0.65rem 0.75rem;
  border: 1px solid var(--color-border);
  border-radius: 0.65rem;
  background: var(--color-page);
  color: var(--color-text);
  cursor: pointer;
  font: inherit;
  text-align: left;
  transition:
    transform 150ms ease,
    border-color 150ms ease,
    background-color 150ms ease,
    box-shadow 150ms ease;
}

.catalog__mood-button:hover {
  transform: translateY(-2px);
  border-color: var(--color-primary);
  box-shadow: 0 0.35rem 0.8rem rgb(32 40 50 / 9%);
}

.catalog__mood-button:active {
  transform: scale(0.98);
}

.catalog__mood-button--active {
  border-color: var(--color-primary);
  background: var(--color-primary);
  color: var(--color-on-primary);
  box-shadow: 0 0.3rem 0.75rem rgb(217 67 47 / 20%);
}

.catalog__mood-copy {
  font-size: 0.84rem;
  font-weight: 750;
}

.catalog__mood-genre {
  color: var(--color-muted);
  font-size: 0.68rem;
}

.catalog__mood-button--active .catalog__mood-genre {
  color: currentColor;
  opacity: 0.78;
}

.catalog__mood-arrow {
  position: absolute;
  top: 0.7rem;
  right: 0.7rem;
  color: var(--color-muted);
  font-size: 1rem;
  transition: transform 150ms ease;
}

.catalog__mood-button:hover .catalog__mood-arrow {
  transform: translate(2px, -2px);
}

.catalog__mood-button--active .catalog__mood-arrow {
  color: currentColor;
}

.catalog__mood-button:focus-visible {
  outline: 2px solid var(--color-primary);
  outline-offset: 2px;
}

.catalog__filters {
  display: grid;
  gap: 1rem;
  padding: 1.2rem 1.3rem;
  border: 1px solid var(--color-border);
  border-radius: 0.9rem;
  background: var(--color-surface);
}

.catalog__filters-heading,
.catalog__filters-title-wrap {
  display: flex;
  align-items: center;
}

.catalog__filters-heading {
  justify-content: space-between;
  gap: 1rem;
}

.catalog__filters-title-wrap {
  gap: 0.55rem;
}

.catalog__filters-title-wrap h2,
.catalog__results-heading h2 {
  margin: 0;
  font-family: var(--font-display);
  font-size: 1.2rem;
  font-weight: 750;
  letter-spacing: -0.02em;
}

.catalog__filter-count {
  display: grid;
  width: 1.35rem;
  height: 1.35rem;
  place-items: center;
  border-radius: 50%;
  background: var(--color-primary);
  color: #fff;
  font-size: 0.72rem;
  font-weight: 750;
}

.catalog__clear-filters {
  padding: 0.25rem 0;
  border: 0;
  background: transparent;
  color: var(--color-primary);
  cursor: pointer;
  font: inherit;
  font-size: 0.8rem;
  font-weight: 700;
}

.catalog__clear-filters:hover {
  text-decoration: underline;
}

.catalog__genre-row {
  display: grid;
  gap: 0.5rem;
}

.catalog__filter-label {
  color: var(--color-muted);
  font-size: 0.75rem;
  font-weight: 700;
}

.catalog__genre-list {
  display: flex;
  flex-wrap: wrap;
  gap: 0.45rem;
  overflow: visible;
  padding: 0.1rem 0;
}

.catalog__genre-chip {
  flex: 0 0 auto;
  padding: 0.42rem 0.72rem;
  border: 1px solid var(--color-border);
  border-radius: 99px;
  background: var(--color-surface);
  color: var(--color-text);
  cursor: pointer;
  font: inherit;
  font-size: 0.78rem;
  transition:
    transform 120ms ease,
    border-color 150ms ease,
    background-color 150ms ease,
    color 150ms ease;
}

.catalog__genre-chip:hover {
  transform: translateY(-1px);
  border-color: var(--color-primary);
}

.catalog__genre-chip--active {
  border-color: var(--color-primary);
  background: var(--color-primary);
  color: var(--color-on-primary);
}

.catalog__genre-chip:focus-visible,
.catalog__clear-filters:focus-visible {
  outline: 2px solid var(--color-primary);
  outline-offset: 2px;
}

.catalog__filter-controls {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 0.75rem;
  padding-top: 0.1rem;
}

.catalog__filter-controls label {
  display: grid;
  gap: 0.35rem;
}

.catalog__filter-controls select {
  min-width: 0;
  min-height: 2.45rem;
  padding: 0.45rem 2rem 0.45rem 0.65rem;
  border: 1px solid var(--color-border);
  border-radius: 0.5rem;
  background: var(--color-surface);
  color: var(--color-text);
  font-size: 0.82rem;
  cursor: pointer;
}

.catalog__filter-controls select:focus-visible {
  outline: 2px solid var(--color-primary);
  outline-offset: 2px;
}

.catalog__results-heading {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 1rem;
  margin-bottom: -0.75rem;
}

.catalog__results-heading span {
  color: var(--color-muted);
  font-size: 0.8rem;
}

.catalog__grid,
.catalog__skeleton-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  align-items: start;
  gap: 1.15rem;
}

.catalog__loading {
  display: grid;
  gap: 0.9rem;
}

.catalog__loading-label {
  margin: 0;
  color: var(--color-muted);
  font-size: 0.85rem;
}

.catalog__skeleton {
  overflow: hidden;
  padding: 0.55rem;
  border: 1px solid var(--color-border);
  border-radius: 1rem;
  background: var(--color-surface);
}

.catalog__skeleton-poster {
  aspect-ratio: 2 / 3;
  border-radius: 0.7rem;
  background: var(--color-surface-muted);
  animation: catalog-pulse 1.3s ease-in-out infinite alternate;
}

.catalog__skeleton-copy {
  display: grid;
  gap: 0.55rem;
  padding: 0.8rem 0.35rem 0.3rem;
}

.catalog__skeleton-copy span {
  display: block;
  width: 72%;
  height: 0.7rem;
  border-radius: 99px;
  background: var(--color-surface-muted);
  animation: catalog-pulse 1.3s ease-in-out infinite alternate;
}

.catalog__skeleton-copy span:nth-child(2) {
  width: 48%;
}

.catalog__message {
  padding: 1rem;
  border: 1px solid var(--color-border);
  border-radius: 0.6rem;
  background: var(--color-surface);
  color: var(--color-text);
}

.catalog__message--error {
  border-color: var(--color-danger);
  color: var(--color-danger);
  background: var(--color-danger-surface);
}

.catalog__message button {
  padding: 0.5rem 0.75rem;
  border: 0;
  border-radius: 0.4rem;
  background: var(--color-danger);
  color: #fff;
  cursor: pointer;
  font: inherit;
}

.catalog__message button:hover {
  opacity: 0.92;
}

.catalog__message button:focus-visible {
  outline: 2px solid var(--color-primary);
  outline-offset: 2px;
}

@keyframes catalog-pulse {
  from {
    opacity: 0.55;
  }

  to {
    opacity: 1;
  }
}

@media (max-width: 1100px) {
  .catalog__grid,
  .catalog__skeleton-grid {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }

  .catalog__showcase {
    grid-template-columns: minmax(14rem, 0.4fr) minmax(0, 1fr);
  }
}

@media (max-width: 780px) {
  .catalog__grid,
  .catalog__skeleton-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .catalog__header {
    grid-template-columns: 1fr;
    gap: 1.25rem;
  }

  .catalog__showcase {
    grid-template-columns: 1fr;
  }

  .catalog__showcase-sidebar {
    order: 1;
    grid-template-rows: auto auto auto;
    border-top: 1px solid rgb(255 255 255 / 8%);
    border-right: 0;
  }

  .catalog__showcase-list {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }

  .catalog__feature {
    order: 0;
    min-height: 28rem;
  }
}

@media (max-width: 520px) {
  .catalog {
    gap: 1.25rem;
  }

  .catalog__showcase-sidebar {
    padding: 0.9rem;
  }

  .catalog__showcase-list {
    grid-template-columns: 1fr;
  }

  .catalog__showcase-pick {
    grid-template-columns: 3rem minmax(0, 1fr) auto;
  }

  .catalog__showcase-pick > img,
  .catalog__showcase-pick-placeholder {
    width: 3rem;
    height: 3.75rem;
  }

  .catalog__feature {
    min-height: 27rem;
  }

  .catalog__feature-content {
    width: 100%;
    padding: 1.4rem 1rem 5.2rem;
  }

  .catalog__feature-content h2 {
    font-size: clamp(2.3rem, 11vw, 3.2rem);
  }

  .catalog__feature-copy {
    font-size: 0.84rem;
  }

  .catalog__feature-controls {
    right: 0.8rem;
    bottom: 0.8rem;
    gap: 0.4rem;
  }

  .catalog__feature-position {
    min-width: 2.8rem;
    font-size: 0.68rem;
  }

  .catalog__feature-arrow {
    width: 2.45rem;
    height: 2.45rem;
  }

  .catalog__mood-list {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .catalog__mood-button {
    min-height: 3.6rem;
    padding-left: 0.6rem;
  }

  .catalog__mood-copy {
    font-size: 0.76rem;
  }

  .catalog__filter-controls {
    grid-template-columns: 1fr;
  }

  .catalog__filters {
    padding: 1rem;
  }
}

@media (prefers-reduced-motion: reduce) {
  .catalog__skeleton-poster,
  .catalog__skeleton-copy span,
  .catalog__feature-image {
    animation: none;
    transition: none;
  }

  .catalog__feature-arrow,
  .catalog__feature-link,
  .catalog__showcase-pick,
  .catalog__mood-button,
  .catalog__genre-chip {
    transition: none;
  }
}
</style>
