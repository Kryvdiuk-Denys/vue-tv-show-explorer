import { toHttpsUrl } from '@/shared/lib/https-url';

import type { CastMember } from '../model/types';
import type { CastCreditDto } from './castDto';

export function mapCastCredit(dto: CastCreditDto): CastMember {
  return {
    personId: dto.person.id,
    personName: dto.person.name,
    personImage: toHttpsUrl(dto.person.image?.medium),
    characterId: dto.character.id,
    characterName: dto.character.name,
    characterImage: toHttpsUrl(dto.character.image?.medium),
    isSelf: dto.self,
    isVoice: dto.voice,
  };
}

export function mapCast(dtos: readonly CastCreditDto[]): CastMember[] {
  return dtos.map(mapCastCredit);
}
