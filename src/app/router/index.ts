import { createRouter, createWebHistory } from 'vue-router';
import type { RouterHistory } from 'vue-router';

export function createAppRouter(
  history: RouterHistory = createWebHistory(import.meta.env.BASE_URL),
) {
  return createRouter({
    history,
    routes: [
      {
        path: '/',
        redirect: { name: 'shows' },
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
        beforeEnter: (to) => {
          const id = Number(to.params.id);
          return Number.isSafeInteger(id) && id > 0 ? true : { name: 'not-found', replace: true };
        },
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
        path: '/404',
        name: 'not-found',
        component: () => import('@/pages/not-found/NotFoundPage.vue'),
      },
      {
        path: '/:pathMatch(.*)*',
        redirect: { name: 'not-found' },
      },
      {
        path: '/ratings',
        name: 'ratings',
        component: () => import('@/pages/ratings/RatingsPage.vue'),
      },
    ],
    scrollBehavior(to, from, savedPosition) {
      if (savedPosition) return savedPosition;
      if (to.path === from.path) return false;
      return { top: 0 };
    },
  });
}

export const router = createAppRouter();
