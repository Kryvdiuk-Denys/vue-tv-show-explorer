import { createPinia, setActivePinia } from 'pinia';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import type { RatingRepository } from '../api/ratingRepository';
import { defineRatingStore } from './ratingStore';
import type { Rating } from './types';

function rating(showId: number, score: number): Rating {
  return {
    showId,
    score,
    comment: '',
    createdAt: '2026-12-15T10:00:00.000Z',
    updatedAt: '2026-12-15T10:00:00.000Z',
  };
}

function createFakeRepository(initial: Rating[] = []) {
  let items = [...initial];

  const repository: RatingRepository = {
    getAll: vi.fn(async () => [...items]),
    save: vi.fn(async (input) => {
      const saved = { ...rating(input.showId, input.score), comment: input.comment };

      items = [...items.filter((item) => item.showId !== input.showId), saved];

      return saved;
    }),
    remove: vi.fn(async (showId) => {
      items = items.filter((item) => item.showId !== showId);
    }),
  };

  return repository;
}

describe('rating store', () => {
  beforeEach(() => {
    setActivePinia(createPinia());
  });

  it('loads ratings once and shares a single in-flight request', async () => {
    const repository = createFakeRepository([rating(1, 7)]);
    const store = defineRatingStore(repository)();

    await Promise.all([store.load(), store.load()]);
    await store.load();

    expect(repository.getAll).toHaveBeenCalledTimes(1);
    expect(store.isLoaded).toBe(true);
    expect(store.getByShowId(1)?.score).toBe(7);
  });

  it('reloads when forced', async () => {
    const repository = createFakeRepository();
    const store = defineRatingStore(repository)();

    await store.load();
    await store.load(true);

    expect(repository.getAll).toHaveBeenCalledTimes(2);
  });

  it('creates and updates ratings in state', async () => {
    const store = defineRatingStore(createFakeRepository())();

    await store.save({ showId: 1, score: 5, comment: 'ok' });
    await store.save({ showId: 1, score: 9, comment: 'better' });
    await store.save({ showId: 2, score: 3, comment: '' });

    expect(store.count).toBe(2);
    expect(store.getByShowId(1)).toMatchObject({ score: 9, comment: 'better' });
  });

  it('removes ratings from state', async () => {
    const store = defineRatingStore(createFakeRepository([rating(1, 7), rating(2, 8)]))();

    await store.load();
    await store.remove(1);

    expect(store.getByShowId(1)).toBeUndefined();
    expect(store.count).toBe(1);
  });

  it('computes the average score rounded to one decimal', async () => {
    const store = defineRatingStore(
      createFakeRepository([rating(1, 7), rating(2, 8), rating(3, 8)]),
    )();

    expect(store.averageScore).toBeNull();

    await store.load();

    expect(store.averageScore).toBe(7.7);
  });

  it('keeps the state unchanged when the repository fails', async () => {
    const repository = createFakeRepository([rating(1, 7)]);
    vi.mocked(repository.remove).mockRejectedValueOnce(new Error('storage failed'));
    const store = defineRatingStore(repository)();

    await store.load();

    await expect(store.remove(1)).rejects.toThrow('storage failed');
    expect(store.count).toBe(1);
  });

  it('allows loading again after a failed load', async () => {
    const repository = createFakeRepository([rating(1, 7)]);
    vi.mocked(repository.getAll).mockRejectedValueOnce(new Error('boom'));
    const store = defineRatingStore(repository)();

    await expect(store.load()).rejects.toThrow('boom');
    await store.load();

    expect(store.isLoaded).toBe(true);
    expect(store.count).toBe(1);
  });
});
