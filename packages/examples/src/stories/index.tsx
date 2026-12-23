import { useState } from 'react'
import {
  CardDeck,
  DrillDown,
  ScratchReveal,
  Stories,
  useStories,
  type StoriesLabels,
} from 'playsteps'
import { Icon, Mountains } from '../gallery/art'
import { Sticker } from '../sticker'

type Locale = { ru: boolean }
const labels: StoriesLabels = {
  close: 'Закрыть',
  previous: 'Назад',
  next: 'Далее',
  finish: 'Готово',
  progress: 'Шаг',
  pause: 'Пауза',
  resume: 'Продолжить',
}
function Welcome({ ru }: Locale) {
  return (
    <Stories.Root>
      <Stories.Trigger className="launch intro">
        <Sticker n={0} />
        <strong>{ru ? 'Первый проект' : 'First project'}</strong>
        <span>{ru ? 'Ручная навигация' : 'Manual navigation'}</span>
        <Icon name="arrow" />
      </Stories.Trigger>
      <Stories.Content
        aria-label={ru ? 'Первый проект' : 'First project'}
        labels={ru ? labels : {}}
      >
        <Stories.Slide id="welcome">
          <div className="poster intro">
            <Sticker n={0} />
          </div>
          <h2>{ru ? 'Все проекты в одном месте' : 'All your projects in one place'}</h2>
          <p>
            {ru
              ? 'Откройте любой проект, чтобы увидеть задачи и назначить ответственных.'
              : 'Open a project to see tasks and assign them to your team.'}
          </p>
        </Stories.Slide>
        <Stories.Slide id="invite">
          <div className="poster feed">
            <Sticker n={2} />
          </div>
          <h2>{ru ? 'Пригласите команду' : 'Invite your team'}</h2>
          <p>
            {ru
              ? 'Нажмите «Поделиться» и отправьте ссылку коллегам. Вместе вы сможете отмечать готовые задачи.'
              : 'Select “Share” and send the link to your team. Now you can check off tasks together.'}
          </p>
        </Stories.Slide>
      </Stories.Content>
    </Stories.Root>
  )
}

function Recap({ ru }: Locale) {
  return (
    <Stories.Root>
      <Stories.Trigger className="launch travel">
        <Sticker n={1} />
        <strong>{ru ? 'Год в пути' : 'A year on the road'}</strong>
        <span>{ru ? 'Таймер и подарок' : 'Timer and reward'}</span>
        <Icon name="arrow" />
      </Stories.Trigger>
      <Stories.Content
        className="trip-story"
        aria-label={ru ? 'Год в пути' : 'A year on the road'}
        labels={ru ? labels : {}}
      >
        <Stories.Slide id="cover" durationMs={3500}>
          <Mountains />
          <h2>
            {ru ? 'Ваш год' : 'Your year'}
            <br />
            {ru ? 'в пути' : 'on the road'}
          </h2>
          <p>{ru ? 'Вспомните, как далеко вы забрались.' : 'Look how far you went.'}</p>
        </Stories.Slide>
        <Stories.Slide id="stats" durationMs={6000}>
          <div className="stamp">12</div>
          <h2>
            {ru ? 'поездок' : 'trips'}
            <br />
            {ru ? 'в 8 стран' : 'to 8 countries'}
          </h2>
          <DrillDown.Root>
            <DrillDown.Trigger>{ru ? 'Подробнее' : 'Show details'}</DrillDown.Trigger>
            <DrillDown.Content>
              <p>
                {ru
                  ? '7 поездок к морю, 3 в горы и 2 в новые города.'
                  : '7 beach trips, 3 mountain hikes and 2 city breaks.'}
              </p>
              <DrillDown.Close>{ru ? 'Свернуть' : 'Hide details'}</DrillDown.Close>
            </DrillDown.Content>
          </DrillDown.Root>
        </Stories.Slide>
        <Stories.Slide id="gift">
          <h2>{ru ? 'Бонус на следующую поездку' : 'A bonus for your next trip'}</h2>
          <p>
            {ru
              ? 'Сотрите слой, чтобы увидеть подарок.'
              : 'Scratch the surface to reveal your reward.'}
          </p>
          <ScratchReveal.Root>
            {(s) => (
              <>
                <ScratchReveal.Surface className="coupon">
                  <ScratchReveal.Content>{ru ? 'Скидка 20%' : '20% off'}</ScratchReveal.Content>
                  <ScratchReveal.Cover>
                    <Icon name="ScratchReveal" size={40} /> {ru ? 'Сотрите здесь' : 'Scratch here'}
                  </ScratchReveal.Cover>
                </ScratchReveal.Surface>
                {s.revealed ? (
                  <button type="button" onClick={s.reset}>
                    {ru ? 'Ещё раз' : 'Try again'}
                  </button>
                ) : (
                  <ScratchReveal.Trigger>
                    {ru ? 'Открыть сразу' : 'Reveal instantly'}
                  </ScratchReveal.Trigger>
                )}
              </>
            )}
          </ScratchReveal.Root>
          <small>{ru ? 'Демонстрационный купон' : 'Demo coupon'}</small>
        </Stories.Slide>
      </Stories.Content>
    </Stories.Root>
  )
}

