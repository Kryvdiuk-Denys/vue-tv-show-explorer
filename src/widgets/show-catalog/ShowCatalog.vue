<script setup lang="ts">
import { computed, onScopeDispose, ref, watch } from "vue";
import { useRouter } from "vue-router";

import { SearchBar, useDebouncedSearch } from "@/features/search-shows";
import { WatchlistToggle } from "@/features/toggle-watchlist";
import { getShows, searchShows, ShowCard, type Show } from "@/entities/show";
import { useQuerySync } from "@/shared/lib";
import { ShowPagination } from "@/shared/ui";

const router = useRouter();
const { query, setQuery } = useQuerySync();
const { searchTerm } = useDebouncedSearch();

const shows = ref<Show[]>([]);
const hasNextPage = ref(false);
const isLoading = ref(false);
const errorMessage = ref("");
const retryKey = ref(0);
let activeController: AbortController | undefined;

function queryString(key: string): string {
  const value = query.value[key];
  return typeof value === "string" ? value : "";
}

const page = computed(() => {
  const parsedPage = Number.parseInt(queryString("page"), 10);
  return Number.isInteger(parsedPage) && parsedPage > 0 ? parsedPage : 1;
});

const activeGenre = computed(() => queryString("genre"));
const sortMode = computed(() => {
  const sort = queryString("sort");
  const order = queryString("order");
  if (sort === "rating") return order === "asc" ? "rating-asc" : "rating-desc";
  return order === "desc" ? "name-desc" : "name-asc";
});

const genres = computed(() => {
  const values = new Set(shows.value.flatMap((show) => show.genres));
  if (activeGenre.value) values.add(activeGenre.value);
  return [...values].sort((a, b) => a.localeCompare(b));
});

const visibleShows = computed(() => {
  const filtered = activeGenre.value
    ? shows.value.filter((show) => show.genres.includes(activeGenre.value))
    : [...shows.value];

  return filtered.sort((a, b) => {
    if (sortMode.value.startsWith("rating")) {
      const ratingA = a.rating ?? -1;
      const ratingB = b.rating ?? -1;
      return sortMode.value.endsWith("asc")
        ? ratingA - ratingB
        : ratingB - ratingA;
    }

    const nameOrder = a.name.localeCompare(b.name);
    return sortMode.value.endsWith("desc") ? -nameOrder : nameOrder;
  });
});

const isSearchMode = computed(() => queryString("q").trim().length > 0);

watch(
  [() => queryString("q"), page, retryKey],
  async ([searchQuery, currentPage]) => {
    activeController?.abort();
    const controller = new AbortController();
    activeController = controller;

    isLoading.value = true;
    errorMessage.value = "";
    shows.value = [];
    hasNextPage.value = false;

    try {
      if (searchQuery.trim()) {
        shows.value = await searchShows(searchQuery.trim(), controller.signal);
      } else {
        const result = await getShows(currentPage, controller.signal);
        shows.value = result.shows;
        hasNextPage.value = result.hasNextPage;
      }
    } catch (error) {
      if (controller.signal.aborted) return;
      errorMessage.value =
        error instanceof Error
          ? error.message
          : "Не вдалося завантажити серіали.";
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

function updateSort(value: string) {
  const [sort, order] = value.split("-");
  void setQuery({ sort, order, page: null });
}

function updateGenre(value: string) {
  void setQuery({ genre: value || null });
}

function changePage(nextPage: number) {
  void setQuery({ page: nextPage });
}

function openShow(id: number) {
  void router.push({ name: "show-details", params: { id } });
}

function retry() {
  retryKey.value += 1;
}
</script>

<template>
  <section class="catalog">
    <header class="catalog__header">
      <div>
        <h1>Каталог серіалів</h1>
        <p>Знаходь серіали за назвою, жанром або рейтингом.</p>
      </div>
      <SearchBar v-model="searchTerm" />
    </header>

    <div class="catalog__filters">
      <label>
        Жанр
        <select
          :value="activeGenre"
          @change="updateGenre(($event.target as HTMLSelectElement).value)"
        >
          <option value="">Усі жанри</option>
          <option v-for="genre in genres" :key="genre" :value="genre">
            {{ genre }}
          </option>
        </select>
      </label>
      <label>
        Сортування
        <select
          :value="sortMode"
          @change="updateSort(($event.target as HTMLSelectElement).value)"
        >
          <option value="name-asc">Назва: A–Z</option>
          <option value="name-desc">Назва: Z–A</option>
          <option value="rating-desc">Рейтинг: спочатку найвищий</option>
          <option value="rating-asc">Рейтинг: спочатку найнижчий</option>
        </select>
      </label>
    </div>

    <p v-if="isLoading" class="catalog__message" role="status">
      Завантаження серіалів…
    </p>

    <div
      v-else-if="errorMessage"
      class="catalog__message catalog__message--error"
      role="alert"
    >
      <p>{{ errorMessage }}</p>
      <button type="button" @click="retry">Спробувати ще раз</button>
    </div>

    <p v-else-if="visibleShows.length === 0" class="catalog__message">
      {{
        isSearchMode
          ? "За вашим запитом нічого не знайдено."
          : "На цій сторінці серіалів немає."
      }}
    </p>

    <template v-else-if="visibleShows.length > 0">
      <div class="catalog__grid">
        <article
          v-for="show in visibleShows"
          :key="show.id"
          class="catalog__item"
        >
          <ShowCard :show="show" @select="openShow" />
          <WatchlistToggle :show="show" />
        </article>
      </div>
    </template>

    <ShowPagination
      v-if="!isSearchMode && !isLoading && !errorMessage"
      :page="page"
      :has-next-page="hasNextPage"
      :disabled="isLoading"
      @page-change="changePage"
    />
  </section>
</template>

<style scoped>
.catalog {
  display: grid;
  gap: 1.25rem;
  color: var(--color-text);
}

.catalog__header {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 1rem;
}

.catalog__header h1 {
  margin: 0;
}

.catalog__header p {
  margin: 0.4rem 0 0;
  color: var(--color-muted);
}

.catalog__filters {
  display: flex;
  flex-wrap: wrap;
  gap: 1rem;
}

.catalog__filters label {
  display: grid;
  gap: 0.35rem;
  font-size: 0.9rem;
  font-weight: 600;
}

.catalog__filters select {
  min-height: 2.5rem;
  min-width: 12rem;
  padding: 0.5rem 0.65rem;
  border: 1px solid var(--color-border);
  border-radius: 0.45rem;
  background: var(--color-surface);
  color: var(--color-text);
  font: inherit;
}

.catalog__filters select:focus-visible {
  outline: 2px solid var(--color-primary);
  outline-offset: 2px;
}

.catalog__grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(min(100%, 19rem), 1fr));
  gap: 1rem;
}

.catalog__message {
  padding: 1rem;
  border: 1px solid var(--color-border);
  border-radius: 0.5rem;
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

.catalog__item {
  display: grid;
  align-content: start;
  gap: 0.65rem;
}
</style>
