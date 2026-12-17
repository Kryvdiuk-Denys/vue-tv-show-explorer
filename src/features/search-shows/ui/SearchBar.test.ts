// @vitest-environment jsdom

import { mount } from '@vue/test-utils';
import { describe, expect, it } from 'vitest';

import SearchBar from './SearchBar.vue';

describe('SearchBar', () => {
  it('shows the current value and emits model updates', async () => {
    const wrapper = mount(SearchBar, { props: { modelValue: 'Initial' } });

    expect((wrapper.get('input').element as HTMLInputElement).value).toBe('Initial');

    await wrapper.get('input').setValue('New query');

    expect(wrapper.emitted('update:modelValue')).toEqual([['New query']]);
  });
});
