import { getJson } from '@/shared/api';

import { mapSearchShowDto, mapShowDto } from './showMapper';
import type { SearchShowDto, ShowDto } from './showDto';
import type { Show } from '../model/show';

export interface ShowPage {
  shows: Show[];
  hasNextPage: boolean;
}

const MAX_CATALOG_SHOWS = 1000;
const cachedCatalog: Show[] = [];
let nextCatalogPage = 1;
let catalogPageSize = 0;
let isCatalogComplete = false;
let catalogLoadQueue: Promise<void> = Promise.resolve();

function throwIfAborted(signal?: AbortSignal): void {
  if (signal?.aborted) {
    throw signal.reason ?? new DOMException('The operation was aborted.', 'AbortError');
  }
}

export async function getShows(page: number, signal?: AbortSignal): Promise<ShowPage> {
  if (!Number.isInteger(page) || page < 1) {
    throw new RangeError('Show page must be a positive integer.');
  }

  const apiPage = page - 1;
  let dtos: ShowDto[];
  try {
    dtos = await getJson<ShowDto[]>(`/shows?page=${apiPage}`, signal);
  } catch (error) {
    if (error instanceof Error && /^TVmaze request failed: 404(?:\s|$)/.test(error.message)) {
      return { shows: [], hasNextPage: false };
    }

    throw error;
  }

  return {
    shows: dtos.map(mapShowDto),
    hasNextPage: dtos.length > 0,
  };
}

export async function getAllShows(
  signal?: AbortSignal,
  onProgress?: (loadedCount: number) => void,
): Promise<Show[]> {
  const previousLoad = catalogLoadQueue;
  let releaseLoad!: () => void;
  catalogLoadQueue = new Promise<void>((resolve) => {
    releaseLoad = resolve;
  });
  await previousLoad;

  try {
    throwIfAborted(signal);

    if (isCatalogComplete) {
      onProgress?.(cachedCatalog.length);
      return [...cachedCatalog];
    }

    onProgress?.(cachedCatalog.length);

    while (!isCatalogComplete && cachedCatalog.length < MAX_CATALOG_SHOWS) {
      const result = await getShows(nextCatalogPage, signal);
      throwIfAborted(signal);

      if (!result.hasNextPage) {
        isCatalogComplete = true;
        break;
      }

      if (catalogPageSize === 0) catalogPageSize = result.shows.length;
      const remainingSlots = MAX_CATALOG_SHOWS - cachedCatalog.length;
      cachedCatalog.push(...result.shows.slice(0, remainingSlots));
      nextCatalogPage += 1;
      onProgress?.(cachedCatalog.length);

      if (cachedCatalog.length >= MAX_CATALOG_SHOWS) {
        isCatalogComplete = true;
        break;
      }

      const pagesToFetch = Math.ceil((MAX_CATALOG_SHOWS - cachedCatalog.length) / catalogPageSize);
      const pageResults = await Promise.allSettled(
        Array.from({ length: pagesToFetch }, (_, index) =>
          getShows(nextCatalogPage + index, signal),
        ),
      );
      throwIfAborted(signal);

      for (const pageResult of pageResults) {
        if (pageResult.status === 'rejected') throw pageResult.reason;
        if (!pageResult.value.hasNextPage) {
          isCatalogComplete = true;
          break;
        }

        const remainingPageSlots = MAX_CATALOG_SHOWS - cachedCatalog.length;
        cachedCatalog.push(...pageResult.value.shows.slice(0, remainingPageSlots));
        nextCatalogPage += 1;
        onProgress?.(cachedCatalog.length);

        if (cachedCatalog.length >= MAX_CATALOG_SHOWS) {
          isCatalogComplete = true;
          break;
        }
      }
    }

    return [...cachedCatalog];
  } finally {
    releaseLoad();
  }
}

export async function searchShows(query: string, signal?: AbortSignal): Promise<Show[]> {
  const results = await getJson<SearchShowDto[]>(
    `/search/shows?q=${encodeURIComponent(query)}`,
    signal,
  );

  return results.map(mapSearchShowDto);
}

export async function getShowById(id: number, signal?: AbortSignal): Promise<Show> {
  if (!Number.isInteger(id) || id < 1) {
    throw new RangeError('Show id must be a positive integer.');
  }

  const dto = await getJson<ShowDto>(`/shows/${id}`, signal);

  return mapShowDto(dto);
}

export function isShowNotFoundError(error: unknown): boolean {
  return error instanceof Error && /^TVmaze request failed: 404(?:\s|$)/.test(error.message);
}
