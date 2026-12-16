import { computed, onScopeDispose, ref, toValue, watch, type MaybeRefOrGetter } from 'vue';

import { useAsyncAction } from '@/shared/lib/use-async-action';

import { episodeRepository, type EpisodeRepository } from '../api/episodeRepository';
import { groupEpisodesBySeason } from './groupEpisodesBySeason';

/**
 * Server state of episode data: loading, grouping by seasons and selected season.
 * By default, the last season is displayed; if the selected season is no longer available
 * (for example, after switching to another show), the selection is reset.
 */
export function useShowEpisodes(
  showId: MaybeRefOrGetter<number>,
  repository: EpisodeRepository = episodeRepository,
) {
  const request = useAsyncAction((id: number, signal: AbortSignal) =>
    repository.getEpisodesByShowId(id, signal),
  );
  let controller: AbortController | null = null;

  function load(): Promise<unknown> {
    controller?.abort();
    controller = new AbortController();

    return request.run(toValue(showId), controller.signal);
  }

  watch(() => toValue(showId), load, { immediate: true });

  onScopeDispose(() => {
    controller?.abort();
    request.reset();
  });

  const episodes = computed(() => (request.isSuccess.value ? (request.data.value ?? []) : []));
  const seasons = computed(() => groupEpisodesBySeason(episodes.value));
  const selectedSeason = ref<number | null>(null);

  watch(
    seasons,
    (list) => {
      if (!list.some((item) => item.season === selectedSeason.value)) {
        selectedSeason.value = list.at(-1)?.season ?? null;
      }
    },
    { immediate: true },
  );

  const visibleEpisodes = computed(
    () => seasons.value.find((item) => item.season === selectedSeason.value)?.episodes ?? [],
  );
  const isEmpty = computed(() => request.isSuccess.value && episodes.value.length === 0);

  return {
    seasons,
    selectedSeason,
    visibleEpisodes,
    isLoading: request.isPending,
    isError: request.isError,
    isEmpty,
    error: request.error,
    retry: load,
  };
}
