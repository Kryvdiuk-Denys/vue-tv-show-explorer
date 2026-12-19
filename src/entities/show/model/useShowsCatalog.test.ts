import { effectScope, nextTick, ref, type Ref } from 'vue';
import { describe, expect, it, vi } from 'vitest';

import type { Show } from './show';
import { useShowsCatalog, type ShowsCatalogRepository } from './useShowsCatalog';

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

async function flush(): Promise<void> {
  await nextTick();
  await new Promise<void>((resolve) => setTimeout(resolve, 0));
}

function setup(
  query: Ref<string>,
  repository: ShowsCatalogRepository,
) {
  const scope = effectScope();
  const result = scope.run(() => useShowsCatalog(query, repository));

  if (!result) {
    throw new Error('scope did not run');
  }

  return { scope, ...result };
}

describe('useShowsCatalog', () => {
  it('loads the catalog and exposes progress', async () => {
    const show = makeShow(1);
    const repository: ShowsCatalogRepository = {
      getAllShows: vi.fn<ShowsCatalogRepository['getAllShows']>(async (_signal, onProgress) => {
        onProgress?.(1);
        return [show];
      }),
      searchShows: vi.fn(),
    };

    const { scope, catalogShows, showsLoaded, isLoading } = setup(ref(''), repository);

    expect(isLoading.value).toBe(true);
    await flush();

    expect(catalogShows.value).toEqual([show]);
    expect(showsLoaded.value).toBe(1);
    expect(isLoading.value).toBe(false);
    scope.stop();
  });

  it('aborts stale searches and ignores their late results', async () => {
    const first = deferred<Show[]>();
    const second = deferred<Show[]>();
    const signals: AbortSignal[] = [];
    const repository: ShowsCatalogRepository = {
      getAllShows: vi.fn(async () => []),
      searchShows: vi.fn((query, signal) => {
        if (signal) signals.push(signal);
        return query === 'first' ? first.promise : second.promise;
      }),
    };
    const query = ref('first');
    const { scope, searchResults } = setup(query, repository);

    query.value = 'second';
    await nextTick();

    expect(signals[0].aborted).toBe(true);
    second.resolve([makeShow(2)]);
    await flush();
    first.resolve([makeShow(1)]);
    await flush();

    expect(searchResults.value).toEqual([makeShow(2)]);
    scope.stop();
  });

  it('surfaces request errors and retries the current query', async () => {
    const show = makeShow(3);
    const repository: ShowsCatalogRepository = {
      getAllShows: vi.fn(async () => []),
      searchShows: vi
        .fn<ShowsCatalogRepository['searchShows']>()
        .mockRejectedValueOnce(new Error('offline'))
        .mockResolvedValueOnce([show]),
    };
    const { searchResults, errorMessage, retry } = setup(ref('example'), repository);

    await flush();
    expect(errorMessage.value).toBe('offline');

    retry();
    await flush();

    expect(errorMessage.value).toBe('');
    expect(searchResults.value).toEqual([show]);
  });
});
