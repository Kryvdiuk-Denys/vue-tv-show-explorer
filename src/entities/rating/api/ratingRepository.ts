import { storedRatingSchema, storedRatingsSchema } from '../model/ratingSchema';
import type { Rating, RatingInput } from '../model/types';

export const RATINGS_STORAGE_KEY = 'tv-show-explorer:ratings';
export const DEFAULT_LATENCY_MS = 300;

export type StorageLike = Pick<Storage, 'getItem' | 'setItem'>;

export interface RatingRepository {
  getAll(): Promise<Rating[]>;
  save(input: RatingInput): Promise<Rating>;
  remove(showId: number): Promise<void>;
}

export interface RatingRepositoryOptions {
  storage?: StorageLike;
  storageKey?: string;
  latencyMs?: number;
  now?: () => Date;
}

function delay(ms: number): Promise<void> {
  return ms > 0 ? new Promise((resolve) => setTimeout(resolve, ms)) : Promise.resolve();
}

export function createRatingRepository(options: RatingRepositoryOptions = {}): RatingRepository {
  const storageKey = options.storageKey ?? RATINGS_STORAGE_KEY;
  const latencyMs = options.latencyMs ?? DEFAULT_LATENCY_MS;
  const now = options.now ?? (() => new Date());
  const getStorage = (): StorageLike => options.storage ?? globalThis.localStorage;

  function readAll(): Rating[] {
    const raw = getStorage().getItem(storageKey);

    if (!raw) {
      return [];
    }

    let value: unknown;

    try {
      value = JSON.parse(raw);
    } catch {
      throw new Error('Дані оцінок у localStorage пошкоджені.');
    }

    const parsed = storedRatingsSchema.safeParse(value);

    if (!parsed.success) {
      throw new Error('Дані оцінок у localStorage мають некоректний формат.');
    }

    return parsed.data;
  }

  function writeAll(ratings: Rating[]): void {
    getStorage().setItem(storageKey, JSON.stringify(ratings));
  }

  return {
    async getAll() {
      await delay(latencyMs);

      return readAll();
    },

    async save(input) {
      await delay(latencyMs);

      const all = readAll();
      const existing = all.find((rating) => rating.showId === input.showId);
      const timestamp = now().toISOString();
      const rating = storedRatingSchema.parse({
        showId: input.showId,
        score: input.score,
        comment: input.comment.trim(),
        createdAt: existing?.createdAt ?? timestamp,
        updatedAt: timestamp,
      });

      writeAll(
        existing
          ? all.map((item) => (item.showId === rating.showId ? rating : item))
          : [...all, rating],
      );

      return rating;
    },

    async remove(showId) {
      await delay(latencyMs);

      writeAll(readAll().filter((rating) => rating.showId !== showId));
    },
  };
}

export const ratingRepository = createRatingRepository();
