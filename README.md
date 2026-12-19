# TV Show Explorer

Вебзастосунок для пошуку серіалів, перегляду їхніх деталей, акторського складу й епізодів на Vue 3 + TypeScript (лабораторна робота №7 з курсу «Клієнтські вебсистеми»). Дані про серіали беруться з публічного TVmaze API; watchlist, особисті оцінки та тема зберігаються в `localStorage`.

- **Демо:** [TV Show Explorer на GitHub Pages](https://kryvdiuk-denys.github.io/vue-tv-show-explorer/shows)
- **Репозиторій:** [Kryvdiuk-Denys/vue-tv-show-explorer](https://github.com/Kryvdiuk-Denys/vue-tv-show-explorer)

## Команда

| Учасник                            | Що робив                                                     |
| ---------------------------------- | ------------------------------------------------------------ |
| Денис Кривдюк (`@Kryvdiuk-Denys`)  | Каталог, інтеграція з TVmaze API, маршрутизація, CI, UI/теми |
| Граневський Богдан (`@Shadow4018`) | Сторінка деталей, актори, епізоди та частина віджетів        |
| Учасник 3 (`@lop223`)              | Watchlist, оцінки, форми, стани та persistence               |

## Що вміє

- Каталог (до 1 000 серіалів) із пошуком (debounce 350 мс), фільтрами за жанром, статусом і мінімальним рейтингом, сортуванням за назвою або рейтингом та пагінацією (по 24 записи на сторінку). Стан каталогу зберігається в `route.query`, тож посиланням на відфільтрований список можна поділитися.
- Сторінка серіалу (`/shows/:id`): постер, опис, статус, рейтинг, акторський склад, сезони та пагінований список епізодів із нормалізованими підписами.
- Watchlist (`/watchlist`): додавання, зміна статусу й дати перегляду, редагування в модальному вікні, видалення, pending-стани й toast-сповіщення.
- Особисті оцінки (`/ratings`): оцінка від 1 до 10 та нотатка до 500 символів, валідація через VeeValidate + Zod, guard незбережених змін, редагування в модалці прямо на сторінці й пагінація.
- Світла й темна теми, адаптивна верстка, стани завантаження, помилки з кнопкою повтору та порожні стани.

## Стек

- **Фреймворк і мова:** Vue 3.5 (`<script setup lang="ts">`), TypeScript (`strict`), Vite 6
- **Навігація та стан:** Vue Router 4 (lazy routes, query sync), Pinia 3 (setup stores)
- **UI та форми:** PrimeVue 4 (тема Aura), VeeValidate + Zod, scoped CSS / BEM + змінні в `src/app/styles/main.css`
- **Якість і тести:** Vitest, ESLint, `vue-tsc --noEmit`, Husky pre-commit hook, GitHub Actions CI

## Запуск локально

Потрібні Node.js **22.22+** і npm. Змінні оточення та API-ключі не потрібні (`https://api.tvmaze.com`).

```bash
git clone https://github.com/Kryvdiuk-Denys/vue-tv-show-explorer.git
cd vue-tv-show-explorer
npm ci
npm run dev
```

## Скрипти

```bash
npm run lint          # ESLint
npm run type-check    # vue-tsc --noEmit
npm test              # Vitest
npm run build         # збірка в dist/
npm run preview       # локальний перегляд dist/
```

## Архітектура

Проєкт побудований за Feature-Sliced Design (`app`, `pages`, `widgets`, `features`, `entities`, `shared`; шар `processes` не використовується). Залежності йдуть зверху вниз, а слайси відкривають публічний API через `index.ts`.

```text
src/
├── app/        # ініціалізація застосунку, роутер, Pinia, PrimeVue, глобальні стилі
├── pages/      # shows, show-details, watchlist, ratings, not-found
├── widgets/    # header, footer, show-catalog, show-details
├── features/   # пошук, фільтри, сортування, оцінювання, керування watchlist
├── entities/   # show, cast, episode, rating, watchlist (репозиторії, мапери, store, картки)
└── shared/     # httpClient, composables, утиліти, базові UI-компоненти
```

## Як ходять дані

- **Серверні дані (TVmaze API):** запити йдуть через `shared/api/httpClient.ts` у репозиторії сутностей (`showRepository`, `castRepository`, `episodeRepository`), перетворюються DTO-маперами й підхоплюються composables (`useShowsCatalog`, `useShowDetails`, `useShowCast`, `useShowEpisodes`). Компоненти напряму `fetch` не викликають.
- **Клієнтський стан (`localStorage`):** оскільки TVmaze не має write API, watchlist (`useWatchlist`), оцінки (`useRatingStore`) і тема (`useTheme`) зберігаються локально через відповідні репозиторії та утиліти.
- **Повторні запити й UX:** для запитів є loading / error (з retry) / empty стани; мутації у watchlist мають pending-стан із блокуванням кнопок і toast-повідомленнями, а форма оцінки — inline-повідомлення та захист від випадкового виходу.

## Маршрути

| Шлях                          | Призначення                                                            |
| ----------------------------- | ---------------------------------------------------------------------- |
| `/`                           | Редирект на `/shows`                                                   |
| `/shows`                      | Каталог (`q`, `genre`, `status`, `minRating`, `sort`, `order`, `page`) |
| `/shows/:id`                  | Деталі серіалу (лише додатний числовий ID), актори, епізоди та оцінка  |
| `/watchlist`                  | Збережені серіали, статуси, дати перегляду й пагінація                 |
| `/ratings`                    | Список оцінок, сортування, редагування в модалці й пагінація           |
| `/404` та інші невідомі шляхи | Сторінка 404                                                           |

## Ключові компоненти та composables

`ShowCard`, `SearchBar`, `ShowPagination`, `SectionState`, `Modal`, `RatingCard`, `FormField`, `RatingStars` — типізовані компоненти зі слотами та подіями.

Composables інкапсулюють debounce/query sync, async-стани й retry, завантаження сутностей, збереження теми та guard незбереженої форми.

## CI та деплой

У `.github/workflows/ci.yml` на PR і push у `main` запускаються `npm ci`, ESLint, `vue-tsc --noEmit` і `npm run build`. Локально перед комітом перевірки підхоплює Husky.

Для GitHub Pages налаштовано `base` `/vue-tv-show-explorer/` у Vite та workflow деплою з `dist/`. Застосунок використовує `createWebHistory`; прямі вкладені маршрути можуть вимагати SPA fallback або переходу на `createWebHashHistory`.
