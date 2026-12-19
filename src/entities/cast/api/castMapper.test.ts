import { describe, expect, it } from 'vitest';

import type { CastCreditDto } from './castDto';
import { mapCast, mapCastCredit } from './castMapper';

const credit: CastCreditDto = {
  person: { id: 7, name: 'Mike Vogel', image: { medium: 'http://static.tvmaze.com/p.jpg' } },
  character: { id: 1, name: 'Dale "Barbie" Barbara', image: null },
  self: false,
  voice: false,
};

describe('castMapper', () => {
  it('maps DTO to the cast member model and upgrades image urls', () => {
    expect(mapCastCredit(credit)).toEqual({
      personId: 7,
      personName: 'Mike Vogel',
      personImage: 'https://static.tvmaze.com/p.jpg',
      characterId: 1,
      characterName: 'Dale "Barbie" Barbara',
      characterImage: null,
      isSelf: false,
      isVoice: false,
    });
  });

  it('handles people without photos', () => {
    const member = mapCastCredit({ ...credit, person: { id: 8, name: 'No Photo', image: null } });

    expect(member.personImage).toBeNull();
  });

  it('maps a list and keeps the order', () => {
    const second: CastCreditDto = { ...credit, person: { id: 9, name: 'Second', image: null } };

    expect(mapCast([credit, second]).map((member) => member.personId)).toEqual([7, 9]);
  });
});
