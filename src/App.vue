<script setup lang="ts">
import { RouterView } from 'vue-router';

import { AppHeader } from './widgets/header';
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
    <ToastHost />
  </div>
</template>
