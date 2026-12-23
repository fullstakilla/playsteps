import { useState, type ReactNode } from 'react'
import { CardDeck, DrillDown, Flow, Guess, ScratchReveal, Stories, useStories } from 'playsteps'
import { Sticker } from '../sticker'
import './story.css'

export type Activity =
  | { kind: 'Text'; art: number }
  | { kind: 'ScratchReveal'; prize: string; brush: number; threshold: number }
  | { kind: 'Guess'; answer: number; max: number; tolerance: number }
  | { kind: 'CardDeck'; cards: { id: string; front: string; back: string }[] }
  | { kind: 'DrillDown'; label: string; details: string }
  | { kind: 'Flow'; choices: { id: string; label: string; result: string }[] }

export type Slide = {
  id: string
  title: string
  body: string
  button: string
  color: string
  seconds: number
  required: boolean
  activity: Activity
}

export type Project = { name: string; slides: Slide[] }

export function ink(hex: string) {
  const [r = 0, g = 0, b = 0] = [1, 3, 5].map((i) => {
    const v = parseInt(hex.slice(i, i + 2), 16) / 255
    return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4
  })
  return 0.2126 * r + 0.7152 * g + 0.0722 * b > 0.18 ? '#181620' : '#ffffff'
}

function Interaction({
  item,
  ru,
  ready,
}: {
  item: Activity
  ru: boolean
  ready: (done: boolean) => void
}) {
  switch (item.kind) {
    case 'Text':
      return null
    case 'ScratchReveal':
      return (
        <ScratchReveal.Root
          brushSize={item.brush}
          threshold={item.threshold / 100}
          onStateChange={(s) => ready(s.revealed)}
        >
          {({ revealed, reveal, reset }) => (
            <>
              <ScratchReveal.Surface className="ps-prize" aria-live="polite">
                <ScratchReveal.Content>{item.prize}</ScratchReveal.Content>
                <ScratchReveal.Cover>{ru ? 'Сотрите слой' : 'Scratch here'}</ScratchReveal.Cover>
              </ScratchReveal.Surface>
              <button type="button" className="ps-action" onClick={revealed ? reset : reveal}>
                {revealed ? (ru ? 'Ещё раз' : 'Reset') : ru ? 'Открыть сразу' : 'Reveal instantly'}
              </button>
            </>
          )}
        </ScratchReveal.Root>
      )
    case 'Guess':
      return (
        <Guess.Root
          initialValue={Math.round(item.max / 2)}
          answer={item.answer}
          isCorrect={(n, answer) => Math.abs(n - answer) <= item.tolerance}
          onStateChange={(s) => ready(!!s.result)}
        >
          {({ value, setValue, result, submit, reset }) => (
            <>
              <strong className="ps-number">{value}</strong>
              <input
                type="range"
                min={0}
                max={item.max}
                value={value}
                aria-label={ru ? 'Ваш прогноз' : 'Your guess'}
                disabled={!!result}
                onChange={(e) => setValue(e.currentTarget.valueAsNumber)}
              />
              <span aria-live="polite">
                {result
                  ? result.correct
                    ? ru
                      ? 'Верно!'
                      : 'Correct!'
                    : (ru ? 'Ответ — ' : 'Answer — ') + result.answer
                  : '0 — ' + item.max}
              </span>
              <button type="button" className="ps-action" onClick={result ? reset : submit}>
                {result ? (ru ? 'Ещё раз' : 'Try again') : ru ? 'Проверить' : 'Check'}
              </button>
            </>
          )}
        </Guess.Root>
      )
    case 'CardDeck':
      return (
        <CardDeck.Root ids={item.cards.map((card) => card.id)}>
          {(deck) => (
            <>
              <CardDeck.SwipeArea className="ps-deck" aria-live="polite">
                {item.cards.map((card) => (
                  <CardDeck.Card key={card.id} cardId={card.id} hidden={deck.activeId !== card.id}>
                    <CardDeck.Front>{card.front}</CardDeck.Front>
                    <CardDeck.Back>{card.back}</CardDeck.Back>
                    <CardDeck.Flip onClick={() => ready(true)}>
                      {ru ? 'Перевернуть' : 'Flip card'}
                    </CardDeck.Flip>
                  </CardDeck.Card>
                ))}
              </CardDeck.SwipeArea>
              <div className="ps-deck-nav">
                <button
                  type="button"
                  aria-label={ru ? 'Предыдущая карточка' : 'Previous card'}
                  onClick={deck.previous}
                  disabled={!deck.canPrevious}
                >
                  ←
                </button>
                {item.cards.findIndex((card) => card.id === deck.activeId) + 1} /{' '}
                {item.cards.length}
                <button
                  type="button"
                  aria-label={ru ? 'Следующая карточка' : 'Next card'}
                  onClick={deck.next}
                  disabled={!deck.canNext}
                >
                  →
                </button>
              </div>
            </>
          )}
        </CardDeck.Root>
      )
    case 'DrillDown':
      return (
        <DrillDown.Root
          onStateChange={(s) => {
            if (s.open) ready(true)
          }}
        >
          <DrillDown.Trigger className="ps-action">
            {item.label || (ru ? 'Подробнее' : 'Details')}
          </DrillDown.Trigger>
          <DrillDown.Content className="ps-detail">
            {item.details}
            <DrillDown.Close>{ru ? 'Свернуть' : 'Hide details'}</DrillDown.Close>
          </DrillDown.Content>
        </DrillDown.Root>
      )
    case 'Flow':
      return (
        <Flow.Root onStateChange={(s) => ready(s.currentId !== 'start')}>
          <Flow.Step id="start">
            {(flow) =>
              item.choices.map((choice, i) => (
                <button
                  type="button"
                  className="ps-action"
                  key={choice.id}
                  onClick={() => flow.goTo(choice.id)}
                >
                  {choice.label || i + 1}
                </button>
              ))
            }
          </Flow.Step>
          {item.choices.map((choice) => (
            <Flow.Step id={choice.id} key={choice.id}>
              {(flow) => (
                <div className="ps-detail">
                  {choice.result}
                  <button type="button" onClick={flow.previous}>
                    {ru ? 'Изменить выбор' : 'Change choice'}
                  </button>
                </div>
              )}
            </Flow.Step>
          ))}
        </Flow.Root>
      )
  }
}

