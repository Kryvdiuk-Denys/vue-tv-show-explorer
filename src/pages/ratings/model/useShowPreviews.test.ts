import { effectScope, nextTick, ref } from 'vue';
import { describe, expect, it, vi } from 'vitest';

import { useShowPreviews } from './useShowPreviews';

type Fetcher = NonNullable<Parameters<typeof useShowPreviews>[1]>;

const flush = () => new Promise<void>((resolve) => setTimeout(resolve, 0));

function setup(ids: ReturnType<typeof ref<number[]>>, fetchShow: Fetcher) {
  const scope = effectScope();
  const result = scope.run(() => useShowPreviews(() => ids.value ?? [], fetchShow));

  if (!result) {
    throw new Error('scope did not run');
  }

  return { scope, ...result };
}

const fakeShow = (id: number) => ({ name: `Show ${id}`, image: `http://img.test/${id}.jpg` });

describe('useShowPreviews', () => {
  it('uses a placeholder first, then the real name and an https poster', async () => {
    const fetchShow = vi.fn<Fetcher>(async (id) => fakeShow(id));
    const { previewFor } = setup(ref([1, 2]), fetchShow);

    expect(previewFor(1)).toEqual({ title: 'Серіал №1', poster: null });

    await flush();

    expect(previewFor(1)).toEqual({ title: 'Show 1', poster: 'https://img.test/1.jpg' });
    expect(previewFor(2).title).toBe('Show 2');
  });

  it('keeps poster null for a show without image', async () => {
    const { previewFor } = setup(ref([3]), async () => ({ name: 'No image', image: null }));

    await flush();

    expect(previewFor(3)).toEqual({ title: 'No image', poster: null });
  });

  it('requests every id only once and picks up newly added ids', async () => {
    const ids = ref([1]);
    const fetchShow = vi.fn<Fetcher>(async (id) => fakeShow(id));
    const { previewFor } = setup(ids, fetchShow);

    await flush();
    ids.value = [1, 2];
    await nextTick();
    await flush();

    expect(fetchShow).toHaveBeenCalledTimes(2);
    expect(previewFor(2).title).toBe('Show 2');
  });

  it('keeps the placeholder when loading fails and retries on the next change', async () => {
    const ids = ref([1]);
    const fetchShow = vi
      .fn<Fetcher>()
      .mockRejectedValueOnce(new Error('offline'))
      .mockResolvedValue(fakeShow(1));
    const { previewFor } = setup(ids, fetchShow);

    await flush();

    expect(previewFor(1).title).toBe('Серіал №1');

    ids.value = [1, 2];
    await nextTick();
    await flush();

    expect(previewFor(1).title).toBe('Show 1');
  });

  it('aborts pending requests when the scope stops', () => {
    let signal: AbortSignal | undefined;
    const { scope } = setup(ref([1]), (_id, abortSignal) => {
      signal = abortSignal;

      return new Promise(() => undefined);
    });

    scope.stop();

    expect(signal?.aborted).toBe(true);
  });
});
