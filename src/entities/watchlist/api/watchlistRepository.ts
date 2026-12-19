import { mapWatchlistDtoToEntry, mapWatchlistEntryToDto } from './watchlistMapper';
import { storedWatchlistSchema } from '../model/watchlistSchema';
import type { WatchlistEntry } from '../model/types';

const STORAGE_KEY = 'vue-tv-show-explorer:watchlist';
export const WATCHLIST_MUTATION_DELAY_MS = 300;

export interface WatchlistStorage {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
}

export interface WatchlistRepository {
  getAll(): WatchlistEntry[];
  saveAll(entries: readonly WatchlistEntry[]): Promise<void>;
}

function delay(ms: number): Promise<void> {
  return ms > 0 ? new Promise((resolve) => setTimeout(resolve, ms)) : Promise.resolve();
}

export function createWatchlistRepository(
  storage: WatchlistStorage,
  mutationDelayMs = WATCHLIST_MUTATION_DELAY_MS,
): WatchlistRepository {
  return {
    getAll() {
      const raw = storage.getItem(STORAGE_KEY);

      if (raw === null) return [];

      let parsed: unknown;

      try {
        parsed = JSON.parse(raw);
      } catch {
        throw new Error('Дані watchlist у localStorage пошкоджені.');
      }

      const result = storedWatchlistSchema.safeParse(parsed);

      if (!result.success) {
        throw new Error('Дані watchlist у localStorage мають некоректний формат.');
      }

      return result.data.map(mapWatchlistDtoToEntry);
    },

    async saveAll(entries) {
      const dtos = entries.map(mapWatchlistEntryToDto);
      const result = storedWatchlistSchema.safeParse(dtos);

      if (!result.success) {
        throw new Error('Не вдалося зберегти watchlist: дані некоректні.');
      }

      await delay(mutationDelayMs);
      storage.setItem(STORAGE_KEY, JSON.stringify(result.data));
    },
  };
}

function getBrowserStorage(): Storage {
  if (typeof window === 'undefined') {
    throw new Error('localStorage недоступний поза браузером.');
  }

  return window.localStorage;
}

export const watchlistRepository: WatchlistRepository = {
  getAll() {
    return createWatchlistRepository(getBrowserStorage()).getAll();
  },

  saveAll(entries) {
    return createWatchlistRepository(getBrowserStorage()).saveAll(entries);
  },
};