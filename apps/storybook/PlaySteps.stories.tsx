import { ScratchReveal, Flow, Guess } from 'playsteps'
import { Coupon, RouteQuiz, TrailDeck, Breakdown, TravelRound, Recap } from './recipes'
import type { Meta, StoryObj } from '@storybook/react-vite'

type Controls = { brushSize: number; threshold: number }
const meta = {
  title: 'PlaySteps / Механики',
  tags: ['autodocs'],
  decorators: [
    (Story) => (
      <div className="story">
        <Story />
      </div>
    ),
  ],
  parameters: {
    docs: {
      description: {
        component:
          'Все примеры импортируют компоненты из `playsteps`. Стили принадлежат демонстрации. Для сценария используйте Flow. Отдельным механикам он не требуется.',
      },
    },
  },
} satisfies Meta<Controls>
export default meta
type Story = StoryObj<Controls>
export const Scratch: Story = {
  name: 'ScratchReveal · Настройка маски',
  args: { brushSize: 40, threshold: 0.55 },
  argTypes: {
    brushSize: { control: { type: 'range', min: 10, max: 110, step: 5 } },
    threshold: { control: { type: 'range', min: 0.1, max: 1, step: 0.05 } },
  },
  render: ({ brushSize, threshold }) => (
    <ScratchReveal.Root
      key={brushSize + '-' + threshold}
      brushSize={brushSize}
      threshold={threshold}
    >
      {(api) => (
        <>
          <ScratchReveal.Surface>
            <ScratchReveal.Content>
              <h3>Скидка 15%</h3>
              <span>TRAIL15</span>
            </ScratchReveal.Content>
            <ScratchReveal.Cover className="foil">Сотрите слой</ScratchReveal.Cover>
          </ScratchReveal.Surface>
          {api.revealed ? (
            <button type="button" onClick={api.reset}>
              Повторить
            </button>
          ) : (
            <ScratchReveal.Trigger>Открыть сразу</ScratchReveal.Trigger>
          )}
        </>
      )}
    </ScratchReveal.Root>
  ),
}
export const Reward = { name: 'ScratchReveal · Промокод', render: () => <Coupon /> }
export const NumberQuiz = {
  name: 'Guess · Число',
  render: () => (
    <Guess.Root<number> initialValue={5} answer={12}>
      {(g) =>
        g.result ? (
          <>
            <p>
              Ответ — {g.result.answer}. Ваш вариант — {g.result.guess}.
            </p>
            <button type="button" onClick={g.reset}>
              Ещё раз
            </button>
          </>
        ) : (
          <>
            <label>
              Сколько книг вы прочли? {g.value}
              <input
                type="range"
                min="0"
                max="25"
                value={g.value}
                onChange={(e) => g.setValue(e.currentTarget.valueAsNumber)}
              />
            </label>
            <button type="button" onClick={g.submit}>
              Узнать
            </button>
          </>
        )
      }
    </Guess.Root>
  ),
}
export const Objects = { name: 'Guess · Выбор объекта', render: () => <RouteQuiz /> }
export const Deck = { name: 'CardDeck · Свайп и переворот', render: () => <TrailDeck /> }
export const Details = {
  name: 'DrillDown · Управляемое состояние',
  render: () => <Breakdown text="Май — 8 занятий, июнь — 12 занятий." />,
}
export const Standalone = { name: 'Четыре механики без Flow', render: () => <TravelRound /> }
export const FlowExample = {
  name: 'Тот же блок внутри Flow',
  render: () => <Recap onDone={() => {}} />,
}
export const Onboarding = {
  name: 'Flow · Выбор маршрута',
  render: () => (
    <Flow.Root>
      <Flow.Step id="choose">
        {(f) => (
          <>
            <h2>С чего начнём?</h2>
            <button type="button" onClick={() => f.goTo('solo')}>
              Один
            </button>
            <button type="button" onClick={() => f.goTo('team')}>
              С командой
            </button>
          </>
        )}
      </Flow.Step>
      <Flow.Step id="solo">
        {(f) => (
          <>
            <p>Создайте первый личный план</p>
            <button type="button" onClick={f.previous}>
              Назад
            </button>
            <button type="button" onClick={() => f.goTo('end')}>
              Дальше
            </button>
          </>
        )}
      </Flow.Step>
      <Flow.Step id="team">
        {(f) => (
          <>
            <p>Пригласите друзей</p>
            <button type="button" onClick={f.previous}>
              Назад
            </button>
            <button type="button" onClick={f.next}>
              Дальше
            </button>
          </>
        )}
      </Flow.Step>
      <Flow.Step id="end">
        {(f) => (
          <>
            <p>Всё готово!</p>
            <button type="button" onClick={f.previous}>
              Назад
            </button>
            <button type="button" onClick={f.restart}>
              Заново
            </button>
          </>
        )}
      </Flow.Step>
    </Flow.Root>
  ),
}
