import { computed, watch } from 'vue';
import { useLocalStorage, type LocalStorageState } from './useLocalStorage';

export type Theme = 'light' | 'dark';

const THEME_STORAGE_KEY = 'vue-tv-show-explorer:theme';

let themeState: LocalStorageState<Theme> | undefined;

const getThemeState = (): LocalStorageState<Theme> => {
  themeState ??= useLocalStorage<Theme>(THEME_STORAGE_KEY, 'light', {
    deserialize(raw) {
      const parsed: unknown = JSON.parse(raw);

      if (parsed !== 'light' && parsed !== 'dark') {
        throw new Error('Збережене значення теми некоректне.');
      }

      return parsed;
    },
  });

  return themeState;
};

export const useTheme = () => {
  const state = getThemeState();

  watch(
    state.value,
    (theme) => {
      if (typeof document !== 'undefined') {
        document.documentElement.dataset.theme = theme;
      }
    },
    { immediate: true, flush: 'sync' },
  );

  const isDark = computed(() => state.value.value === 'dark');

  const setTheme = (theme: Theme) => {
    state.value.value = theme;
  };

  const toggleTheme = () => {
    setTheme(isDark.value ? 'light' : 'dark');
  };

  return {
    theme: state.value,
    isDark,
    error: state.error,
    setTheme,
    toggleTheme,
  };
};
