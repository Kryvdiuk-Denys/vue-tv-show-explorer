import { onScopeDispose, ref, toValue, watch, type MaybeRefOrGetter } from 'vue';

import { getAllShows, searchShows } from '../api/showRepository';
import type { Show } from './show';

export interface ShowsCatalogRepository {
  getAllShows: typeof getAllShows;
  searchShows: typeof searchShows;
}

const defaultRepository: ShowsCatalogRepository = { getAllShows, searchShows };

function getErrorMessage(error: unknown): string {
  return error instanceof Error ? error.message : 'Не вдалося завантажити серіали.';
}

export function useShowsCatalog(
  searchQuery: MaybeRefOrGetter<string>,
  repository: ShowsCatalogRepository = defaultRepository,
) {
  const catalogShows = ref<Show[]>([]);
  const searchResults = ref<Show[]>([]);
  const showsLoaded = ref(0);
  const isLoading = ref(false);
  const errorMessage = ref('');
  const retryKey = ref(0);
  let activeController: AbortController | undefined;

  async function load(query: string): Promise<void> {
    activeController?.abort();

    const controller = new AbortController();
    activeController = controller;
    isLoading.value = true;
    errorMessage.value = '';
    searchResults.value = [];
    showsLoaded.value = 0;

    try {
      if (query.trim()) {
        const results = await repository.searchShows(query.trim(), controller.signal);
        if (activeController === controller) searchResults.value = results;
      } else {
        const shows = await repository.getAllShows(controller.signal, (loadedCount) => {
          if (activeController === controller) showsLoaded.value = loadedCount;
        });
        if (activeController === controller) catalogShows.value = shows;
      }
    } catch (error) {
      if (!controller.signal.aborted && activeController === controller) {
        errorMessage.value = getErrorMessage(error);
      }
    } finally {
      if (activeController === controller) {
        isLoading.value = false;
        activeController = undefined;
      }
    }
  }

  watch(
    [() => toValue(searchQuery), retryKey],
    ([query]) => {
      void load(query);
    },
    { immediate: true },
  );

  onScopeDispose(() => activeController?.abort());

  return {
    catalogShows,
    searchResults,
    showsLoaded,
    isLoading,
    errorMessage,
    retry: () => {
      retryKey.value += 1;
    },
  };
}
