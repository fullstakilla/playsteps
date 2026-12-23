# PlaySteps

[English](README.md) · **Русский** · [npm](https://www.npmjs.com/package/playsteps) · [MIT](LICENSE)

[Сайт](https://fullstakilla.github.io/playsteps/ru/) · [Документация](https://fullstakilla.github.io/playsteps/ru/docs/) · [Playground](https://fullstakilla.github.io/playsteps/ru/playground/)

[Интерактивное демо](apps/playground/prototype/README.md) · Четыре сценария и четыре отдельных компонента. После установки зависимостей запустите `pnpm gallery`, чтобы собрать автономный HTML-файл.

Собирайте онбординги в формате историй с помощью `Stories`. В версии 0.2.0 доступны адаптивное окно, полоски прогресса, жесты и таймеры. Внутри истории работают все четыре механики. Используйте их отдельно или объединяйте в `Flow`. Все компоненты, хуки и типы импортируются из корня пакета `playsteps`.

[Установка и API](docs/api.ru.md) · [Изменения](packages/react/CHANGELOG.md) · [Подготовка выпуска](CONTRIBUTING.ru.md#выпуск)

## Установка в приложение

```sh
npm install playsteps
```

Поддерживаются React и React DOM 18.3.x и 19.x. Пакет использует ESM и включает типы TypeScript. У Stories есть базовые стили, которые можно отключить через `unstyled`.

| Компонент                                     | Возможности                                                         |
| --------------------------------------------- | ------------------------------------------------------------------- |
| [Stories](docs/api.ru.md#stories)             | Провести онбординг или показать персональные итоги в модальном окне |
| [ScratchReveal](docs/api.ru.md#scratchreveal) | Стереть слой пальцем, мышью или открыть содержимое кнопкой          |
| [Guess](docs/api.ru.md#guess)                 | Угадать число или сравнить произвольные значения                    |
| [CardDeck](docs/api.ru.md#carddeck)           | Листать и переворачивать карточки                                   |
| [DrillDown](docs/api.ru.md#drilldown)         | Раскрыть детали и вернуть фокус на кнопку                           |
| [Flow](docs/api.ru.md#flow)                   | Объединить шаги, добавить ветвление, историю и таймеры              |

Ответы и скрытое содержимое уже доступны в браузере. Если выдача награды зависит от результата, проверьте его на сервере.

## Запуск из исходников

Используйте Node.js 26 и pnpm 10.34.10. Версии зафиксированы в `.nvmrc` и `package.json`.

```sh
pnpm install --frozen-lockfile
pnpm build
pnpm dev
```

Три [примера Stories](packages/examples/src/stories/index.tsx) открываются по адресу `/ru/stories/` после запуска `pnpm web`. Документация с примерами и настройкой оформления доступна на `/ru/docs/stories/`.

Сайт на Astro находится в `apps/web`. Для запуска нужны Node.js 22.23.4+ и pnpm. После установки зависимостей запустите `pnpm web` и откройте `/ru/`. Английская версия доступна по адресу `/`, быстрый старт — на `/ru/docs/`, а конструктор Stories — на `/ru/playground/`. В нём можно изменить шаблон, пройти историю и экспортировать файлы для React. Черновики хранятся в этом браузере, по одному для каждого языка. Галерея примеров доступна на `/playground/gallery/`. Команда `pnpm build:web` собирает статический сайт в `apps/web/dist`.

Кнопка **«Поделиться»** создаёт ссылку на отдельный плеер `/ru/play/`. Часть ссылки после `#` содержит сжатую историю, включая ответы и награды. Они доступны всем, у кого есть ссылка. После правок создайте новую ссылку. Для просмотра с другого устройства откройте Playground по доступному получателям адресу. Ссылка на localhost работает только на этом устройстве.

### GitHub Pages

Команда `pnpm check:pages` собирает сайт для `https://fullstakilla.github.io/playsteps/` и проверяет навигацию и открытие историй по ссылке в Chromium. Перед первой проверкой установите браузер командой `pnpm exec playwright install chromium`. Для другого домена или пути задайте полный адрес в `SITE_URL`.

При первой настройке выберите **GitHub Actions** в **Settings → Pages**. Для публикации откройте **Actions → Deploy PlaySteps to GitHub Pages → Run workflow** и выберите `main`. GitHub Actions получит адрес из настроек Pages, проверит сборку и опубликует только `apps/web/dist`. Для выпуска пакета в npm есть отдельный процесс.

### Другие демо

Команда `pnpm dev` поднимает Vite Playground. В нём можно пройти весь сценарий похода или переключиться на одну из четырёх механик. Для Storybook выполните `pnpm docs`. Для пересборки библиотеки во время разработки в отдельном терминале выполните `pnpm --filter playsteps exec tsdown --watch`.

| Команда                        | Что получится                                                                 |
| ------------------------------ | ----------------------------------------------------------------------------- |
| `pnpm build`                   | ESM и типы в `packages/react/dist`                                            |
| `pnpm gallery`                 | Восемь примеров в одном HTML и сайт в `apps/playground/dist/gallery/`         |
| `pnpm demo`                    | Автономный `apps/playground/dist/playground.html` для открытия с диска        |
| `pnpm build:apps`              | Статические версии Playground и Storybook после сборки библиотеки             |
| `pnpm lint`                    | Линтинг Biome                                                                 |
| `pnpm format`                  | Форматирование Prettier                                                       |
| `pnpm check`                   | Сборка, типы, линтинг, форматирование, тесты, проверка пакета и веса          |
| `pnpm --filter playsteps pack` | Локальный архив npm для установки в другое приложение                         |
| `pnpm release:check`           | Все проверки, сборка Storybook, архив и пробная публикация без загрузки в npm |

## Пример

```tsx
import { Flow, Guess } from 'playsteps'

export function Quiz() {
  return (
    <Flow.Root>
      <Flow.Step id="question">
        {(flow) => (
          <Guess.Root<number> initialValue={20} answer={42}>
            {(g) =>
              g.result ? (
                <button type="button" onClick={flow.next}>
                  {g.result.correct ? 'Верно!' : 'Ответ — 42'} Далее
                </button>
              ) : (
                <>
                  <label>
                    Расстояние, км
                    <input
                      type="range"
                      value={g.value}
                      onChange={(e) => g.setValue(e.currentTarget.valueAsNumber)}
                    />
                  </label>
                  <button type="button" onClick={g.submit}>
                    Проверить
                  </button>
                </>
              )
            }
          </Guess.Root>
        )}
      </Flow.Step>
      <Flow.Step id="end">
        {(flow) => (
          <button type="button" onClick={flow.restart}>
            Ещё раз
          </button>
        )}
      </Flow.Step>
    </Flow.Root>
  )
}
```

[Рецепты с четырьмя механиками](apps/storybook/recipes.tsx) показывают один и тот же `TravelRound` отдельно и внутри `Flow`. [Руководство по API](docs/api.ru.md) описывает состояние и поведение. [Исходники типов](packages/react/src/types.ts) содержат точные типы параметров и событий.

## Проверка

```sh
pnpm exec playwright install chromium firefox webkit
pnpm check
```

При наличии установленного Chrome можно выполнить `SYSTEM_CHROME=1 pnpm check`, чтобы использовать его для Vitest Browser Mode и Chromium-проекта Playwright. Firefox и WebKit в этом случае по-прежнему нужны.

Vitest работает с исходниками через публичный индекс. Примеры, проверки типов и Playwright используют собранный пакет. Браузерные проверки сравнивают цвет контрольного пикселя до и после стирания, проверяют сенсорный ввод, клавиатуру, переходы и запускают axe на начальном экране. Размеры клиентской сборки измеряются через esbuild с исключёнными React и React DOM. Тест отдельного импорта проверяет отсутствие реализации остальных механик.

## Структура

- [packages/react](packages/react) — библиотека, сборка tsdown, декларации TypeScript.
- [apps/playground](apps/playground) — самостоятельное приложение с иллюстрациями и CSS.
- [apps/storybook](apps/storybook) — примеры, описание и интерактивные параметры.
- [tests](tests) — Vitest, SSR, Playwright и axe.
- [scripts](scripts) — проверка импортов, размера и экспорт автономной страницы.
- [CONTRIBUTING.ru.md](CONTRIBUTING.ru.md) — изменения и порядок выпуска.

[Безопасность](SECURITY.md) · [Лицензия MIT](LICENSE)
