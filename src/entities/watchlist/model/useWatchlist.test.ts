import { createPinia, setActivePinia } from "pinia";
import { beforeEach, describe, expect, it, vi } from "vitest";

import type { WatchlistRepository } from "../api/watchlistRepository";
import { defineWatchlistStore } from "./useWatchlist";
import type { WatchlistEntry, WatchlistShow } from "./types";

const show: WatchlistShow = {
  id: 21,
  name: "Example show",
  image: null,
  genres: ["Drama"],
  rating: 8.4,
  premiered: "2020-01-15",
};

const wantToWatch = {
  status: "want-to-watch",
  watchedAt: null,
} as const;

const watched = {
  status: "watched",
  watchedAt: "2026-12-19",
} as const;

describe("watchlist store", () => {
  beforeEach(() => {
    setActivePinia(createPinia());
  });

  it("tracks add, update, and remove as pending until persistence completes", async () => {
    let finishSave!: () => void;
    const repository: WatchlistRepository = {
      getAll: () => [],
      saveAll: vi.fn(
        () =>
          new Promise<void>((resolve) => {
            finishSave = resolve;
          }),
      ),
    };
    const store = defineWatchlistStore(repository)();

    const addRequest = store.add(show, wantToWatch);
    expect(store.pendingMutation).toEqual({ showId: show.id, action: "add" });
    expect(store.entries).toEqual([]);
    finishSave();
    await addRequest;
    expect(store.entries).toHaveLength(1);
    expect(store.entries[0].show).toEqual(show);

    const updateRequest = store.update(show.id, watched);
    expect(store.pendingMutation).toEqual({ showId: show.id, action: "update" });
    expect(store.entries[0].status).toBe("want-to-watch");
    finishSave();
    await updateRequest;
    expect(store.entries[0].status).toBe("watched");

    const removeRequest = store.remove(show.id);
    expect(store.pendingMutation).toEqual({ showId: show.id, action: "remove" });
    expect(store.entries).toHaveLength(1);
    finishSave();
    await removeRequest;
    expect(store.entries).toEqual([]);
    expect(store.isMutating).toBe(false);
  });

  it("keeps the existing entries and reports persistence failures", async () => {
    const initialEntry: WatchlistEntry = {
      show,
      status: "want-to-watch",
      watchedAt: null,
    };
    const repository: WatchlistRepository = {
      getAll: () => [initialEntry],
      saveAll: vi.fn().mockRejectedValue(new Error("storage failed")),
    };
    const store = defineWatchlistStore(repository)();

    await expect(store.update(show.id, watched)).rejects.toThrow("storage failed");

    expect(store.entries).toEqual([initialEntry]);
    expect(store.error).toBe("storage failed");
    expect(store.pendingMutation).toBeNull();
  });
});
