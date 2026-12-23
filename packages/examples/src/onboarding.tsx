import { useState, type ReactNode } from 'react'
import { Stories, useStories } from 'playsteps'
import { Icon } from './gallery/art'
import { Sticker } from './sticker'
import { Buddy, CardStack, Ticket } from './ticket'

function Navigation({ ru }: { ru: boolean }) {
  const { canPrevious, isLast, index } = useStories()
  const labels = ru
    ? ['Поехали', 'Получить билет', 'Дальше', 'Посмотреть код']
    : ['Let’s go', 'Get my ticket', 'Continue', 'View code']
  return (
    <>
      {canPrevious && (
        <Stories.Previous aria-label={ru ? 'Назад' : 'Back'}>
          <Icon name="back" />
        </Stories.Previous>
      )}
      <Stories.Next className="btn ink">
        {labels[index]} <Icon name={isLast ? 'code' : 'arrow'} />
      </Stories.Next>
    </>
  )
}

export function Onboarding({ lang, children }: { lang: 'en' | 'ru'; children: ReactNode }) {
  const ru = lang === 'ru'
  const options = [
    { id: 0, theme: ru ? 'Космос' : 'Space', place: ru ? 'Кольца Сатурна' : 'Rings of Saturn' },
    { id: 1, theme: ru ? 'Океан' : 'Ocean', place: ru ? 'Коралловый риф' : 'Great Barrier Reef' },
    { id: 2, theme: ru ? 'Природа' : 'Nature', place: ru ? 'Долина тюльпанов' : 'Tulip Valley' },
  ]
  const [choice, setChoice] = useState<(typeof options)[number] | null>(null)
  const [revealed, setRevealed] = useState(false)
  const [finished, setFinished] = useState(false)
  const title = ru ? 'Ваше первое путешествие' : 'Your first adventure'
  const launch = finished
    ? ru
      ? 'Пройти ещё раз'
      : 'Replay story'
    : ru
      ? 'Пройти онбординг'
      : 'Try onboarding'

  return (
    <Stories.Root
      onOpenChange={(open) => {
        if (open) {
          setChoice(null)
          setRevealed(false)
        }
      }}
      onFinish={() => {
        setFinished(true)
        const example = document.getElementById('stories')
        example?.focus({ preventScroll: true })
        example?.scrollIntoView()
      }}
    >
      <div className="pitch relative z-1">
        {children}
        <div className="actions">
          <Stories.Trigger className="btn ink">
            <Icon name={finished ? 'reset' : 'play'} size={17} />
            {launch}
          </Stories.Trigger>
          <a className="btn view-code" href="#stories">
            <Icon name="code" size={20} /> {ru ? 'Код' : 'View code'}
          </a>
        </div>
      </div>
      <CardStack>
        <Stories.Trigger className="sheet front cover">
          <span className="cover-progress" aria-hidden="true">
            <i />
            <i />
            <i />
            <i />
          </span>
          <span className="cover-meta">
            01 / 04 <Icon name="expand" />
          </span>
          <Buddy />
          <span className="cover-title">{title}</span>
          <span className="cover-start">
            {ru ? 'Начать' : 'Start story'} <Icon name="arrow" />
          </span>
        </Stories.Trigger>
      </CardStack>
      <Stories.Content
        className="tour"
        aria-label={title}
        labels={{ progress: ru ? 'Шаг' : 'Step' }}
        header={
          <>
            <Stories.Progress />
            <Stories.Close aria-label={ru ? 'Закрыть' : 'Close'}>
              <Icon name="close" size={26} />
            </Stories.Close>
          </>
        }
        footer={<Navigation ru={ru} />}
      >
        <Stories.Slide id="welcome">
          <Buddy />
          <h2>{title}</h2>
          <p>
            {ru
              ? 'Выберите, что вам по душе, и мы подберём маршрут. Листайте свайпом или стрелками.'
              : 'Tell us what you love and we’ll pick a trip for you. Swipe or use the arrows to explore.'}
          </p>
        </Stories.Slide>
        <Stories.Slide id="choose" canAdvance={choice !== null}>
          <h2>{ru ? 'Что вас манит?' : 'What calls to you?'}</h2>
          <p>{ru ? 'Выберите одно направление.' : 'Pick one to plan your trip.'}</p>
          <div className="destinations">
            {options.map((option) => (
              <button
                type="button"
                key={option.id}
                aria-pressed={choice?.id === option.id}
                onClick={() => {
                  if (choice?.id !== option.id) {
                    setChoice(option)
                    setRevealed(false)
                  }
                }}
              >
                <Sticker n={option.id} />
                {option.theme}
                {choice?.id === option.id && <Icon name="check" />}
              </button>
            ))}
          </div>
        </Stories.Slide>
        <Stories.Slide id="ticket" canAdvance={revealed}>
          <h2>{ru ? 'Билет готов!' : 'Here’s your ticket!'}</h2>
          <p>
            {ru
              ? 'Сотрите слой, чтобы узнать место назначения.'
              : 'Scratch the silver strip to reveal your destination.'}
          </p>
          {choice !== null && (
            <Ticket
              key={choice.id}
              ru={ru}
              choice={choice.id}
              destination={choice.place}
              onChange={setRevealed}
            />
          )}
        </Stories.Slide>
        <Stories.Slide id="ready">
          {choice !== null && (
            <>
              <Sticker n={choice.id} />
              <h2>{choice.place}</h2>
              <p>
                {ru
                  ? 'Маршрут выбран! Вы прошли онбординг на PlaySteps Stories. Посмотрите, как собрать свой.'
                  : 'You’re all set! You just finished an onboarding built with PlaySteps Stories. See how to build yours.'}
              </p>
            </>
          )}
        </Stories.Slide>
      </Stories.Content>
    </Stories.Root>
  )
}
