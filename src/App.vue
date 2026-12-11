<script setup lang="ts">
import { RouterLink, RouterView } from 'vue-router'
</script>

<template>
  <div class="app-shell">
    <header class="app-header">
      <RouterLink
        class="app-brand"
        to="/"
      >
        TV Show Explorer
      </RouterLink>
      <nav aria-label="Головна навігація">
        <RouterLink to="/shows">
          Серіали
        </RouterLink>
        <RouterLink to="/watchlist">
          Watchlist
        </RouterLink>
        <RouterLink to="/about">
          Про проєкт
        </RouterLink>
      </nav>
    </header>
    <main class="app-main">
      <RouterView />
    </main>
  </div>
</template>
