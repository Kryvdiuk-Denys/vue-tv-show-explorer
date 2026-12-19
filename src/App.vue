<script setup lang="ts">
import { RouterView } from 'vue-router';

import { AppHeader } from './widgets/header';
import { AppFooter } from './widgets/footer';
import { useTheme } from './shared/lib';
import { ToastHost } from './shared/ui';

useTheme();
</script>

<template>
  <div class="app-shell">
    <AppHeader />
    <main class="app-main">
      <RouterView />
    </main>
    <AppFooter />
    <ToastHost />
  </div>
</template>
