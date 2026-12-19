<script setup lang="ts">

import { computed, ref, watch } from "vue";
import { RouterLink } from "vue-router";

import { useWatchlist, WATCHLIST_STATUS_LABELS } from "@/entities/watchlist";
import type { WatchlistEntryInput } from "@/entities/watchlist";
import { paginateItems } from "@/shared/lib";
import { WatchlistEntryModal } from '@/features/toggle-watchlist';
import { ShowPagination } from "@/shared/ui";

const WATCHLIST_PAGE_SIZE = 10;
const watchlist = useWatchlist();

const editingShowId = ref<number | null>(null);
 const page = ref(1);
  
const itemErrors = ref<Record<number, string>>({});
const watchlistPagination = computed(() =>
  paginateItems(watchlist.entries, page.value, WATCHLIST_PAGE_SIZE),
);

const selectedEntry = computed(
  () => watchlist.entries.find((entry) => entry.show.id === editingShowId.value) ?? null,
);
const selectedShow = computed(() =>
  selectedEntry.value
    ? { ...selectedEntry.value.show, summary: null, status: null }
    : null,
);
const isEditModalOpen = computed({
  get: () => editingShowId.value !== null,
  set: (open: boolean) => {
    if (!open) closeEdit();
  },
});
const isUpdating = computed(
  () =>
    selectedEntry.value !== null &&
    watchlist.pendingMutation?.showId === selectedEntry.value.show.id &&
    watchlist.pendingMutation.action === 'update',
);

function openEdit(showId: number): void {
  itemErrors.value[showId] = '';
  editingShowId.value = showId;
}

function closeEdit(): void {
  if (watchlist.isMutating) return;
  editingShowId.value = null;
}

async function updateEntry(input: WatchlistEntryInput): Promise<void> {
  const showId = editingShowId.value;
  if (showId === null) return;

  itemErrors.value[showId] = '';

  try {
    await watchlist.update(showId, input);
    editingShowId.value = null;
  } catch (cause) {
    itemErrors.value[showId] =
      cause instanceof Error ? cause.message : 'Не вдалося оновити запис.';
  }
}

async function removeEntry(showId: number): Promise<void> {
  itemErrors.value[showId] = '';

  try {
    await watchlist.remove(showId);
  } catch (cause) {
    itemErrors.value[showId] =
      cause instanceof Error ? cause.message : 'Не вдалося видалити серіал.';
  }
}

