// @vitest-environment jsdom

import { flushPromises, mount } from '@vue/test-utils';
import { createPinia } from 'pinia';
import PrimeVue from 'primevue/config';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { useWatchlist } from '@/entities/watchlist';
import { useToast } from '@/shared/lib/useToast';
import type { Show } from '@/entities/show';
import WatchlistToggle from './WatchlistToggle.vue';

const show: Show = {
  id: 21,
  name: 'Example show',
  summary: null,
  genres: ['Drama'],
  rating: 8.4,
  image: null,
  premiered: '2020-01-15',
  status: 'Ended',
};

const storageKey = 'vue-tv-show-explorer:watchlist';

describe('WatchlistToggle', () => {
  beforeEach(() => {
    vi.useRealTimers();
    localStorage.clear();
    useToast().clear();
  });

  afterEach(() => {
    useToast().clear();
    vi.useRealTimers();
  });

  it('removes a saved show when its Watchlist button is clicked again', async () => {
    localStorage.setItem(storageKey, JSON.stringify([
      {
        id: show.id,
        name: show.name,
        image: show.image,
        genres: show.genres,
        rating: show.rating,
        premiered: show.premiered,
        status: 'watching',
        watchedAt: null,
      },
    ]));
    const pinia = createPinia();
    const wrapper = mount(WatchlistToggle, {
      props: { show },
      global: { plugins: [pinia, PrimeVue] },
    });
    const watchlist = useWatchlist(pinia);

    expect(wrapper.get('button').text()).toContain('Видалити з Watchlist');
    expect(watchlist.entries).toHaveLength(1);

    vi.useFakeTimers();
    await wrapper.get('button').trigger('click');
    await vi.advanceTimersByTimeAsync(300);
    await flushPromises();

    expect(watchlist.entries).toEqual([]);
    expect(document.body.querySelector('[role="dialog"]')).toBeNull();
    expect(localStorage.getItem(storageKey)).toBe('[]');
    expect(useToast().toasts.value).toMatchObject([
      {
        type: 'success',
        message: 'Серіал «Example show» видалено з Watchlist.',
      },
    ]);
    wrapper.unmount();
  });
});
