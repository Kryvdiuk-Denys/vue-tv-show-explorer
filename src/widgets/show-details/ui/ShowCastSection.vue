<script setup lang="ts">
import { computed, ref, watch } from 'vue';

import { CastCard, useShowCast } from '@/entities/cast';
import { SectionState, type SectionStatus } from '@/shared/ui/section-state';

const INITIAL_VISIBLE = 12;

const props = defineProps<{
  showId: number;
}>();

const { cast, isLoading, isError, isEmpty, error, retry } = useShowCast(() => props.showId);

const showAll = ref(false);

const visibleCast = computed(() =>
  showAll.value ? cast.value : cast.value.slice(0, INITIAL_VISIBLE),
);
const hiddenCount = computed(() => Math.max(0, cast.value.length - INITIAL_VISIBLE));

const status = computed<SectionStatus>(() => {
  if (isLoading.value) {
    return 'loading';
  }

  if (isError.value) {
    return 'error';
  }

  return isEmpty.value ? 'empty' : 'success';
});

watch(
  () => props.showId,
  () => {
    showAll.value = false;
  },
);
</script>

<template>
  <section
    class="cast-section"
    aria-labelledby="cast-section-title"
  >
    <h2
      id="cast-section-title"
      class="cast-section__title"
    >
      Акторський склад
    </h2>
    <SectionState
      :status="status"
      loading-label="Завантажуємо акторський склад…"
      error-message="Не вдалося завантажити акторський склад."
      :detail="error?.message"
      empty-message="Для цього серіалу TVmaze не має даних про акторів."
      @retry="retry"
    >
      <ul class="cast-section__list">
        <li
          v-for="member in visibleCast"
          :key="`${member.personId}-${member.characterId}`"
        >
          <CastCard :member="member" />
        </li>
      </ul>
      <button
        v-if="hiddenCount > 0"
        class="cast-section__toggle"
        type="button"
        :aria-expanded="showAll"
        @click="showAll = !showAll"
      >
        {{ showAll ? 'Показати менше' : `Показати всіх (ще ${hiddenCount})` }}
      </button>
    </SectionState>
  </section>
</template>

<style scoped>
.cast-section {
  margin-top: 2rem;
  color: var(--color-text);
}

.cast-section__title {
  display: flex;
  align-items: center;
  gap: 0.7rem;
  margin: 0 0 1rem;
  font-family: var(--font-display);
  font-size: clamp(1.35rem, 3vw, 1.75rem);
  letter-spacing: -0.025em;
}

.cast-section__title::before {
  width: 0.25rem;
  height: 1.4em;
  border-radius: 999px;
  background: var(--color-primary);
  content: '';
}

.cast-section__list {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(9rem, 1fr));
  gap: 0.85rem;
  margin: 0;
  padding: 0;
  list-style: none;
}

.cast-section__toggle {
  margin-top: 1rem;
  padding: 0.5rem 1rem;
  border: 1px solid var(--color-border);
  border-radius: 0.5rem;
  color: var(--color-text);
  background: var(--color-surface);
  font: inherit;
  cursor: pointer;
}

.cast-section__toggle:hover {
  background: var(--color-surface-muted);
}

.cast-section__toggle:focus-visible {
  outline: 2px solid var(--color-primary);
  outline-offset: 2px;
}
</style>
