import { describe, expect, it } from 'vitest';

import { formatEpisodeCode } from './formatEpisodeCode';

describe('formatEpisodeCode', () => {
  it('formats episode numbers as readable Ukrainian labels', () => {
    expect(formatEpisodeCode(1)).toBe('Серія 1');
    expect(formatEpisodeCode(10)).toBe('Серія 10');
  });

  it('labels episodes without a number as specials', () => {
    expect(formatEpisodeCode(null)).toBe('Спецвипуск');
  });
});
