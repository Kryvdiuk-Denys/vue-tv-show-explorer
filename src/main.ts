import { createPinia } from 'pinia';
import { definePreset } from '@primeuix/themes';
import Aura from '@primeuix/themes/aura';
import PrimeVue from 'primevue/config';
import { createApp } from 'vue';

import App from './App.vue';
import { router } from './app/router';
import './app/styles/main.css';

const ExplorerPreset = definePreset(Aura, {
  semantic: {
    primary: {
      50: '#fff5f0',
      100: '#ffe6d9',
      200: '#ffccb5',
      300: '#f9a889',
      400: '#ed805e',
      500: '#d7613f',
      600: '#b94a30',
      700: '#963a28',
      800: '#783226',
      900: '#642d25',
      950: '#351510',
    },
  },
});

createApp(App)
  .use(createPinia())
  .use(router)
  .use(PrimeVue, {
    theme: {
      preset: ExplorerPreset,
      options: {
        darkModeSelector: "[data-theme='dark']",
      },
    },
    inputVariant: 'outlined',
  })
  .mount('#app');
