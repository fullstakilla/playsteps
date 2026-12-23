# PlaySteps API

[English](api.md) · [Быстрый старт](https://fullstakilla.github.io/playsteps/ru/docs/) · [Конструктор историй](https://fullstakilla.github.io/playsteps/ru/playground/)

Компоненты React для интерактивного онбординга, викторин и персональных итогов. Вы задаёте разметку и стили. PlaySteps управляет состоянием, жестами и переходами между шагами.

- [Stories](#stories) показывает онбординг в адаптивном модальном окне с сегментами прогресса и управлением с клавиатуры.
- [ScratchReveal](#scratchreveal) открывает содержимое под стираемым слоем.
- [Guess](#guess) сравнивает ответ пользователя с заданным значением.
- [CardDeck](#carddeck) позволяет листать и переворачивать карточки.
- [DrillDown](#drilldown) раскрывает подробности по запросу.
- [Flow](#flow) объединяет механики в сценарий с историей переходов и таймерами.

## Установка

```sh
npm install playsteps
```

Требуются React и React DOM версий 18.3.x или 19.x. Пакет использует ESM и включает типы TypeScript.

## Stories

```tsx
import { Stories } from 'playsteps'

export function Welcome() {
  return (
    <Stories.Root>
      <Stories.Trigger>Начать знакомство</Stories.Trigger>
      <Stories.Content
        aria-label="Знакомство с проектами"
        labels={{
          close: 'Закрыть',
          previous: 'Назад',
          next: 'Далее',
          finish: 'Готово',
          progress: 'Шаг',
        }}
      >
        <Stories.Slide id="welcome">
          <h2>Все проекты в одном месте</h2>
          <p>Откройте проект, чтобы увидеть его задачи.</p>
        </Stories.Slide>
        <Stories.Slide id="invite">
          <h2>Пригласите команду</h2>
          <p>Нажмите «Поделиться» и скопируйте ссылку.</p>
        </Stories.Slide>
      </Stories.Content>
    </Stories.Root>
  )
}
```

`Content` открывает нативный модальный `dialog`. До 600 пикселей он занимает весь экран. Задайте доступное имя через `aria-label` или `aria-labelledby`. Прямые дочерние элементы — `Stories.Slide` с уникальными стабильными `id`. Посещённые слайды сохраняют локальное состояние при возврате. При повторном открытии история начинается заново.

- **Открытие.** Используйте `defaultOpen` или пару `open` и `onOpenChange(open, reason)`. Кнопка `Trigger` необязательна. При управлении извне примените изменение на следующем рендере. Не размонтируйте Root до подтверждения закрытия.
- **События.** `onSlideChange(id)` сообщает о первом показе и переходах. `onFinish()` вызывается после подтверждённого завершения на последнем экране. Закрытие через кнопку, Escape, подложку или свайп вниз из шапки не считается завершением.
- **Навигация.** По умолчанию переход ручной. На слайде `durationMs={5000}` включает автопереход через пять секунд. `canAdvance={false}` останавливает таймер и блокирует все переходы вперёд. Назад и закрытие доступны. На последнем экране таймер тоже может завершить историю.
- **Жесты.** Нажатие по краям, горизонтальный свайп и удержание работают на свободной области. Для собственного интерактивного блока используйте `data-gesture-ignore`. Отключите жесты всей истории через `gestures={false}` на Content.
- **Оформление.** Укажите на Content собственный класс с переменными `--ps-accent`, `--ps-background`, `--ps-radius`. Выбирайте части по `data-ps-part`. Для полного контроля используйте `unstyled`. Тексты по умолчанию английские. Для таймера доступны также подписи `pause` и `resume`.
- **Свои элементы.** Замените `header` и `footer` любым JSX. Значение `null` скрывает область. Доступны `Stories.Progress`, `Previous`, `Next`, `Pause` и `Close` в пространстве имён Stories. Оставьте доступное управление с клавиатуры и возможность остановить автопоказ.
- **Хук.** Внутри Content вызовите `useStories()`. Он возвращает `currentId`, `index`, `count`, `isLast`, `canPrevious`, `canAdvance`, `timed`, `paused` и команды `next()`, `previous()`, `close()`, `pause()`. Для возобновления вызовите функцию, которую вернул `pause()`.

## Первый пример

`<Reward />` работает самостоятельно. Чтобы показать кнопку перехода после открытия промокода, передайте `onContinue`.

```tsx
import { ScratchReveal } from 'playsteps'

export function Reward({ onContinue }: { onContinue?: () => void }) {
  return (
    <ScratchReveal.Root threshold={0.55}>
      {({ revealed }) => (
        <>
          <ScratchReveal.Surface>
            <ScratchReveal.Content>
              <strong>Ваш промокод — TRAIL15</strong>
            </ScratchReveal.Content>
            <ScratchReveal.Cover style={{ background: 'navy', color: 'white' }}>
              Сотрите слой
            </ScratchReveal.Cover>
          </ScratchReveal.Surface>
          {!revealed && <ScratchReveal.Trigger>Показать сразу</ScratchReveal.Trigger>}
          {revealed && onContinue && (
            <button type="button" onClick={onContinue}>
              Далее
            </button>
          )}
        </>
      )}
    </ScratchReveal.Root>
  )
}
```

## Та же механика в Flow

Сохраните первый пример в `Reward.tsx`. В соседнем файле передайте `flow.next` в `Reward`. После открытия промокода пользователь сам выбирает момент перехода. Кнопка «Заново» перезапускает сценарий и восстанавливает стираемый слой.

```tsx
import { Flow } from 'playsteps'
import { Reward } from './Reward'

export function RewardFlow() {
  return (
    <Flow.Root>
      <Flow.Step id="reward">{(flow) => <Reward onContinue={flow.next} />}</Flow.Step>
      <Flow.Step id="end">
        {(flow) => (
          <button type="button" onClick={flow.restart}>
            Заново
          </button>
        )}
      </Flow.Step>
    </Flow.Root>
  )
}
```

## Импорт

```tsx
import {
  Stories,
  useStories,
  Flow,
  useFlow,
  Guess,
  CardDeck,
  ScratchReveal,
  DrillDown,
} from 'playsteps'
```

Достаточно импортировать используемые имена. Подпути закрыты. Типы доступны из того же корня. Каждый Root создаёт свой контекст или локальное состояние. Глобальный провайдер и общий CSS не нужны. Для приложений с серверными компонентами вызовы хуков и функции-дети должны находиться в клиентском модуле.

## Общие правила

- Для Flow и отдельных механик в автономном режиме можно передать `defaultState`. Для управляемого передайте `state` и `onStateChange` вместе. Подтверждайте изменения в ближайшем рендере. Не меняйте режим после монтирования.
- События результата `onSubmit`, `onReveal`, `onFinish` приходят после принятого изменения. Начальное восстановление готового состояния событие не создаёт.
- У DOM-частей доступны нативные параметры, обработчики, `ref`, `style` и `className`. Кнопки поддерживают `asChild` через Radix Slot. Дочерний элемент должен принять переданные параметры и ref, поддерживать управление с клавиатуры и не быть фрагментом. В пользовательском обработчике можно отменить действие с помощью `preventDefault()`.
- Применяйте визуальные стили к своим классам и состояниям `data-state`, `data-active`, `data-side`. Сохраняйте действие атрибутов `hidden` и `inert`. Анимации остаются в приложении.

## ScratchReveal

В [первом примере](#первый-пример) промокод появляется после стирания 55% слоя или нажатия кнопки.

У `Surface` два прямых дочерних элемента, один `Content` и один `Cover`. Содержимое определяет размеры области. Обложке задайте непрозрачный фон. В неё можно помещать произвольный декоративный JSX. Реальные действия оставляйте в содержимом или рядом с поверхностью. Для открытия с клавиатуры используйте `Trigger` или собственную кнопку с `reveal()`.

По умолчанию порог равен 0,55, диаметр кисти — 40 CSS-пикселей. `onProgress` сообщает оценку доли очищенной площади от 0 до 1, максимум раз за кадр. `onReveal` получает источник `scratch`, `api` или `trigger`. Функция-ребёнок Root получает `revealed`, `reveal()` и `reset()`. Состояние содержит только `revealed`.

Маска формируется на Canvas размером 384 × 384 и применяется к живому DOM через CSS mask-image. Для такой маски политика CSP приложения должна разрешать data-изображения. Площадь оценивается по сетке 128 × 128. Изображения и видео обложки в Canvas не копируются. Незавершённое стирание хранится в смонтированном экземпляре. Скрытый ответ уже есть в DOM, поэтому секретные данные передавать заранее нельзя.

## Guess

```tsx
<Guess.Root<number> initialValue={0} answer={42}>
  {({ value, setValue, result, submit, reset }) =>
    result ? (
      <button type="button" onClick={reset}>
        Ответ — {result.answer}. Повторить
      </button>
    ) : (
      <>
        <input
          aria-label="Ваш ответ"
          type="range"
          value={value}
          onChange={(e) => setValue(e.currentTarget.valueAsNumber)}
        />
        <button type="button" onClick={submit}>
          Проверить
        </button>
      </>
    )
  }
</Guess.Root>
```

`initialValue` задаёт черновик и значение сброса. До подтверждения `result` равен null. После подтверждения сохраняется снимок `{ guess, answer, correct }`, доступный также через `onSubmit`. Повторная отправка и редактирование заблокированы до сброса. Сравнение по умолчанию выполняет `Object.is`. Для объекта используйте `isCorrect={(a,b) => a.id === b.id}`. Для новой задачи смените key. Данные ответа считайте неизменяемыми.

## CardDeck

```tsx
<CardDeck.Root ids={['north', 'south']}>
  {(deck) => (
    <>
      <CardDeck.SwipeArea>
        {['north', 'south'].map((id) => (
          <CardDeck.Card key={id} cardId={id} hidden={deck.activeId !== id}>
            <CardDeck.Front>{id}</CardDeck.Front>
            <CardDeck.Back>Описание маршрута</CardDeck.Back>
            <CardDeck.Flip>Перевернуть</CardDeck.Flip>
          </CardDeck.Card>
        ))}
      </CardDeck.SwipeArea>
      <button type="button" onClick={deck.previous} disabled={!deck.canPrevious}>
        Назад
      </button>
      <button type="button" onClick={deck.next} disabled={!deck.canNext}>
        Далее
      </button>
    </>
  )}
</CardDeck.Root>
```

Список id уникален, непуст и стабилен до смены key. Колода хранит `activeId` и `flippedIds`. Есть команды `select(id)`, `flip(id)`, `next()`, `previous()` и `reset()`. Функция-ребёнок карты получает `index`, `offset`, `active`, `flipped`, `select()` и `flip()`. Для сетки просто отобразите все карты. Их расположение задаётся приложением.

Свайп опционален. Для перехода нужно горизонтальное движение минимум на 36 CSS-пикселей с преобладанием по горизонтали. На краях колода останавливается. У кнопок, полей, ссылок, вложенной области стирания и потомков с `data-gesture-ignore` собственные жесты. Для доступности предусмотрите кнопки навигации.

## DrillDown

```tsx
<DrillDown.Root>
  <DrillDown.Trigger asChild>
    <button type="button">Подробнее</button>
  </DrillDown.Trigger>
  <DrillDown.Content>
    24 км до перевала
    <DrillDown.Close>Свернуть</DrillDown.Close>
  </DrillDown.Content>
</DrillDown.Root>
```

Встроенная панель раскрывается на месте. Escape внутри неё или на триггере закрывает ближайшие детали. При закрытии с кнопки или клавиатуры фокус возвращается к триггеру. Состояние — `{ open }`. Для собственного модального интерфейса используйте функцию-ребёнок с `open` и `setOpen`. Портал и удержание фокуса тогда обеспечивает ваш диалог.

## Flow

```tsx
<Flow.Root onFinish={() => console.log('Готово')}>
  <Flow.Step id="start">
    {(flow) => (
      <button type="button" onClick={flow.next}>
        Начать
      </button>
    )}
  </Flow.Step>
  <Flow.Step id="end" durationMs={15000}>
    {(flow) =>
      flow.finished ? (
        <button type="button" onClick={flow.restart}>
          Заново
        </button>
      ) : (
        <button type="button" onClick={flow.previous}>
          Назад
        </button>
      )
    }
  </Flow.Step>
</Flow.Root>
```

Root принимает прямые элементы Step с уникальными id. В одном Root можно сочетать отдельные шаги и массивы шагов из `map()`. Состав и порядок стабильны до смены key. По умолчанию переход ручной. `useFlow()` внутри шага возвращает тот же интерфейс, что и функция-ребёнок Step.

- `next()` идёт по порядку, на последнем шаге завершает сценарий и вызывает `onFinish`. `goTo(id)` выбирает ветку. `previous()` возвращает по фактической истории. `restart()` очищает историю и пересоздаёт дерево. Если фокус был внутри активного шага, после подтверждённого перезапуска он переходит к первому шагу или остаётся на его потомке, который уже получил фокус.
- Состояние — `currentId`, `history`, `finished`. Дополнительно доступны `index` с нуля, `count`, `isLast`, `canPrevious`, `paused`.
- `durationMs` задаёт положительную длительность автоматического перехода. `const release = flow.pause()` возвращает функцию снятия именно этой паузы. Несколько пауз независимы. Таймер останавливается на время жеста, раскрытия деталей и скрытия вкладки.
- Посещённые шаги остаются в DOM скрытыми, что сохраняет их локальное состояние при возврате. При уходе с шага `DrillDown` запрашивает закрытие панели. Таймер при повторном входе запускается с начала. Сторонние таймеры, анимации и медиа привязывайте к активному id в приложении. Управляемые данные остаются у их владельца.

## Лицензия

MIT
