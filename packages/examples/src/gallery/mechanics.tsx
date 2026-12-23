import { useState } from 'react'
import { CardDeck, DrillDown, Guess, ScratchReveal } from 'playsteps'
import type { ReactNode } from 'react'
import { Icon, Mountains, Planet, SoundArt } from './art'

export function Next({
  children,
  go,
  icon = 'arrow',
  disabled = false,
}: {
  children: ReactNode
  go: () => void
  icon?: string
  disabled?: boolean
}) {
  return (
    <button type="button" className="next" disabled={disabled} onClick={go}>
      {children}
      <Icon name={icon} size={22} />
    </button>
  )
}

export function Scratch({
  kind = 'trip',
  go,
}: {
  kind?: 'trip' | 'coffee' | 'solo'
  go?: () => void
}) {
  const solo = kind === 'solo',
    coffee = kind === 'coffee'
  const [fraction, setFraction] = useState(0)
  const [threshold, setThreshold] = useState(40)
  const [brush, setBrush] = useState(54)
  const limit = threshold / 100
  return (
    <ScratchReveal.Root brushSize={brush} threshold={limit} onProgress={setFraction}>
      {({ revealed, reset }) => {
        const percent = revealed ? 100 : Math.min(99, Math.floor((fraction * 100) / limit))
        function startOver() {
          setFraction(0)
          reset()
        }
        return (
          <>
            <div className="scratch-copy" aria-live="polite">
              <h2>
                {coffee
                  ? revealed
                    ? 'Кофе за наш счёт!'
                    : 'Что под слоем?'
                  : solo
                    ? revealed
                      ? 'Подарок открыт!'
                      : 'Сотри и открой'
                    : revealed
                      ? 'Покоритель вершин'
                      : 'Твой знак года'}
              </h2>
              <p>
                {revealed
                  ? coffee
                    ? 'Выбери напиток для своего купона.'
                    : solo
                      ? 'Поменяй настройки и попробуй снова.'
                      : 'Ты побывал на семи вершинах за один год!'
                  : 'Проведи пальцем или мышью по карточке.'}
              </p>
            </div>
            <div className="ticket">
              <ScratchReveal.Surface>
                <ScratchReveal.Content>
                  {coffee ? (
                    <>
                      <Icon name="coffee" size={50} />
                      <b>Кофе в подарок</b>
                      <small>Любой напиток до 300 мл</small>
                    </>
                  ) : solo ? (
                    <>
                      <Icon name="sparkle" size={46} />
                      <b>−25%</b>
                      <small>Промокод PLAY25</small>
                    </>
                  ) : (
                    <>
                      <Mountains crop />
                      <span className="badge">
                        <Icon name="mountain" size={46} />7 ВЕРШИН
                      </span>
                    </>
                  )}
                </ScratchReveal.Content>
                <ScratchReveal.Cover className="foil">
                  <div>
                    <Icon name="ScratchReveal" size={38} />
                    <b>Сотри здесь</b>
                  </div>
                </ScratchReveal.Cover>
              </ScratchReveal.Surface>
            </div>
            {solo ? (
              <div className="controls">
                <label>
                  Размер кисти <b>{brush} px</b>
                  <input
                    type="range"
                    min="22"
                    max="90"
                    value={brush}
                    onChange={(e) => setBrush(e.target.valueAsNumber)}
                  />
                </label>
                <label>
                  Порог открытия <b>{threshold}%</b>
                  <input
                    type="range"
                    min={15}
                    max={90}
                    value={threshold}
                    onChange={(e) => {
                      setThreshold(e.target.valueAsNumber)
                      startOver()
                    }}
                  />
                </label>
              </div>
            ) : (
              <div className="scratch-meter">
                <div>
                  <i style={{ width: percent + '%' }} />
                </div>
                {revealed ? 'Готово' : percent + '%'}
              </div>
            )}
            {revealed ? (
              <Next go={go ?? startOver} icon={solo ? 'reset' : 'arrow'}>
                {coffee ? 'Выбрать кофе' : solo ? 'Ещё раз' : 'Все итоги'}
              </Next>
            ) : (
              <ScratchReveal.Trigger className="next ghost">
                Открыть сразу
                <Icon name="sparkle" />
              </ScratchReveal.Trigger>
            )}
          </>
        )
      }}
    </ScratchReveal.Root>
  )
}

