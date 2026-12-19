import { beforeEach, describe, expect, it, vi } from 'vitest';

import { getJson } from '@/shared/api';

import type { EpisodeDto } from './episodeDto';
import { episodeRepository } from './episodeRepository';

vi.mock('@/shared/api', () => ({ getJson: vi.fn() }));

const dto: EpisodeDto = {
  id: 1,
  name: 'Pilot',
  season: 1,
  number: 1,
  airdate: '2013-06-24',
  runtime: 60,
  rating: { average: 8 },
  image: null,
  summary: null,
};

describe('episodeRepository', () => {
  beforeEach(() => {
    vi.mocked(getJson).mockReset();
  });

  it('requests the episodes endpoint and returns mapped episodes', async () => {
    vi.mocked(getJson).mockResolvedValue([dto]);
    const controller = new AbortController();

    const episodes = await episodeRepository.getEpisodesByShowId(3, controller.signal);

    expect(getJson).toHaveBeenCalledWith('/shows/3/episodes', controller.signal);
    expect(episodes).toHaveLength(1);
    expect(episodes[0]).toMatchObject({ name: 'Pilot', code: 'Серія 1' });
  });

  it('propagates request errors', async () => {
    vi.mocked(getJson).mockRejectedValue(new Error('TVmaze request failed: 500'));

    await expect(episodeRepository.getEpisodesByShowId(3)).rejects.toThrow('500');
  });
});
