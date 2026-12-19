import { flushPromises, mount } from '@vue/test-utils';
import { createPinia } from 'pinia';
import PrimeVue from 'primevue/config';
import { createMemoryHistory, createRouter } from 'vue-router';
import { afterEach, describe, expect, it, vi } from 'vitest';

import WatchlistPage from './WatchlistPage.vue';
import { WatchlistEntryModal } from '@/features/toggle-watchlist';

const storageKey = 'vue-tv-show-explorer:watchlist';

async function mountWatchlist() {
  const router = createRouter({
    history: createMemoryHistory(),
    routes: [
      { path: '/watchlist', component: WatchlistPage },
      {
        path: '/shows/:id',
        name: 'show-details',
        component: { template: '<div />' },
      },
      { path: '/shows', component: { template: '<div />' } },
    ],
  });
  await router.push('/watchlist');
  await router.isReady();
  const wrapper = mount(WatchlistPage, {
    global: { plugins: [createPinia(), router, PrimeVue] },
  });
  return { wrapper, router };
}

describe('WatchlistPage', () => {
  afterEach(() => {
    localStorage.clear();
    vi.useRealTimers();
  });

  it('renders saved shows as linked cards and opens the shared edit modal', async () => {
    localStorage.setItem(
      storageKey,
      JSON.stringify([
        {
          id: 82,
          name: 'Xena: Warrior Princess',
          image: 'https://example.com/xena.jpg',
          genres: ['Fantasy', 'Adventure', 'Drama'],
          rating: 7.5,
          premiered: '1995-09-04',
          status: 'want-to-watch',
          watchedAt: null,
        },
      ]),
    );
    const { wrapper, router } = await mountWatchlist();

    expect(wrapper.findAll('.watchlist-card')).toHaveLength(1);
    expect(wrapper.get('.watchlist-card__link').attributes('href')).toBe('/shows/82');
    expect(wrapper.text()).toContain('Xena: Warrior Princess');
    expect(wrapper.text()).toContain('Fantasy');

    await wrapper.get('.watchlist-card__action--edit').trigger('click');
    await flushPromises();
    const modal = wrapper.findComponent(WatchlistEntryModal);
    expect(modal.props('modelValue')).toBe(true);
    expect(document.body.querySelector('[role="dialog"]')?.textContent).toContain(
      'Xena: Warrior Princess',
    );
    expect(document.body.querySelector('[role="dialog"] select')).not.toBeNull();
    expect(document.body.querySelector('[role="dialog"] input[type="date"]')).not.toBeNull();

    await wrapper.get('.watchlist-card__link').trigger('click');
    await flushPromises();
    expect(router.currentRoute.value.path).toBe('/shows/82');
    wrapper.unmount();
  });

  it('saves edited status through the shared modal', async () => {
    localStorage.setItem(
      storageKey,
      JSON.stringify([
        {
          id: 82,
          name: 'Xena: Warrior Princess',
          image: null,
          genres: ['Fantasy'],
          rating: 7.5,
          premiered: '1995-09-04',
          status: 'want-to-watch',
          watchedAt: null,
        },
      ]),
    );
    const { wrapper } = await mountWatchlist();
    await wrapper.get('.watchlist-card__action--edit').trigger('click');
    await flushPromises();

    const select = document.body.querySelector(
      '[role="dialog"] select',
    ) as HTMLSelectElement;
    vi.useFakeTimers();
    select.value = 'watching';
    select.dispatchEvent(new Event('change', { bubbles: true }));
    await flushPromises();
    document.body
      .querySelector('[role="dialog"] form')!
      .dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
    await vi.advanceTimersByTimeAsync(300);
    await flushPromises();
    vi.useRealTimers();

    expect(JSON.parse(localStorage.getItem(storageKey) ?? '[]')[0].status).toBe('watching');
    expect(wrapper.text()).toContain('Дивлюся');
    expect(wrapper.findComponent(WatchlistEntryModal).props('modelValue')).toBe(false);
    wrapper.unmount();
  });

  it('removes a saved card with its delete action', async () => {
    localStorage.setItem(
      storageKey,
      JSON.stringify([
        {
          id: 82,
          name: 'Xena: Warrior Princess',
          image: null,
          genres: ['Fantasy'],
          rating: 7.5,
          premiered: '1995-09-04',
          status: 'want-to-watch',
          watchedAt: null,
        },
      ]),
    );
    const { wrapper } = await mountWatchlist();

    vi.useFakeTimers();
    await wrapper.get('.watchlist-card__action--delete').trigger('click');
    await vi.advanceTimersByTimeAsync(300);
    await flushPromises();
    vi.useRealTimers();

    expect(wrapper.find('.watchlist-card').exists()).toBe(false);
    expect(JSON.parse(localStorage.getItem(storageKey) ?? '[]')).toEqual([]);
    wrapper.unmount();
  });
});
