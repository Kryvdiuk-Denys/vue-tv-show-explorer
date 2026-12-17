import { describe, expect, it } from 'vitest';

import { toHttpsUrl } from './toHttpsUrl';

describe('toHttpsUrl', () => {
  it('upgrades http to https', () => {
    expect(toHttpsUrl('http://static.tvmaze.com/a.jpg')).toBe('https://static.tvmaze.com/a.jpg');
  });

  it('keeps https urls as they are', () => {
    expect(toHttpsUrl('https://static.tvmaze.com/a.jpg')).toBe('https://static.tvmaze.com/a.jpg');
  });

  it('returns null for missing values', () => {
    expect(toHttpsUrl(null)).toBeNull();
    expect(toHttpsUrl(undefined)).toBeNull();
    expect(toHttpsUrl('')).toBeNull();
  });
});
