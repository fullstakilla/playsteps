import { useState, type ReactNode } from 'react'
import { CardDeck, ScratchReveal, DrillDown, Guess } from 'playsteps'
import { Icon } from './gallery/art'
import { Sticker } from './sticker'

import { names } from './snippets'
type Props = { lang: 'en' | 'ru' }
const captions = {
  ru: ['Листайте карточки', 'Сотрите слой', 'Угадайте число', 'Раскройте детали'],
  en: [
    'Swipe and flip cards',
    'Reveal a hidden reward',
    'Check a prediction',
    'Explore the details',
  ],
}
function Graphic({ n }: { n: number }) {
  return (
    <svg
      viewBox="0 0 220 140"
      aria-hidden="true"
      fill="none"
      stroke="currentColor"
      strokeWidth="3"
      strokeLinejoin="round"
      strokeLinecap="round"
    >
      {n === 1 ? (
        <g transform="rotate(-8 108 70)">
          <rect x="43" y="24" width="134" height="90" rx="14" fill="#fffae7" />
          <path
            d="M58 67 86 43Q98 35 93 47L66 91Q61 102 74 94L137 43Q153 30 144 47L114 94Q110 103 123 94L160 65"
            stroke="#1b1721"
            strokeWidth="14"
          />
          <path
            d="M58 67 86 43Q98 35 93 47L66 91Q61 102 74 94L137 43Q153 30 144 47L114 94Q110 103 123 94L160 65"
            stroke="#ff9571"
            strokeWidth="9"
          />
          <path d="M162 18v24M150 30h24" strokeWidth="5" />
        </g>
      ) : n === 2 ? (
        <>
          <path d="M34 88H186" strokeWidth="16" />
          <path d="M34 88H186" stroke="#fff9ee" strokeWidth="10" />
          <circle cx="127" cy="88" r="15" fill="#b395ff" />
          <path
            fill="#fffdf3"
            d="M98 15h58q9 0 9 10v23q0 8-8 8h-22l-8 11-8-11H98q-9 0-9-8V25q0-10 9-10Z"
          />
          <text
            x="127"
            y="45"
            textAnchor="middle"
            fill="currentColor"
            stroke="none"
            fontWeight="800"
            fontSize="27"
          >
            42
          </text>
        </>
      ) : n === 0 ? (
        <>
          {[-21, 0, 21].map((ang, i) => (
            <g key={ang} transform={`rotate(${ang} 110 164)`}>
              <rect
                x="73"
                y="18"
                width="74"
                height="100"
                rx="10"
                fill={['#9b8cff', '#fffae9', '#ffac93'][i]}
              />
              <path
                d="M110 39Q113 65 134 68Q113 71 110 96Q106 72 86 68Q106 64 110 39Z"
                fill="#fff164"
              />
            </g>
          ))}
        </>
      ) : (
        <>
          {[58, 36, 14].map((y, i) => (
            <path
              key={y}
              transform={`translate(0 ${y})`}
              d="M38 40 110 6 182 40 110 74Z"
              fill={['#fff9ec', '#ff9571', '#cbacf7'][i]}
            />
          ))}
          <circle cx="110" cy="54" r="15" fill="#fff" />
          <path d="M103 54h14m-7-7v14" />
        </>
      )}
    </svg>
  )
}
function DeckLab({ lang }: Props) {
  const ru = lang === 'ru'
  const ids = ru ? ['Орбита', 'Волна', 'Цветок'] : ['Orbit', 'Wave', 'Bloom']
  return (
    <CardDeck.Root ids={ids}>
      {(deck) => (
        <>
          <CardDeck.SwipeArea className="decks">
            {ids.map((name, i) => (
              <CardDeck.Card
                className="postcard"
                data-index={i}
                cardId={name}
                key={name}
                hidden={deck.activeId !== name}
              >
                <CardDeck.Front>
                  <div>
                    <b>0{i + 1}</b>
                    <Icon name="sparkle" size={17} />
                  </div>
                  <Sticker n={i} />
                  <div>{name}</div>
                </CardDeck.Front>
                <CardDeck.Back>
                  <b>0{i + 1} / 03</b>
                  <strong>
                    {
                      (ru
                        ? ['Один оборот вокруг Солнца.', 'Рябь на воде.', 'Ещё немного солнца.']
                        : [
                            'One trip around the sun.',
                            'A ripple across the sea.',
                            'A little more sunshine.',
                          ])[i]
                    }
                  </strong>
                  <span>{ru ? 'Назад' : 'Flip back'}</span>
                </CardDeck.Back>
                <CardDeck.Flip aria-label={ru ? 'Перевернуть карточку' : 'Flip card'}>
                  <Icon name="flip" size={19} />
                </CardDeck.Flip>
              </CardDeck.Card>
            ))}
          </CardDeck.SwipeArea>
          <div className="decknav">
            <button
              type="button"
              aria-label={ru ? 'Предыдущая карточка' : 'Previous card'}
              disabled={!deck.canPrevious}
              onClick={deck.previous}
            >
              <Icon name="back" size={17} />
            </button>
            <span aria-live="polite">0{ids.indexOf(deck.activeId) + 1} / 03</span>
            <button
              type="button"
              aria-label={ru ? 'Следующая карточка' : 'Next card'}
              disabled={!deck.canNext}
              onClick={deck.next}
            >
              <Icon name="arrow" size={17} />
            </button>
          </div>
        </>
      )}
    </CardDeck.Root>
  )
}
function ScratchLab({ lang }: Props) {
  const ru = lang === 'ru'
  return (
    <ScratchReveal.Root threshold={0.4}>
      {(s) => (
        <>
          <ScratchReveal.Surface className="discount">
            <ScratchReveal.Content>
              <b>{ru ? 'Скидка 20%' : '20% off'}</b>
              {ru ? 'КОД STEPS20' : 'CODE: STEPS20'}
            </ScratchReveal.Content>
            <ScratchReveal.Cover className="silver">
              <Icon name="ScratchReveal" size={35} />
              {ru ? ' Сотрите здесь' : ' Scratch here'}
            </ScratchReveal.Cover>
          </ScratchReveal.Surface>
          {s.revealed ? (
            <button className="mini" onClick={s.reset} type="button">
              {ru ? 'Сбросить' : 'Reset'}
            </button>
          ) : (
            <ScratchReveal.Trigger className="mini">
              {ru ? 'Показать' : 'Reveal'}
            </ScratchReveal.Trigger>
          )}
        </>
      )}
    </ScratchReveal.Root>
  )
}
function GuessLab({ lang }: Props) {
  const ru = lang === 'ru'
  return (
    <Guess.Root initialValue={25} answer={42}>
      {(g) => (
        <div className="widget">
          <span>
            {g.result
              ? ru
                ? 'Правильный ответ'
                : 'Correct answer'
              : ru
                ? 'Сколько проектов?'
                : 'How many projects?'}
          </span>
          <strong>{g.result?.answer ?? g.value}</strong>
          {g.result ? (
            <span>
              {ru ? 'Ваш ответ' : 'Your guess was'} {g.result.guess}
            </span>
          ) : (
            <input
              aria-label={ru ? 'Проекты' : 'Projects'}
              type="range"
              value={g.value}
              onChange={(e) => g.setValue(e.target.valueAsNumber)}
            />
          )}
          <button className="mini" onClick={g.result ? g.reset : g.submit} type="button">
            {g.result ? (ru ? 'Ещё раз' : 'Try again') : ru ? 'Проверить' : 'Check'}
          </button>
        </div>
      )}
    </Guess.Root>
  )
}
function ExpandLab({ lang }: Props) {
  const ru = lang === 'ru'
  return (
    <DrillDown.Root>
      {(s) => (
        <div className="widget">
          <DrillDown.Trigger className="toggle">
            {ru ? '128 проектов' : '128 projects'} <Icon name={s.open ? 'minus' : 'plus'} />
          </DrillDown.Trigger>
          <DrillDown.Content className="counts">
            <div>
              <i style={{ width: '67%' }} />
            </div>
            {ru ? '86 личных · 42 общих' : '86 personal · 42 shared'}
            <DrillDown.Close className="mini">{ru ? 'Свернуть' : 'Close details'}</DrillDown.Close>
          </DrillDown.Content>
        </div>
      )}
    </DrillDown.Root>
  )
}

export function Studio({ lang, children }: Props & { children: ReactNode }) {
  const ru = lang === 'ru'
  const [idx, choose] = useState(0)
  const [run, setRun] = useState(0)
  const Widget = [DeckLab, ScratchLab, GuessLab, ExpandLab][idx] ?? DeckLab
  return (
    <div className="lab" data-current={idx}>
      <div className="labtabs">
        {names.map((name, i) => (
          <button key={name} type="button" aria-pressed={i === idx} onClick={() => choose(i)}>
            <Graphic n={i} />
            <span>
              <b>{name}</b>
              <small>{captions[lang][i]}</small>
            </span>
          </button>
        ))}
      </div>
      <div className="bench">
        <div className="preview">
          <div className="preview-label">
            <span className="live" /> {ru ? 'Демо' : 'Live preview'}
          </div>
          <button
            type="button"
            className="redo"
            onClick={() => setRun(run + 1)}
            aria-label={ru ? 'Начать заново' : 'Restart preview'}
          >
            <Icon name="reset" size={16} />
          </button>
          <Widget lang={lang} key={run} />
        </div>
        <div className="source">{children}</div>
      </div>
    </div>
  )
}
