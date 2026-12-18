// @vitest-environment jsdom

import { defineComponent } from 'vue';
import { mount, flushPromises } from '@vue/test-utils';
import { createMemoryHistory, createRouter } from 'vue-router';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { useDebouncedSearch } from './useDebouncedSearch';

const SearchHarness = defineComponent({
  setup() {
    return useDebouncedSearch(300);
  },
  template: '<input aria-label="Search" v-model="searchTerm" />',
});

async function createRouterAt(path: string) {
  const router = createRouter({
    history: createMemoryHistory(),
    routes: [{ path: '/shows', component: SearchHarness }],
  });
  await router.push(path);
  await router.isReady();
  return router;
}

describe('useDebouncedSearch', () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it('debounces input, trims it, and clears pagination before updating the URL', async () => {
    vi.useFakeTimers();
    const router = await createRouterAt('/shows?page=4&genre=Drama');
    const wrapper = mount(SearchHarness, { global: { plugins: [router] } });

    await wrapper.get('input').setValue('  the office  ');
    await vi.advanceTimersByTimeAsync(299);
    expect(router.currentRoute.value.query.q).toBeUndefined();

    await vi.advanceTimersByTimeAsync(1);
    await flushPromises();

    expect(router.currentRoute.value.query).toEqual({
      genre: 'Drama',
      q: 'the office',
    });

    wrapper.unmount();
  });

  it('synchronizes the input when route query changes through browser history', async () => {
    vi.useFakeTimers();
    const router = await createRouterAt('/shows?q=first');
    const wrapper = mount(SearchHarness, { global: { plugins: [router] } });

    await wrapper.get('input').setValue('second');
    await vi.advanceTimersByTimeAsync(300);
    await flushPromises();
    expect((wrapper.get('input').element as HTMLInputElement).value).toBe('second');

    router.back();
    await flushPromises();
    await flushPromises();

    expect((wrapper.get('input').element as HTMLInputElement).value).toBe('first');
    wrapper.unmount();
  });
});
