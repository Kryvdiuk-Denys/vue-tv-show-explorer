import { effectScope, nextTick, ref } from 'vue';
import { describe, expect, it, vi } from 'vitest';

import { useShowTitles } from './useShowTitles';

const flush = () => new Promise<void>((resolve) => setTimeout(resolve, 0));

function setup(
  ids: ReturnType<typeof ref<number[]>>,
  fetchShow: Parameters<typeof useShowTitles>[1],
) {
  const scope = effectScope();
  const result = scope.run(() => useShowTitles(() => ids.value ?? [], fetchShow));

  if (!result) {
    throw new Error('scope did not run');
  }

  return { scope, ...result };
}

describe('useShowTitles', () => {
  it('uses a placeholder first and the real name after loading', async () => {
    const fetchShow = vi.fn(async (id: number) => ({ name: `Show ${id}` }));
    const { titleFor } = setup(ref([1, 2]), fetchShow);

    expect(titleFor(1)).toBe('Серіал №1');

    await flush();

    expect(titleFor(1)).toBe('Show 1');
    expect(titleFor(2)).toBe('Show 2');
  });

  it('requests every id only once and picks up newly added ids', async () => {
    const ids = ref([1]);
    const fetchShow = vi.fn(async (id: number) => ({ name: `Show ${id}` }));
    const { titleFor } = setup(ids, fetchShow);

    await flush();
    ids.value = [1, 2];
    await nextTick();
    await flush();

    expect(fetchShow).toHaveBeenCalledTimes(2);
    expect(titleFor(2)).toBe('Show 2');
  });

  it('keeps the placeholder when loading fails and retries on the next change', async () => {
    const ids = ref([1]);
    const fetchShow = vi
      .fn<NonNullable<Parameters<typeof useShowTitles>[1]>>()
      .mockRejectedValueOnce(new Error('offline'))
      .mockResolvedValue({ name: 'Show 1' });
    const { titleFor } = setup(ids, fetchShow);

    await flush();

    expect(titleFor(1)).toBe('Серіал №1');

    ids.value = [1, 2];
    await nextTick();
    await flush();

    expect(titleFor(1)).toBe('Show 1');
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
