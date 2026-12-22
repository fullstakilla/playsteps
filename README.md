# PlaySteps · Интерактивные сценарии для React

Собирайте онбординг, викторины и персональные итоги из четырёх независимых механик. Используйте их отдельно или объединяйте в `Flow`. Все компоненты, хуки и типы импортируются из корня пакета `playsteps`.

[Установка и API](packages/react/README.md) · [Изменения](packages/react/CHANGELOG.md) · [Подготовка выпуска](CONTRIBUTING.md#выпуск)

## Запуск

Используйте Node.js 26 и pnpm 10.34.10. Версии зафиксированы в `.nvmrc` и `package.json`.

```sh
pnpm install --frozen-lockfile
pnpm build
pnpm dev
```

Команда `pnpm dev` поднимает Vite Playground. В нём можно пройти весь сценарий похода или переключиться на одну из четырёх механик. Для Storybook выполните `pnpm docs`. Для пересборки библиотеки во время разработки в отдельном терминале выполните `pnpm --filter playsteps exec tsdown --watch`.

| Команда                        | Что получится                                                                 |
| ------------------------------ | ----------------------------------------------------------------------------- |
| `pnpm build`                   | ESM и типы в `packages/react/dist`                                            |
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

[Рецепты с четырьмя механиками](apps/storybook/recipes.tsx) показывают один и тот же `TravelRound` отдельно и внутри `Flow`. [Руководство по API](packages/react/README.md) описывает состояние и поведение. [Исходники типов](packages/react/src/types.ts) содержат точные типы параметров и событий.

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
- [CONTRIBUTING.md](CONTRIBUTING.md) — изменения и порядок выпуска.

Лицензия MIT.
