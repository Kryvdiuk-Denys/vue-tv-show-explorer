// @vitest-environment jsdom

import { mount } from '@vue/test-utils';
import { describe, expect, it } from 'vitest';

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
  it('renders show details and emits the selected show id', async () => {
    const wrapper = mount(ShowCard, { props: { show } });

    expect(wrapper.get('h2').text()).toBe('Sample Series');
    expect(wrapper.get('img').attributes('src')).toBe(show.image);
    expect(wrapper.text()).toContain('2021');
    expect(wrapper.text()).toContain('8.2');
    expect(wrapper.text()).toContain('Drama');
    expect(wrapper.text()).toContain('Mystery');

    await wrapper.get('button').trigger('click');

    expect(wrapper.emitted('select')).toEqual([[7]]);
  });

  it('omits unavailable poster and rating', () => {
    const wrapper = mount(ShowCard, {
      props: {
        show: { ...show, image: null, rating: null },
      },
    });

    expect(wrapper.find('img').exists()).toBe(false);
    expect(wrapper.text()).not.toContain('★');
  });
});
