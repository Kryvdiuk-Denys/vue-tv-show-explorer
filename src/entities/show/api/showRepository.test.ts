import { beforeEach, describe, expect, it, vi } from 'vitest';

import { getJson } from '@/shared/api';

import { getShows, searchShows } from './showRepository';

vi.mock('@/shared/api', () => ({ getJson: vi.fn() }));

const showDto = {
  id: 42,
  name: 'The Example',
  summary: '<p>A test show</p>',
  genres: ['Drama'],
  rating: { average: 8.4 },
  image: { medium: 'https://example.com/medium.jpg', original: 'https://example.com/full.jpg' },
  premiered: '2020-01-02',
  status: 'Ended',
};

describe('showRepository', () => {
  beforeEach(() => {
    vi.mocked(getJson).mockReset();
  });

  it('converts the one-based page number to TVmaze page index and returns the UI model', async () => {
    vi.mocked(getJson).mockResolvedValue([showDto]);
    const controller = new AbortController();

    const result = await getShows(3, controller.signal);

    expect(getJson).toHaveBeenCalledWith('/shows?page=2', controller.signal);
    expect(result).toEqual({
      shows: [
        {
          id: 42,
          name: 'The Example',
          summary: '<p>A test show</p>',
          genres: ['Drama'],
          rating: 8.4,
          image: 'https://example.com/medium.jpg',
          premiered: '2020-01-02',
          status: 'Ended',
        },
      ],
      hasNextPage: true,
    });
  });

  it('returns an empty final page when TVmaze responds with 404', async () => {
    vi.mocked(getJson).mockRejectedValue(new Error('TVmaze request failed: 404 Not Found'));

    await expect(getShows(9)).resolves.toEqual({ shows: [], hasNextPage: false });
  });

  it('propagates non-404 page errors so the UI can show retry', async () => {
    const error = new Error('TVmaze request failed: 503 Service Unavailable');
    vi.mocked(getJson).mockRejectedValue(error);

    await expect(getShows(1)).rejects.toBe(error);
  });

  it('rejects invalid page numbers before making a request', async () => {
    await expect(getShows(0)).rejects.toThrow(RangeError);
    expect(getJson).not.toHaveBeenCalled();
  });

  it('encodes a search query and maps search response entries', async () => {
    vi.mocked(getJson).mockResolvedValue([{ score: 0.9, show: showDto }]);

    const results = await searchShows('the office & co');

    expect(getJson).toHaveBeenCalledWith('/search/shows?q=the%20office%20%26%20co', undefined);
    expect(results[0]).toMatchObject({ id: 42, name: 'The Example', rating: 8.4 });
  });
});
