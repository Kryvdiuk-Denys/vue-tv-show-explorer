import { onBeforeUnmount, onMounted, toValue, type MaybeRefOrGetter } from 'vue';
import { onBeforeRouteLeave, onBeforeRouteUpdate } from 'vue-router';

export const UNSAVED_CHANGES_MESSAGE = 'Є незбережені зміни. Покинути сторінку без збереження?';

export type ConfirmLeave = (message: string) => boolean | Promise<boolean>;

export interface UnsavedChangesGuardOptions {
  message?: string;
  confirm?: ConfirmLeave;
}

export function createUnsavedChangesGuard(
  isDirty: () => boolean,
  confirm: ConfirmLeave,
  message: string,
): () => Promise<boolean> {
  return async () => {
    if (!isDirty()) {
      return true;
    }

    return Boolean(await confirm(message));
  };
}

export function useUnsavedChangesGuard(
  isDirty: MaybeRefOrGetter<boolean>,
  options: UnsavedChangesGuardOptions = {},
): void {
  const message = options.message ?? UNSAVED_CHANGES_MESSAGE;
  const confirm = options.confirm ?? ((text: string) => window.confirm(text));
  const guard = createUnsavedChangesGuard(() => toValue(isDirty), confirm, message);

  onBeforeRouteLeave(guard);
  onBeforeRouteUpdate(guard);

  function handleBeforeUnload(event: BeforeUnloadEvent): void {
    if (!toValue(isDirty)) {
      return;
    }

    event.preventDefault();
    event.returnValue = '';
  }

  onMounted(() => window.addEventListener('beforeunload', handleBeforeUnload));
  onBeforeUnmount(() => window.removeEventListener('beforeunload', handleBeforeUnload));
}
