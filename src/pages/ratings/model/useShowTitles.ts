import { onScopeDispose, ref, toValue, watch, type MaybeRefOrGetter } from 'vue';

import { getShowById } from '@/entities/show';
import type { Show } from '@/entities/show';

type ShowFetcher = (id: number, signal?: AbortSignal) => Promise<Pick<Show, 'name'>>;

export function useShowTitles(
  showIds: MaybeRefOrGetter<readonly number[]>,
  fetchShow: ShowFetcher = getShowById,
) {
  const titles = ref<Record<number, string>>({});
  const requested = new Set<number>();
  const controller = new AbortController();

  function load(id: number): void {
    requested.add(id);

    fetchShow(id, controller.signal)
      .then((show) => {
        titles.value = { ...titles.value, [id]: show.name };
      })
      .catch(() => {
        requested.delete(id);
      });
  }

  watch(
    () => toValue(showIds),
    (ids) => {
      for (const id of ids) {
        if (!requested.has(id)) {
          load(id);
        }
      }
    },
    { immediate: true },
  );

  onScopeDispose(() => controller.abort());

  function titleFor(id: number): string {
    return titles.value[id] ?? `Серіал №${id}`;
  }

  return { titleFor };
}
