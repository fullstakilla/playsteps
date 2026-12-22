import { StrictMode, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { Flow, Guess, CardDeck, ScratchReveal, DrillDown } from 'playsteps'
import './ui.css'
const modes = ['Весь сценарий', 'ScratchReveal', 'Guess', 'CardDeck', 'DrillDown']
const accents = ['#ffcb71', '#f6824b', '#cadcb5', '#faca74', '#c3c0eb']
function Print({ mode }: { mode: number }) {
  return (
    <div className="print">
      <svg
        viewBox="0 0 450 540"
        preserveAspectRatio="xMidYMid slice"
        role="img"
        aria-label="Горное озеро на закате"
      >
        <defs>
          <pattern id="ripple" width="72" height="14" patternUnits="userSpaceOnUse">
            <path d="M0 3h31m8 7h34" stroke="#fef8bb" strokeWidth="2" opacity=".34" />
          </pattern>
          <g id="tree">
            <path d="M0 0l-14 40 6-2-15 29 9-3-18 29 27-4v18H5V89l27 4-18-29 9 3-15-29 6 2Z" />
          </g>
        </defs>
        <path fill={accents[mode]} d="M0 0H450V540H0Z" />
        <circle cx="306" cy="155" r="85" fill="#fff3bc" />
        <path d="M-50 201 49 116l64 56 119-76 83 92 44-31 137 87v90H0Z" fill="#d96842" />
        <path
          d="M-20 240 90 192l62-34 40-12 40-50-14 56-46 56-68 53ZM232 96l97 115-68-46Z"
          fill="#ffe4a8"
        />
        <path d="m-20 115 147 130 51-25 41 35 78-36 107-87 67 74v119H0Z" fill="#42665a" />
        <path d="M0 280q66-20 142 6T322 277l128-33v171H0Z" fill="#84b4a1" />
        <path d="M0 282q66-20 142 6T322 277l128-33v171H0Z" fill="url(#ripple)" />
        <path d="M0 153q61 66 124 105l51 26L0 308ZM450 195 267 293l183 21Z" fill="#193f38" />
        {Array.from({ length: 42 }, (_, n) => {
          const x = n * 11
          return (
            <use
              key={x}
              href="#tree"
              fill="#193f38"
              transform={
                'translate(' +
                x +
                ' ' +
                (x < 156 ? 137 + x * 0.83 : 410 - x * 0.6) +
                ') scale(' +
                (0.13 + (n % 7) * 0.043) +
                ')'
              }
            />
          )
        })}
        <path d="M164 331h52l-10 6h-33Z" fill="#a93820" />
        <path d="m191 327 1-41-22 41Z" fill="#fff4cf" />
        <path d="M0 308q109 37 215 79t235-67v230H0Z" fill="#124238" />
        <path d="M0 372q90 30 180 58t270-95v210H0Z" fill="#092f2b" />
        {[5, 58, 98, 354, 399, 451].map((x, n) => (
          <use
            key={x}
            href="#tree"
            fill="#092f2b"
            transform={
              'translate(' +
              x +
              ' ' +
              [184, 268, 320, 301, 228, 154][n] +
              ') scale(' +
              [2.6, 1.3, 0.83, 1.1, 1.85, 2.7][n] +
              ')'
            }
          />
        ))}
        <g fill="#282d24">
          {[0, 1, 2].map((n) => (
            <path
              key={'bird' + n}
              transform={'translate(' + (62 + n * 32) + ' ' + (87 - (n % 2) * 14) + ')'}
              d="M0 0q11 0 14 6Q22-1 29 1q-9 3-15 10Q8 4 0 0"
            />
          ))}
        </g>
      </svg>
      <div className="posterLabel">АЛТАЙ &nbsp; / &nbsp; 2026</div>
      <div className="caption">
        Два пути
        <br />
        <i>к озеру</i>
      </div>
    </div>
  )
}

function Question({ onAnswer }: { onAnswer?: (guess: number) => void }) {
  return (
    <Guess.Root<number> initialValue={25} answer={42} onSubmit={(r) => onAnswer?.(r.guess)}>
      {(g) =>
        g.result ? (
          <>
            <h1>{g.result.correct ? 'Точно в цель!' : 'А на самом деле…'}</h1>
            <p className="number">42 км</p>
            <p>Ваш ответ — {g.result.guess} км.</p>
            <button type="button" className="main" onClick={g.reset}>
              Ещё попытка
            </button>
          </>
        ) : (
          <>
            <h1>Сколько километров вы прошли за два похода?</h1>
            <label className="range">
              <span className="number">{g.value} км</span>
              <input
                aria-label="Расстояние в километрах"
                type="range"
                min="0"
                max="100"
                value={g.value}
                onChange={(e) => g.setValue(e.currentTarget.valueAsNumber)}
              />
              <span className="ends">
                <span>0 км</span>
                <span>100 км</span>
              </span>
            </label>
            <button className="main" type="button" onClick={g.submit}>
              Проверить
            </button>
          </>
        )
      }
    </Guess.Root>
  )
}
function Details({ text }: { text: string }) {
  return (
    <DrillDown.Root>
      <DrillDown.Trigger className="link" asChild>
        <button type="button">Подробнее</button>
      </DrillDown.Trigger>
      <DrillDown.Content className="details">
        <p>{text}</p>
        <DrillDown.Close className="link">Свернуть</DrillDown.Close>
      </DrillDown.Content>
    </DrillDown.Root>
  )
}
const data = [
  {
    id: 'lake',
    name: 'К озеру',
    value: 18,
    detail: 'По берегу Катуни, затем по хвойной тропе. Набор высоты — 320 м.',
  },
  {
    id: 'peak',
    name: 'К перевалу',
    value: 24,
    detail: 'Подъём по каменистому склону. Набор высоты — 650 м.',
  },
]
function Routes({
  guess,
  done,
  standalone = false,
}: {
  guess?: number
  done?: () => void
  standalone?: boolean
}) {
  return (
    <CardDeck.Root ids={data.map((x) => x.id)}>
      {(deck) => (
        <>
          <h1>Ваши маршруты</h1>
          <p>Маршрут {deck.activeId === 'lake' ? 1 : 2} из 2</p>
          <CardDeck.SwipeArea className="swipe">
            {data.map((route, k) => (
              <CardDeck.Card key={route.id} cardId={route.id} hidden={deck.activeId !== route.id}>
                <ScratchReveal.Root
                  defaultState={{ revealed: standalone || k === 1 }}
                  threshold={0.42}
                  brushSize={46}
                >
                  {(r) => (
                    <>
                      <ScratchReveal.Surface className="ticket">
                        <ScratchReveal.Content>
                          <CardDeck.Front>
                            <span>{route.name}</span>
                            <strong>{route.value} км</strong>
                          </CardDeck.Front>
                          <CardDeck.Back>
                            <strong>{k === 0 ? '3 ч 15 мин' : '5 ч 40 мин'}</strong>
                            <span>Время в пути</span>
                          </CardDeck.Back>
                        </ScratchReveal.Content>
                        <ScratchReveal.Cover data-testid="foil" className="foil">
                          Сотрите слой
                        </ScratchReveal.Cover>
                      </ScratchReveal.Surface>
                      {r.revealed ? (
                        <div className="row">
                          <CardDeck.Flip className="link">Перевернуть</CardDeck.Flip>
                          <Details text={route.detail} />
                        </div>
                      ) : (
                        <ScratchReveal.Trigger className="link">
                          Открыть сразу
                        </ScratchReveal.Trigger>
                      )}
                    </>
                  )}
                </ScratchReveal.Root>
              </CardDeck.Card>
            ))}
          </CardDeck.SwipeArea>
          <div className="row">
            <button
              className="minor"
              type="button"
              onClick={deck.previous}
              disabled={!deck.canPrevious}
            >
              ← Назад
            </button>
            {deck.canNext ? (
              <button type="button" className="main" onClick={deck.next}>
                Второй путь →
              </button>
            ) : done ? (
              <button className="main" type="button" onClick={done}>
                К итогам →
              </button>
            ) : (
              <button className="main" type="button" onClick={deck.reset}>
                Сначала
              </button>
            )}
          </div>
          {guess !== undefined && <p className="small">Ваш прогноз — {guess} км</p>}
        </>
      )}
    </CardDeck.Root>
  )
}
function Recap() {
  const [guess, setGuess] = useState(25)
  return (
    <Flow.Root>
      <Flow.Step id="estimate">
        {(f) => (
          <>
            <div className="over">01 / 03 · Прогноз</div>
            <Question
              onAnswer={(value) => {
                setGuess(value)
                f.next()
              }}
            />
          </>
        )}
      </Flow.Step>
      <Flow.Step id="trails">
        {(f) => (
          <>
            <div className="over">02 / 03 · Маршруты</div>
            <Routes guess={guess} done={f.next} />
          </>
        )}
      </Flow.Step>
      <Flow.Step id="summary">
        {(f) => (
          <>
            <div className="over">03 / 03 · Итог</div>
            <h1>{guess === 42 ? 'Точно в цель!' : 'За два похода'}</h1>
            <strong className="number">42 км</strong>
            <p>Ваш прогноз — {guess} км. Общее время в движении — 8 ч 55 мин.</p>
            <Details text="Озеро — 18 км. Перевал — 24 км. Суммарный набор высоты — 970 м." />
            <div className="row">
              <button className="minor" type="button" onClick={f.previous}>
                ← Назад
              </button>
              <button type="button" className="main" onClick={f.restart}>
                Ещё раз
              </button>
            </div>
          </>
        )}
      </Flow.Step>
    </Flow.Root>
  )
}
function Coupon() {
  return (
    <>
      <h1>Приз за первый поход</h1>
      <ScratchReveal.Root>
        {(r) => (
          <>
            <ScratchReveal.Surface className="ticket">
              <ScratchReveal.Content>
                <strong>TRAIL15</strong>
                <span>Скидка 15% на прокат</span>
              </ScratchReveal.Content>
              <ScratchReveal.Cover className="foil">Сотрите слой</ScratchReveal.Cover>
            </ScratchReveal.Surface>
            {r.revealed ? (
              <button type="button" className="main" onClick={r.reset}>
                Повторить
              </button>
            ) : (
              <ScratchReveal.Trigger className="main">Открыть сразу</ScratchReveal.Trigger>
            )}
          </>
        )}
      </ScratchReveal.Root>
    </>
  )
}
function App() {
  const [mode, select] = useState(0)
  return (
    <main>
      <header>
        <span className="logo">
          <svg width="37" height="32" viewBox="0 0 37 32" aria-hidden="true">
            <path fill="currentColor" d="M0 29 12 6l4 8L22 1l15 28H24l-4-9-5 9Z" />
          </svg>
          Тропы
        </span>
        <span>PlaySteps / Playground</span>
      </header>
      <nav aria-label="Режим">
        {modes.map((item, k) => (
          <button type="button" key={item} aria-pressed={k === mode} onClick={() => select(k)}>
            {item}
          </button>
        ))}
      </nav>
      <article>
        <Print mode={mode} />
        <section key={mode} className="panel">
          {mode === 0 ? (
            <Recap />
          ) : (
            <div className="single">
              <div className="over">{modes[mode]}</div>
              {mode === 1 ? (
                <Coupon />
              ) : mode === 2 ? (
                <Question />
              ) : mode === 3 ? (
                <Routes standalone />
              ) : (
                <>
                  <h1>Набор высоты</h1>
                  <strong className="number">970 м</strong>
                  <Details text="У озера вы поднялись на 320 м, а на перевале ещё на 650 м." />
                </>
              )}
            </div>
          )}
        </section>
      </article>
      <footer>Демонстрационные данные · Алтай, 2026</footer>
    </main>
  )
}
const container = document.getElementById('root')
if (container)
  createRoot(container).render(
    <StrictMode>
      <App />
    </StrictMode>,
  )