export function Distance({ go }: { go?: () => void }) {
  const solo = !go
  return (
    <Guess.Root<number>
      key={String(solo)}
      initialValue={solo ? 10 : 1200}
      answer={solo ? 18 : 2360}
      isCorrect={(a, b) => Math.abs(a - b) <= (solo ? 0 : 100)}
    >
      {({ result, value, setValue, submit, reset }) => {
        const unit = solo ? 'ч' : 'км'
        return (
          <>
            <h2>
              {result
                ? result.correct
                  ? 'В точку!'
                  : 'Вот ответ'
                : solo
                  ? 'Сколько часов?'
                  : 'Сколько километров?'}
            </h2>
            <p>
              {result
                ? 'Твой прогноз — ' + result.guess + ' ' + unit + '.'
                : solo
                  ? 'Угадай, сколько часов ушло на весь сезон сериала.'
                  : 'Угадай, сколько ты прошёл за год. Попади в диапазон ±100 км.'}
            </p>
            <div className="distance">
              <strong key={String(!!result)} aria-live="polite">
                {(result?.answer ?? value).toLocaleString('ru-RU')} <small>{unit}</small>
              </strong>
              {result ? (
                <span>{solo ? '12 серий по 90 минут' : 'Это примерно 56 марафонов'}</span>
              ) : (
                <>
                  <input
                    aria-label={solo ? 'Часы' : 'Километры'}
                    type="range"
                    min={0}
                    max={solo ? 30 : 4000}
                    step={solo ? 1 : 20}
                    value={value}
                    onChange={(e) => setValue(e.target.valueAsNumber)}
                    style={{
                      background: `linear-gradient(90deg, var(--accent) ${(value / (solo ? 30 : 4000)) * 100}%, var(--track) 0)`,
                    }}
                  />
                  <div>
                    <span>0</span>
                    <span>{solo ? '30 ч' : '4 000 км'}</span>
                  </div>
                </>
              )}
            </div>
            {result ? (
              <Next go={go ?? reset} icon={solo ? 'reset' : 'arrow'}>
                {solo ? 'Угадать снова' : 'Мои маршруты'}
              </Next>
            ) : (
              <Next go={submit} icon="check">
                Проверить
              </Next>
            )}
          </>
        )
      }}
    </Guess.Root>
  )
}

const trails = [
  ['Алтай', '215 км', 'Чуйский тракт', '9 дней', 'В июле ты встретил рассвет над Катунью.'],
  ['Кавказ', '96 км', 'Домбай', '5 дней', 'В сентябре ты впервые поднялся выше 3 000 м.'],
  ['Карелия', '62 км', 'Ладожские шхеры', '4 дня', 'В июне ты ночевал на острове в белую ночь.'],
] as const
export const genres = [
  [
    'Инди',
    'Лёгкие гитары и тёплый вокал',
    'Утренний свет',
    'Негромкий инди-поп для прогулки по городу.',
  ],
  [
    'Электроника',
    'Синтезаторы и упругий бас',
    'Неон',
    'Ровный бит и энергичные треки для движения.',
  ],
  [
    'Джаз',
    'Пианино, контрабас и импровизация',
    'После полуночи',
    'Мягкий джаз для вечера, когда можно не спешить.',
  ],
] as const
export function Deck({ select, go }: { select?: (index: number) => void; go?: () => void }) {
  const music = !!select
  const titles = music ? genres : trails
  return (
    <CardDeck.Root ids={titles.map((t) => t[0])}>
      {(deck) => {
        const index = titles.findIndex((t) => t[0] === deck.activeId)
        const flipped = deck.flippedIds.includes(deck.activeId)
        return (
          <>
            <h2>{music ? 'Что тебе ближе?' : go ? 'Топ маршрутов' : 'Три открытки'}</h2>
            <p>
              {music ? 'Листай и выбери свой звук.' : 'Смахивай вбок и переворачивай карточки.'}
            </p>
            <CardDeck.SwipeArea className="cards">
              {titles.map(([name, caption, place, days, note], i) => (
                <CardDeck.Card
                  key={name}
                  cardId={name}
                  hidden={i !== index}
                  className={'postcard postcard-' + i}
                >
                  <CardDeck.Front>
                    {music ? (
                      <SoundArt tone={['#fd8053', '#bbe4ff', '#f2caec'][i]} />
                    ) : (
                      <Mountains crop shift={[0, 52, -32][i] ?? 0} />
                    )}
                    <span>
                      <b>{name}</b>
                      <small>{caption}</small>
                    </span>
                  </CardDeck.Front>
                  <CardDeck.Back>
                    <Icon name={music ? 'music' : 'mountain'} size={38} />
                    <b>{place}</b>
                    <p>{days}</p>
                    {note && <p>{note}</p>}
                  </CardDeck.Back>
                  <CardDeck.Flip
                    aria-label={flipped ? 'Вернуть лицевую сторону' : 'Перевернуть карточку'}
                  >
                    <Icon name="flip" />
                  </CardDeck.Flip>
                </CardDeck.Card>
              ))}
            </CardDeck.SwipeArea>
            <div className="pager">
              <button
                type="button"
                aria-label="Предыдущая карточка"
                disabled={!deck.canPrevious}
                onClick={deck.previous}
              >
                <Icon name="left" />
              </button>
              {titles.map(([title], i) => (
                <button
                  type="button"
                  className="dot"
                  key={title}
                  aria-label={title}
                  aria-pressed={i === index}
                  onClick={() => deck.select(title)}
                />
              ))}
              <button
                type="button"
                aria-label="Следующая карточка"
                disabled={!deck.canNext}
                onClick={deck.next}
              >
                <Icon name="right" />
              </button>
            </div>
            <Next
              go={() => (select ? select(index) : go ? go() : deck.flip(deck.activeId))}
              icon={go || select ? 'arrow' : 'flip'}
            >
              {music ? 'Выбрать жанр' : go ? 'Моя награда' : flipped ? 'Вернуть' : 'Перевернуть'}
            </Next>
          </>
        )
      }}
    </CardDeck.Root>
  )
}

