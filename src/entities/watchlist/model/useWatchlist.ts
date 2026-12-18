import { defineStore } from "pinia";
import { ref } from "vue";

import { watchlistRepository } from "../api/watchlistRepository";
import type {
  WatchlistEntry,
  WatchlistEntryInput,
  WatchlistShow,
} from "./types";

function errorMessage(error: unknown): string {
  return error instanceof Error
    ? error.message
    : "Сталася невідома помилка watchlist.";
}

export const useWatchlist = defineStore("watchlist", () => {
  const entries = ref<WatchlistEntry[]>([]);
  const isLoaded = ref(false);
  const error = ref("");
  let loadFailed = false;

  function load() {
    try {
      entries.value = watchlistRepository.getAll();
      loadFailed = false;
      error.value = "";
    } catch (cause) {
      loadFailed = true;
      error.value = errorMessage(cause);
    } finally {
      isLoaded.value = true;
    }
  }

  function persist(nextEntries: WatchlistEntry[]) {
    if (loadFailed) {
      const cause = new Error(
        "Спочатку потрібно успішно завантажити дані watchlist.",
      );
      error.value = cause.message;
      throw cause;
    }

    try {
      watchlistRepository.saveAll(nextEntries);
      entries.value = nextEntries;
      error.value = "";
    } catch (cause) {
      error.value = errorMessage(cause);
      throw cause;
    }
  }

  function add(show: WatchlistShow, input: WatchlistEntryInput) {
    if (entries.value.some((entry) => entry.show.id === show.id)) {
      throw new Error("Цей серіал уже є у watchlist.");
    }

    persist([
      ...entries.value,
      {
        show: { ...show },
        status: input.status,
        watchedAt: input.watchedAt,
      },
    ]);
  }

  function update(showId: number, input: WatchlistEntryInput) {
    const exists = entries.value.some((entry) => entry.show.id === showId);

    if (!exists) {
      throw new Error("Серіал не знайдений у watchlist.");
    }

    persist(
      entries.value.map((entry) =>
        entry.show.id === showId
          ? { ...entry, status: input.status, watchedAt: input.watchedAt }
          : entry,
      ),
    );
  }

  function remove(showId: number) {
    const nextEntries = entries.value.filter(
      (entry) => entry.show.id !== showId,
    );

    if (nextEntries.length === entries.value.length) {
      throw new Error("Серіал не знайдений у watchlist.");
    }

    persist(nextEntries);
  }

  load();

  return {
    entries,
    isLoaded,
    error,
    load,
    add,
    update,
    remove,
  };
});
