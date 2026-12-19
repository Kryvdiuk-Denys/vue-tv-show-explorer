// @vitest-environment jsdom

import { mount } from '@vue/test-utils';
import { describe, expect, it } from 'vitest';

import type { Rating } from '../model/types';
import RatingCard from './RatingCard.vue';

const rating: Rating = {
  showId: 7,
  score: 8,
  comment: 'Дуже добре',
  createdAt: '2026-12-18T10:00:00.000Z',
  updatedAt: '2026-12-18T10:00:00.000Z',
};

describe('RatingCard', () => {
  it('shows the poster with the given alt text', () => {
    const wrapper = mount(RatingCard, {
      props: { rating, poster: 'https://img.test/7.jpg', posterAlt: 'Постер: Сімпсони' },
    });

    expect(wrapper.get('img').attributes('src')).toBe('https://img.test/7.jpg');
    expect(wrapper.get('img').attributes('alt')).toBe('Постер: Сімпсони');
  });

  it('shows a fallback with the first letter when there is no poster', () => {
    const wrapper = mount(RatingCard, {
      props: { rating, poster: null, posterAlt: 'Постер: Сімпсони' },
    });

    expect(wrapper.find('img').exists()).toBe(false);
    expect(wrapper.get('.rating-card__fallback').text()).toBe('С');
  });

  it('switches to the fallback when the image fails to load', async () => {
    const wrapper = mount(RatingCard, {
      props: { rating, poster: 'https://img.test/broken.jpg', posterAlt: 'Постер: Alpha' },
    });

    await wrapper.get('img').trigger('error');

    expect(wrapper.find('img').exists()).toBe(false);
    expect(wrapper.get('.rating-card__fallback').text()).toBe('A');
  });

  it('asks for confirmation before emitting remove', async () => {
    const wrapper = mount(RatingCard, { props: { rating } });

    const remove = wrapper.findAll('button').find((button) => button.text() === 'Видалити');

    await remove?.trigger('click');

    expect(wrapper.emitted('remove')).toBeUndefined();

    await wrapper.get('.rating-card__button--danger').trigger('click');

    expect(wrapper.emitted('remove')).toEqual([[7]]);
  });

  it('emits edit with the show id', async () => {
    const wrapper = mount(RatingCard, { props: { rating } });
    const edit = wrapper.findAll('button').find((button) => button.text() === 'Редагувати');

    await edit?.trigger('click');

    expect(wrapper.emitted('edit')).toEqual([[7]]);
  });
});
