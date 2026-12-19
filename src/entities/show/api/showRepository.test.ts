import { beforeEach, describe, expect, it, vi } from 'vitest';

import { getJson } from '@/shared/api';

import { getAllShows, getShows, searchShows } from './showRepository';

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

  it('does not start catalog requests for an already-aborted signal', async () => {
    const controller = new AbortController();
    controller.abort();

    await expect(getAllShows(controller.signal)).rejects.toMatchObject({ name: 'AbortError' });
    expect(getJson).not.toHaveBeenCalled();
  });

  it('serializes catalog loads and caches the completed multi-page catalog', async () => {
    const controller = new AbortController();
    let resolveFirstPage!: (shows: (typeof showDto)[]) => void;
    const firstPage = new Promise<(typeof showDto)[]>((resolve) => {
      resolveFirstPage = resolve;
    });
    const pageResolvers: Array<(shows: (typeof showDto)[]) => void> = [];
    const pendingPages = Array.from(
      { length: 4 },
      () =>
        new Promise<(typeof showDto)[]>((resolve) => {
          pageResolvers.push(resolve);
        }),
    );
    const makePage = (firstId: number) =>
      Array.from({ length: 240 }, (_, index) => ({
        ...showDto,
        id: firstId + index,
        name: `Show ${firstId + index}`,
      }));

    vi.mocked(getJson).mockReturnValueOnce(firstPage);
    vi.mocked(getJson).mockResolvedValueOnce(makePage(1));
    for (const pendingPage of pendingPages) {
      vi.mocked(getJson).mockReturnValueOnce(pendingPage);
    }
    const progress: number[] = [];

    const abandonedRequest = getAllShows(controller.signal);
    await Promise.resolve();
    const request = getAllShows(undefined, (loadedCount) => progress.push(loadedCount));
    controller.abort();
    resolveFirstPage([showDto]);
    await expect(abandonedRequest).rejects.toMatchObject({ name: 'AbortError' });
    await new Promise((resolve) => setTimeout(resolve, 0));

    expect(getJson).toHaveBeenCalledTimes(6);
    expect(getJson).toHaveBeenNthCalledWith(1, '/shows?page=0', controller.signal);
    expect(getJson).toHaveBeenNthCalledWith(2, '/shows?page=0', undefined);
    expect(getJson).toHaveBeenNthCalledWith(3, '/shows?page=1', undefined);
    expect(getJson).toHaveBeenNthCalledWith(4, '/shows?page=2', undefined);
    expect(getJson).toHaveBeenNthCalledWith(5, '/shows?page=3', undefined);
    expect(getJson).toHaveBeenNthCalledWith(6, '/shows?page=4', undefined);

    pageResolvers.forEach((resolve, index) => resolve(makePage((index + 1) * 240 + 1)));
    const loadedCatalog = await request;

    expect(loadedCatalog).toHaveLength(1000);
    expect(loadedCatalog[0]).toMatchObject({ id: 1, name: 'Show 1' });
    expect(loadedCatalog[999]).toMatchObject({ id: 1000, name: 'Show 1000' });
    expect(progress).toEqual([0, 240, 480, 720, 960, 1000]);

    await expect(getAllShows()).resolves.toHaveLength(1000);
    expect(getJson).toHaveBeenCalledTimes(6);
  });
});