export function Details({
  label,
  value,
  children,
}: {
  label: string
  value?: string
  children: ReactNode
}) {
  return (
    <DrillDown.Root>
      {({ open }) => (
        <div className="detail">
          <DrillDown.Trigger>
            <span>{label}</span>
            {value && <b>{value}</b>}
            <Icon name={open ? 'minus' : 'plus'} />
          </DrillDown.Trigger>
          <DrillDown.Content>{children}</DrillDown.Content>
        </div>
      )}
    </DrillDown.Root>
  )
}
export function Stats({ restart }: { restart?: () => void }) {
  const [cycle, setCycle] = useState(0)
  return (
    <>
      <h2>{restart ? 'Вот это год!' : 'Внутри числа'}</h2>
      <p>{restart ? 'Каким запомнился твой 2026-й?' : 'Раскрой строку, чтобы увидеть детали.'}</p>
      <div className="stats" key={cycle}>
        <Details label="Пройдено" value="2 360 км">
          Зима — 260 км, весна — 540 км, лето — 940 км, осень — 620 км.
          <div className="bars">
            {[260, 540, 940, 620].map((v) => (
              <i style={{ height: v / 10 + '%' }} key={v} />
            ))}
          </div>
        </Details>
        <Details label="В пути" value="84 дня">
          Почти три месяца в походах. Самый долгий маршрут занял 12 дней.
        </Details>
        <Details label="Новые вершины" value="7">
          Выше всего ты поднялся на Кавказе — 3 012 метров над уровнем моря.
        </Details>
      </div>
      <Next go={restart ?? (() => setCycle((c) => c + 1))} icon="reset">
        {restart ? 'Пройти заново' : 'Свернуть всё'}
      </Next>
    </>
  )
}

export const questions = [
  {
    title: 'Какая планета вращается на боку?',
    choices: ['Марс', 'Уран', 'Венера'],
    answer: 'Уран',
    fact: 'Ось Урана наклонена примерно на 98° к перпендикуляру к плоскости его орбиты.',
  },
  {
    title: 'Где находится Большое Красное Пятно?',
    choices: ['Юпитер', 'Сатурн', 'Земля'],
    answer: 'Юпитер',
    fact: 'Это гигантский атмосферный вихрь. Его наблюдают на Юпитере больше ста лет.',
  },
  {
    title: 'Что ближе всего к Солнцу?',
    choices: ['Земля', 'Венера', 'Меркурий'],
    answer: 'Меркурий',
    fact: 'Год на Меркурии длится всего 88 земных суток.',
  },
]
export function Question({
  index,
  record,
  go,
}: {
  index: number
  record: (correct: boolean) => void
  go: () => void
}) {
  const q = questions[index]
  if (!q) return null
  return (
    <Guess.Root<string> initialValue="" answer={q.answer} onSubmit={(r) => record(r.correct)}>
      {({ result, value, setValue, submit }) => (
        <>
          <h2>{q.title}</h2>
          {!result && <Planet color={['#7ec6ff', '#f79874', '#cfae92'][index]} />}
          <div className="answers">
            {q.choices.map((x, i) => (
              <button
                type="button"
                key={x}
                aria-pressed={value === x}
                disabled={!!result}
                className={result ? (x === q.answer ? 'right' : value === x ? 'wrong' : '') : ''}
                onClick={() => setValue(x)}
              >
                <span>{'ABC'[i]}</span>
                {x}
                {(result ? x === q.answer : value === x) && <Icon name="check" />}
              </button>
            ))}
          </div>
          {result && (
            <div className="verdict" aria-live="polite">
              <b>{result.correct ? 'Верно!' : 'Правильный ответ — ' + q.answer}</b>
              <Details label="Почему?">
                {q.fact}{' '}
                <a
                  href={
                    'https://science.nasa.gov/' +
                    ['uranus', 'jupiter', 'mercury'][index] +
                    '/facts/'
                  }
                  target="_blank"
                  rel="noreferrer"
                >
                  NASA ↗
                </a>
              </Details>
            </div>
          )}
          {result ? (
            <Next go={go}>
              {index === questions.length - 1 ? 'Мой результат' : 'Следующий вопрос'}
            </Next>
          ) : (
            <Next disabled={!value} go={submit}>
              Ответить
            </Next>
          )}
        </>
      )}
    </Guess.Root>
  )
}
