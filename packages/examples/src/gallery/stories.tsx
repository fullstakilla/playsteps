import { useCallback, useEffect, useRef, useState } from 'react'
import { Flow, useFlow } from 'playsteps'
import { Icon, Cup, Mountains, Planet, SoundArt } from './art'
import {
  Deck,
  Distance,
  Scratch,
  Next,
  Details,
  Stats,
  Question,
  genres,
  questions,
} from './mechanics'

export const steps = [
  ['cover', 'distance', 'routes', 'award', 'stats'],
  ['welcome', 'style', 'mood', 'mix'],
  ['gift', 'coupon', 'order', 'receipt'],
  ['space', ...questions.map((_, i) => 'q' + (i + 1)), 'score'],
]
export const hints = [
  ['Flow', 'Guess', 'CardDeck', 'ScratchReveal', 'DrillDown'],
  ['Flow', 'CardDeck', 'Flow', 'DrillDown'],
  ['Flow', 'ScratchReveal', 'Flow', 'DrillDown'],
  ['Flow', ...questions.map(() => 'Guess'), 'Flow'],
]
const brands = ['ТРЕЙЛ', 'бит.', 'Мякоть', 'ОРБИТА']
export function Bar({ index }: { index: number }) {
  const flow = useFlow()
  return (
    <div className="story-bar">
      <nav className="strips" aria-label={`Шаг ${flow.index + 1} из ${flow.count}`}>
        {steps[index]?.map((id, i) => (
          <button
            type="button"
            aria-label={'Шаг ' + (i + 1)}
            aria-current={flow.currentId === id ? 'step' : undefined}
            key={id}
            disabled={i > flow.index || flow.currentId === id}
            className={i <= flow.index ? 'done' : ''}
            onClick={() => flow.goTo(id)}
          />
        ))}
      </nav>
      <div className="branding">
        {flow.canPrevious ? (
          <button type="button" onClick={flow.previous} className="back" aria-label="На шаг назад">
            <Icon name="back" size={20} />
          </button>
        ) : null}
        <b>
          <Icon name={['mountain', 'music', 'coffee', 'space'][index] ?? 'music'} size={26} />
          {brands[index]}
        </b>
        <span>
          {flow.index === 0
            ? ['2026', 'МУЗЫКА', 'КЛУБ', 'КВИЗ'][index]
            : hints[index]?.[flow.index]}
        </span>
      </div>
    </div>
  )
}

export function Travel() {
  return (
    <Flow.Root>
      <Flow.Step id="cover" className="cover">
        {(flow) => (
          <>
            <Mountains />
            <Bar index={0} />
            <h1>
              Твой год
              <br />в пути
              <svg viewBox="0 0 170 20" aria-hidden="true">
                <path
                  d="M4 13Q64-3 165 9 115 7 28 17"
                  stroke="currentColor"
                  strokeWidth="5"
                  strokeLinecap="round"
                  fill="none"
                />
              </svg>
            </h1>
            <Next go={flow.next}>Смотреть итоги</Next>
          </>
        )}
      </Flow.Step>
      <Flow.Step id="distance" className="distance-page">
        {(f) => (
          <>
            <Bar index={0} />
            <Distance go={f.next} />
          </>
        )}
      </Flow.Step>
      <Flow.Step id="routes">
        {(f) => (
          <>
            <Bar index={0} />
            <Deck go={f.next} />
          </>
        )}
      </Flow.Step>
      <Flow.Step id="award">
        {(f) => (
          <>
            <Bar index={0} />
            <Scratch go={f.next} />
          </>
        )}
      </Flow.Step>
      <Flow.Step id="stats">
        {(f) => (
          <>
            <Bar index={0} />
            <Stats restart={f.restart} />
          </>
        )}
      </Flow.Step>
    </Flow.Root>
  )
}

