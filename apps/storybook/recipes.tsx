// Примеры потребителя. Все компоненты и типы доступны из корня пакета.
import { useState } from 'react'
import {
  Flow,
  ScratchReveal,
  Guess,
  CardDeck,
  DrillDown,
  type DetailsState,
  type GuessResult,
} from 'playsteps'

// 1. Независимый модуль. Верхний слой можно заменить любой разметкой.
export function Coupon() {
  return (
    <ScratchReveal.Root threshold={0.45} brushSize={36}>
      <ScratchReveal.Surface className="coupon">
        <ScratchReveal.Content>
          <strong>SPRING-15</strong>
        </ScratchReveal.Content>
        <ScratchReveal.Cover className="foil">Сотрите слой</ScratchReveal.Cover>
      </ScratchReveal.Surface>
      <ScratchReveal.Trigger>Показать промокод</ScratchReveal.Trigger>
    </ScratchReveal.Root>
  )
}

// 2. Произвольный тип ответа и правило сравнения.
type Route = { id: string; label: string }
const routes: [Route, Route] = [
  { id: 'lake', label: 'Озеро' },
  { id: 'hill', label: 'Холм' },
]
export function RouteQuiz() {
  return (
    <Guess.Root<Route>
      initialValue={routes[0]}
      answer={{ id: 'hill', label: 'Холм' }}
      isCorrect={(a, b) => a.id === b.id}
    >
      {({ value, setValue, submit, result, reset }) =>
        result ? (
          <div>
            <p>{result.correct ? 'Верно!' : 'Ответ — ' + result.answer.label}</p>
            <button type="button" onClick={reset}>
              Повторить
            </button>
          </div>
        ) : (
          <fieldset>
            <legend>Какой маршрут оказался длиннее?</legend>
            {routes.map((route) => (
              <button
                type="button"
                key={route.id}
                aria-pressed={value.id === route.id}
                onClick={() => setValue(route)}
              >
                {route.label}
              </button>
            ))}
            <button type="button" onClick={submit}>
              Проверить
            </button>
          </fieldset>
        )
      }
    </Guess.Root>
  )
}

// 3. Колода без Flow. Стили раскладки задаёт приложение.
const ids = ['lake', 'hill'] as const
const cards = {
  lake: { title: 'Озеро', distance: 18, detail: 'Вокруг озера за три часа' },
  hill: { title: 'Холм', distance: 24, detail: 'Подъём на 650 метров' },
}
export function TrailDeck() {
  return (
    <CardDeck.Root ids={ids}>
      {(deck) => (
        <>
          <CardDeck.SwipeArea aria-label="Маршруты" role="group">
            {ids.map((id) => (
              <CardDeck.Card cardId={id} key={id} hidden={id !== deck.activeId}>
                <CardDeck.Front>{cards[id].title}</CardDeck.Front>
                <CardDeck.Back>{cards[id].distance} км</CardDeck.Back>
                <CardDeck.Flip>Перевернуть</CardDeck.Flip>
              </CardDeck.Card>
            ))}
          </CardDeck.SwipeArea>
          <button type="button" disabled={!deck.canPrevious} onClick={deck.previous}>
            Назад
          </button>
          <button type="button" disabled={!deck.canNext} onClick={deck.next}>
            Вперёд
          </button>
        </>
      )}
    </CardDeck.Root>
  )
}

// 4. Управляемый режим без Flow. Приложение может также закрыть блок извне.
export function Breakdown({ text }: { text: string }) {
  const [state, setState] = useState<DetailsState>({ open: false })
  return (
    <DrillDown.Root state={state} onStateChange={setState}>
      <DrillDown.Trigger asChild>
        <button type="button" className="my-button">
          Подробнее
        </button>
      </DrillDown.Trigger>
      <DrillDown.Content>
        <p>{text}</p>
        <DrillDown.Close>Свернуть</DrillDown.Close>
      </DrillDown.Content>
    </DrillDown.Root>
  )
}

