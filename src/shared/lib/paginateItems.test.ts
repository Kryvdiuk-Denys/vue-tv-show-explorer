import { describe, expect, it } from 'vitest';

import { paginateItems } from './paginateItems';

describe('paginateItems', () => {
  it('returns the requested slice and page metadata', () => {
    expect(paginateItems(['a', 'b', 'c', 'd', 'e'], 2, 2)).toEqual({
      items: ['c', 'd'],
      page: 2,
      totalPages: 3,
      hasNextPage: true,
    });
  });

  it('clamps a page that exceeds the available items', () => {
    expect(paginateItems([1, 2, 3], 8, 2)).toEqual({
      items: [3],
      page: 2,
      totalPages: 2,
      hasNextPage: false,
    });
  });

  it('handles an empty collection', () => {
    expect(paginateItems([], 1, 10)).toEqual({
      items: [],
      page: 1,
      totalPages: 0,
      hasNextPage: false,
    });
  });

  it.each([
    [0, 10],
    [1, 0],
    [1.5, 10],
    [1, 1.5],
  ])('rejects invalid page inputs (%s, %s)', (page, pageSize) => {
    expect(() => paginateItems([], page, pageSize)).toThrow(RangeError);
  });
});
