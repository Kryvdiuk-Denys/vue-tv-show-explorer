// @vitest-environment jsdom

import { flushPromises, mount, type VueWrapper } from '@vue/test-utils';
import { createPinia, setActivePinia } from 'pinia';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createMemoryHistory, createRouter } from 'vue-router';

import RateShowModal from './RateShowModal.vue';

vi.mock('@/entities/rating/api/ratingRepository', () => ({
  ratingRepository: {
    getAll: async () => [],
    save: async (input: { showId: number; score: number; comment: string }) => ({
      ...input,
      createdAt: '2026-12-18T10:00:00.000Z',
      updatedAt: '2026-12-18T10:00:00.000Z',
    }),
    remove: async () => undefined,
  },
}));

vi.mock('@/shared/lib/use-unsaved-changes-guard', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@/shared/lib/use-unsaved-changes-guard')>()),
  useUnsavedChangesGuard: vi.fn(),
}));

const router = createRouter({
  history: createMemoryHistory(),
  routes: [{ path: '/shows/:id', name: 'show-details', component: { template: '<div />' } }],
});

let wrapper: VueWrapper;

function mountModal(): VueWrapper {
  wrapper = mount(RateShowModal, {
    attachTo: document.body,
    props: { modelValue: true, showId: 5, showTitle: 'Сімпсони' },
    global: { plugins: [createPinia(), router] },
  });

  return wrapper;
}

function textarea(): HTMLTextAreaElement {
  const element = document.body.querySelector('textarea');

  if (!element) {
    throw new Error('textarea not found');
  }

  return element;
}

async function type(value: string): Promise<void> {
  const element = textarea();

  element.value = value;
  element.dispatchEvent(new Event('input', { bubbles: true }));
  await flushPromises();
}

function closeButton(): HTMLButtonElement {
  const element = document.body.querySelector<HTMLButtonElement>('.modal__close');

  if (!element) {
    throw new Error('close button not found');
  }

  return element;
}

describe('RateShowModal', () => {
  beforeEach(() => {
    setActivePinia(createPinia());
  });

  afterEach(() => {
    wrapper.unmount();
    vi.restoreAllMocks();
  });

  it('shows the show title, the form and a link to the show page', async () => {
    mountModal();
    await flushPromises();

    expect(document.body.querySelector('[role="dialog"]')?.textContent).toContain(
      'Рецензія: Сімпсони',
    );
    expect(textarea()).toBeTruthy();
    expect(document.body.querySelector('a[href="/shows/5"]')?.textContent).toContain(
      'Сторінка серіалу',
    );
  });

  it('hides the own heading and the ratings link of the embedded form', async () => {
    mountModal();
    await flushPromises();

    expect(document.body.querySelector('#rate-form-title')).toBeNull();
    expect(document.body.querySelector('a[href="/ratings"]')).toBeNull();
  });

  it('closes without a question when nothing was changed', async () => {
    const confirm = vi.spyOn(window, 'confirm');
    mountModal();
    await flushPromises();

    closeButton().click();
    await flushPromises();

    expect(confirm).not.toHaveBeenCalled();
    expect(wrapper.emitted('update:modelValue')).toEqual([[false]]);
  });

  it('keeps the dialog open when the user does not confirm closing with unsaved changes', async () => {
    const confirm = vi.spyOn(window, 'confirm').mockReturnValue(false);
    mountModal();
    await flushPromises();
    await type('Незбережений текст');

    closeButton().click();
    await flushPromises();

    expect(confirm).toHaveBeenCalledOnce();
    expect(wrapper.emitted('update:modelValue')).toBeUndefined();
  });

  it('closes when the user confirms discarding unsaved changes', async () => {
    vi.spyOn(window, 'confirm').mockReturnValue(true);
    mountModal();
    await flushPromises();
    await type('Незбережений текст');

    closeButton().click();
    await flushPromises();

    expect(wrapper.emitted('update:modelValue')).toEqual([[false]]);
  });
});
