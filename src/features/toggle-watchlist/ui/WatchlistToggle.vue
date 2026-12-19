<script setup lang="ts">
import { computed, ref } from "vue";
import Button from "primevue/button";
import { RouterLink } from "vue-router";

import type { Show } from "@/entities/show";
import { useWatchlist, WATCHLIST_STATUS_LABELS } from "@/entities/watchlist";
import type { WatchlistEntryInput } from "@/entities/watchlist";
import WatchlistForm from "./WatchlistForm.vue";

const props = defineProps<{
  show: Show;
}>();

const watchlist = useWatchlist();
const isOpen = ref(false);
const localError = ref("");

const entry = computed(() =>
  watchlist.entries.find((item) => item.show.id === props.show.id),
);
const isAdding = computed(
  () =>
    watchlist.pendingMutation?.showId === props.show.id &&
    watchlist.pendingMutation?.action === "add",
);

async function addToWatchlist(input: WatchlistEntryInput): Promise<void> {
  localError.value = "";

  try {
    await watchlist.add(
      {
        id: props.show.id,
        name: props.show.name,
        image: props.show.image,
        genres: props.show.genres,
        rating: props.show.rating,
        premiered: props.show.premiered,
      },
      input,
    );
    isOpen.value = false;
  } catch (cause) {
    localError.value =
      cause instanceof Error ? cause.message : "Не вдалося додати серіал.";
  }
}
</script>

<template>
  <section class="watchlist-toggle">
    <template v-if="entry">
      <p class="watchlist-toggle__saved">
        У watchlist: {{ WATCHLIST_STATUS_LABELS[entry.status] }}
      </p>
      <RouterLink
        class="watchlist-toggle__link"
        to="/watchlist"
      >
        У списку
      </RouterLink>
    </template>

    <template v-else>
      <Button
        v-if="!isOpen"
        class="watchlist-toggle__button"
        type="button"
        :disabled="watchlist.isMutating"
        severity="secondary"
        outlined
        size="small"
        @click="isOpen = true"
      >
        <span
          class="watchlist-toggle__plus"
          aria-hidden="true"
        >+</span>
        Додати до списку
      </Button>

      <WatchlistForm
        v-else
        initial-status="want-to-watch"
        :initial-watched-at="null"
        submit-label="Додати серіал"
        pending-label="Додавання…"
        :pending="isAdding"
        :disabled="watchlist.isMutating"
        cancel-label="Скасувати"
        @save="addToWatchlist"
        @cancel="isOpen = false"
      />

      <p
        v-if="localError || watchlist.error"
        class="watchlist-toggle__error"
        role="alert"
      >
        {{ localError || watchlist.error }}
      </p>
    </template>
  </section>
</template>

<style scoped>
.watchlist-toggle {
  display: grid;
  gap: 0.45rem;
  padding: 0 0.15rem;
  color: var(--color-text);
}

.watchlist-toggle__link {
  justify-self: start;
  color: var(--color-muted);
  font-size: 0.78rem;
  font-weight: 600;
  text-decoration: none;
}

.watchlist-toggle__link:hover {
  color: var(--color-primary);
}

.watchlist-toggle__button {
  width: 100%;
  justify-content: center;
  gap: 0.4rem;
  border-color: var(--color-border);
  color: var(--color-text);
  background: transparent;
}

.watchlist-toggle__button:hover {
  border-color: var(--color-primary);
  color: var(--color-primary);
  background: var(--color-surface);
}

.watchlist-toggle__plus {
  font-size: 1.05rem;
  line-height: 1;
}

.watchlist-toggle__saved {
  margin: 0;
  color: var(--color-muted);
  font-size: 0.78rem;
  font-weight: 500;
}

.watchlist-toggle__error {
  margin: 0;
  color: var(--color-danger);
  font-size: 0.9rem;
}
</style>