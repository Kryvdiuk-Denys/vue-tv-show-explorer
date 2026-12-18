import { describe, expect, it } from 'vitest';

import { mapSearchShowDto, mapShowDto } from './showMapper';
import type { ShowDto } from './showDto';

describe('showMapper', () => {
  it('maps TVmaze DTO fields into the UI model', () => {
    const dto: ShowDto = {
      id: 8,
      name: 'Example Show',
      summary: '<p>Summary</p>',
      genres: ['Drama'],
      rating: { average: 8.5 },
      image: { medium: 'https://example.com/medium.jpg' },
      premiered: '2021-01-02',
      status: 'Ended',
    };

    expect(mapShowDto(dto)).toEqual({
      id: 8,
      name: 'Example Show',
      summary: '<p>Summary</p>',
      genres: ['Drama'],
      rating: 8.5,
      image: 'https://example.com/medium.jpg',
      premiered: '2021-01-02',
      status: 'Ended',
    });
  });

  it('normalizes missing optional API values for the UI model', () => {
    const dto: ShowDto = {
      id: 9,
      name: 'No Metadata',
      rating: null,
      image: null,
    };

    expect(mapShowDto(dto)).toEqual({
      id: 9,
      name: 'No Metadata',
      summary: null,
      genres: [],
      rating: null,
      image: null,
      premiered: null,
      status: null,
    });
  });

  it('maps the show inside a TVmaze search result', () => {
    const dto: ShowDto = {
      id: 10,
      name: 'Search Result',
      rating: { average: null },
    };

    expect(mapSearchShowDto({ show: dto })).toMatchObject({
      id: 10,
      name: 'Search Result',
      rating: null,
    });
  });
});
