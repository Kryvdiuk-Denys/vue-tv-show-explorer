import { describe, expect, it } from "vitest";

import { createWatchlistRepository } from "./watchlistRepository";
import type { WatchlistStorage } from "./watchlistRepository";
import type { WatchlistEntry } from "../model/types";

function createMemoryStorage(): WatchlistStorage {
  const values = new Map<string, string>();

  return {
    getItem(key) {
      return values.get(key) ?? null;
    },
    setItem(key, value) {
      values.set(key, value);
    },
  };
}

describe("watchlistRepository", () => {
  it("зберігає й відновлює записи через DTO", () => {
    const repository = createWatchlistRepository(createMemoryStorage(), 0);
    const entries: WatchlistEntry[] = [
      {
        show: {
          id: 1,
          name: "Example show",
          image: "https://example.com/poster.jpg",
          genres: ["Drama", "Mystery"],
          rating: 8.7,
          premiered: "2020-01-15",
        },
        status: "watched",
        watchedAt: "2099-12-31",
      },
    ];

    return repository.saveAll(entries).then(() => {
      expect(repository.getAll()).toEqual(entries);
    });
  });

  it("fills metadata defaults for existing stored entries", () => {
    const storage = createMemoryStorage();
    storage.setItem(
      "vue-tv-show-explorer:watchlist",
      JSON.stringify([
        {
          id: 1,
          name: "Legacy show",
          image: null,
          status: "want-to-watch",
          watchedAt: null,
        },
      ]),
    );
    const repository = createWatchlistRepository(storage, 0);

    expect(repository.getAll()).toEqual([
      {
        show: {
          id: 1,
          name: "Legacy show",
          image: null,
          genres: [],
          rating: null,
          premiered: null,
        },
        status: "want-to-watch",
        watchedAt: null,
      },
    ]);
  });

  it("повідомляє про некоректний JSON у сховищі", () => {
    const storage = createMemoryStorage();
    storage.setItem("vue-tv-show-explorer:watchlist", "{invalid");

    const repository = createWatchlistRepository(storage);

    expect(() => repository.getAll()).toThrow(
      "Дані watchlist у localStorage пошкоджені.",
    );
  });
});