// 5. Четыре модуля в одном переиспользуемом блоке.
// Кнопка продолжения становится доступной после просмотра обеих оборотных сторон.
// Состояние «уже видел» отличается от текущей стороны карточки.
function Awards({ onContinue }: { onContinue?: (() => void) | undefined }) {
  const [seen, setSeen] = useState<ReadonlySet<string>>(new Set())
  return (
    <CardDeck.Root
      ids={ids}
      onStateChange={({ flippedIds }) => {
        setSeen((previous) => new Set([...previous, ...flippedIds]))
      }}
    >
      {(deck) => (
        <section>
          <h3>Два маршрута года</h3>
          <div className="awards">
            {ids.map((id) => (
              <CardDeck.Card key={id} cardId={id} className="award">
                {(card) => (
                  <>
                    <CardDeck.Front>{cards[id].title}</CardDeck.Front>
                    <CardDeck.Back>{cards[id].distance} км</CardDeck.Back>
                    <CardDeck.Flip aria-label={'Перевернуть — ' + cards[id].title}>
                      {card.flipped ? 'К названию' : 'Узнать расстояние'}
                    </CardDeck.Flip>
                    {card.flipped && <Breakdown text={cards[id].detail} />}
                  </>
                )}
              </CardDeck.Card>
            ))}
          </div>
          <p aria-live="polite">
            Просмотрено {seen.size} из {ids.length}
          </p>
          {onContinue && (
            <button type="button" disabled={seen.size !== ids.length} onClick={onContinue}>
              К итогам
            </button>
          )}
          <button
            type="button"
            onClick={() => {
              deck.reset()
              setSeen(new Set())
            }}
          >
            Собрать карты обратно
          </button>
        </section>
      )}
    </CardDeck.Root>
  )
}

function RevealResult({
  result,
  onContinue,
}: {
  result: GuessResult<number>
  onContinue?: (() => void) | undefined
}) {
  return (
    <ScratchReveal.Root threshold={0.55}>
      {({ revealed }) => (
        <>
          <ScratchReveal.Surface>
            <ScratchReveal.Content>
              <strong>{result.answer} км</strong>
              <p>{result.correct ? 'Точное попадание!' : 'Ваш ответ — ' + result.guess + ' км'}</p>
            </ScratchReveal.Content>
            <ScratchReveal.Cover className="fog">Сотрите туман</ScratchReveal.Cover>
          </ScratchReveal.Surface>
          {revealed ? (
            <Awards onContinue={onContinue} />
          ) : (
            <ScratchReveal.Trigger>Показать сразу</ScratchReveal.Trigger>
          )}
        </>
      )}
    </ScratchReveal.Root>
  )
}

export function TravelRound({ onContinue }: { onContinue?: (() => void) | undefined }) {
  return (
    <Guess.Root<number> initialValue={25} answer={42}>
      {({ value, setValue, submit, result }) =>
        result ? (
          <RevealResult result={result} onContinue={onContinue} />
        ) : (
          <section>
            <label>
              Сколько километров вы прошли за два похода? {value} км
              <input
                type="range"
                min={0}
                max={100}
                value={value}
                onChange={(event) => setValue(event.currentTarget.valueAsNumber)}
              />
            </label>
            <button type="button" onClick={submit}>
              Зафиксировать ответ
            </button>
          </section>
        )
      }
    </Guess.Root>
  )
}

// 6. Внешний сценарий. Только здесь появляется зависимость от Flow.
export function Recap({ onDone }: { onDone: () => void }) {
  return (
    <Flow.Root onFinish={onDone}>
      <Flow.Step id="routes">{(flow) => <TravelRound onContinue={flow.next} />}</Flow.Step>
      <Flow.Step id="summary" durationMs={15000}>
        {(flow) =>
          flow.finished ? (
            <button type="button" onClick={flow.restart}>
              Пройти заново
            </button>
          ) : (
            <>
              <h2>42 км за два похода</h2>
              <Breakdown text="Озеро — 18 км, холм — 24 км." />
              <button type="button" onClick={flow.previous}>
                К маршрутам
              </button>
              <button type="button" onClick={flow.next}>
                Завершить
              </button>
            </>
          )
        }
      </Flow.Step>
    </Flow.Root>
  )
}
