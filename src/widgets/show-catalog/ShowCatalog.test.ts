import { flushPromises, mount } from '@vue/test-utils';
import { createPinia } from 'pinia';
import PrimeVue from 'primevue/config';
import { createMemoryHistory, createRouter } from 'vue-router';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import type { Show } from '@/entities/show';
import { useToast } from '@/shared/lib/useToast';

import ShowCatalog from './ShowCatalog.vue';
import { getAllShows, searchShows } from '@/entities/show/api/showRepository';

vi.mock('@/entities/show/api/showRepository', () => ({
  getAllShows: vi.fn(),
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

const multiPageCatalog: Show[] = [
  ...Array.from({ length: 24 }, (_, index) => ({
    ...shows[0],
    id: index + 1,
    name: `Show ${String(index + 1).padStart(2, '0')}`,
    genres: ['Comedy'],
    rating: index + 1,
  })),
  {
    ...shows[0],
    id: 25,
    name: 'Zulu',
    genres: ['Drama'],
    rating: 100,
  },
];

async function mountCatalog(path = '/shows') {
  const router = createRouter({
    history: createMemoryHistory(),
    routes: [
      { path: '/shows', component: ShowCatalog },
      {
        path: '/shows/:id',
        name: 'show-details',
        component: { template: '<div />' },
      },
    ],
  });
  await router.push(path);
  await router.isReady();
  const wrapper = mount(ShowCatalog, {
    global: { plugins: [createPinia(), router, PrimeVue] },
  });
  return { wrapper, router };
}

describe('ShowCatalog', () => {
  beforeEach(() => {
    vi.useRealTimers();
    localStorage.clear();
    useToast().clear();
    vi.mocked(getAllShows).mockReset();
    vi.mocked(searchShows).mockReset();
  });

  afterEach(() => {
    useToast().clear();
    vi.useRealTimers();
  });

  it('shows catalog progress while loading all pages', async () => {
    vi.mocked(getAllShows).mockReturnValue(new Promise(() => {}));
    const { wrapper } = await mountCatalog('/shows?page=2');

    expect(wrapper.get('[role="status"]').text()).toContain('Завантажено');
    expect(getAllShows).toHaveBeenCalledWith(expect.any(AbortSignal), expect.any(Function));
    wrapper.unmount();
  });

  it('paginates the full local catalog and handles browser back/forward without refetching', async () => {
    vi.mocked(getAllShows).mockResolvedValue(multiPageCatalog);
    const { wrapper, router } = await mountCatalog('/shows?page=2');
    await flushPromises();
    expect(wrapper.findAll('.show-card__title').map((title) => title.text())).toEqual(['Zulu']);

    await router.push('/shows?page=1');
    await flushPromises();
    expect(wrapper.findAll('.show-card__title')).toHaveLength(24);

    router.back();
    await flushPromises();
    await flushPromises();

    expect(router.currentRoute.value.query.page).toBe('2');
    expect(wrapper.findAll('.show-card__title').map((title) => title.text())).toEqual(['Zulu']);
    expect(getAllShows).toHaveBeenCalledTimes(1);
    wrapper.unmount();
  });

  it('filters and sorts shows across the entire loaded catalog', async () => {
    vi.mocked(getAllShows).mockResolvedValue(multiPageCatalog);
    const { wrapper } = await mountCatalog('/shows?page=2');
    await flushPromises();

    await wrapper
      .findAll('.catalog__genre-chip')
      .find((chip) => chip.text() === 'Drama')!
      .trigger('click');
    await flushPromises();
    expect(wrapper.findAll('.show-card__title').map((title) => title.text())).toEqual(['Zulu']);

    await wrapper
      .findAll('.catalog__genre-chip')
      .find((chip) => chip.text() === 'Drama')!
      .trigger('click');
    await flushPromises();
    await wrapper.findAll('select')[2].setValue('rating-desc');
    await flushPromises();
    expect(wrapper.findAll('.show-card__title')[0].text()).toBe('Zulu');
    expect(getAllShows).toHaveBeenCalledTimes(1);
    wrapper.unmount();
  });

  it('cycles the featured show and lets a mood shortcut filter the catalog', async () => {
    vi.mocked(getAllShows).mockResolvedValue(shows);
    const { wrapper } = await mountCatalog();
    await flushPromises();

    expect(wrapper.get('#feature-title').text()).toBe('Beta');
    expect(wrapper.findAll('.catalog__showcase-pick')).toHaveLength(3);
    expect(wrapper.get('.catalog__showcase-pick').attributes('aria-pressed')).toBe('true');

    await wrapper.get('[aria-label="Наступний серіал"]').trigger('click');
    expect(wrapper.get('#feature-title').text()).toBe('Gamma');
    expect(wrapper.get('.catalog__feature-position').text()).toBe('02 / 03');

    await wrapper.get('.catalog__mood-button').trigger('click');
    await flushPromises();

    expect(wrapper.findAll('.show-card__title').map((title) => title.text())).toEqual(['Beta']);
    wrapper.unmount();
  });

  it('switches the featured show when selecting a left-side recommendation', async () => {
    vi.mocked(getAllShows).mockResolvedValue(shows);
    const { wrapper, router } = await mountCatalog();
    await flushPromises();

    const gammaPick = wrapper
      .findAll('.catalog__showcase-pick')
      .find((pick) => pick.text().includes('Gamma'))!;
    await gammaPick.trigger('click');

    expect(wrapper.get('#feature-title').text()).toBe('Gamma');
    expect(gammaPick.attributes('aria-pressed')).toBe('true');
    expect(router.currentRoute.value.path).toBe('/shows');
    wrapper.unmount();
  });

  it('opens the Watchlist dialog from the featured carousel action', async () => {
    vi.mocked(getAllShows).mockResolvedValue(shows);
    const { wrapper } = await mountCatalog();
    await flushPromises();

    const watchlistButton = wrapper.get('.catalog__feature-actions button');
    expect(watchlistButton.text()).toContain('До Watchlist');
    await watchlistButton.trigger('click');

    expect(document.body.querySelector('[role="dialog"]')?.textContent).toContain('Beta');
    expect(document.body.querySelector('[role="dialog"] select')).not.toBeNull();
    wrapper.unmount();
  });

  it('combines status and minimum-rating filters from the URL', async () => {
    vi.mocked(getAllShows).mockResolvedValue(shows);
    const { wrapper } = await mountCatalog('/shows?status=Running&minRating=8');
    await flushPromises();

    expect(wrapper.findAll('.show-card__title').map((title) => title.text())).toEqual(['Gamma']);
    expect(wrapper.get('.catalog__filter-count').text()).toBe('2');
    wrapper.unmount();
  });

  it('shows an error and retries the failed request', async () => {
    vi.mocked(getAllShows)
      .mockRejectedValueOnce(new Error('Network unavailable'))
      .mockResolvedValueOnce(shows);
    const { wrapper } = await mountCatalog();
    await flushPromises();

    expect(wrapper.get('[role="alert"]').text()).toContain('Network unavailable');
    await wrapper.get('[role="alert"] button').trigger('click');
    await flushPromises();

    expect(getAllShows).toHaveBeenCalledTimes(2);
    expect(wrapper.find('[role="alert"]').exists()).toBe(false);
    expect(wrapper.findAll('.show-card')).toHaveLength(3);
    wrapper.unmount();
  });

  it('opens the watchlist dialog, cancels it, and saves a show with its metadata', async () => {
    vi.mocked(getAllShows).mockResolvedValue(shows);
    const { wrapper } = await mountCatalog();
    await flushPromises();

    await wrapper.find('.show-card__bookmark').trigger('click');
    expect(document.body.querySelector('[role="dialog"]')?.textContent).toContain(
      'Додати до Watchlist',
    );
    expect(document.body.querySelector('[role="dialog"] select')).not.toBeNull();
    expect(document.body.querySelector('[role="dialog"] input[type="date"]')).not.toBeNull();

    await wrapper.findComponent({ name: 'WatchlistForm' }).get('button[type="button"]').trigger('click');
    await flushPromises();
    expect(document.body.querySelector('[role="dialog"]')).toBeNull();

    await wrapper.find('.show-card__bookmark').trigger('click');
    const form = wrapper.findComponent({ name: 'WatchlistForm' }).get('form');
    vi.useFakeTimers();
    await form.trigger('submit');
    await vi.advanceTimersByTimeAsync(300);
    await flushPromises();
    vi.useRealTimers();

    expect(document.body.querySelector('[role="dialog"]')).toBeNull();
    expect(wrapper.find('.show-card__bookmark').attributes('aria-pressed')).toBe('true');
    const storedEntries = JSON.parse(
      localStorage.getItem('vue-tv-show-explorer:watchlist') ?? '[]',
    );
    expect(storedEntries[0]).toMatchObject({
      id: 1,
      name: 'Alpha',
      genres: ['Drama'],
      rating: 5,
      premiered: '2020-01-01',
      status: 'want-to-watch',
      watchedAt: null,
    });

    useToast().clear();
    vi.useFakeTimers();
    await wrapper.find('.show-card__bookmark').trigger('click');
    await vi.advanceTimersByTimeAsync(300);
    await flushPromises();
    useToast().clear();
    vi.useRealTimers();

    expect(wrapper.find('.show-card__bookmark').attributes('aria-pressed')).toBe('false');
    expect(localStorage.getItem('vue-tv-show-explorer:watchlist')).toBe('[]');
    wrapper.unmount();
  });

  it('shows empty state for an empty response and uses search results without pagination', async () => {
    vi.mocked(getAllShows).mockResolvedValue([]);
    const empty = await mountCatalog();
    await flushPromises();
    expect(empty.wrapper.text()).toContain('У каталозі серіалів поки немає.');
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
