import { effectScope, ref } from 'vue';
import { describe, expect, it, vi } from 'vitest';

import type { Show } from './show';
import { useShowDetails, type ShowFetcher } from './useShowDetails';

function makeShow(id: number): Show {
  return {
    id,
    name: `Show ${id}`,
    summary: null,
    genres: [],
    rating: null,
    image: null,
    premiered: null,
    status: null,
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

function setup(fetchShow: ShowFetcher, id = ref(1)) {
  const scope = effectScope();
  const result = scope.run(() => useShowDetails(id, fetchShow));

  if (!result) {
    throw new Error('scope did not run');
  }

  return { scope, id, ...result };
}

describe('useShowDetails', () => {
  it('loads the show immediately and exposes it', async () => {
    const fetchShow = vi.fn<ShowFetcher>(async (id) => makeShow(id));
    const { show, isLoading } = setup(fetchShow);

    expect(isLoading.value).toBe(true);
    expect(show.value).toBeNull();

    await flush();

    expect(fetchShow).toHaveBeenCalledWith(1, expect.any(AbortSignal));
    expect(isLoading.value).toBe(false);
    expect(show.value?.name).toBe('Show 1');
  });

  it('exposes the error and recovers on retry', async () => {
    const fetchShow = vi
      .fn<ShowFetcher>()
      .mockRejectedValueOnce(new Error('offline'))
      .mockResolvedValueOnce(makeShow(1));
    const { show, isError, isNotFound, error, retry } = setup(fetchShow);

    await flush();

    expect(isError.value).toBe(true);
    expect(isNotFound.value).toBe(false);
    expect(error.value?.message).toBe('offline');
    expect(show.value).toBeNull();

    await retry();

    expect(isError.value).toBe(false);
    expect(show.value?.id).toBe(1);
  });

  it('distinguishes an unknown show (404) from other errors', async () => {
    const { isError, isNotFound } = setup(async () => {
      throw new Error('TVmaze request failed: 404 Not Found');
    });

    await flush();

    expect(isError.value).toBe(true);
    expect(isNotFound.value).toBe(true);
  });

  it('reloads when the id changes, aborts the previous request and ignores its late answer', async () => {
    const first = deferred<Show>();
    const second = deferred<Show>();
    const signals: AbortSignal[] = [];
    const fetchShow = vi.fn<ShowFetcher>((_id, signal) => {
      if (signal) {
        signals.push(signal);
      }

      return (signals.length === 1 ? first : second).promise;
    });
    const { id, show, isLoading } = setup(fetchShow);

    id.value = 2;
    await flush();

    expect(fetchShow).toHaveBeenLastCalledWith(2, expect.any(AbortSignal));
    expect(signals[0].aborted).toBe(true);
    expect(signals[1].aborted).toBe(false);
    expect(show.value).toBeNull();
    expect(isLoading.value).toBe(true);

    second.resolve(makeShow(2));
    await flush();
    first.resolve(makeShow(1));
    await flush();

    expect(show.value?.id).toBe(2);
  });

  it('aborts the request when the scope stops', () => {
    let signal: AbortSignal | undefined;
    const pending = deferred<Show>();
    const { scope } = setup((_id, abortSignal) => {
      signal = abortSignal;

      return pending.promise;
    });

    scope.stop();

    expect(signal?.aborted).toBe(true);
  });
});
