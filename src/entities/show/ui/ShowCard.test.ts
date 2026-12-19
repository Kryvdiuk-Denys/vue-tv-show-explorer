import { flushPromises, mount } from '@vue/test-utils';
import { describe, expect, it } from 'vitest';
import { createMemoryHistory, createRouter } from 'vue-router';

import ShowCard from './ShowCard.vue';
import type { Show } from '../model/show';

const show: Show = {
  id: 7,
  name: 'Sample Series',
  summary: null,
  genres: ['Drama', 'Mystery'],
  rating: 8.2,
  image: 'https://example.com/poster.jpg',
  premiered: '2021-03-10',
  status: 'Running',
};

describe('ShowCard', () => {
  async function mountCard(cardShow = show, isWatchlisted = false) {
    const router = createRouter({
      history: createMemoryHistory(),
      routes: [
        {
          path: '/',
          component: { template: '<div />' },
        },
        {
          path: '/shows/:id',
          name: 'show-details',
          component: { template: '<div />' },
        },
      ],
    });
    await router.push('/');
    await router.isReady();
    const wrapper = mount(ShowCard, {
      props: { show: cardShow, isWatchlisted },
      global: { plugins: [router] },
    });
    return { wrapper, router };
  }

  it('makes the poster card link to details and keeps the bookmark independent', async () => {
    const { wrapper, router } = await mountCard();

    expect(wrapper.get('h2').text()).toBe('Sample Series');
    expect(wrapper.get('img').attributes('src')).toBe(show.image);
    expect(wrapper.text()).toContain('2021');
    expect(wrapper.text()).toContain('8.2');
    expect(wrapper.text()).toContain('Drama');

    await wrapper.get('.show-card__link').trigger('click');
    await flushPromises();
    expect(router.currentRoute.value.path).toBe('/shows/7');

    await wrapper.get('.show-card__bookmark').trigger('click');
    expect(wrapper.emitted('bookmark')).toEqual([[7]]);
  });

  it('omits unavailable poster and rating', async () => {
    const { wrapper } = await mountCard({ ...show, image: null, rating: null });

    expect(wrapper.find('img').exists()).toBe(false);
    expect(wrapper.text()).not.toContain('★');
  });

  it('renders a filled bookmark when the show is already saved', async () => {
    const { wrapper } = await mountCard(show, true);
    const bookmark = wrapper.get('.show-card__bookmark');

    expect(bookmark.attributes('aria-pressed')).toBe('true');
    expect(bookmark.classes()).toContain('show-card__bookmark--saved');
    expect(bookmark.find('path').attributes('fill')).toBe('currentColor');
    expect(bookmark.attributes('aria-label')).toContain('Редагувати');
  });
});