function formatDate(value: string): string {
  return new Date(`${value}T12:00:00`).toLocaleDateString('uk-UA', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}
  
watch(
  () => watchlistPagination.value.page,
  (normalizedPage) => {
    page.value = normalizedPage;
  },
);
  
function changePage(nextPage: number): void {
  page.value = nextPage;
}
</script>

<template>
  <section class="watchlist page">
    <header class="watchlist__header">
      <div>
        <p class="watchlist__eyebrow">
          ТВОЯ КОЛЕКЦІЯ
        </p>
        <h1>Мій Watchlist</h1>
        <p class="watchlist__subtitle">
          Збережені серіали та твій прогрес перегляду.
        </p>
      </div>
      <RouterLink
        class="watchlist__back-link"
        to="/shows"
      >
        До каталогу <span aria-hidden="true">↗</span>
      </RouterLink>
    </header>

    <p
      v-if="watchlist.error"
      class="watchlist__error"
      role="alert"
    >
      {{ watchlist.error }}
      <button
        type="button"
        @click="watchlist.load"
      >
        Спробувати завантажити знову
      </button>
    </p>

    <div
      v-if="watchlist.isLoaded && !watchlist.error && watchlist.entries.length === 0"
      class="watchlist__empty"
    >
      <span
        class="watchlist__empty-icon"
        aria-hidden="true"
      >
        ✦
      </span>
      <h2>Список поки порожній</h2>
      <p>Збережи серіали з каталогу — вони з’являться тут.</p>
      <RouterLink to="/shows">
        Перейти до каталогу
      </RouterLink>
    </div>

    <TransitionGroup
      v-else-if="watchlist.entries.length"
      name="watchlist-list"
      tag="ul"
      class="watchlist__grid"
      aria-label="Збережені серіали"
    >
      <li
        v-for="entry in watchlistPagination.items"
        :key="entry.show.id"
        class="watchlist__grid-item"
      >
        <article class="watchlist-card">
          <img
            v-if="entry.show.image"
            class="watchlist-card__poster"
            :src="entry.show.image"
            :alt="`Постер серіалу ${entry.show.name}`"
            loading="lazy"
          >
          <div
            v-else
            class="watchlist-card__poster watchlist-card__poster--empty"
            aria-hidden="true"
          >
            {{ entry.show.name.slice(0, 1).toLocaleUpperCase() }}
          </div>

          <RouterLink
            class="watchlist-card__link"
            :to="{ name: 'show-details', params: { id: entry.show.id } }"
            :aria-label="`Переглянути інформацію про серіал ${entry.show.name}`"
          />
          <div
            class="watchlist-card__shade"
            aria-hidden="true"
          />

          <div class="watchlist-card__topline">
            <span class="watchlist-card__status">
              <span
                class="watchlist-card__status-dot"
                aria-hidden="true"
              />
              {{ WATCHLIST_STATUS_LABELS[entry.status] }}
            </span>
            <span
              v-if="entry.show.rating !== null"
              class="watchlist-card__rating"
            >
              <span aria-hidden="true">
                ★
              </span>
              {{ entry.show.rating.toFixed(1) }}
            </span>
          </div>

          <div class="watchlist-card__content">
            <p class="watchlist-card__meta">
              <span v-if="entry.show.genres.length">
                {{ entry.show.genres[0] }}
              </span>
              <span
                v-if="entry.show.genres.length && entry.show.premiered"
                aria-hidden="true"
              >·</span>
              <span v-if="entry.show.premiered">{{ entry.show.premiered.slice(0, 4) }}</span>
            </p>
            <h2 class="watchlist-card__title">
              {{ entry.show.name }}
            </h2>
            <p
              v-if="entry.watchedAt"
              class="watchlist-card__watched-date"
            >
              Переглянуто {{ formatDate(entry.watchedAt) }}
            </p>

            <p
              v-if="itemErrors[entry.show.id]"
              class="watchlist-card__error"
              role="alert"
            >
              {{ itemErrors[entry.show.id] }}
            </p>

            <div class="watchlist-card__actions">
              <button
                class="watchlist-card__action watchlist-card__action--edit"
                type="button"
                :disabled="watchlist.isMutating"
                :aria-label="`Редагувати ${entry.show.name}`"
                @click.stop="openEdit(entry.show.id)"
              >
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  aria-hidden="true"
                >
                  <path
                    d="m14 5 5 5M4 20l4.2-.8L19 8.4a2.1 2.1 0 0 0-3-3L5.2 16.2 4 20Z"
                    stroke="currentColor"
                    stroke-width="1.7"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                  />
                </svg>
                Редагувати
              </button>
              <button
                class="watchlist-card__action watchlist-card__action--delete"
                type="button"
                :disabled="watchlist.isMutating"
                :aria-label="`Видалити ${entry.show.name} зі Watchlist`"
                :aria-busy="watchlist.pendingMutation?.showId === entry.show.id && watchlist.pendingMutation.action === 'remove'"
                @click.stop="removeEntry(entry.show.id)"
              >
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  aria-hidden="true"
                >
                  <path
                    d="M4 7h16M10 11v6m4-6v6M6 7l1 13h10l1-13M9 7V4h6v3"
                    stroke="currentColor"
                    stroke-width="1.7"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                  />
                </svg>
                {{ watchlist.pendingMutation?.showId === entry.show.id && watchlist.pendingMutation.action === 'remove' ? 'Видалення…' : 'Видалити' }}
              </button>
            </div>
          </div>
        </article>
      </li>
    </TransitionGroup>
    <WatchlistEntryModal
      v-model="isEditModalOpen"
      :show="selectedShow"
      saved
      :initial-status="selectedEntry?.status ?? 'want-to-watch'"
      :initial-watched-at="selectedEntry?.watchedAt ?? null"
      :pending="isUpdating"
      :disabled="watchlist.isMutating"
      :error="selectedEntry ? itemErrors[selectedEntry.show.id] : ''"
      @save="updateEntry"
      @cancel="closeEdit"
    />
    <ShowPagination
      v-if="watchlistPagination.totalPages > 1"
      :page="watchlistPagination.page"
      :total-pages="watchlistPagination.totalPages"
      :has-next-page="watchlistPagination.hasNextPage"
      label="Сторінки watchlist"
      @page-change="changePage"
    />
  </section>
</template>

<style scoped>
.watchlist {
  display: grid;
  gap: 1.5rem;
  color: var(--color-text);
}

.watchlist__header {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 1rem;
}

.watchlist__eyebrow {
  margin: 0 0 0.45rem;
  color: var(--color-primary);
  font-size: 0.68rem;
  font-weight: 800;
  letter-spacing: 0.13em;
}

.watchlist__header h1,
.watchlist__subtitle {
  margin: 0;
}

.watchlist__header h1 {
  font-family: var(--font-display);
  font-size: clamp(1.8rem, 4vw, 2.6rem);
  letter-spacing: -0.04em;
}

.watchlist__subtitle {
  margin-top: 0.4rem;
  color: var(--color-muted);
}

.watchlist__back-link,
.watchlist__empty a {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.65rem 0.9rem;
  border: 1px solid var(--color-border);
  border-radius: 0.65rem;
  background: var(--color-surface);
  color: var(--color-text);
  font-weight: 700;
  text-decoration: none;
}

.watchlist__back-link:hover,
.watchlist__empty a:hover {
  border-color: var(--color-primary);
  color: var(--color-primary);
}

.watchlist__empty,
.watchlist__error {
  padding: 1.25rem;
  border: 1px solid var(--color-border);
  border-radius: 0.85rem;
  background: var(--color-surface);
}

.watchlist__empty {
  display: grid;
  justify-items: center;
  gap: 0.65rem;
  padding: 3rem 1rem;
  text-align: center;
}

.watchlist__empty-icon {
  color: var(--color-primary);
  font-size: 2rem;
}

.watchlist__empty h2,
.watchlist__empty p {
  margin: 0;
}

.watchlist__empty p {
  margin-bottom: 0.4rem;
  color: var(--color-muted);
}

.watchlist__error {
  border-color: var(--color-danger);
  color: var(--color-danger);
  background: var(--color-danger-surface);
}

.watchlist__error button {
  display: block;
  margin-top: 0.5rem;
}

.watchlist__grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(min(100%, 13rem), 1fr));
  gap: 1.15rem;
  margin: 0;
  padding: 0;
  list-style: none;
}

