# Работа с PlaySteps

Запуск и команды описаны в README. Перед изменением поведения добавьте тест через публичный импорт. Сначала воспроизведите проблему, затем проверьте исправление. Внутренние каталоги остаются закрытыми для потребителей.

1. Добавьте пример в Storybook для нового состояния или варианта оформления.
2. Запустите `pnpm format`, `pnpm check` и `pnpm --filter docs build`.
3. Для изменений публичного API добавьте описание через `pnpm changeset`.

## Выпуск

В npm публикуется только `packages/react` под именем `playsteps`. Корень проекта, Playground и Storybook остаются приватными.

### Подготовка версии

Проверьте изменения в `.changeset` и выполните `pnpm version-packages` из корня проекта. Сверьте версию в `packages/react/package.json` и запись в `packages/react/CHANGELOG.md` с запланированным выпуском.

### Проверка без публикации

Из корня проекта с Node.js 26 и pnpm 10.34.10 выполните следующие команды.

```sh
pnpm install --frozen-lockfile
pnpm exec playwright install chromium firefox webkit
pnpm release:check
```

Команда запускает проверки и собирает Storybook. Затем она упаковывает проверенную сборку, сверяет список файлов и запускает `npm publish --dry-run`. В конце выводятся путь к архиву и его контрольная сумма. При изменении исходников, версии или метаданных запустите проверку снова.

В отдельном приложении с React и React DOM установите созданный архив через `npm install` и проверьте примеры из [README пакета](packages/react/README.md).

### Публикация через GitHub Actions

1. Включите проверенные изменения в `main`. Убедитесь, что версия ещё не опубликована.
2. Откройте [Publish a reviewed version](https://github.com/fullstakilla/playsteps/actions/workflows/release.yml), выберите **Run workflow**, ветку `main` и точную версию без префикса `v`. Запуск публикует пакет после успешных проверок.
3. Проверьте результат задания `publish`. Сравните контрольную сумму из шага `node scripts/release-pack.mjs` с полем `dist.integrity` из `npm view playsteps@latest version dist.integrity --registry=https://registry.npmjs.org/`. Обработка новой версии в реестре может занять несколько минут.

В настройках [Trusted Publishing](https://docs.npmjs.com/trusted-publishers/) пакет связан с репозиторием `fullstakilla/playsteps`, файлом `release.yml` и окружением `npm`, доступным только из `main`. Задание получает краткосрочный доступ через OIDC. Секрет `NPM_TOKEN` не требуется.

Пока репозиторий приватный, npm не формирует [подтверждение происхождения сборки](https://docs.npmjs.com/trusted-publishers/#automatic-provenance-generation). При выпуске публичного пакета через доверенный процесс из публичного репозитория npm сформирует его автоматически. После открытия репозитория можно добавить ссылки на README и Issues в `homepage` и `bugs.url`.
