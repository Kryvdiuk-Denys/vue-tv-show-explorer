<script setup lang="ts">
import { useRoute } from 'vue-router';

const route = useRoute();
</script>

<template>
  <section class="page">
    <h1>Деталі серіалу</h1>
    <p>Серіал з ID {{ route.params.id }} буде завантажено з TVmaze API.</p>
  </section>
</template>
