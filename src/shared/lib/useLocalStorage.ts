import { getCurrentScope, onScopeDispose, ref, watch, type Ref } from 'vue';

export interface LocalStorageOptions<T> {
  deserialize?: (value: string) => T;
  serialize?: (value: T) => string;
}

export interface LocalStorageState<T> {
  value: Ref<T>;
  error: Ref<string | null>;
  clear: () => void;
}

const getErrorMessage = (error: unknown): string => {
  return error instanceof Error ? error.message : 'Помилка доступу до localStorage.';
};

export const useLocalStorage = <T>(
  key: string,
  initialValue: T,
  options: LocalStorageOptions<T> = {},
): LocalStorageState<T> => {
  if (!key.trim()) {
    throw new Error('Ключ localStorage не може бути порожнім.');
  }

  const value = ref(initialValue) as Ref<T>;
  const error = ref<string | null>(null);
  const deserialize = options.deserialize ?? ((raw: string) => JSON.parse(raw) as T);
  const serialize = options.serialize ?? ((item: T) => JSON.stringify(item));
  let pausePersistence = false;

  if (typeof window !== 'undefined') {
    try {
      const storedValue = window.localStorage.getItem(key);

      if (storedValue !== null) {
        value.value = deserialize(storedValue);
      }
    } catch (cause) {
      error.value = getErrorMessage(cause);
    }
  }

  const stopWatching = watch(
    value,
    (nextValue) => {
      if (pausePersistence || typeof window === 'undefined') return;

      try {
        window.localStorage.setItem(key, serialize(nextValue));
        error.value = null;
      } catch (cause) {
        error.value = getErrorMessage(cause);
      }
    },
    { deep: true, flush: 'sync' },
  );

  const handleStorage = (event: StorageEvent) => {
    if (event.key !== key && event.key !== null) return;

    pausePersistence = true;

    try {
      value.value = event.newValue === null ? initialValue : deserialize(event.newValue);
      error.value = null;
    } catch (cause) {
      error.value = getErrorMessage(cause);
    } finally {
      pausePersistence = false;
    }
  };

  if (typeof window !== 'undefined') {
    window.addEventListener('storage', handleStorage);
  }

  const clear = () => {
    if (typeof window === 'undefined') return;

    try {
      window.localStorage.removeItem(key);
      pausePersistence = true;
      value.value = initialValue;
      error.value = null;
    } catch (cause) {
      error.value = getErrorMessage(cause);
    } finally {
      pausePersistence = false;
    }
  };

  if (getCurrentScope()) {
    onScopeDispose(() => {
      stopWatching();
      if (typeof window !== 'undefined') {
        window.removeEventListener('storage', handleStorage);
      }
    });
  }

  return { value, error, clear };
};
