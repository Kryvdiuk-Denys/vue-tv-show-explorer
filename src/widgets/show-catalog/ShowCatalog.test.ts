// @vitest-environment jsdom

import { flushPromises, mount } from '@vue/test-utils';
import { createPinia } from 'pinia';
import { createMemoryHistory, createRouter } from 'vue-router';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import type { Show } from '@/entities/show';

import ShowCatalog from './ShowCatalog.vue';
import { getShows, searchShows } from '@/entities/show/api/showRepository';

vi.mock('@/entities/show/api/showRepository', () => ({
  getShows: vi.fn(),
  searchShows: vi.fn(),
}));

const shows: Show[] = [
  {
    id: 1,
    name: 'Alpha',
    summary: null,
    genres: ['Drama'],
    rating: 5,
    image: null,
    premiered: '2020-01-01',
    status: 'Ended',
  },
  {
    id: 2,
    name: 'Beta',
    summary: null,
    genres: ['Comedy'],
    rating: 9,
    image: null,
    premiered: '2021-01-01',
    status: 'Ended',
  },
  {
    id: 3,
    name: 'Gamma',
    summary: null,
    genres: ['Drama'],
    rating: 8,
    image: null,
    premiered: '2022-01-01',
    status: 'Running',
  },
];

async function mountCatalog(path = '/shows') {
  const router = createRouter({
    history: createMemoryHistory(),
    routes: [{ path: '/shows', component: ShowCatalog }],
  });
  await router.push(path);
  await router.isReady();
  const wrapper = mount(ShowCatalog, {
    global: { plugins: [createPinia(), router] },
  });
  return { wrapper, router };
}

describe('ShowCatalog', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.mocked(getShows).mockReset();
    vi.mocked(searchShows).mockReset();
  });

  it('shows loading while the server page request is pending', async () => {
    vi.mocked(getShows).mockReturnValue(new Promise(() => {}));
    const { wrapper } = await mountCatalog('/shows?page=2');

    expect(wrapper.get('[role="status"]').text()).toContain('Завантаження');
    expect(getShows).toHaveBeenCalledWith(2, expect.any(AbortSignal));
    wrapper.unmount();
  });

  it('loads URL-selected server page and handles browser back/forward', async () => {
    vi.mocked(getShows).mockResolvedValue({ shows, hasNextPage: true });
    const { wrapper, router } = await mountCatalog('/shows?page=2');
    await flushPromises();
    expect(getShows).toHaveBeenLastCalledWith(2, expect.any(AbortSignal));

    await router.push('/shows?page=3');
    await flushPromises();
    expect(getShows).toHaveBeenLastCalledWith(3, expect.any(AbortSignal));

    router.back();
    await flushPromises();
    await flushPromises();

    expect(router.currentRoute.value.query.page).toBe('2');
    expect(getShows).toHaveBeenLastCalledWith(2, expect.any(AbortSignal));
    wrapper.unmount();
  });

  it('filters by genre and sorts locally without another server request', async () => {
    vi.mocked(getShows).mockResolvedValue({ shows, hasNextPage: true });
    const { wrapper } = await mountCatalog();
    await flushPromises();

    await wrapper.get('select').setValue('Drama');
    await flushPromises();
    expect(wrapper.findAll('.show-card__title').map((title) => title.text())).toEqual([
      'Alpha',
      'Gamma',
    ]);

    await wrapper.findAll('select')[1].setValue('rating-desc');
    await flushPromises();
    expect(wrapper.findAll('.show-card__title').map((title) => title.text())).toEqual([
      'Gamma',
      'Alpha',
    ]);
    expect(getShows).toHaveBeenCalledTimes(1);
    wrapper.unmount();
  });

  it('shows an error and retries the failed request', async () => {
    vi.mocked(getShows)
      .mockRejectedValueOnce(new Error('Network unavailable'))
      .mockResolvedValueOnce({ shows, hasNextPage: true });
    const { wrapper } = await mountCatalog();
    await flushPromises();

    expect(wrapper.get('[role="alert"]').text()).toContain('Network unavailable');
    await wrapper.get('[role="alert"] button').trigger('click');
    await flushPromises();

    expect(getShows).toHaveBeenCalledTimes(2);
    expect(wrapper.find('[role="alert"]').exists()).toBe(false);
    expect(wrapper.findAll('.show-card')).toHaveLength(3);
    wrapper.unmount();
  });

  it('shows empty state for an empty response and uses search results without pagination', async () => {
    vi.mocked(getShows).mockResolvedValue({ shows: [], hasNextPage: false });
    const empty = await mountCatalog();
    await flushPromises();
    expect(empty.wrapper.text()).toContain('На цій сторінці серіалів немає.');
    empty.wrapper.unmount();

    vi.mocked(searchShows).mockResolvedValue([]);
    const search = await mountCatalog('/shows?q=unknown');
    await flushPromises();
    expect(search.wrapper.text()).toContain('За вашим запитом нічого не знайдено.');
    expect(search.wrapper.find('.pagination').exists()).toBe(false);
    expect(searchShows).toHaveBeenCalledWith('unknown', expect.any(AbortSignal));
    search.wrapper.unmount();
  });
});
