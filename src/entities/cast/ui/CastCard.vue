<script setup lang="ts">
import { computed } from 'vue';

import type { CastMember } from '../model/types';

const props = defineProps<{
  member: CastMember;
}>();

const initial = computed(() => props.member.personName.trim().charAt(0).toUpperCase());

const roleLabel = computed(() => {
  if (props.member.isSelf) {
    return 'Грає самого себе';
  }

  return props.member.isVoice
    ? `${props.member.characterName} (озвучення)`
    : props.member.characterName;
});
</script>

<template>
  <article class="cast-card">
    <img
      v-if="member.personImage"
      class="cast-card__photo"
      :src="member.personImage"
      :alt="member.personName"
      width="210"
      height="295"
      loading="lazy"
    >
    <div
      v-else
      class="cast-card__photo cast-card__photo--empty"
      aria-hidden="true"
    >
      {{ initial }}
    </div>
    <div class="cast-card__body">
      <h3 class="cast-card__name">
        {{ member.personName }}
      </h3>
      <p class="cast-card__role">
        {{ roleLabel }}
      </p>
    </div>
  </article>
</template>

<style scoped>
.cast-card {
  display: flex;
  flex-direction: column;
  height: 100%;
  overflow: hidden;
  border: 1px solid var(--color-border);
  border-radius: 0.75rem;
  background: var(--color-surface);
  color: var(--color-text);
}

.cast-card__photo {
  width: 100%;
  aspect-ratio: 210 / 295;
  object-fit: cover;
  background: var(--color-surface-muted);
}

.cast-card__photo--empty {
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--color-muted);
  font-size: 2.5rem;
  font-weight: 700;
}

.cast-card__body {
  padding: 0.75rem;
}

.cast-card__name {
  margin: 0 0 0.25rem;
  font-size: 1rem;
}

.cast-card__role {
  margin: 0;
  color: var(--color-muted);
  font-size: 0.875rem;
}
</style>