// A finite, locally synthesized preview. No streamed tracks or autoplay.
function Preview({ genre, mood }: { genre: number; mood: number }) {
  const audio = useRef<AudioContext | null>(null)
  const [playing, setPlaying] = useState(false)
  const { currentId } = useFlow()
  const stop = useCallback(() => {
    const ctx = audio.current
    audio.current = null
    if (ctx) void ctx.close()
  }, [])
  useEffect(() => {
    if (currentId !== 'mix') setPlaying(false)
    return stop
  }, [currentId, stop])
  function listen() {
    if (playing) {
      stop()
      setPlaying(false)
      return
    }
    const ctx = new AudioContext()
    audio.current = ctx
    void ctx.resume().catch(() => {
      // A quick stop can close the context while the browser is still starting it.
      if (audio.current === ctx) {
        stop()
        setPlaying(false)
      }
    })
    setPlaying(true)
    const beat = 60 / ([98, 134, 74][mood] ?? 98)
    const output = ctx.createGain()
    output.gain.value = 0.45
    output.connect(ctx.destination)
    function note(
      pitch: number,
      when: number,
      length: number,
      volume: number,
      type: OscillatorType = 'sine',
    ) {
      const voice = ctx.createOscillator(),
        envelope = ctx.createGain()
      voice.type = type
      voice.frequency.value = 440 * 2 ** ((pitch - 69) / 12)
      envelope.gain.setValueAtTime(0, when)
      envelope.gain.linearRampToValueAtTime(volume, when + 0.016)
      envelope.gain.exponentialRampToValueAtTime(0.0001, when + length)
      voice.connect(envelope).connect(output)
      voice.start(when)
      voice.stop(when + length + 0.02)
      return voice
    }
    const start = ctx.currentTime + 0.04
    const chords = [
      [53, 57, 60, 64],
      [48, 52, 55, 59],
      [55, 59, 62, 65],
      [50, 53, 57, 60],
    ]
    const melody =
      [
        [0, 2, 1, 2, 3, 2, 0, 1],
        [0, 2, 3, 2, 0, 2, 3, 1],
        [2, 1, 0, 2, 3, 2, 1, 0],
      ][genre] ?? []
    chords.forEach((chord, bar) => {
      const at = start + bar * beat * 4
      chord.forEach((pitch, j) => {
        note(pitch, at + j * 0.015, beat * 3, 0.085, genre === 1 ? 'triangle' : 'sine')
      })
      for (let k = 0; k < 8; k++) {
        const t = at + (k * beat) / 2 + (k % 2 && genre === 2 ? beat * 0.095 : 0)
        const pitch = chord[melody[k] ?? 0] ?? 60
        if (k % 2 === 0 || mood !== 2)
          note(pitch + 12, t, beat * 0.93, 0.13, genre === 0 ? 'triangle' : 'sine')
        if (k % 4 === 0) note((chord[0] ?? 55) - 12, t, beat * 1.7, 0.22, 'triangle')
        if (k % 2 === 0 && mood !== 2)
          note(38, t, 0.21, 0.23).frequency.exponentialRampToValueAtTime(40, t + 0.12)
        if (k % 2 && mood === 1) note(102, t, 0.055, 0.024, 'triangle')
      }
    })
    const last = note(72, start + beat * 16, beat, 0.12)
    last.onended = () => {
      if (audio.current === ctx) {
        stop()
        setPlaying(false)
      }
    }
  }
  return (
    <button className="preview" type="button" onClick={listen} aria-pressed={playing}>
      <Icon name={playing ? 'pause' : 'play'} size={15} />
      {playing ? 'Остановить' : 'Послушать микс'}
    </button>
  )
}

const moods = ['Для работы', 'На пробежку', 'Для отдыха']
export function Music() {
  const [genre, setGenre] = useState(0)
  const [mood, setMood] = useState(0)
  return (
    <Flow.Root>
      <Flow.Step id="welcome" className="music-welcome">
        {(f) => (
          <>
            <Bar index={1} />
            <SoundArt />
            <h1>
              Музыка
              <br />
              под тебя<span>.</span>
            </h1>
            <p>Два выбора — и твой первый микс готов.</p>
            <Next go={f.next}>Настроить звук</Next>
          </>
        )}
      </Flow.Step>
      <Flow.Step id="style">
        {(f) => (
          <>
            <Bar index={1} />
            <Deck
              select={(i) => {
                setGenre(i)
                f.next()
              }}
            />
          </>
        )}
      </Flow.Step>
      <Flow.Step id="mood">
        {(f) => (
          <>
            <Bar index={1} />
            <h2>Что в планах?</h2>
            <p>Подберём ритм под твоё настроение.</p>
            <div className="choices">
              {moods.map((m, i) => (
                <button
                  type="button"
                  key={m}
                  onClick={() => {
                    setMood(i)
                    f.next()
                  }}
                >
                  <Icon name={['music', 'mountain', 'coffee'][i] ?? 'music'} />
                  {m}
                  <Icon name="right" />
                </button>
              ))}
            </div>
          </>
        )}
      </Flow.Step>
      <Flow.Step id="mix">
        {(f) => (
          <>
            <Bar index={1} />
            <h2>Твой микс</h2>
            <div className="mix">
              <SoundArt tone={['#fd8053', '#bbe4ff', '#f2caec'][genre]} />
              <b>{genres[genre]?.[2]}</b>
              <span>
                {genres[genre]?.[0]} · {moods[mood]}
              </span>
              <Preview genre={genre} mood={mood} />
            </div>
            <Details label="Как собран микс?">
              {genres[genre]?.[3]}{' '}
              {
                [
                  'Ровный ритм для концентрации.',
                  'Быстрый темп для пробежки.',
                  'Спокойный ритм без резких переходов.',
                ][mood]
              }
            </Details>
            <Next go={f.restart} icon="reset">
              Собрать другой
            </Next>
          </>
        )}
      </Flow.Step>
    </Flow.Root>
  )
}

