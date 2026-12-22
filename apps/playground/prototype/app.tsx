// Four story variations and four standalone components at /prototype/?variant=trip.
import { useEffect, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { Icon, Mark, Thumb } from './art'
import { Travel, Music, Cafe, Space, Solo } from './stories'
import storySource from './stories.tsx?raw'
import uiSource from './mechanics.tsx?raw'
import artSource from './art.tsx?raw'
import css from './style.css?raw'
import '@fontsource-variable/golos-text'
import './style.css'

const scenarios = [
  ['trip', 'Год в пути', 'Итоги года'],
  ['music', 'Мой звук', 'Онбординг'],
  ['cafe', 'Кофе в подарок', 'Лояльность'],
  ['quiz', 'Космоквиз', 'Викторина'],
] as const
const mechanics = ['ScratchReveal', 'Guess', 'CardDeck', 'DrillDown']
const ids: string[] = [...scenarios.map((x) => x[0]), ...mechanics.map((s) => s.toLowerCase())]
const titles: string[] = [...scenarios.map((x) => x[1]), ...mechanics]
const examples = [Travel, Music, Cafe, Space]
const route = () =>
  Math.max(
    0,
    ids.indexOf((new URLSearchParams(location.search).get('variant') ?? 'trip').toLowerCase()),
  )
const getFunction = (src: string, name: string) => {
  const i = src.indexOf('export function ' + name + '(')
  const end = src.indexOf('\n}', i)
  return src.slice(i, end + 2)
}
const mapped = ['Travel', 'Music', 'Cafe', 'Space', 'Scratch', 'Distance', 'Deck', 'Stats']
const usage = [
  'Flow объединяет прогноз, колоду, стирание и статистику. Вернись на шаг назад, чтобы проверить сохранение состояния.',
  'Карточки жанров можно листать и переворачивать. Выбранный жанр и настроение определяют микс.',
  'ScratchReveal открывает подарок, а DrillDown показывает условия купона. Это демонстрационные данные.',
  'Guess сравнивает выбранный вариант с ответом. DrillDown раскрывает факт о планете. Flow ведёт к результату.',
  'Настрой размер кисти и порог открытия. Слой реагирует на мышь и касание. Кнопка позволяет открыть его с клавиатуры.',
  'Выбери число на шкале. До отправки значение можно менять, после отправки Guess показывает результат.',
  'Листай открытки вбок, переворачивай и возвращайся. Колода помнит, какие карточки уже перевёрнуты.',
  'Раскрой несколько строк. Каждый блок хранит своё состояние. Escape внутри блока сворачивает его.',
]

function Code({ index, close }: { index: number; close: () => void }) {
  const ref = useRef<HTMLDialogElement>(null)
  const pre = useRef<HTMLPreElement>(null)
  const [file, setFile] = useState(0)
  const [copy, setCopy] = useState('Копировать')
  const sources = [
    getFunction(index < 4 ? storySource : uiSource, mapped[index] ?? 'Travel'),
    storySource,
    uiSource,
    css,
    artSource,
  ]
  const snippet = sources[file] ?? uiSource
  useEffect(() => {
    const el = ref.current
    if (!el) return
    el.showModal()
    return () => el.close()
  }, [])
  async function clipboard() {
    try {
      await navigator.clipboard.writeText(snippet)
      setCopy('Скопировано')
    } catch {
      const range = document.createRange()
      if (!pre.current) return
      range.selectNodeContents(pre.current)
      const selection = window.getSelection()
      selection?.removeAllRanges()
      selection?.addRange(range)
      setCopy(document.execCommand('copy') ? 'Скопировано' : 'Код выделен')
    }
    setTimeout(() => setCopy('Копировать'), 2200)
  }
  return (
    <dialog ref={ref} aria-label="Код примера" onCancel={close} className="codebox">
      <div className="dialog-top">
        <h2>{titles[index]}</h2>
        <button type="button" className="round" onClick={close} aria-label="Закрыть">
          <Icon name="close" />
        </button>
      </div>
      <p>{usage[index]}</p>
      <div className="tabs">
        {['Фрагмент', 'stories.tsx', 'mechanics.tsx', 'style.css', 'art.tsx'].map((t, i) => (
          <button
            type="button"
            key={t}
            aria-pressed={i === file}
            onClick={() => {
              setFile(i)
              setCopy('Копировать')
              pre.current?.scrollTo(0, 0)
            }}
          >
            {t}
          </button>
        ))}
      </div>
      <pre ref={pre}>
        <code>{snippet}</code>
      </pre>
      <div className="dialog-footer">
        <small>playsteps · React + TypeScript</small>
        <button type="button" className="black" onClick={clipboard}>
          <Icon name={copy === 'Скопировано' ? 'check' : 'copy'} size={17} />
          {copy}
        </button>
      </div>
    </dialog>
  )
}

function Library({ index, choose }: { index: number; choose: (i: number) => void }) {
  return (
    <>
      <h2>Сценарии</h2>
      <div className="list">
        {scenarios.map(([id, title, sub], i) => (
          <button
            type="button"
            key={id}
            onClick={() => choose(i)}
            aria-current={index === i ? 'page' : undefined}
          >
            <Thumb index={i} />
            <span>
              <b>{title}</b>
              <small>{sub}</small>
            </span>
            {i === index && <i />}
          </button>
        ))}
      </div>
      <hr />
      <h2>Компоненты</h2>
      <div className="list shortcuts">
        {mechanics.map((n, i) => (
          <button
            type="button"
            key={n}
            onClick={() => choose(i + 4)}
            aria-current={index === i + 4 ? 'page' : undefined}
          >
            <Icon name={n} size={20} />
            {n}
            {i + 4 === index && <i />}
          </button>
        ))}
      </div>
    </>
  )
}

function Switcher({
  index,
  move,
  show,
}: {
  index: number
  move: (step: number) => void
  show: () => void
}) {
  const label = index < 4 ? 'Сценарий' : 'Компонент'
  return (
    <nav className="switch" aria-label="Переключение демо">
      <button type="button" aria-label="Предыдущий пример" onClick={() => move(-1)}>
        <Icon name="left" size={18} />
      </button>
      <button type="button" aria-label="Все примеры" className="switch-label" onClick={show}>
        <b>{titles[index]}</b>
        <span>
          {label} {(index % 4) + 1} / 4
        </span>
        <Icon name="down" size={15} />
      </button>
      <button type="button" aria-label="Следующий пример" onClick={() => move(1)}>
        <Icon name="right" size={18} />
      </button>
    </nav>
  )
}

function App() {
  const [index, setIndex] = useState(route)
  const [take, setTake] = useState(0)
  const [menu, setMenu] = useState(false)
  const [code, setCode] = useState(false)
  const [focus, setFocus] = useState(false)
  const ref = useRef<HTMLDialogElement>(null)
  function choose(i: number) {
    setMenu(false)
    const url = new URL(location.href)
    url.searchParams.set('variant', ids[i] ?? 'trip')
    try {
      history.replaceState(null, '', url.href)
    } catch {
      /* Some local previews disallow URL changes. */
    }
    setIndex(i)
  }
  function move(step: number) {
    choose((index < 4 ? 0 : 4) + (((index % 4) + step + 4) % 4))
  }
  useEffect(() => {
    if (menu) ref.current?.showModal()
    else ref.current?.close()
  }, [menu])
  useEffect(() => {
    console.debug('PlaySteps', {
      variant: ids[index],
      title: titles[index],
      mode: index < 4 ? 'Flow' : 'standalone',
      take,
    })
    document.title = 'PlaySteps · ' + titles[index]
  }, [index, take])
  useEffect(() => {
    const keys = (event: KeyboardEvent) => {
      if (event.defaultPrevented || event.ctrlKey || event.metaKey || event.altKey || code || menu)
        return
      if (event.key === 'Escape') {
        setFocus(false)
        return
      }
      if ((event.target as HTMLElement)?.closest?.('input,textarea,select,[contenteditable]'))
        return
      if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
        event.preventDefault()
        move(event.key === 'ArrowLeft' ? -1 : 1)
      }
    }
    window.addEventListener('keydown', keys)
    return () => window.removeEventListener('keydown', keys)
  })
  const Story = examples[index]
  return (
    <div className={'shell' + (focus ? ' focus-mode' : '')}>
      <header className="top">
        <button
          type="button"
          className="mobile-nav"
          aria-label="Открыть меню"
          onClick={() => setMenu(true)}
        >
          <Icon name="menu" />
        </button>
        <div className="logo">
          <Mark />
          PlaySteps
        </div>
        <div className="product">Playground</div>
        <div className="tools">
          <button
            type="button"
            className="again"
            aria-label="Начать заново"
            title="Начать заново"
            onClick={() => setTake((t) => t + 1)}
          >
            <Icon name="reset" size={18} />
            <span>Заново</span>
          </button>
          <button
            type="button"
            className="black"
            onClick={() => setCode(true)}
            aria-label="Код примера"
          >
            <Icon name="code" size={18} />
            <span>Код примера</span>
          </button>
        </div>
      </header>
      <aside className="rail">
        <Library index={index} choose={choose} />
      </aside>
      <main className="stage">
        <div className="corner">
          {focus && (
            <button
              type="button"
              className="round"
              aria-label="Начать заново"
              onClick={() => setTake((t) => t + 1)}
            >
              <Icon name="reset" size={18} />
            </button>
          )}
          <button
            type="button"
            className="round"
            aria-label={focus ? 'Выйти из фокуса' : 'На весь экран'}
            title={focus ? 'Выйти из фокуса (Esc)' : 'На весь экран'}
            onClick={() => setFocus((f) => !f)}
          >
            <Icon name={focus ? 'shrink' : 'expand'} size={19} />
          </button>
        </div>
        <div className="frame">
          <article
            key={index + '-' + take}
            className={'poster theme' + index}
            aria-label={titles[index]}
          >
            {Story ? <Story /> : <Solo index={index - 4} name={titles[index] ?? ''} />}
          </article>
        </div>
        {import.meta.env.MODE !== 'production' && !focus && (
          <Switcher index={index} move={move} show={() => setMenu(true)} />
        )}
      </main>
      {menu && (
        <dialog
          className="menu"
          ref={ref}
          onCancel={() => setMenu(false)}
          aria-label="Выбор примера"
        >
          <button
            type="button"
            className="round close"
            aria-label="Закрыть"
            onClick={() => setMenu(false)}
          >
            <Icon name="close" />
          </button>
          <Library index={index} choose={choose} />
        </dialog>
      )}
      {code && <Code index={index} close={() => setCode(false)} />}
    </div>
  )
}
const root = document.getElementById('root')
if (root) createRoot(root).render(<App />)
