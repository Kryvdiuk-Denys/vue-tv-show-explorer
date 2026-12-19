<script setup lang="ts">
import { ref, watch } from 'vue';
import { RouterLink, useRoute } from 'vue-router';

import { useTheme } from '@/shared/lib';

const route = useRoute();
const { isDark, toggleTheme } = useTheme();
const isMenuOpen = ref(false);

const navigation = [
  { name: 'shows', label: 'Серіали' },
  { name: 'ratings', label: 'Мої оцінки' },
  { name: 'about', label: 'Про проєкт' },
] as const;

watch(
  () => route.fullPath,
  () => {
    isMenuOpen.value = false;
  },
);

function isNavigationActive(name: (typeof navigation)[number]['name']): boolean {
  if (name === 'shows') {
    return route.name === 'shows' || route.name === 'show-details';
  }

  return route.name === name;
}
</script>

<template>
  <header class="app-header">
    <div class="app-header__inner">
      <RouterLink
        class="app-header__brand"
        :to="{ name: 'shows' }"
        aria-label="TV Explorer — серіали"
      >
        <span
          class="app-header__brand-mark"
          aria-hidden="true"
        >TV</span>
        <span class="app-header__brand-copy">
          <span class="app-header__brand-name">TV Explorer</span>
          <span class="app-header__brand-caption">Знайди свою наступну історію</span>
        </span>
      </RouterLink>

      <button
        class="app-header__menu-button"
        type="button"
        aria-controls="primary-navigation"
        :aria-expanded="isMenuOpen"
        :aria-label="isMenuOpen ? 'Закрити меню' : 'Відкрити меню'"
        @click="isMenuOpen = !isMenuOpen"
      >
        <span
          class="app-header__menu-icon"
          :class="{ 'app-header__menu-icon--open': isMenuOpen }"
        >
          <span />
          <span />
          <span />
        </span>
      </button>

      <nav
        id="primary-navigation"
        class="app-header__navigation"
        :class="{ 'app-header__navigation--open': isMenuOpen }"
        aria-label="Головна навігація"
      >
        <RouterLink
          v-for="item in navigation"
          :key="item.name"
          class="app-header__link"
          :class="{ 'app-header__link--active': isNavigationActive(item.name) }"
          :to="{ name: item.name }"
          :aria-current="isNavigationActive(item.name) ? 'page' : undefined"
        >
          {{ item.label }}
        </RouterLink>
      </nav>

      <div class="app-header__actions">
        <RouterLink
          class="app-header__watchlist"
          :class="{ 'app-header__watchlist--active': route.name === 'watchlist' }"
          :to="{ name: 'watchlist' }"
          :aria-current="route.name === 'watchlist' ? 'page' : undefined"
        >
          <svg
            class="app-header__watchlist-icon"
            viewBox="0 0 24 24"
            fill="none"
            aria-hidden="true"
          >
            <path
              d="M6.75 3.75h10.5a1.5 1.5 0 0 1 1.5 1.5v15l-6.75-4.5-6.75 4.5v-15a1.5 1.5 0 0 1 1.5-1.5Z"
              stroke="currentColor"
              stroke-width="1.7"
              stroke-linejoin="round"
            />
          </svg>
          <span>Watchlist</span>
        </RouterLink>

        <button
          class="app-header__theme-button"
          type="button"
          :aria-label="isDark ? 'Увімкнути світлу тему' : 'Увімкнути темну тему'"
          :title="isDark ? 'Увімкнути світлу тему' : 'Увімкнути темну тему'"
          @click="toggleTheme"
        >
          <svg
            v-if="isDark"
            class="app-header__theme-icon"
            viewBox="0 0 24 24"
            fill="none"
            aria-hidden="true"
          >
            <circle
              cx="12"
              cy="12"
              r="4"
              stroke="currentColor"
              stroke-width="1.7"
            />
            <path
              d="M12 2.5v2m0 15v2m9.5-9.5h-2m-15 0h-2m16.22-6.72-1.42 1.42M6.7 17.3l-1.42 1.42m13.44 0-1.42-1.42M6.7 6.7 5.28 5.28"
              stroke="currentColor"
              stroke-width="1.7"
              stroke-linecap="round"
            />
          </svg>
          <svg
            v-else
            class="app-header__theme-icon"
            viewBox="0 0 24 24"
            fill="none"
            aria-hidden="true"
          >
            <path
              d="M20.2 15.1A8.5 8.5 0 0 1 8.9 3.8 8.5 8.5 0 1 0 20.2 15.1Z"
              stroke="currentColor"
              stroke-width="1.7"
              stroke-linecap="round"
              stroke-linejoin="round"
            />
          </svg>
          <span>{{ isDark ? 'Світла тема' : 'Темна тема' }}</span>
        </button>
      </div>
    </div>
  </header>
</template>

<style scoped>
.app-header {
  position: sticky;
  z-index: 20;
  top: 0;
  border-bottom: 1px solid var(--color-border);
  background: var(--color-surface);
  color: var(--color-text);
  box-shadow: 0 0.35rem 1.25rem rgb(15 23 42 / 5%);
}

.app-header__inner {
  position: relative;
  display: flex;
  align-items: center;
  gap: 1.5rem;
  width: min(76rem, calc(100% - 2rem));
  min-height: 5rem;
  margin: 0 auto;
}

.app-header__brand {
  display: inline-flex;
  flex: 0 0 auto;
  align-items: center;
  gap: 0.7rem;
  color: inherit;
  text-decoration: none;
}

