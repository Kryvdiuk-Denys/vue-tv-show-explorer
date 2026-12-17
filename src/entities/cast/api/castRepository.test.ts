import { beforeEach, describe, expect, it, vi } from 'vitest';

import { getJson } from '@/shared/api';

import type { CastCreditDto } from './castDto';
import { castRepository } from './castRepository';

vi.mock('@/shared/api', () => ({ getJson: vi.fn() }));

const dto: CastCreditDto = {
  person: { id: 1, name: 'Actor', image: null },
  character: { id: 2, name: 'Hero', image: null },
  self: false,
  voice: true,
};

describe('castRepository', () => {
  beforeEach(() => {
    vi.mocked(getJson).mockReset();
  });

  it('requests the cast endpoint and returns mapped members', async () => {
    vi.mocked(getJson).mockResolvedValue([dto]);
    const controller = new AbortController();

    const cast = await castRepository.getCastByShowId(5, controller.signal);

    expect(getJson).toHaveBeenCalledWith('/shows/5/cast', controller.signal);
    expect(cast).toHaveLength(1);
    expect(cast[0]).toMatchObject({ personName: 'Actor', characterName: 'Hero', isVoice: true });
  });

  it('propagates request errors', async () => {
    vi.mocked(getJson).mockRejectedValue(new Error('TVmaze request failed: 404'));

    await expect(castRepository.getCastByShowId(5)).rejects.toThrow('404');
  });
});
