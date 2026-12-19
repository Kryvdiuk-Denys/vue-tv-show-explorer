import { defineStore } from "pinia";
import { computed, ref } from "vue";

import { useToast } from "@/shared/lib/useToast";
import { watchlistRepository } from "../api/watchlistRepository";
import type {
  WatchlistEntry,
  WatchlistEntryInput,
  WatchlistShow,
} from "./types";
import type { WatchlistRepository } from "../api/watchlistRepository";

function errorMessage(error: unknown): string {
  return error instanceof Error
    ? error.message
    : "Сталася невідома помилка watchlist.";
}

export type WatchlistMutationAction = "add" | "update" | "remove";

export interface PendingWatchlistMutation {
  showId: number;
  action: WatchlistMutationAction;
}

export function defineWatchlistStore(
  repository: WatchlistRepository = watchlistRepository,
) {
  return defineStore("watchlist", () => {
    const toast = useToast();
    const entries = ref<WatchlistEntry[]>([]);
    const isLoaded = ref(false);
    const error = ref("");
    const pendingMutation = ref<PendingWatchlistMutation | null>(null);
    const isMutating = computed(() => pendingMutation.value !== null);
    let loadFailed = false;

    function load() {
      try {
        entries.value = repository.getAll();
        loadFailed = false;
        error.value = "";
      } catch (cause) {
        loadFailed = true;
        error.value = errorMessage(cause);
      } finally {
        isLoaded.value = true;
      }
    }

    async function persist(
      nextEntries: WatchlistEntry[],
      mutation: PendingWatchlistMutation,
    ): Promise<void> {
      if (loadFailed) {
        const cause = new Error(
          "Спочатку потрібно успішно завантажити дані watchlist.",
        );
        error.value = cause.message;
        throw cause;
      }

      if (pendingMutation.value) {
        throw new Error("Дочекайтеся завершення поточної операції watchlist.");
      }

      pendingMutation.value = mutation;

      try {
        await repository.saveAll(nextEntries);
        entries.value = nextEntries;
        error.value = "";
      } catch (cause) {
        error.value = errorMessage(cause);
        throw cause;
      } finally {
        pendingMutation.value = null;
      }
    }

    async function withMutationToast(
      successMessage: string,
      failureAction: string,
      mutation: () => Promise<void>,
    ): Promise<void> {
      try {
        await mutation();
        toast.success(successMessage);
      } catch (cause) {
        toast.error(`Не вдалося ${failureAction}: ${errorMessage(cause)}`);
        throw cause;
      }
    }

    async function add(
      show: WatchlistShow,
      input: WatchlistEntryInput,
    ): Promise<void> {
      await withMutationToast(
        `Серіал «${show.name}» додано до Watchlist.`,
        "додати серіал до Watchlist",
        async () => {
          if (entries.value.some((entry) => entry.show.id === show.id)) {
            throw new Error("Цей серіал уже є у watchlist.");
          }

          await persist(
            [
              ...entries.value,
              {
                show: { ...show },
                status: input.status,
                watchedAt: input.watchedAt,
              },
            ],
            { showId: show.id, action: "add" },
          );
        },
      );
    }

    async function update(
      showId: number,
      input: WatchlistEntryInput,
    ): Promise<void> {
      const existingEntry = entries.value.find(
        (entry) => entry.show.id === showId,
      );

      await withMutationToast(
        `Запис для серіалу «${existingEntry?.show.name ?? showId}» оновлено.`,
        "змінити запис у Watchlist",
        async () => {
          if (!existingEntry) {
            throw new Error("Серіал не знайдений у watchlist.");
          }

          await persist(
            entries.value.map((entry) =>
              entry.show.id === showId
                ? { ...entry, status: input.status, watchedAt: input.watchedAt }
                : entry,
            ),
            { showId, action: "update" },
          );
        },
      );
    }

    async function remove(showId: number): Promise<void> {
      const existingEntry = entries.value.find(
        (entry) => entry.show.id === showId,
      );

      await withMutationToast(
        `Серіал «${existingEntry?.show.name ?? showId}» видалено з Watchlist.`,
        "видалити серіал із Watchlist",
        async () => {
          const nextEntries = entries.value.filter(
            (entry) => entry.show.id !== showId,
          );

          if (nextEntries.length === entries.value.length) {
            throw new Error("Серіал не знайдений у watchlist.");
          }

          await persist(nextEntries, { showId, action: "remove" });
        },
      );
    }

    load();

    return {
      entries,
      isLoaded,
      error,
      pendingMutation,
      isMutating,
      load,
      add,
      update,
      remove,
    };
  });
}

export const useWatchlist = defineWatchlistStore();
