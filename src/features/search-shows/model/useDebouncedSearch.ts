import { onScopeDispose, ref, watch } from 'vue';
import { useRoute } from 'vue-router';

import { useQuerySync } from '@/shared/lib';

export function useDebouncedSearch(delay = 350) {
  const route = useRoute();
  const { setQuery } = useQuerySync();
  const searchTerm = ref(typeof route.query.q === 'string' ? route.query.q : '');
  let timeoutId: ReturnType<typeof setTimeout> | undefined;

  watch(searchTerm, (value) => {
    if (timeoutId) clearTimeout(timeoutId);

    timeoutId = setTimeout(() => {
      const query = value.trim();
      const currentQuery = typeof route.query.q === 'string' ? route.query.q : '';

      if (query === currentQuery) return;

      void setQuery({ q: query || null, page: null });
    }, delay);
  });

  watch(
    () => route.query.q,
    (value) => {
      const query = typeof value === 'string' ? value : '';
      if (query !== searchTerm.value) searchTerm.value = query;
    },
  );

  onScopeDispose(() => {
    if (timeoutId) clearTimeout(timeoutId);
  });

  return { searchTerm };
}