export function Scene({
  slide,
  ru,
  ready,
}: {
  slide: Slide
  ru: boolean
  ready: (done: boolean) => void
}) {
  const item = slide.activity
  return (
    <div className="ps-scene">
      {item.kind === 'Text' && item.art >= 0 && <Sticker n={item.art} />}
      {slide.title && <h2>{slide.title}</h2>}
      {slide.body && <p>{slide.body}</p>}
      <Interaction item={item} ru={ru} ready={ready} />
    </div>
  )
}

export function caption(slide: Slide, last: boolean, ru: boolean) {
  return slide.button || (last ? (ru ? 'Готово' : 'Done') : ru ? 'Далее' : 'Next')
}

function Controls({ slides, ru }: { slides: Slide[]; ru: boolean }) {
  const { index, isLast, canPrevious } = useStories()
  const slide = slides[index]
  if (!slide) return null
  return (
    <>
      {canPrevious && (
        <Stories.Previous className="ps-back" aria-label={ru ? 'Назад' : 'Previous'}>
          ←
        </Stories.Previous>
      )}
      <Stories.Next className="ps-next">
        {caption(slide, isLast, ru)} <span aria-hidden="true">→</span>
      </Stories.Next>
    </>
  )
}

export function StoryPlayer({
  project,
  ru = false,
  defaultOpen = false,
  children,
}: {
  project: Project
  ru?: boolean
  defaultOpen?: boolean
  children?: ReactNode
}) {
  const [current, select] = useState('')
  const [done, setDone] = useState<Record<string, boolean>>({})
  const active = project.slides.find((s) => s.id === current) ?? project.slides[0]
  if (!active) return null
  return (
    <Stories.Root
      defaultOpen={defaultOpen}
      onOpenChange={(open) => {
        if (open) {
          select('')
          setDone({})
        }
      }}
      onSlideChange={select}
    >
      <Stories.Trigger className="ps-launch">
        {children ?? (project.name || (ru ? 'Открыть историю' : 'Open story'))}
      </Stories.Trigger>
      <Stories.Content
        aria-label={project.name || 'Stories'}
        className="ps-player"
        data-dark={ink(active.color) === '#ffffff' || undefined}
        style={{ backgroundColor: active.color, color: ink(active.color) }}
        labels={ru ? { progress: 'Шаг', pause: 'Пауза', resume: 'Продолжить' } : {}}
        header={
          <>
            <Stories.Progress />
            <Stories.Pause />
            <Stories.Close aria-label={ru ? 'Закрыть' : 'Close'}>×</Stories.Close>
          </>
        }
        footer={<Controls slides={project.slides} ru={ru} />}
      >
        {project.slides.map((s) => (
          <Stories.Slide
            key={s.id}
            id={s.id}
            canAdvance={!s.required || !!done[s.id]}
            {...(s.seconds ? { durationMs: s.seconds * 1000 } : {})}
          >
            <Scene
              slide={s}
              ru={ru}
              ready={(value) => setDone((old) => ({ ...old, [s.id]: value }))}
            />
          </Stories.Slide>
        ))}
      </Stories.Content>
    </Stories.Root>
  )
}
