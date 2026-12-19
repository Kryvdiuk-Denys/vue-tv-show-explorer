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
  <section class="page">
    <p>
      <RouterLink to="/shows">
        ← До списку серіалів
      </RouterLink>
    </p>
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
    <template v-if="!isNotFound">
      <ShowCastSection :show-id="showId" />
      <ShowEpisodesSection :show-id="showId" />
      <RateShowForm
        :key="showId"
        :show-id="showId"
      />
    </template>
  </section>
</template>
