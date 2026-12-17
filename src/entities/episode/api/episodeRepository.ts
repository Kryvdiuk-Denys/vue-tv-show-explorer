import { getJson } from '@/shared/api';

import type { Episode } from '../model/types';
import type { EpisodeDto } from './episodeDto';
import { mapEpisodes } from './episodeMapper';

export const episodeRepository = {
  async getEpisodesByShowId(showId: number, signal?: AbortSignal): Promise<Episode[]> {
    const dtos = await getJson<EpisodeDto[]>(`/shows/${showId}/episodes`, signal);

    return mapEpisodes(dtos);
  },
};

export type EpisodeRepository = typeof episodeRepository;
