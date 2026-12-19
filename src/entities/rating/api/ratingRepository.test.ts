import { describe, expect, it } from 'vitest';

import { RATINGS_STORAGE_KEY, createRatingRepository, type StorageLike } from './ratingRepository';

function createMemoryStorage(initial?: string): StorageLike & { raw(): string | null } {
  const data = new Map<string, string>();

  if (initial !== undefined) {
    data.set(RATINGS_STORAGE_KEY, initial);
  }

  return {
    getItem: (key) => data.get(key) ?? null,
    setItem: (key, value) => {
      data.set(key, value);
    },
    raw: () => data.get(RATINGS_STORAGE_KEY) ?? null,
  };
}

function createRepository(storage: StorageLike, clock: string[] = ['2026-12-15T10:00:00.000Z']) {
  let index = 0;

  return createRatingRepository({
    storage,
    latencyMs: 0,
    now: () => new Date(clock[Math.min(index++, clock.length - 1)]),
  });
}

describe('ratingRepository', () => {
  it('returns an empty list when nothing is stored', async () => {
    expect(await createRepository(createMemoryStorage()).getAll()).toEqual([]);
  });

  it('creates a rating with timestamps and trims the comment', async () => {
    const repository = createRepository(createMemoryStorage());

    const saved = await repository.save({ showId: 1, score: 8, comment: '  добре  ' });

    expect(saved).toEqual({
      showId: 1,
      score: 8,
      comment: 'добре',
      createdAt: '2026-12-15T10:00:00.000Z',
      updatedAt: '2026-12-15T10:00:00.000Z',
    });
    expect(await repository.getAll()).toEqual([saved]);
  });

  it('updates an existing rating and keeps createdAt', async () => {
    const repository = createRepository(createMemoryStorage(), [
      '2026-12-15T10:00:00.000Z',
      '2026-12-16T12:00:00.000Z',
    ]);

    await repository.save({ showId: 1, score: 5, comment: '' });
    const updated = await repository.save({ showId: 1, score: 9, comment: 'краще' });

    expect(updated.createdAt).toBe('2026-12-15T10:00:00.000Z');
    expect(updated.updatedAt).toBe('2026-12-16T12:00:00.000Z');
    expect(await repository.getAll()).toHaveLength(1);
  });

  it('removes only the requested rating', async () => {
    const repository = createRepository(createMemoryStorage());

    await repository.save({ showId: 1, score: 5, comment: '' });
    await repository.save({ showId: 2, score: 6, comment: '' });
    await repository.remove(1);

    expect((await repository.getAll()).map((rating) => rating.showId)).toEqual([2]);
  });

  it('reports corrupted storage content instead of silently returning an empty list', async () => {
    await expect(createRepository(createMemoryStorage('{broken')).getAll()).rejects.toThrow(
      'Дані оцінок у localStorage пошкоджені.',
    );
    await expect(
      createRepository(createMemoryStorage('[{"showId":1,"score":99}]')).getAll(),
    ).rejects.toThrow('Дані оцінок у localStorage мають некоректний формат.');
  });

  it('rejects an invalid score and does not write it', async () => {
    const storage = createMemoryStorage();
    const repository = createRepository(storage);

    await expect(repository.save({ showId: 1, score: 42, comment: '' })).rejects.toThrow();
    expect(storage.raw()).toBeNull();
  });

  it('rejects when the storage fails, so the UI can offer a retry', async () => {
    const storage: StorageLike = {
      getItem: () => null,
      setItem: () => {
        throw new Error('QuotaExceededError');
      },
    };

    await expect(
      createRepository(storage).save({ showId: 1, score: 5, comment: '' }),
    ).rejects.toThrow('QuotaExceededError');
  });
});
