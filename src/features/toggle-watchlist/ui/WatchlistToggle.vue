<script setup lang="ts">
import { computed, ref } from "vue";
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
        Керувати списком
      </RouterLink>
    </template>

    <template v-else>
      <button
        v-if="!isOpen"
        class="watchlist-toggle__button"
        type="button"
        :disabled="watchlist.isMutating"
        @click="isOpen = true"
      >
        Додати до watchlist
      </button>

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
  gap: 0.6rem;
  padding: 0.75rem;
  border: 1px solid var(--color-border);
  border-radius: 0.6rem;
  background: var(--color-surface);
  color: var(--color-text);
}

.watchlist-toggle__button,
.watchlist-toggle__link {
  width: fit-content;
  padding: 0.5rem 0.7rem;
  border: 0;
  border-radius: 0.4rem;
  background: var(--color-primary);
  color: var(--color-on-primary);
  cursor: pointer;
  font: inherit;
  text-decoration: none;
}

.watchlist-toggle__button:hover,
.watchlist-toggle__link:hover {
  opacity: 0.92;
}

.watchlist-toggle__button:focus-visible,
.watchlist-toggle__link:focus-visible {
  outline: 2px solid var(--color-primary);
  outline-offset: 2px;

}

.watchlist-toggle__saved {
  margin: 0;
  font-size: 0.9rem;
  font-weight: 600;
}

.watchlist-toggle__error {
  margin: 0;
  color: var(--color-danger);
  font-size: 0.9rem;
}
</style>