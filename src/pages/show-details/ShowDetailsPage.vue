<script setup lang="ts">
import { computed } from 'vue';
import { RouterLink, useRoute } from 'vue-router';

import { useShowDetails } from '@/entities/show';
import { RateShowForm } from '@/features/rate-show';
import { SectionState, type SectionStatus } from '@/shared/ui/section-state';
import { ShowCastSection, ShowDetailsHeader, ShowEpisodesSection } from '@/widgets/show-details';

const route = useRoute();

const showId = computed(() => Number(route.params.id));

const { show, isLoading, isError, isNotFound, error, retry } = useShowDetails(showId);

const status = computed<SectionStatus>(() => {
  if (isLoading.value) {
    return 'loading';
  }

  if (isNotFound.value) {
    return 'empty';
  }

  if (isError.value) {
    return 'error';
  }

  return show.value ? 'success' : 'loading';
});
</script>

<template>
  <section class="page show-details-page">
    <RouterLink
      class="show-details-page__back"
      to="/shows"
    >
      <span aria-hidden="true">←</span>
      До каталогу
    </RouterLink>
    <SectionState
      :status="status"
      loading-label="Завантажуємо серіал…"
      error-message="Не вдалося завантажити серіал."
      :detail="error?.message"
      empty-message="Серіал з таким ID не знайдено."
      @retry="retry"
    >
      <ShowDetailsHeader
        v-if="show"
        :show="show"
      />
    </SectionState>
    <div
      v-if="!isNotFound"
      class="show-details-page__sections"
    >
      <ShowCastSection :show-id="showId" />
      <ShowEpisodesSection :show-id="showId" />
      <RateShowForm
        :key="showId"
        :show-id="showId"
      />
    </div>
  </section>
</template>

<style scoped>
.show-details-page {
  display: grid;
  gap: 1.35rem;
}

.show-details-page__back {
  display: inline-flex;
  align-items: center;
  gap: 0.45rem;
  justify-self: start;
  padding: 0.5rem 0.75rem;
  border: 1px solid var(--color-border);
  border-radius: 999px;
  background: var(--color-surface);
  color: var(--color-muted);
  font-size: 0.85rem;
  font-weight: 650;
  text-decoration: none;
  transition:
    border-color 150ms ease,
    color 150ms ease,
    transform 150ms ease;
}

.show-details-page__back:hover {
  transform: translateX(-2px);
  border-color: var(--color-primary);
  color: var(--color-primary);
}

.show-details-page__back:focus-visible {
  outline: 2px solid var(--color-primary);
  outline-offset: 3px;
}

.show-details-page__sections {
  display: grid;
  gap: 1.35rem;
}

.show-details-page__sections :deep(.cast-section),
.show-details-page__sections :deep(.episodes-section) {
  margin-top: 0;
}

.show-details-page__sections :deep(.rate-form) {
  margin-top: 0;
  padding: clamp(1.1rem, 3vw, 1.6rem);
  border: 1px solid var(--color-border);
  border-radius: 1rem;
  background: var(--color-surface);
}

.show-details-page__sections :deep(.rate-form__title) {
  font-family: var(--font-display);
  font-size: clamp(1.35rem, 3vw, 1.75rem);
  letter-spacing: -0.025em;
}

@media (prefers-reduced-motion: reduce) {
  .show-details-page__back {
    transition: none;
  }
}
</style>
