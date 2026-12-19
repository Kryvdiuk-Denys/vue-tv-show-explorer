// @vitest-environment jsdom

import { mount } from '@vue/test-utils';
import { createPinia } from 'pinia';
import PrimeVue from 'primevue/config';
import { describe, expect, it } from 'vitest';

import type { Show } from '@/entities/show';

import ShowDetailsHeader from './ShowDetailsHeader.vue';

const show: Show = {
  id: 82,
  name: 'Sample Series',
  summary: '<p>First <b>line</b>.</p><p>Second &amp; last.</p>',
  genres: ['Drama', 'Fantasy'],
  rating: 8.94,
  image: 'http://static.example.com/poster.jpg',
  premiered: '2011-04-17',
  status: 'Ended',
};

describe('ShowDetailsHeader', () => {
  const global = { plugins: [createPinia(), PrimeVue] };

  it('renders the name, year, translated status, rating and genres', () => {
    const wrapper = mount(ShowDetailsHeader, { props: { show }, global });

    expect(wrapper.get('h1').text()).toBe('Sample Series');
    expect(wrapper.text()).toContain('2011');
    expect(wrapper.text()).toContain('Завершений');
    expect(wrapper.text()).toContain('★ 8.9');
    expect(wrapper.text()).toContain('Drama');
    expect(wrapper.text()).toContain('Fantasy');
  });

  it('upgrades the poster to https and shows the summary as plain text', () => {
    const wrapper = mount(ShowDetailsHeader, { props: { show }, global });

    expect(wrapper.get('img').attributes('src')).toBe('https://static.example.com/poster.jpg');
    expect(wrapper.get('.show-header__summary').text()).toBe('First line. Second & last.');
    expect(wrapper.find('.show-header__summary b').exists()).toBe(false);
  });

  it('keeps an unknown status as it is', () => {
    const wrapper = mount(ShowDetailsHeader, {
      props: { show: { ...show, status: 'Hiatus' } },
      global,
    });

    expect(wrapper.text()).toContain('Hiatus');
  });

  it('handles a show without poster, summary, rating, year and genres', () => {
    const wrapper = mount(ShowDetailsHeader, {
      props: {
        show: {
          ...show,
          image: null,
          summary: null,
          rating: null,
          premiered: null,
          genres: [],
          status: null,
        },
      },
      global,
    });

    expect(wrapper.find('img').exists()).toBe(false);
    expect(wrapper.text()).not.toContain('★');
    expect(wrapper.find('ul').exists()).toBe(false);
    expect(wrapper.text()).toContain('Опису для цього серіалу немає.');
  });

  it('shows a Watchlist action beside the title', () => {
    const wrapper = mount(ShowDetailsHeader, { props: { show }, global });

    expect(wrapper.get('.show-header__title-row h1').text()).toBe(show.name);
    expect(wrapper.get('.show-header__title-row button').text()).toContain('До Watchlist');
  });

  it('opens the shared Watchlist modal from the details title action', async () => {
    const wrapper = mount(ShowDetailsHeader, { props: { show }, global });

    await wrapper.get('.show-header__title-row button').trigger('click');

    expect(document.body.querySelector('[role="dialog"]')?.textContent).toContain(show.name);
    expect(document.body.querySelector('[role="dialog"] select')).not.toBeNull();
  });
});
