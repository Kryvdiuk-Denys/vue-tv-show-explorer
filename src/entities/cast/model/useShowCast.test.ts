import { effectScope, ref } from 'vue';
import { describe, expect, it, vi } from 'vitest';

import type { CastRepository } from '../api/castRepository';
import type { CastMember } from './types';
import { useShowCast } from './useShowCast';

function member(id: number): CastMember {
  return {
    personId: id,
    personName: `Person ${id}`,
    personImage: null,
    characterId: id,
    characterName: `Character ${id}`,
    characterImage: null,
    isSelf: false,
    isVoice: false,
  };
}

function deferred<T>() {
  let resolve!: (value: T) => void;
  const promise = new Promise<T>((res) => {
    resolve = res;
  });

  return { promise, resolve };
}

const flush = () => new Promise<void>((resolve) => setTimeout(resolve, 0));

function setup(repository: CastRepository, id = ref(1)) {
  const scope = effectScope();
  const result = scope.run(() => useShowCast(id, repository));

  if (!result) {
    throw new Error('scope did not run');
  }

  return { scope, id, ...result };
}

describe('useShowCast', () => {
  it('loads the cast immediately and exposes it', async () => {
    const getCastByShowId = vi.fn(async () => [member(1), member(2)]);
    const { cast, isLoading } = setup({ getCastByShowId });

    expect(isLoading.value).toBe(true);
    expect(cast.value).toEqual([]);

    await flush();

    expect(getCastByShowId).toHaveBeenCalledWith(1, expect.any(AbortSignal));
    expect(isLoading.value).toBe(false);
    expect(cast.value).toHaveLength(2);
  });

  it('reports an empty cast', async () => {
    const { isEmpty } = setup({ getCastByShowId: async () => [] });

    await flush();

    expect(isEmpty.value).toBe(true);
  });

  it('exposes the error and recovers on retry', async () => {
    const getCastByShowId = vi
      .fn<CastRepository['getCastByShowId']>()
      .mockRejectedValueOnce(new Error('offline'))
      .mockResolvedValueOnce([member(1)]);
    const { cast, isError, error, retry } = setup({ getCastByShowId });

    await flush();

    expect(isError.value).toBe(true);
    expect(error.value?.message).toBe('offline');

    await retry();

    expect(isError.value).toBe(false);
    expect(cast.value).toHaveLength(1);
  });

  it('reloads when the show id changes and aborts the previous request', async () => {
    const first = deferred<CastMember[]>();
    const second = deferred<CastMember[]>();
    const signals: AbortSignal[] = [];
    const getCastByShowId = vi.fn((_id: number, signal?: AbortSignal) => {
      if (signal) {
        signals.push(signal);
      }

      return (signals.length === 1 ? first : second).promise;
    });
    const { id, cast, isLoading } = setup({ getCastByShowId });

    id.value = 2;
    await flush();

    expect(getCastByShowId).toHaveBeenLastCalledWith(2, expect.any(AbortSignal));
    expect(signals[0].aborted).toBe(true);
    expect(signals[1].aborted).toBe(false);
    expect(cast.value).toEqual([]);
    expect(isLoading.value).toBe(true);

    second.resolve([member(2)]);
    await flush();
    first.resolve([member(1)]);
    await flush();

    expect(cast.value.map((item) => item.personId)).toEqual([2]);
  });

  it('aborts the request when the scope stops', async () => {
    let signal: AbortSignal | undefined;
    const pending = deferred<CastMember[]>();
    const { scope } = setup({
      getCastByShowId: (_id, abortSignal) => {
        signal = abortSignal;

        return pending.promise;
      },
    });

    scope.stop();

    expect(signal?.aborted).toBe(true);
  });
});
