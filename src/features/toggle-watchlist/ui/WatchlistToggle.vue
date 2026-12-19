<script setup lang="ts">
import { computed, ref } from "vue";
import Button from "primevue/button";

import type { Show } from "@/entities/show";
import { useWatchlist } from "@/entities/watchlist";
import type { WatchlistEntryInput } from "@/entities/watchlist";
import WatchlistEntryModal from "./WatchlistEntryModal.vue";

const props = withDefaults(defineProps<{
  show: Show;
  variant?: "default" | "feature";
}>(), {
  variant: "default",
});

const watchlist = useWatchlist();
const isOpen = ref(false);
const localError = ref("");

const entry = computed(() =>
  watchlist.entries.find((item) => item.show.id === props.show.id),
);
const isAdding = computed(
  () =>
    watchlist.pendingMutation?.showId === props.show.id &&
    (watchlist.pendingMutation?.action === "add" ||
      watchlist.pendingMutation?.action === "update"),
);

async function toggleWatchlist(): Promise<void> {
  localError.value = "";

  if (!entry.value) {
    isOpen.value = true;
    return;
  }

  try {
    await watchlist.remove(props.show.id);
  } catch (cause) {
    localError.value =
      cause instanceof Error ? cause.message : "Не вдалося видалити серіал з Watchlist.";
  }
}

async function saveToWatchlist(input: WatchlistEntryInput): Promise<void> {
  localError.value = "";

  try {
    if (entry.value) {
      await watchlist.update(props.show.id, input);
    } else {
      await watchlist.add({
        id: props.show.id,
        name: props.show.name,
        image: props.show.image,
        genres: props.show.genres,
        rating: props.show.rating,
        premiered: props.show.premiered,
      }, input);
    }
    isOpen.value = false;
  } catch (cause) {
    localError.value =
      cause instanceof Error ? cause.message : "Не вдалося зберегти серіал.";
  }
}
</script>

<template>
  <div
    class="watchlist-toggle"
    :class="`watchlist-toggle--${variant}`"
  >
    <Button
      class="watchlist-toggle__button"
      type="button"
      :disabled="watchlist.isMutating"
      :aria-pressed="Boolean(entry)"
      :aria-label="
        entry
          ? `Видалити ${show.name} з Watchlist`
          : `Додати ${show.name} до Watchlist`
      "
      :severity="entry ? 'success' : 'secondary'"
      :outlined="!entry"
      size="small"
      @click="toggleWatchlist"
    >
      <svg
        viewBox="0 0 24 24"
        fill="none"
        aria-hidden="true"
      >
        <path
          d="M6.75 4.25h10.5a1.5 1.5 0 0 1 1.5 1.5v14l-6.75-4.5-6.75 4.5v-14a1.5 1.5 0 0 1 1.5-1.5Z"
          :fill="entry ? 'currentColor' : 'none'"
          stroke="currentColor"
          stroke-width="1.7"
          stroke-linejoin="round"
        />
        <path
          v-if="!entry"
          d="M12 7.5v5m-2.5-2.5h5"
          stroke="currentColor"
          stroke-width="1.7"
          stroke-linecap="round"
        />
      </svg>
      {{ entry ? "Видалити з Watchlist" : "До Watchlist" }}
    </Button>

    <p
      v-if="localError"
      class="watchlist-toggle__error"
      role="alert"
    >
      {{ localError }}
    </p>

    <WatchlistEntryModal
      v-model="isOpen"
      :show="show"
      :saved="Boolean(entry)"
      :initial-status="entry?.status ?? 'want-to-watch'"
      :initial-watched-at="entry?.watchedAt ?? null"
      :pending="isAdding"
      :disabled="watchlist.isMutating"
      :error="localError"
      @save="saveToWatchlist"
      @cancel="localError = ''"
    />
  </div>
</template>

<style scoped>
.watchlist-toggle {
  display: inline-flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.6rem;
}

.watchlist-toggle__button {
  gap: 0.45rem;
  border-color: rgb(214 222 244 / 25%);
  border-radius: 0.65rem;
  background: rgb(20 24 36 / 75%);
  color: #e6eaf4;
  font-weight: 700;
  backdrop-filter: blur(6px);
}

.watchlist-toggle__button:hover:not(:disabled) {
  border-color: #83c9e8;
  background: rgb(61 130 237 / 24%);
  color: #fff;
}

.watchlist-toggle__button svg {
  width: 1rem;
  height: 1rem;
}

.watchlist-toggle--default .watchlist-toggle__button {
  background: var(--color-surface);
  color: var(--color-text);
  border-color: var(--color-border);
}

.watchlist-toggle--default .watchlist-toggle__button:hover:not(:disabled) {
  border-color: var(--color-primary);
  color: var(--color-primary);
}

.watchlist-toggle--feature .watchlist-toggle__button {
  min-height: 2.85rem;
  padding-inline: 0.85rem;
  border-color: rgb(255 255 255 / 45%);
  background: rgb(24 30 39 / 65%);
  color: #fff;
}

.watchlist-toggle--feature .watchlist-toggle__button:hover:not(:disabled) {
  border-color: #fff;
  background: rgb(24 30 39 / 88%);
  color: #fff;
}

.watchlist-toggle__error {
  margin: 0;
  flex-basis: 100%;
  color: #ff9a94;
  font-size: 0.8rem;
}
</style>