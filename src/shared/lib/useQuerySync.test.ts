// @vitest-environment jsdom

import { defineComponent } from 'vue';
import { mount, flushPromises } from '@vue/test-utils';
import { createMemoryHistory, createRouter, useRoute } from 'vue-router';
import { describe, expect, it } from 'vitest';

import { useQuerySync } from './useQuerySync';

const QueryHarness = defineComponent({
  setup() {
    const route = useRoute();
    const { setQuery } = useQuerySync();

    return {
      route,
      updateQuery: () => setQuery({ genre: 'Drama', page: null }),
    };
  },
  template: '<button type="button" @click="updateQuery">{{ route.fullPath }}</button>',
});

async function createRouterAt(path: string) {
  const router = createRouter({
    history: createMemoryHistory(),
    routes: [{ path: '/shows', component: QueryHarness }],
  });
  await router.push(path);
  await router.isReady();
  return router;
}

describe('useQuerySync', () => {
  it('merges query parameters and removes keys set to null', async () => {
    const router = await createRouterAt('/shows?q=office&page=3&keep=yes');
    const wrapper = mount(QueryHarness, { global: { plugins: [router] } });

    await wrapper.get('button').trigger('click');
    await flushPromises();

    expect(router.currentRoute.value.query).toEqual({
      q: 'office',
      keep: 'yes',
      genre: 'Drama',
    });

    wrapper.unmount();
  });

  it('uses browser history to restore the previous query state', async () => {
    const router = await createRouterAt('/shows?page=1');
    const wrapper = mount(QueryHarness, { global: { plugins: [router] } });

    await router.push({ query: { page: '2' } });
    await flushPromises();
    expect(router.currentRoute.value.query.page).toBe('2');

    router.back();
    await flushPromises();
    await flushPromises();

    expect(router.currentRoute.value.query.page).toBe('1');
    wrapper.unmount();
  });
});
