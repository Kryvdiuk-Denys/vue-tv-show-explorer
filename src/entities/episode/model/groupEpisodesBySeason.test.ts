import { describe, expect, it } from 'vitest';

import { groupEpisodesBySeason } from './groupEpisodesBySeason';
import type { Episode } from './types';

function episode(id: number, season: number): Episode {
  return {
    id,
    name: `Episode ${id}`,
    season,
    number: id,
    code: `S${season}E${id}`,
    airDate: null,
    runtime: null,
    rating: null,
    image: null,
    summary: '',
  };
}

describe('groupEpisodesBySeason', () => {
  it('returns an empty list for no episodes', () => {
    expect(groupEpisodesBySeason([])).toEqual([]);
  });

  it('groups episodes by season in ascending order', () => {
    const grouped = groupEpisodesBySeason([episode(1, 2), episode(2, 1), episode(3, 2)]);

    expect(grouped.map((group) => group.season)).toEqual([1, 2]);
    expect(grouped[1].episodes.map((item) => item.id)).toEqual([1, 3]);
  });
});
