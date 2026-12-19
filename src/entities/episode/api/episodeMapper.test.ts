import { describe, expect, it } from 'vitest';

import type { EpisodeDto } from './episodeDto';
import { mapEpisode, mapEpisodes } from './episodeMapper';

const dto: EpisodeDto = {
  id: 10,
  name: 'Pilot',
  season: 1,
  number: 1,
  airdate: '2013-06-24',
  runtime: 60,
  rating: { average: 7.9 },
  image: { medium: 'http://static.tvmaze.com/e.jpg' },
  summary: '<p>The <b>first</b> episode.</p>',
};

describe('episodeMapper', () => {
  it('maps DTO to the episode model', () => {
    expect(mapEpisode(dto)).toEqual({
      id: 10,
      name: 'Pilot',
      season: 1,
      number: 1,
      code: 'Серія 1',
      airDate: '2013-06-24',
      runtime: 60,
      rating: 7.9,
      image: 'https://static.tvmaze.com/e.jpg',
      summary: 'The first episode.',
    });
  });

  it('normalizes missing optional values', () => {
    const episode = mapEpisode({
      ...dto,
      airdate: '',
      runtime: null,
      rating: { average: null },
      image: null,
      summary: null,
    });

    expect(episode).toMatchObject({
      airDate: null,
      runtime: null,
      rating: null,
      image: null,
      summary: '',
    });
  });

  it('handles a missing rating object', () => {
    expect(mapEpisode({ ...dto, rating: null }).rating).toBeNull();
  });

  it('maps a list and keeps the order', () => {
    expect(mapEpisodes([dto, { ...dto, id: 11 }]).map((episode) => episode.id)).toEqual([10, 11]);
  });
});
