<script setup lang="ts">
import { RouterLink } from 'vue-router';

const currentYear = new Date().getFullYear();
</script>

<template>
  <footer class="app-footer">
    <div class="app-footer__inner">
      <div class="app-footer__brand-block">
        <RouterLink
          class="app-footer__brand"
          :to="{ name: 'shows' }"
          aria-label="TV Explorer — до каталогу серіалів"
        >
          <span
            class="app-footer__brand-mark"
            aria-hidden="true"
          >TV</span>
          <span class="app-footer__brand-name">TV Explorer</span>
        </RouterLink>
        <p>Хороші історії завжди знайдуться.</p>
      </div>

      <nav
        class="app-footer__navigation"
        aria-label="Навігація у футері"
      >
        <span class="app-footer__label">Навігація</span>
        <RouterLink :to="{ name: 'shows' }">
          Серіали
        </RouterLink>
        <RouterLink :to="{ name: 'watchlist' }">
          Watchlist
        </RouterLink>
        <RouterLink :to="{ name: 'ratings' }">
          Мої оцінки
        </RouterLink>
      </nav>

      <div class="app-footer__source">
        <span class="app-footer__label">Каталог даних</span>
        <p>Інформація про серіали надається TVmaze.</p>
        <a
          href="https://www.tvmaze.com/"
          target="_blank"
          rel="noopener noreferrer"
        >
          TVmaze <span aria-hidden="true">↗</span>
        </a>
      </div>
    </div>

    <div class="app-footer__bottom">
      <span>© {{ currentYear }} TV Explorer</span>
      <span>Створено для вечорів із хорошими серіалами.</span>
    </div>
  </footer>
</template>

<style scoped>
.app-footer {
  position: relative;
  padding: 2.8rem max(1.25rem, calc((100% - 78rem) / 2)) 1.1rem;
  border-top: 1px solid var(--color-border);
  background: var(--color-surface);
  color: var(--color-text);
}

.app-footer::before {
  position: absolute;
  top: -1px;
  left: max(1.25rem, calc((100% - 78rem) / 2));
  width: min(8rem, 24vw);
  height: 2px;
  background: var(--color-primary);
  content: '';
}

.app-footer__inner {
  display: grid;
  grid-template-columns: minmax(14rem, 1.4fr) minmax(10rem, 0.8fr) minmax(14rem, 1fr);
  gap: 2rem;
  width: min(100%, 78rem);
  margin: 0 auto;
  padding-bottom: 2.3rem;
}

.app-footer__brand {
  display: inline-flex;
  align-items: center;
  gap: 0.65rem;
  color: inherit;
  text-decoration: none;
}

.app-footer__brand-mark {
  display: grid;
  width: 2.45rem;
  height: 2.45rem;
  place-items: center;
  border-radius: 0.65rem;
  background: var(--color-primary);
  color: var(--color-on-primary);
  font-size: 0.8rem;
  font-weight: 800;
  letter-spacing: 0.04em;
}

.app-footer__brand-name {
  font-size: 1rem;
  font-weight: 800;
  letter-spacing: -0.02em;
}

.app-footer__brand-block p,
.app-footer__source p {
  margin: 0.75rem 0 0;
  color: var(--color-muted);
  font-size: 0.9rem;
  line-height: 1.6;
}

.app-footer__navigation,
.app-footer__source {
  display: grid;
  align-content: start;
  justify-items: start;
  gap: 0.55rem;
}

.app-footer__label {
  margin-bottom: 0.2rem;
  color: var(--color-muted);
  font-size: 0.68rem;
  font-weight: 800;
  letter-spacing: 0.12em;
  text-transform: uppercase;
}

.app-footer__navigation a,
.app-footer__source a {
  color: var(--color-text);
  font-size: 0.9rem;
  text-decoration: none;
  transition: color 150ms ease;
}

.app-footer__navigation a:hover,
.app-footer__source a:hover {
  color: var(--color-primary);
}

.app-footer__source p {
  margin: 0;
}

.app-footer__source a {
  color: var(--color-primary);
  font-weight: 700;
}

.app-footer__bottom {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  gap: 0.5rem 1rem;
  width: min(100%, 78rem);
  margin: 0 auto;
  padding-top: 1rem;
  border-top: 1px solid var(--color-border);
  color: var(--color-muted);
  font-size: 0.78rem;
}

.app-footer a:focus-visible {
  outline: 2px solid var(--color-primary);
  outline-offset: 3px;
  border-radius: 0.2rem;
}

@media (max-width: 700px) {
  .app-footer {
    padding-top: 2.2rem;
  }

  .app-footer__inner {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 1.75rem 1.25rem;
  }

  .app-footer__brand-block {
    grid-column: 1 / -1;
  }
}

@media (max-width: 420px) {
  .app-footer__inner {
    grid-template-columns: 1fr;
  }

  .app-footer__brand-block {
    grid-column: auto;
  }
}
</style>
