import { beforeEach, describe, expect, it, vi } from 'vitest';

import { getJson } from '@/shared/api';

import { getShowById, isShowNotFoundError } from './showRepository';

vi.mock('@/shared/api', () => ({ getJson: vi.fn() }));

describe('getShowById', () => {
  beforeEach(() => {
    vi.mocked(getJson).mockReset();
  });

  it('requests /shows/:id and returns the UI model', async () => {
    vi.mocked(getJson).mockResolvedValue({
      id: 82,
      name: 'Game of Thrones',
      summary: '<p>Nine noble families</p>',
      genres: ['Drama', 'Fantasy'],
      rating: { average: 8.9 },
      image: { medium: 'http://static.tvmaze.com/82.jpg' },
      premiered: '2011-04-17',
      status: 'Ended',
    });
    const controller = new AbortController();

    const show = await getShowById(82, controller.signal);

    expect(getJson).toHaveBeenCalledWith('/shows/82', controller.signal);
    expect(show).toEqual({
      id: 82,
      name: 'Game of Thrones',
      summary: '<p>Nine noble families</p>',
      genres: ['Drama', 'Fantasy'],
      rating: 8.9,
      image: 'http://static.tvmaze.com/82.jpg',
      premiered: '2011-04-17',
      status: 'Ended',
    });
  });

  it('fills missing optional fields with safe defaults', async () => {
    vi.mocked(getJson).mockResolvedValue({ id: 5, name: 'Minimal' });

    const show = await getShowById(5);

    expect(show).toEqual({
      id: 5,
      name: 'Minimal',
      summary: null,
      genres: [],
      rating: null,
      image: null,
      premiered: null,
      status: null,
    });
  });

  it.each([0, -1, 1.5, Number.NaN])('rejects the invalid id %s without a request', async (id) => {
    await expect(getShowById(id)).rejects.toBeInstanceOf(RangeError);
    expect(getJson).not.toHaveBeenCalled();
  });

  it('passes network errors through', async () => {
    vi.mocked(getJson).mockRejectedValue(new Error('offline'));

    await expect(getShowById(1)).rejects.toThrow('offline');
  });
});

describe('isShowNotFoundError', () => {
  it('recognizes the 404 error of the HTTP client', () => {
    expect(isShowNotFoundError(new Error('TVmaze request failed: 404 Not Found'))).toBe(true);
    expect(isShowNotFoundError(new Error('TVmaze request failed: 404'))).toBe(true);
  });

  it('ignores other errors', () => {
    expect(isShowNotFoundError(new Error('TVmaze request failed: 500 Server Error'))).toBe(false);
    expect(isShowNotFoundError(new Error('TVmaze request failed: 4040'))).toBe(false);
    expect(isShowNotFoundError('404')).toBe(false);
    expect(isShowNotFoundError(null)).toBe(false);
  });
});
