import { getJson } from '@/shared/api';

import { mapSearchShowDto, mapShowDto } from '../model/show';
import type { SearchShowDto, Show, ShowDto } from '../model/show';

export interface ShowPage {
  shows: Show[];
  hasNextPage: boolean;
}

export async function getShowsPage(page: number, signal?: AbortSignal): Promise<ShowPage> {
  const apiPage = Math.max(0, page - 1);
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

export async function searchShows(query: string, signal?: AbortSignal): Promise<Show[]> {
  const results = await getJson<SearchShowDto[]>(
    `/search/shows?q=${encodeURIComponent(query)}`,
    signal,
  );

  return results.map(mapSearchShowDto);
}
