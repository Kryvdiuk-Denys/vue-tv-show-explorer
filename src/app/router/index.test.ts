// @vitest-environment jsdom

import { nextTick } from 'vue';
import { createMemoryHistory } from 'vue-router';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { createAppRouter } from './index';

beforeEach(() => {
  vi.stubGlobal('scrollTo', vi.fn());
});

describe('app router', () => {
  it('uses lazy component loaders for page routes', () => {
    const appRouter = createAppRouter(createMemoryHistory());
    const pageRoutes = appRouter.getRoutes().filter((route) => route.name);

    expect(new Set(pageRoutes.map((route) => route.name))).toEqual(
      new Set(['not-found', 'ratings', 'watchlist', 'show-details', 'shows']),
    );
    expect(pageRoutes.every((route) => typeof route.components?.default === 'function')).toBe(true);
  });

  it('redirects the root URL to the shows catalog', async () => {
    const appRouter = createAppRouter(createMemoryHistory());

    await appRouter.push('/');

    expect(appRouter.currentRoute.value.name).toBe('shows');
    expect(appRouter.currentRoute.value.path).toBe('/shows');
  });

  it('preserves the current scroll position when only query filters change', async () => {
    const appRouter = createAppRouter(createMemoryHistory());
    await appRouter.push('/shows');
    await appRouter.isReady();
    await nextTick();
    vi.mocked(window.scrollTo).mockClear();

    await appRouter.push('/shows?genre=Drama');
    await nextTick();
    await nextTick();

    expect(window.scrollTo).not.toHaveBeenCalled();
  });

  it('accepts a positive numeric show id', async () => {
    const appRouter = createAppRouter(createMemoryHistory());

    await appRouter.push('/shows/42');

    expect(appRouter.currentRoute.value.name).toBe('show-details');
    expect(appRouter.currentRoute.value.params.id).toBe('42');
  });

  it.each([
    '/shows/0',
    '/shows/12345678901234567890',
    '/shows/not-a-number',
    '/unknown',
    '/settings',
    '/about',
  ])('redirects invalid path "%s" to the 404 page', async (path) => {
    const appRouter = createAppRouter(createMemoryHistory());

    await appRouter.push(path);

    expect(appRouter.currentRoute.value.name).toBe('not-found');
    expect(appRouter.currentRoute.value.path).toBe('/404');
  });
});
