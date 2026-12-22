# Работа с PlaySteps

Запуск и команды описаны в README. Перед изменением поведения добавьте тест через публичный импорт. Сначала воспроизведите проблему, затем проверьте исправление. Внутренние каталоги остаются закрытыми для потребителей.

1. Добавьте пример в Storybook для нового состояния или варианта оформления.
2. Запустите `pnpm format`, `pnpm check` и `pnpm --filter docs build`.
3. Для изменений публичного API добавьте описание через `pnpm changeset`.

## Выпуск

Публикуется только `packages/react`. Корень проекта, Playground и Storybook остаются приватными. Для первого выпуска уже задана версия `0.1.0`. Пакет с именем `playsteps` будет публичным. Метаданные откроют адрес репозитория `fullstakilla/playsteps`. Проверьте, что этот адрес можно раскрывать, а содержимое архива можно распространять под лицензией MIT.

### Проверка без публикации

Из корня проекта с Node.js 26 и pnpm 10.34.10 выполните следующие команды.

```sh
pnpm install --frozen-lockfile
pnpm exec playwright install chromium firefox webkit
pnpm release:check
```

Команда запускает проверки и собирает Storybook. Затем она упаковывает проверенную сборку, сверяет список файлов и запускает `npm publish --dry-run`. В конце выводятся путь к архиву и его контрольная сумма. При изменении исходников, версии или метаданных запустите проверку снова.

Для проверки в отдельном приложении с React и React DOM скопируйте туда архив и выполните `npm install ./playsteps-0.1.0.tgz`. Проверьте пример из [README пакета](packages/react/README.md).

### Первый выпуск с компьютера разработчика

Используйте [аккаунт npm с двухфакторной аутентификацией](https://docs.npmjs.com/creating-and-publishing-unscoped-public-packages/). Войдите в npm и проверьте владельца будущего пакета и доступность имени.

```sh
npm login --registry=https://registry.npmjs.org/
npm whoami --registry=https://registry.npmjs.org/
npm view playsteps version --registry=https://registry.npmjs.org/
```

Ответ `E404` означает, что пакет не найден. Имя остаётся незарезервированным. Если пакет уже существует, проверьте владельца и опубликованные версии. При сетевой ошибке повторите проверку.

Следующая команда **публикует пакет для всех**. Выполните её из корня проекта только после проверки архива и решения о выпуске. Опубликованную пару имени и версии повторно использовать нельзя.

```sh
npm publish ./packages/react/playsteps-0.1.0.tgz --access public --registry=https://registry.npmjs.org/
```

Проверьте `npm view playsteps@0.1.0 dist.integrity --registry=https://registry.npmjs.org/`. Сравните результат с контрольной суммой из `pnpm release:check`.

### Последующие выпуски через GitHub Actions

1. Разместите содержимое корня проекта в ветке `main` репозитория [fullstakilla/playsteps](https://github.com/fullstakilla/playsteps). Файл `.github/workflows/release.yml` должен находиться от корня репозитория по этому пути. Проверьте, что GitHub Actions разрешены.
2. В GitHub настройте окружение `npm` с защитой выпуска. Для каждой новой версии проверьте Changesets, выполните `pnpm version-packages`, проверьте изменения и включите их в `main`.
3. Когда готов первый выпуск из CI, настройте [Trusted Publisher](https://docs.npmjs.com/trusted-publishers/) в настройках пакета npm. Выберите GitHub Actions, владельца, репозиторий, файл `release.yml`, окружение `npm` и разрешение `npm publish`. У новой настройки есть два дня для первого успешного выпуска. Долгоживущий токен не требуется.
4. Запустите `Publish a reviewed version` вручную из `main`. Укажите точную стабильную версию без префикса `v`. Workflow проверяет версию и репозиторий перед публикацией. Используйте GitHub-hosted runner с npm 11.5.1 или новее.

Пока репозиторий приватный, npm не формирует [подтверждение происхождения сборки](https://docs.npmjs.com/trusted-publishers/#automatic-provenance-generation). При выпуске публичного пакета через доверенный процесс из публичного репозитория npm сформирует его автоматически. После открытия репозитория можно добавить ссылки на README и Issues в `homepage` и `bugs.url`.
