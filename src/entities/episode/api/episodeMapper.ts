import { toHttpsUrl } from '@/shared/lib/https-url';
import { stripHtml } from '@/shared/lib/strip-html';

import { formatEpisodeCode } from '../model/formatEpisodeCode';
import type { Episode } from '../model/types';
import type { EpisodeDto } from './episodeDto';

export function mapEpisode(dto: EpisodeDto): Episode {
  return {
    id: dto.id,
    name: dto.name,
    season: dto.season,
    number: dto.number,
    code: formatEpisodeCode(dto.season, dto.number),
    airDate: dto.airdate || null,
    runtime: dto.runtime,
    rating: dto.rating?.average ?? null,
    image: toHttpsUrl(dto.image?.medium),
    summary: stripHtml(dto.summary ?? ''),
  };
}

export function mapEpisodes(dtos: readonly EpisodeDto[]): Episode[] {
  return dtos.map(mapEpisode);
}
