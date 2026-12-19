import { getJson } from '@/shared/api';

import type { CastMember } from '../model/types';
import type { CastCreditDto } from './castDto';
import { mapCast } from './castMapper';

export const castRepository = {
  async getCastByShowId(showId: number, signal?: AbortSignal): Promise<CastMember[]> {
    const dtos = await getJson<CastCreditDto[]>(`/shows/${showId}/cast`, signal);

    return mapCast(dtos);
  },
};

export type CastRepository = typeof castRepository;
