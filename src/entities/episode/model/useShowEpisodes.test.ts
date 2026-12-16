import { effectScope, ref } from 'vue';
import { describe, expect, it, vi } from 'vitest';

import type { EpisodeRepository } from '../api/episodeRepository';
import type { Episode } from './types';
import { useShowEpisodes } from './useShowEpisodes';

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

const flush = () => new Promise<void>((resolve) => setTimeout(resolve, 0));

function setup(repository: EpisodeRepository, id = ref(1)) {
  const scope = effectScope();
  const result = scope.run(() => useShowEpisodes(id, repository));

  if (!result) {
    throw new Error('scope did not run');
  }

  return { scope, id, ...result };
}

describe('useShowEpisodes', () => {
  it('groups episodes by season and selects the latest season', async () => {
    const { seasons, selectedSeason, visibleEpisodes } = setup({
      getEpisodesByShowId: async () => [episode(1, 1), episode(2, 1), episode(3, 2)],
    });

    await flush();

    expect(seasons.value.map((item) => item.season)).toEqual([1, 2]);
    expect(selectedSeason.value).toBe(2);
    expect(visibleEpisodes.value.map((item) => item.id)).toEqual([3]);
  });

  it('shows the episodes of the chosen season', async () => {
    const { selectedSeason, visibleEpisodes } = setup({
      getEpisodesByShowId: async () => [episode(1, 1), episode(2, 1), episode(3, 2)],
    });

    await flush();
    selectedSeason.value = 1;

    expect(visibleEpisodes.value.map((item) => item.id)).toEqual([1, 2]);
  });

  it('falls back to the latest season when the chosen one disappears', async () => {
    const getEpisodesByShowId = vi
      .fn<EpisodeRepository['getEpisodesByShowId']>()
      .mockResolvedValueOnce([episode(1, 1), episode(2, 2), episode(3, 3)])
      .mockResolvedValueOnce([episode(4, 1)]);
    const { id, selectedSeason } = setup({ getEpisodesByShowId });

    await flush();
    expect(selectedSeason.value).toBe(3);

    id.value = 2;
    await flush();

    expect(selectedSeason.value).toBe(1);
  });

  it('reports an empty list and clears the selection', async () => {
    const { isEmpty, selectedSeason } = setup({ getEpisodesByShowId: async () => [] });

    await flush();

    expect(isEmpty.value).toBe(true);
    expect(selectedSeason.value).toBeNull();
  });

  it('exposes the error and recovers on retry', async () => {
    const getEpisodesByShowId = vi
      .fn<EpisodeRepository['getEpisodesByShowId']>()
      .mockRejectedValueOnce(new Error('timeout'))
      .mockResolvedValueOnce([episode(1, 1)]);
    const { isError, error, retry, seasons } = setup({ getEpisodesByShowId });

    await flush();
    expect(isError.value).toBe(true);
    expect(error.value?.message).toBe('timeout');

    await retry();

    expect(isError.value).toBe(false);
    expect(seasons.value).toHaveLength(1);
  });
});
