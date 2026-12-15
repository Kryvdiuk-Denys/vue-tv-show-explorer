import { describe, expect, it } from 'vitest';

import { formatEpisodeCode } from './formatEpisodeCode';

describe('formatEpisodeCode', () => {
  it('pads season and episode numbers', () => {
    expect(formatEpisodeCode(1, 5)).toBe('S01E05');
    expect(formatEpisodeCode(12, 10)).toBe('S12E10');
  });

  it('marks episodes without a number as specials', () => {
    expect(formatEpisodeCode(2, null)).toBe('S02 special');
  });
});
