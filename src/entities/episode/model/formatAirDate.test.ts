import { describe, expect, it } from 'vitest';

import { formatAirDate } from './formatAirDate';

describe('formatAirDate', () => {
  it('formats a valid date', () => {
    const formatted = formatAirDate('2013-06-24');

    expect(formatted).toContain('2013');
    expect(formatted).toContain('24');
  });

  it('falls back for missing or invalid dates', () => {
    expect(formatAirDate(null)).toBe('Дата невідома');
    expect(formatAirDate('not-a-date')).toBe('Дата невідома');
  });
});
