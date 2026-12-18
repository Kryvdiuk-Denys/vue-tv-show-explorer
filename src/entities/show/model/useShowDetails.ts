import { computed, onScopeDispose, toValue, watch, type MaybeRefOrGetter } from 'vue';

import { useAsyncAction } from '@/shared/lib/use-async-action';

import { getShowById, isShowNotFoundError } from '../api/showRepository';
import type { Show } from './show';

export type ShowFetcher = (id: number, signal?: AbortSignal) => Promise<Show>;

/**
 * Server state of one show: loading by id, aborting stale requests on id change,
 * separate loading / error / not-found states and retry.
 */
export function useShowDetails(
  showId: MaybeRefOrGetter<number>,
  fetchShow: ShowFetcher = getShowById,
) {
  const request = useAsyncAction((id: number, signal: AbortSignal) => fetchShow(id, signal));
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

  const show = computed(() => (request.isSuccess.value ? request.data.value : null));
  const isNotFound = computed(
    () => request.isError.value && isShowNotFoundError(request.error.value),
  );

  return {
    show,
    isLoading: request.isPending,
    isError: request.isError,
    isNotFound,
    error: request.error,
    retry: load,
  };
}
