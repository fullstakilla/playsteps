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

const ru: StoriesLabels = {
  close: 'Закрыть',
  previous: 'Назад',
  next: 'Далее',
  finish: 'Готово',
  progress: 'Шаг',
  pause: 'Пауза',
  resume: 'Продолжить',
}
function Welcome() {
  return (
    <Stories.Root>
      <Stories.Trigger className="launch intro">
        <Sticker n={0} />
        <strong>Первый проект</strong>
        <span>Ручная навигация</span>
        <Icon name="arrow" />
      </Stories.Trigger>
      <Stories.Content aria-label="Первый проект" labels={ru}>
        <Stories.Slide id="welcome">
          <div className="poster intro">
            <Sticker n={0} />
          </div>
          <h2>Все проекты в одном месте</h2>
          <p>Откройте любой проект, чтобы увидеть задачи и назначить ответственных.</p>
        </Stories.Slide>
        <Stories.Slide id="invite">
          <div className="poster feed">
            <Sticker n={2} />
          </div>
          <h2>Пригласите команду</h2>
          <p>
            Нажмите «Поделиться» и отправьте ссылку коллегам. Вместе вы сможете отмечать готовые
            задачи.
          </p>
        </Stories.Slide>
      </Stories.Content>
    </Stories.Root>
  )
}

function Recap() {
  return (
    <Stories.Root>
      <Stories.Trigger className="launch travel">
        <Sticker n={1} />
        <strong>Год в пути</strong>
        <span>Таймер и подарок</span>
        <Icon name="arrow" />
      </Stories.Trigger>
      <Stories.Content className="trip-story" aria-label="Год в пути" labels={ru}>
        <Stories.Slide id="cover" durationMs={3500}>
          <Mountains />
          <h2>
            Ваш год
            <br /> в пути
          </h2>
          <p>Вспомните, как далеко вы забрались.</p>
        </Stories.Slide>
        <Stories.Slide id="stats" durationMs={6000}>
          <div className="stamp">12</div>
          <h2>
            поездок
            <br /> в 8 стран
          </h2>
          <DrillDown.Root>
            <DrillDown.Trigger>Подробнее</DrillDown.Trigger>
            <DrillDown.Content>
              <p>7 поездок к морю, 3 в горы и 2 в новые города.</p>
              <DrillDown.Close>Свернуть</DrillDown.Close>
            </DrillDown.Content>
          </DrillDown.Root>
        </Stories.Slide>
        <Stories.Slide id="gift">
          <h2>Бонус на следующую поездку</h2>
          <p>Сотрите слой, чтобы увидеть подарок.</p>
          <ScratchReveal.Root>
            {(s) => (
              <>
                <ScratchReveal.Surface className="coupon">
                  <ScratchReveal.Content>Скидка 20%</ScratchReveal.Content>
                  <ScratchReveal.Cover>
                    <Icon name="ScratchReveal" size={40} /> Сотрите здесь
                  </ScratchReveal.Cover>
                </ScratchReveal.Surface>
                {s.revealed ? (
                  <button type="button" onClick={s.reset}>
                    Ещё раз
                  </button>
                ) : (
                  <ScratchReveal.Trigger>Открыть сразу</ScratchReveal.Trigger>
                )}
              </>
            )}
          </ScratchReveal.Root>
          <small>Демонстрационный купон</small>
        </Stories.Slide>
      </Stories.Content>
    </Stories.Root>
  )
}

function Navigation() {
  const { isLast } = useStories()
  return (
    <>
      <Stories.Previous>Назад</Stories.Previous>
      <Stories.Next asChild>
        <button type="button">
          {isLast ? 'Готово' : 'Собрать ленту'} <Icon name="arrow" size={17} />
        </button>
      </Stories.Next>
    </>
  )
}

const topics = ['Дизайн', 'Природа', 'Космос']
const covers = [
  ['Как подбирать цвета', 'Буквы в большом городе'],
  ['Вечная весна Мадейры', 'Океан изнутри'],
  ['Прогулка по Луне', 'Соседи по галактике'],
]
function ReadingList({ topic }: { topic: number }) {
  const ids = covers[topic] ?? []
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
              aria-label="Предыдущая статья"
              disabled={!deck.canPrevious}
              onClick={deck.previous}
            >
              ←
            </button>
            {ids.indexOf(deck.activeId) + 1} / {ids.length}
            <button
              type="button"
              aria-label="Следующая статья"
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
function Preferences() {
  const [topic, choose] = useState(-1)
  return (
    <Stories.Root
      onOpenChange={(open) => {
        if (!open) choose(-1)
      }}
    >
      <Stories.Trigger className="launch feed">
        <Sticker n={2} />
        <strong>Моя лента</strong>
        <span>Обязательный выбор</span>
        <Icon name="arrow" />
      </Stories.Trigger>
      <Stories.Content
        aria-label="Моя лента"
        className="preferences"
        labels={ru}
        header={
          <>
            <Stories.Progress />
            <Stories.Close aria-label="Закрыть">
              <Icon name="close" />
            </Stories.Close>
          </>
        }
        footer={<Navigation />}
      >
        <Stories.Slide id="topic" canAdvance={topic >= 0}>
          <h2>Что вам интересно?</h2>
          <p>Выберите тему для первой подборки.</p>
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
          <p>Листайте карточки, чтобы выбрать статью.</p>
          <ReadingList key={topic} topic={topic} />
        </Stories.Slide>
      </Stories.Content>
    </Stories.Root>
  )
}

export function StoryExamples() {
  return (
    <main className="story-examples">
      <h1>
        PlaySteps <em>Stories</em>
      </h1>
      <p>Откройте историю. Листайте свайпом, стрелками или нажатием по краям экрана.</p>
      <div className="stories-row">
        <Welcome />
        <Recap />
        <Preferences />
      </div>
    </main>
  )
}
