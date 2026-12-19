<script setup lang="ts">
import { computed, ref, watch } from "vue";
import { RouterLink } from "vue-router";

import { WatchlistForm } from "@/features/toggle-watchlist";
import { useWatchlist, WATCHLIST_STATUS_LABELS } from "@/entities/watchlist";
import type { WatchlistEntryInput } from "@/entities/watchlist";
import { paginateItems } from "@/shared/lib";
import { ShowPagination } from "@/shared/ui";

const WATCHLIST_PAGE_SIZE = 10;
const watchlist = useWatchlist();
const page = ref(1);
const itemErrors = ref<Record<number, string>>({});
const watchlistPagination = computed(() =>
  paginateItems(watchlist.entries, page.value, WATCHLIST_PAGE_SIZE),
);

async function updateEntry(showId: number, input: WatchlistEntryInput): Promise<void> {
  itemErrors.value[showId] = "";

  try {
    await watchlist.update(showId, input);
  } catch (cause) {
    itemErrors.value[showId] =
      cause instanceof Error ? cause.message : "Не вдалося оновити запис.";
  }
}

async function removeEntry(showId: number): Promise<void> {
  itemErrors.value[showId] = "";

  try {
    await watchlist.remove(showId);
  } catch (cause) {
    itemErrors.value[showId] =
      cause instanceof Error ? cause.message : "Не вдалося видалити серіал.";
  }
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
        <h1>Мій watchlist</h1>
        <p>Керуй серіалами та статусом перегляду.</p>
      </div>
      <RouterLink to="/shows">
        До каталогу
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

    <p
      v-if="
        watchlist.isLoaded && !watchlist.error && watchlist.entries.length === 0
      "
      class="watchlist__empty"
    >
      Watchlist поки порожній. Додай серіал із
      <RouterLink to="/shows">
        каталогу
      </RouterLink>.
    </p>

    <TransitionGroup
      name="watchlist-list"
      tag="ul"
      class="watchlist__list"
    >
      <li
        v-for="entry in watchlistPagination.items"
        :key="entry.show.id"
        class="watchlist__item"
      >
        <img
          v-if="entry.show.image"
          class="watchlist__image"
          :src="entry.show.image"
          :alt="`${entry.show.name} poster`"
          loading="lazy"
        >
        <div
          v-else
          class="watchlist__image watchlist__image--empty"
          aria-hidden="true"
        >
          Без постера
        </div>

        <div class="watchlist__content">
          <h2>
            <RouterLink
              :to="{ name: 'show-details', params: { id: entry.show.id } }"
            >
              {{ entry.show.name }}
            </RouterLink>
          </h2>

          <p class="watchlist__status">
            Статус: {{ WATCHLIST_STATUS_LABELS[entry.status] }}
          </p>

          <p 
            v-if="entry.watchedAt" 
            class="watchlist__date"
          >
            Дата перегляду:
            <time :datetime="entry.watchedAt">{{ entry.watchedAt }}</time>
          </p>

          <WatchlistForm
            :key="entry.show.id"
            :initial-status="entry.status"
            :initial-watched-at="entry.watchedAt"
            submit-label="Зберегти зміни"
            :pending="
              watchlist.pendingMutation?.showId === entry.show.id &&
                watchlist.pendingMutation?.action === 'update'
            "
            :disabled="watchlist.isMutating"
            @save="updateEntry(entry.show.id, $event)"
          />

          <p
            v-if="itemErrors[entry.show.id]"
            class="watchlist__error"
            role="alert"
          >
            {{ itemErrors[entry.show.id] }}
          </p>

          <button
            class="watchlist__remove"
            type="button"
            :disabled="watchlist.isMutating"
            :aria-busy="
              watchlist.pendingMutation?.showId === entry.show.id &&
                watchlist.pendingMutation?.action === 'remove'
            "
            @click="removeEntry(entry.show.id)"
          >
            <span
              v-if="
                watchlist.pendingMutation?.showId === entry.show.id &&
                  watchlist.pendingMutation?.action === 'remove'
              "
              class="watchlist__spinner"
              aria-hidden="true"
            />
            {{
              watchlist.pendingMutation?.showId === entry.show.id &&
                watchlist.pendingMutation?.action === 'remove'
                ? "Видалення…"
                : "Видалити зі списку"
            }}
          </button>
        </div>
      </li>
    </TransitionGroup>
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
  gap: 1.25rem;
  color: var(--color-text);
}

.watchlist__header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 1rem;
}

.watchlist__header h1,
.watchlist__header p {
  margin: 0;
}

.watchlist__header p {
  margin-top: 0.4rem;
  color: var(--color-muted);
}

.watchlist__empty,
.watchlist__error {
  padding: 1rem;
  border-radius: 0.5rem;
}

.watchlist__empty {
  border: 1px solid var(--color-border);
  background: var(--color-surface);
  color: var(--color-text);
}

.watchlist__error {
  border: 1px solid var(--color-danger);
  color: var(--color-danger);
  background: var(--color-danger-surface);
}

.watchlist__error button {
  display: block;
  margin-top: 0.5rem;
}

.watchlist__list {
  display: grid;
  gap: 1rem;
  margin: 0;
  padding: 0;
  list-style: none;
}

.watchlist__item {
  display: grid;
  grid-template-columns: 7rem minmax(0, 1fr);
  gap: 1rem;
  padding: 1rem;
  border: 1px solid var(--color-border);
  border-radius: 0.75rem;
  background: var(--color-surface);
  color: var(--color-text);
}

.watchlist__image {
  width: 7rem;
  min-height: 10rem;
  object-fit: cover;
  border-radius: 0.4rem;
  background: var(--color-surface-muted);
}

.watchlist__image--empty {
  display: grid;
  place-items: center;
  color: var(--color-muted);
  font-size: 0.8rem;
  text-align: center;
}

.watchlist__content {
  display: grid;
  align-content: start;
  gap: 0.7rem;
}

.watchlist__content h2,
.watchlist__status,
.watchlist__date {
  margin: 0;
}

.watchlist__content h2 {
  font-size: 1.15rem;
}

.watchlist__date {
  color: var(--color-muted);
}

.watchlist__remove {
  width: fit-content;
  padding: 0.5rem 0.7rem;
  border: 0;
  border-radius: 0.4rem;
  background: var(--color-danger);
  color: #fff;
  cursor: pointer;
  font: inherit;
}

.watchlist__remove:hover {
  opacity: 0.92;
}

.watchlist__remove:focus-visible {
  outline: 2px solid var(--color-primary);
  outline-offset: 2px;
}

.watchlist__spinner {
  display: inline-block;
  width: 0.9rem;
  height: 0.9rem;
  margin-right: 0.35rem;
  border: 2px solid rgb(255 255 255 / 50%);
  border-top-color: currentcolor;
  border-radius: 50%;
  vertical-align: -0.15rem;
  animation: watchlist-remove-spin 0.8s linear infinite;
}

@keyframes watchlist-remove-spin {
  to {
    transform: rotate(360deg);
  }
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
  .watchlist__item {
    grid-template-columns: 1fr;
  }

  .watchlist__image {
    width: 100%;
    max-height: 18rem;
  }
}
</style>
