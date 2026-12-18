import { getJson } from '@/shared/api';

import { mapSearchShowDto, mapShowDto } from './showMapper';
import type { SearchShowDto, ShowDto } from './showDto';
import type { Show } from '../model/show';

export interface ShowPage {
  shows: Show[];
  hasNextPage: boolean;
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

export async function searchShows(query: string, signal?: AbortSignal): Promise<Show[]> {
  const results = await getJson<SearchShowDto[]>(
    `/search/shows?q=${encodeURIComponent(query)}`,
    signal,
  );

  return results.map(mapSearchShowDto);
}

/** Loads one show for the details page. TVmaze answers 404 for an unknown id. */
export async function getShowById(id: number, signal?: AbortSignal): Promise<Show> {
  if (!Number.isInteger(id) || id < 1) {
    throw new RangeError('Show id must be a positive integer.');
  }

  const dto = await getJson<ShowDto>(`/shows/${id}`, signal);

  return mapShowDto(dto);
}

/** True when the error means that TVmaze does not know the requested show. */
export function isShowNotFoundError(error: unknown): boolean {
  return error instanceof Error && /^TVmaze request failed: 404(?:\s|$)/.test(error.message);
}
