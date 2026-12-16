import { computed, onScopeDispose, toValue, watch, type MaybeRefOrGetter } from 'vue';

import { useAsyncAction } from '@/shared/lib/use-async-action';

import { castRepository, type CastRepository } from '../api/castRepository';

/**
 * Server state of cast data: loading by show id, aborting stale
 * requests on id change, loading/error/empty states and retry.
 */
export function useShowCast(
  showId: MaybeRefOrGetter<number>,
  repository: CastRepository = castRepository,
) {
  const request = useAsyncAction((id: number, signal: AbortSignal) =>
    repository.getCastByShowId(id, signal),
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

  const cast = computed(() => (request.isSuccess.value ? (request.data.value ?? []) : []));
  const isEmpty = computed(() => request.isSuccess.value && cast.value.length === 0);

  return {
    cast,
    isLoading: request.isPending,
    isError: request.isError,
    isEmpty,
    error: request.error,
    retry: load,
  };
}