.watchlist__grid-item {
  min-width: 0;
}

.watchlist-card {
  position: relative;
  isolation: isolate;
  overflow: hidden;
  aspect-ratio: 0.72;
  border: 1px solid rgb(255 255 255 / 12%);
  border-radius: 1rem;
  background: #202431;
  color: #f7f8fb;
  box-shadow: 0 0.6rem 1.5rem rgb(20 24 32 / 12%);
  transition:
    transform 160ms ease,
    box-shadow 160ms ease,
    border-color 160ms ease;
}

.watchlist-card:hover {
  transform: translateY(-3px);
  border-color: rgb(131 201 232 / 55%);
  box-shadow: 0 1rem 2rem rgb(20 24 32 / 22%);
}

.watchlist-card__poster {
  position: absolute;
  z-index: -2;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 250ms ease;
}

.watchlist-card:hover .watchlist-card__poster {
  transform: scale(1.035);
}

.watchlist-card__poster--empty {
  display: grid;
  place-items: center;
  background: linear-gradient(145deg, #343a4b, #1d2230);
  color: rgb(255 255 255 / 55%);
  font-family: var(--font-display);
  font-size: 5rem;
  font-weight: 800;
}

.watchlist-card__link {
  position: absolute;
  z-index: 1;
  inset: 0;
  border-radius: inherit;
}

.watchlist-card__link:focus-visible {
  outline: 3px solid #83c9e8;
  outline-offset: -4px;
}

.watchlist-card__shade {
  position: absolute;
  z-index: 0;
  inset: 0;
  background: linear-gradient(180deg, rgb(9 12 20 / 46%) 0%, transparent 34%, rgb(10 13 22 / 9%) 48%, rgb(10 13 22 / 94%) 100%);
  pointer-events: none;
}

.watchlist-card__topline {
  position: absolute;
  z-index: 2;
  top: 0.75rem;
  right: 0.75rem;
  left: 0.75rem;
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 0.5rem;
  pointer-events: none;
}

.watchlist-card__status,
.watchlist-card__rating {
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  padding: 0.38rem 0.55rem;
  border: 1px solid rgb(255 255 255 / 18%);
  border-radius: 99px;
  background: rgb(23 31 44 / 78%);
  color: #f5f7fc;
  font-size: 0.68rem;
  font-weight: 700;
  backdrop-filter: blur(7px);
}

.watchlist-card__status-dot {
  width: 0.42rem;
  height: 0.42rem;
  border-radius: 50%;
  background: #78d0f0;
  box-shadow: 0 0 0.45rem rgb(120 208 240 / 75%);
}

.watchlist-card__rating {
  border-radius: 0.5rem;
  color: #ffd16d;
  font-variant-numeric: tabular-nums;
}

.watchlist-card__content {
  position: absolute;
  z-index: 2;
  right: 0;
  bottom: 0;
  left: 0;
  display: grid;
  gap: 0.5rem;
  padding: 1rem;
  pointer-events: none;
}

.watchlist-card__meta,
.watchlist-card__watched-date {
  margin: 0;
  color: rgb(230 234 242 / 72%);
  font-size: 0.72rem;
}

.watchlist-card__meta {
  display: flex;
  gap: 0.4rem;
}

.watchlist-card__title {
  display: -webkit-box;
  overflow: hidden;
  margin: 0;
  font-family: var(--font-display);
  font-size: clamp(1rem, 1.5vw, 1.2rem);
  font-weight: 800;
  letter-spacing: -0.02em;
  line-height: 1.15;
  text-overflow: ellipsis;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;
}

.watchlist-card__watched-date {
  color: rgb(230 234 242 / 60%);
  font-size: 0.65rem;
}

.watchlist-card__actions {
  display: flex;
  gap: 0.45rem;
  margin-top: 0.15rem;
  pointer-events: auto;
}

.watchlist-card__action {
  display: inline-flex;
  min-width: 0;
  align-items: center;
  justify-content: center;
  gap: 0.3rem;
  padding: 0.4rem 0.5rem;
  border: 1px solid rgb(214 222 244 / 25%);
  border-radius: 0.5rem;
  background: rgb(20 24 36 / 75%);
  color: #d3dcf2;
  cursor: pointer;
  font-size: 0.68rem;
  font-weight: 700;
  line-height: 1;
  backdrop-filter: blur(6px);
  transition:
    border-color 140ms ease,
    background-color 140ms ease,
    color 140ms ease;
}

.watchlist-card__action:hover:not(:disabled) {
  border-color: #8797f2;
  background: rgb(73 83 180 / 78%);
  color: #fff;
}

.watchlist-card__action--delete {
  color: #ff9a94;
}

.watchlist-card__action--delete:hover:not(:disabled) {
  border-color: #e87972;
  background: rgb(119 44 49 / 85%);
}

.watchlist-card__action:disabled {
  cursor: not-allowed;
  opacity: 0.55;
}

.watchlist-card__action:focus-visible {
  outline: 2px solid #83c9e8;
  outline-offset: 2px;
}

.watchlist-card__action svg {
  width: 0.9rem;
  height: 0.9rem;
  flex: 0 0 auto;
}

.watchlist-card__error {
  margin: 0;
  padding: 0.35rem 0.45rem;
  border-radius: 0.4rem;
  background: rgb(100 27 33 / 88%);
  color: #fff;
  font-size: 0.68rem;
  pointer-events: auto;
}

.watchlist-list-enter-active,
.watchlist-list-leave-active,
.watchlist-list-move {
  transition:
    opacity 180ms ease,
    transform 180ms ease;
}

.watchlist-list-enter-from,
.watchlist-list-leave-to {
  opacity: 0;
  transform: translateY(0.5rem);
}

.watchlist-list-leave-active {
  position: absolute;
}

@media (max-width: 520px) {
  .watchlist__grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 0.75rem;
  }

  .watchlist-card {
    border-radius: 0.8rem;
  }

  .watchlist-card__topline {
    top: 0.5rem;
    right: 0.5rem;
    left: 0.5rem;
  }

  .watchlist-card__status,
  .watchlist-card__rating {
    padding: 0.3rem 0.38rem;
    font-size: 0.58rem;
  }

  .watchlist-card__status {
    max-width: calc(100% - 2.5rem);
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .watchlist-card__content {
    gap: 0.4rem;
    padding: 0.65rem;
  }

  .watchlist-card__action {
    padding: 0.38rem;
    font-size: 0;
  }

  .watchlist-card__action svg {
    width: 1rem;
    height: 1rem;
  }
}

@media (prefers-reduced-motion: reduce) {
  .watchlist-card,
  .watchlist-card__poster,
  .watchlist-card__action {
    transition: none;
  }
}
</style>
