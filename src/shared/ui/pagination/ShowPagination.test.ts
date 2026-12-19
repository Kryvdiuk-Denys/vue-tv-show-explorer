import { mount } from '@vue/test-utils';
import { describe, expect, it } from 'vitest';

import ShowPagination from './ShowPagination.vue';

describe('ShowPagination', () => {
  it('disables previous on the first page and emits next page', async () => {
    const wrapper = mount(ShowPagination, {
      props: {
        page: 1,
        totalPages: 2,
        hasNextPage: true,
        label: 'Сторінки епізодів',
      },
    });
    const buttons = wrapper.findAll('button');

    expect(wrapper.get('nav').attributes('aria-label')).toBe('Сторінки епізодів');
    expect(wrapper.get('.pagination span').text()).toMatch(/Сторінка 1\s+з 2/);
    expect(buttons[0].attributes('disabled')).toBeDefined();
    expect(buttons[1].attributes('disabled')).toBeUndefined();

    await buttons[1].trigger('click');

    expect(wrapper.emitted('page-change')).toEqual([[2]]);
  });

  it('disables navigation when no next page is available or a request is pending', () => {
    const noNextPage = mount(ShowPagination, {
      props: { page: 3, hasNextPage: false },
    });
    expect(noNextPage.findAll('button')[0].attributes('disabled')).toBeUndefined();
    expect(noNextPage.findAll('button')[1].attributes('disabled')).toBeDefined();

    const pending = mount(ShowPagination, {
      props: { page: 2, hasNextPage: true, disabled: true },
    });
    expect(pending.findAll('button').every((button) => button.attributes('disabled') !== undefined)).toBe(true);
  });
});