const drinks = ['Капучино', 'Латте', 'Флэт уайт']
export function Cafe() {
  const [drink, setDrink] = useState(0)
  return (
    <Flow.Root>
      <Flow.Step id="gift" className="cafe-gift">
        {(f) => (
          <>
            <Bar index={2} />
            <h1>
              Есть кое-что
              <br />
              для тебя!
            </h1>
            <Cup />
            <p>
              Пятая покупка в «Мякоти».
              <br />
              Пора открыть подарок.
            </p>
            <Next go={f.next}>Забрать подарок</Next>
          </>
        )}
      </Flow.Step>
      <Flow.Step id="coupon">
        {(f) => (
          <>
            <Bar index={2} />
            <Scratch kind="coffee" go={f.next} />
          </>
        )}
      </Flow.Step>
      <Flow.Step id="order">
        {(f) => (
          <>
            <Bar index={2} />
            <h2>Что наливаем?</h2>
            <p>Один напиток на выбор.</p>
            <div className="choices">
              {drinks.map((d, i) => (
                <button
                  key={d}
                  type="button"
                  onClick={() => {
                    setDrink(i)
                    f.next()
                  }}
                >
                  <Icon name="coffee" />
                  {d}
                  <span>{i === 2 ? 200 : 300} мл</span>
                </button>
              ))}
            </div>
          </>
        )}
      </Flow.Step>
      <Flow.Step id="receipt">
        {(f) => (
          <>
            <Bar index={2} />
            <h2>Твой купон</h2>
            <div className="receipt">
              <Icon name="coffee" size={35} />
              <b>{drinks[drink]} · 0 ₽</b>
              <div className="barcode" />
              <span>DEMO · 0852 504{drink}</span>
            </div>
            <Details label="Условия подарка">
              Купон показан для примера. Его нельзя обменять на напиток или деньги.
            </Details>
            <Next go={f.restart} icon="reset">
              Попробовать снова
            </Next>
          </>
        )}
      </Flow.Step>
    </Flow.Root>
  )
}

export function Space() {
  const [answers, setAnswers] = useState<boolean[]>([])
  const score = answers.filter(Boolean).length
  const quizStep = (i: number) => (
    <Flow.Step id={'q' + (i + 1)} key={i} className="question">
      {(f) => (
        <>
          <Bar index={3} />
          <Question
            index={i}
            record={(correct) =>
              setAnswers((old) => {
                const a = old.slice()
                a[i] = correct
                return a
              })
            }
            go={f.next}
          />
        </>
      )}
    </Flow.Step>
  )

  return (
    <Flow.Root>
      <Flow.Step id="space" className="space-intro">
        {(f) => (
          <>
            <Bar index={3} />
            <h1>
              Далеко ли
              <br />
              ты улетишь?
            </h1>
            <Planet />
            <p>Три вопроса о Солнечной системе.</p>
            <Next go={f.next}>На старт</Next>
          </>
        )}
      </Flow.Step>
      {questions.map((_, i) => quizStep(i))}
      <Flow.Step id="score">
        {(f) => (
          <>
            <Bar index={3} />
            <h2>
              {['Время взлетать', 'Первый полёт', 'Знаток планет', 'Космический эксперт'][score]}
            </h2>
            <div className="score">
              {score}
              <span> / {questions.length}</span>
            </div>
            <div className="results">
              {questions.map((q, i) => (
                <div key={q.answer}>
                  <Icon name={answers[i] ? 'check' : 'close'} />
                  {q.answer}
                  <small>{answers[i] ? 'Верно' : 'Ошибка'}</small>
                </div>
              ))}
            </div>
            <Next
              go={() => {
                setAnswers([])
                f.restart()
              }}
              icon="reset"
            >
              Пройти заново
            </Next>
          </>
        )}
      </Flow.Step>
    </Flow.Root>
  )
}

export function Solo({ index, name }: { index: number; name: string }) {
  return (
    <div className="solo-page">
      <div className="branding">
        <b>
          <Icon name={name} />
          {name}
        </b>
        <span>Демо</span>
      </div>
      {
        [
          <Scratch key="scratch" kind="solo" />,
          <Distance key="distance" />,
          <Deck key="deck" />,
          <Stats key="stats" />,
        ][index]
      }
    </div>
  )
}
