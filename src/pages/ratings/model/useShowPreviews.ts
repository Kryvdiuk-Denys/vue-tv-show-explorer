import { onScopeDispose, ref, toValue, watch, type MaybeRefOrGetter } from 'vue';

import { getShowById } from '@/entities/show';
import type { Show } from '@/entities/show';
import { toHttpsUrl } from '@/shared/lib/https-url';

type ShowFetcher = (id: number, signal?: AbortSignal) => Promise<Pick<Show, 'name' | 'image'>>;

export interface ShowPreview {
  title: string;
  poster: string | null;
}

export function useShowPreviews(
  showIds: MaybeRefOrGetter<readonly number[]>,
  fetchShow: ShowFetcher = getShowById,
) {
  const loaded = ref<Record<number, ShowPreview>>({});
  const requested = new Set<number>();
  const controller = new AbortController();

  function load(id: number): void {
    requested.add(id);

    fetchShow(id, controller.signal)
      .then((show) => {
        loaded.value = {
          ...loaded.value,
          [id]: { title: show.name, poster: toHttpsUrl(show.image) },
        };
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

  function previewFor(id: number): ShowPreview {
    return loaded.value[id] ?? { title: `Серіал №${id}`, poster: null };
  }

  return { previewFor };
}
