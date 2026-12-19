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
    <div class="cast-card__avatar">
      <img
        v-if="member.personImage"
        class="cast-card__photo"
        :src="member.personImage"
        :alt="member.personName"
        width="128"
        height="128"
        loading="lazy"
      >
      <div
        v-else
        class="cast-card__photo cast-card__photo--empty"
        aria-hidden="true"
      >
        {{ initial }}
      </div>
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
  display: grid;
  justify-items: center;
  align-content: start;
  gap: 0.75rem;
  height: 100%;
  padding: 1.15rem 0.85rem;
  border: 1px solid var(--color-border);
  border-radius: 1rem;
  background: linear-gradient(155deg, var(--color-surface-muted), var(--color-surface) 52%);
  color: var(--color-text);
  text-align: center;
  transition:
    transform 160ms ease,
    border-color 160ms ease,
    box-shadow 160ms ease;
}

.cast-card:hover {
  transform: translateY(-2px);
  border-color: var(--color-primary);
  box-shadow: 0 0.65rem 1.4rem rgb(24 31 39 / 8%);
}

.cast-card__avatar {
  width: 7rem;
  height: 7rem;
  padding: 0.2rem;
  border: 1px solid var(--color-border);
  border-radius: 50%;
  background: var(--color-surface);
}

.cast-card__photo {
  display: grid;
  width: 100%;
  height: 100%;
  place-items: center;
  border-radius: 50%;
  object-fit: cover;
  background: var(--color-surface-muted);
}

.cast-card__photo--empty {
  color: var(--color-muted);
  font-family: var(--font-display);
  font-size: 2.4rem;
  font-weight: 700;
}

.cast-card__body {
  width: 100%;
}

.cast-card__name {
  display: -webkit-box;
  min-height: 2.6em;
  margin: 0;
  overflow: hidden;
  font-size: 0.95rem;
  line-clamp: 2;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;
}

.cast-card__role {
  display: -webkit-box;
  min-height: 2.4em;
  margin: 0.3rem 0 0;
  overflow: hidden;
  color: var(--color-muted);
  font-size: 0.8rem;
  line-height: 1.45;
  line-clamp: 2;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;
}

@media (prefers-reduced-motion: reduce) {
  .cast-card {
    transition: none;
  }
}
</style>
