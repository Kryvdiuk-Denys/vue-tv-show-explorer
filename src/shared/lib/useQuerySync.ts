import { computed } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import type { LocationQuery, LocationQueryRaw } from 'vue-router';

type QueryValue = string | number | null | undefined;
type QueryPatch = Record<string, QueryValue>;

export function useQuerySync() {
  const route = useRoute();
  const router = useRouter();

  const query = computed<LocationQuery>(() => route.query);

  function setQuery(patch: QueryPatch, replace = false): Promise<void> {
    const nextQuery: LocationQueryRaw = { ...route.query };

    for (const [key, value] of Object.entries(patch)) {
      if (value === null || value === undefined || value === '') {
        delete nextQuery[key];
      } else {
        nextQuery[key] = String(value);
      }
    }

    const navigate = replace ? router.replace : router.push;
    return navigate({ query: nextQuery }).then(() => undefined);
  }

  return { query, setQuery };
}
