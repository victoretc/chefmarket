# Схема карточки блюда

Карточка блюда на странице меню (`/5dinners-original`) содержит 15 полей плюс два поля состояния. Схема и валидация — Zod-схемы в `tests/data/menu.schema.ts` (типы выводятся из них через `z.infer`), снимок данных — `tests/data/menu-weeks.ts`.

## Поля

| Поле | Тип | Обязательное | Пример | Допустимые значения |
|------|-----|--------------|--------|---------------------|
| `title` | string | да | `Томлёные куриные бёдрышки со стручковой фасолью...` | непустая строка |
| `url` | string | да | `/5dinners-original/constructed/tomlenye-kurinye-bedryshki...` | `/5dinners-original/constructed/<slug>` |
| `image` | string | да | `https://<cdn>/dish__694x391.jpeg` | абсолютный URL с расширением `jpeg/jpg/png/webp` |
| `cuisine` | string | да | `Италия`, `Паназия`, `Россия` | непустая строка |
| `tags` | string[] | да | `["Без духовки", "До 20 минут"]` | может быть пустым |
| `cookingDay` | string | да | `Готовить на 1 - 5 день` | `Готовить на N день` или `Готовить на 1 - N день` |
| `spicy` | boolean | да | `true` | иконка острого |
| `isNew` | boolean | да | `true` | метка `label-new` — «Впервые в меню!» |
| `top100` | string \| null | да | `844 клиента поставили этому блюду максимальную оценку` | метка `label-top100`, null если нет |
| `premium` | string \| null | да | `ПРЕМИУМ`, `ДАЙМОНД` | null если блюдо обычное |
| `premiumSurcharge` | string \| null | да | `+99 ₽ за порцию` | null если блюдо обычное |
| `difficulty` | string | да | `Легко` | `Легко`, `Непросто`, `Сложно` |
| `cookingTime` | string | да | `20 мин` | `N мин` |
| `weight` | string | да | `960 г` | `N г` |
| `portions` | string | да | `2 порции` | `N порция/порции/порций` |

## Источники в DOM

| Поле | Селектор |
|------|----------|
| `title` | `.dish-preview .dish__title` |
| `url` | `.dish-info__title a[href]` |
| `image` | `a.img-wrapper img[src]` |
| `cuisine`, `tags` | `.dish-tags-content span` (первый — кухня, остальные — признаки) |
| `cookingDay` | `.cooking-day__text` |
| `spicy` | `.cooking-day__spicy .spicy_icon` |
| `isNew` | `.label-new` |
| `top100` | `.label-top100[title]` |
| `premium`, `premiumSurcharge` | `.dish-info__premium--top`, `.dish-info__premium--bot` |
| `difficulty`, `cookingTime`, `weight`, `portions` | `.stat .text` (строго в этом порядке) |

## Недели

Неделя доставки описывается полями `key` (`past` / `current` / `future`), `ariaLabel` (`1 / 3`), `title` (`Меню на 9 - 15 декабря`), `note` (условия доставки) и `dishes`. Неделя переключается стрелками в `.slider-section-menu`, при переключении меняется состав блюд и цена.

## Состояния блюда

В снимок попадают служебные поля `selected` и `selectedPortions` — состояние карточки на момент съёмки. Схема их проверяет, но тесты на странице их не сравнивают.

- в составе: класс `.selected` на карточке, счётчик `.dish-selected` с порциями;
- не в составе и есть место: кнопка `[data-cy="button-select-dish"]` («в корзину»);
- не в составе, состав полный: иконка `[data-cy="button-try-add"]` с `.icon-disabled`.

## Обновление данных

```bash
node scripts/extract-menu.js
```

Скрипт открывает меню в браузере с локалью `ru-RU`, переключает три недели, снимает карточки и перезаписывает `tests/data/menu-weeks.ts`. Позже эти данные будет отдавать API, и снимок заменится ответом бэкенда.
