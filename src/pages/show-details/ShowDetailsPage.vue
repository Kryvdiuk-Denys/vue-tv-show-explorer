<script setup lang="ts">
import { computed } from 'vue';
import { useRoute } from 'vue-router';

import { ShowCastSection, ShowEpisodesSection } from '@/widgets/show-details';

const route = useRoute();

const showId = computed(() => Number(route.params.id));
</script>

<template>
  <section class="page">
    <h1>Деталі серіалу</h1>
    <p>Серіал з ID {{ route.params.id }} буде завантажено з TVmaze API.</p>
    <ShowCastSection :show-id="showId" />
    <ShowEpisodesSection :show-id="showId" />
  </section>
</template>