.app-header__brand-mark {
  display: grid;
  width: 2.65rem;
  height: 2.65rem;
  place-items: center;
  border-radius: 0.65rem;
  background: var(--color-primary);
  color: #fff;
  font-size: 0.85rem;
  font-weight: 800;
  letter-spacing: 0.04em;
  box-shadow: none;
}

.app-header__brand-copy {
  display: grid;
  gap: 0.12rem;
}

.app-header__brand-name {
  font-size: 1rem;
  font-weight: 750;
  letter-spacing: -0.02em;
}

.app-header__brand-caption {
  color: var(--color-muted);
  font-size: 0.68rem;
}

.app-header__navigation {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.25rem;
  margin: 0 auto;
}

.app-header__link {
  padding: 0.62rem 0.8rem;
  border-radius: 0.6rem;
  color: var(--color-muted);
  font-size: 0.9rem;
  font-weight: 600;
  text-decoration: none;
  transition:
    color 150ms ease,
    background-color 150ms ease;
}

.app-header__link:hover {
  background: var(--color-page);
  color: var(--color-text);
}

.app-header__link--active {
  background: #f7ebe5;
  color: var(--color-primary);
}

.app-header__actions {
  display: flex;
  flex: 0 0 auto;
  align-items: center;
  gap: 0.55rem;
}

.app-header__watchlist,
.app-header__theme-button {
  display: inline-flex;
  min-height: 2.55rem;
  align-items: center;
  justify-content: center;
  gap: 0.45rem;
  padding: 0.55rem 0.75rem;
  border: 1px solid var(--color-border);
  border-radius: 0.65rem;
  background: var(--color-surface);
  color: var(--color-text);
  font: inherit;
  font-size: 0.85rem;
  font-weight: 650;
  text-decoration: none;
  transition:
    border-color 150ms ease,
    background-color 150ms ease,
    transform 150ms ease;
}

.app-header__watchlist:hover,
.app-header__theme-button:hover {
  border-color: var(--color-primary);
  background: var(--color-page);
}

.app-header__watchlist:active,
.app-header__theme-button:active {
  transform: translateY(1px);
}

.app-header__watchlist--active {
  border-color: var(--color-primary);
  background: #f7ebe5;
  color: var(--color-primary);
}

.app-header__watchlist-icon,
.app-header__theme-icon {
  width: 1.15rem;
  height: 1.15rem;
  flex: 0 0 auto;
}

.app-header__theme-button {
  cursor: pointer;
}

.app-header__menu-button {
  display: none;
}

.app-header__link:focus-visible,
.app-header__watchlist:focus-visible,
.app-header__theme-button:focus-visible,
.app-header__menu-button:focus-visible,
.app-header__brand:focus-visible {
  outline: 3px solid #60a5fa;
  outline-offset: 3px;
}

:global(:root[data-theme='dark']) .app-header__link--active,
:global(:root[data-theme='dark']) .app-header__watchlist--active {
  border-color: #5b332a;
  background: #382720;
  color: #f2b09a;
}

@media (max-width: 860px) {
  .app-header__inner {
    flex-wrap: wrap;
    justify-content: space-between;
    gap: 0.75rem;
    padding: 0.7rem 0;
  }

  .app-header__menu-button {
    display: grid;
    width: 2.65rem;
    height: 2.65rem;
    place-items: center;
    margin-left: auto;
    border: 1px solid var(--color-border);
    border-radius: 0.65rem;
    background: var(--color-surface);
    color: var(--color-text);
    cursor: pointer;
  }

  .app-header__menu-icon {
    display: grid;
    width: 1.1rem;
    gap: 0.22rem;
  }

  .app-header__menu-icon span {
    display: block;
    height: 2px;
    border-radius: 1px;
    background: currentColor;
    transition:
      transform 150ms ease,
      opacity 150ms ease;
  }

  .app-header__menu-icon--open span:first-child {
    transform: translateY(0.31rem) rotate(45deg);
  }

  .app-header__menu-icon--open span:nth-child(2) {
    opacity: 0;
  }

  .app-header__menu-icon--open span:last-child {
    transform: translateY(-0.31rem) rotate(-45deg);
  }

  .app-header__actions {
    order: 1;
  }

  .app-header__navigation {
    display: none;
    order: 2;
    width: 100%;
    align-items: stretch;
    flex-direction: column;
    gap: 0.2rem;
    padding: 0.55rem;
    border: 1px solid var(--color-border);
    border-radius: 0.85rem;
    background: var(--color-surface);
    box-shadow: 0 0.8rem 1.8rem rgb(15 23 42 / 10%);
  }

  .app-header__navigation--open {
    display: flex;
  }

  .app-header__link {
    padding: 0.75rem 0.85rem;
  }
}

@media (max-width: 480px) {
  .app-header__brand-caption {
    display: none;
  }

  .app-header__inner {
    width: min(100% - 1.25rem, 76rem);
  }

  .app-header__actions {
    gap: 0.4rem;
  }

  .app-header__watchlist,
  .app-header__theme-button {
    min-height: 2.45rem;
    padding: 0.5rem 0.6rem;
    font-size: 0.78rem;
  }
}

@media (prefers-reduced-motion: reduce) {
  *,
  *::before,
  *::after {
    scroll-behavior: auto !important;
    transition-duration: 0.01ms !important;
  }
}
</style>
