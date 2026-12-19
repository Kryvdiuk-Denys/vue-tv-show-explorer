import { describe, expect, it, vi } from 'vitest';

import { createUnsavedChangesGuard } from './useUnsavedChangesGuard';

describe('createUnsavedChangesGuard', () => {
  it('allows navigation without asking when nothing changed', async () => {
    const confirm = vi.fn(() => false);
    const guard = createUnsavedChangesGuard(() => false, confirm, 'message');

    expect(await guard()).toBe(true);
    expect(confirm).not.toHaveBeenCalled();
  });

  it('asks for confirmation when the form is dirty', async () => {
    const confirm = vi.fn(() => true);
    const guard = createUnsavedChangesGuard(() => true, confirm, 'Покинути?');

    expect(await guard()).toBe(true);
    expect(confirm).toHaveBeenCalledWith('Покинути?');
  });

  it('cancels navigation when the user declines', async () => {
    const guard = createUnsavedChangesGuard(
      () => true,
      async () => false,
      'message',
    );

    expect(await guard()).toBe(false);
  });

  it('reads the dirty flag at navigation time', async () => {
    let dirty = false;
    const guard = createUnsavedChangesGuard(
      () => dirty,
      () => false,
      'message',
    );

    expect(await guard()).toBe(true);

    dirty = true;

    expect(await guard()).toBe(false);
  });
});
