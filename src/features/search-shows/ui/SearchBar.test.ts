import { mount } from '@vue/test-utils';
import PrimeVue from 'primevue/config';
import { describe, expect, it } from 'vitest';

import SearchBar from './SearchBar.vue';

describe('SearchBar', () => {
  it('shows the current value and emits model updates', async () => {
    const wrapper = mount(SearchBar, {
      props: { modelValue: 'Initial' },
      global: { plugins: [PrimeVue] },
    });

    expect((wrapper.get('input').element as HTMLInputElement).value).toBe('Initial');

    await wrapper.get('input').setValue('New query');

    expect(wrapper.emitted('update:modelValue')).toEqual([['New query']]);
  });
});