function Navigation({ ru }: Locale) {
  const { isLast } = useStories()
  return (
    <>
      <Stories.Previous>{ru ? 'Назад' : 'Back'}</Stories.Previous>
      <Stories.Next asChild>
        <button type="button">
          {isLast ? (ru ? 'Готово' : 'Done') : ru ? 'Собрать ленту' : 'Build my feed'}{' '}
          <Icon name="arrow" size={17} />
        </button>
      </Stories.Next>
    </>
  )
}

const covers = {
  ru: [
    ['Как подбирать цвета', 'Буквы в большом городе'],
    ['Вечная весна Мадейры', 'Океан изнутри'],
    ['Прогулка по Луне', 'Соседи по галактике'],
  ],
  en: [
    ['Choosing colors', 'Letters in the city'],
    ['Spring in Madeira', 'Inside the ocean'],
    ['A walk on the Moon', 'Galactic neighbors'],
  ],
}
function ReadingList({ topic, ru }: Locale & { topic: number }) {
  const ids = covers[ru ? 'ru' : 'en'][topic] ?? []
  return (
    <CardDeck.Root ids={ids}>
      {(deck) => (
        <>
          <CardDeck.SwipeArea className="reading-list">
            {ids.map((title, i) => (
              <CardDeck.Card key={title} cardId={title} hidden={deck.activeId !== title}>
                <Sticker n={(topic + i) % 3} />
                <h3>{title}</h3>
              </CardDeck.Card>
            ))}
          </CardDeck.SwipeArea>
          <div className="reading-actions">
            <button
              type="button"
              aria-label={ru ? 'Предыдущая статья' : 'Previous article'}
              disabled={!deck.canPrevious}
              onClick={deck.previous}
            >
              ←
            </button>
            {ids.indexOf(deck.activeId) + 1} / {ids.length}
            <button
              type="button"
              aria-label={ru ? 'Следующая статья' : 'Next article'}
              disabled={!deck.canNext}
              onClick={deck.next}
            >
              →
            </button>
          </div>
        </>
      )}
    </CardDeck.Root>
  )
}
function Preferences({ ru }: Locale) {
  const topics = ru ? ['Дизайн', 'Природа', 'Космос'] : ['Design', 'Nature', 'Space']
  const [topic, choose] = useState(-1)
  return (
    <Stories.Root
      onOpenChange={(open) => {
        if (!open) choose(-1)
      }}
    >
      <Stories.Trigger className="launch feed">
        <Sticker n={2} />
        <strong>{ru ? 'Моя лента' : 'My feed'}</strong>
        <span>{ru ? 'Обязательный выбор' : 'Required choice'}</span>
        <Icon name="arrow" />
      </Stories.Trigger>
      <Stories.Content
        aria-label={ru ? 'Моя лента' : 'My feed'}
        className="preferences"
        labels={ru ? labels : {}}
        header={
          <>
            <Stories.Progress />
            <Stories.Close aria-label={ru ? 'Закрыть' : 'Close'}>
              <Icon name="close" />
            </Stories.Close>
          </>
        }
        footer={<Navigation ru={ru} />}
      >
        <Stories.Slide id="topic" canAdvance={topic >= 0}>
          <h2>{ru ? 'Что вам интересно?' : 'What interests you?'}</h2>
          <p>
            {ru ? 'Выберите тему для первой подборки.' : 'Pick a topic for your first collection.'}
          </p>
          {topics.map((item, i) => (
            <button
              key={item}
              type="button"
              className="topic"
              aria-pressed={i === topic}
              onClick={() => choose(i)}
            >
              {item}
              <Icon name={i === topic ? 'check' : 'plus'} />
            </button>
          ))}
        </Stories.Slide>
        <Stories.Slide id="reading">
          <h2>{topics[topic]}</h2>
          <p>
            {ru
              ? 'Листайте карточки, чтобы выбрать статью.'
              : 'Swipe the cards to pick an article.'}
          </p>
          <ReadingList ru={ru} key={topic} topic={topic} />
        </Stories.Slide>
      </Stories.Content>
    </Stories.Root>
  )
}

export function StoryExamples({ lang }: { lang: 'en' | 'ru' }) {
  const ru = lang === 'ru'
  return (
    <div className="stories-row">
      <Welcome ru={ru} />
      <Recap ru={ru} />
      <Preferences ru={ru} />
    </div>
  )
}
