import { createRouter, createWebHistory } from 'vue-router';

export const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      name: 'home',
      component: () => import('@/pages/home/HomePage.vue'),
    },
    {
      path: '/shows',
      name: 'shows',
      component: () => import('@/pages/shows/ShowsPage.vue'),
    },
    {
      path: '/shows/:id(\\d+)',
      name: 'show-details',
      component: () => import('@/pages/show-details/ShowDetailsPage.vue'),
    },
    {
      path: '/watchlist',
      name: 'watchlist',
      component: () => import('@/pages/watchlist/WatchlistPage.vue'),
    },
    {
      path: '/about',
      name: 'about',
      component: () => import('@/pages/about/AboutPage.vue'),
    },
    {
      path: '/:pathMatch(.*)*',
      name: 'not-found',
      component: () => import('@/pages/not-found/NotFoundPage.vue'),
    },
  ],
  scrollBehavior: () => ({ top: 0 }),
});
