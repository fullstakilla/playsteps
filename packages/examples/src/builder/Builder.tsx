import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Icon } from '../gallery/art'
import { Sticker } from '../sticker'
import { Scene, StoryPlayer, caption, ink, type Project, type Slide } from './Player'
import { activity, cloneSlide, kinds, makeSlide, template, titleFor, type Kind } from './model'
import { Settings } from './Settings'
import { Export } from './Export'
import { Share } from './Share'

type Snapshot = { project: Project; selected: number }
type Panel = 'add' | 'change' | 'templates' | 'code' | 'share'
type Props = { ru: boolean }

function Modal({
  title,
  close,
  children,
}: {
  title: string
  close: () => void
  children: ReactNode
}) {
  const node = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const dialog = node.current
    dialog?.showModal()
    return () => dialog?.close()
  }, [])
  return (
    <dialog className="pb-modal" aria-label={title} ref={node} onCancel={close}>
      <div className="pb-row">
        <h2>{title}</h2>
        <button
          type="button"
          aria-label={document.documentElement.lang === 'ru' ? 'Закрыть' : 'Close'}
          onClick={close}
        >
          <Icon name="close" />
        </button>
      </div>
      {children}
    </dialog>
  )
}

// Keep interactions live during copy edits. Remount when the mechanism's initial state changes.
function previewKey({ id, activity: a }: Slide) {
  switch (a.kind) {
    case 'CardDeck':
      return id + ':deck:' + a.cards.map((c) => c.id).join(',')
    case 'Flow':
      return id + ':flow:' + a.choices.map((c) => c.id).join(',')
    case 'Guess':
      return id + JSON.stringify(a)
    case 'ScratchReveal':
      return id + ':scratch:' + a.threshold + ':' + a.brush
    default:
      return id + ':' + a.kind
  }
}

function Preview({
  slide,
  ru,
  project,
  index,
  select,
}: {
  slide: Slide
  ru: boolean
  project: Project
  index: number
  select: (i: number) => void
}) {
  const [ready, setReady] = useState(false)
  const count = project.slides.length
  const last = index === count - 1
  const [completed, finish] = useState<Slide>()
  const finished = completed === slide
  return (
    <article
      className="ps-player pb-preview"
      data-dark={ink(slide.color) === '#ffffff' || undefined}
      aria-label={project.name || 'Stories'}
      style={{ background: slide.color, color: ink(slide.color) }}
    >
      <div className="pb-progress" aria-hidden="true">
        {project.slides.map((s, i) => (
          <i key={s.id} style={{ opacity: i <= index ? 1 : 0.22 }} />
        ))}
      </div>
      <div className="pb-index">
        <span>
          {String(index + 1).padStart(2, '0')} / {String(count).padStart(2, '0')}
        </span>
        {slide.seconds > 0 && (
          <span>
            {slide.seconds}
            {ru ? ' с' : ' s'}
          </span>
        )}
      </div>
      <div className="pb-paper">
        {finished ? (
          <div className="ps-scene">
            <Sticker n={2} />
            <h2>{ru ? 'Готово!' : 'All done!'}</h2>
          </div>
        ) : (
          <Scene ru={ru} slide={slide} ready={setReady} />
        )}
      </div>
      <div className="pb-preview-actions">
        {index > 0 && !finished && (
          <button
            className="ps-back"
            type="button"
            aria-label={ru ? 'Назад' : 'Previous'}
            onClick={() => select(index - 1)}
          >
            ←
          </button>
        )}
        <button
          className="ps-next"
          type="button"
          disabled={!finished && slide.required && !ready}
          onClick={() => {
            if (finished) select(0)
            else if (last) finish(slide)
            else select(index + 1)
          }}
        >
          {finished ? (ru ? 'Повторить' : 'Replay') : caption(slide, last, ru)}{' '}
          <span aria-hidden="true">→</span>
        </button>
      </div>
    </article>
  )
}

function initial(ru: boolean): Snapshot {
  return { project: template(ru, 'start'), selected: 0 }
}

const summary = {
  Text: ['Title, text and illustration', 'Заголовок, текст и иллюстрация'],
  Guess: ['Predict a number', 'Угадать число'],
  CardDeck: ['Swipe and flip cards', 'Листать и переворачивать карточки'],
  ScratchReveal: ['Scratch to uncover a prize', 'Стереть слой и открыть приз'],
  DrillDown: ['Expand the details', 'Раскрыть подробности'],
  Flow: ['Choose a path', 'Выбрать ветку сценария'],
}

export function Builder({ ru }: Props) {
  const storage = 'playsteps:builder:v2:' + (ru ? 'ru' : 'en')
  const [current, set] = useState(() => initial(ru))
  const [past, undo] = useState<Snapshot[]>([])
  const [future, redo] = useState<Snapshot[]>([])
  const [panel, show] = useState<Panel | null>(null)
  const [revision, reset] = useState(0)
  const [status, saved] = useState<'ready' | 'saved' | 'offline' | 'loading'>('loading')
  const [dragging, drag] = useState<number | null>(null)
  const list = useRef<HTMLDivElement>(null)
  const editor = useRef<HTMLElement>(null)
  const stage = useRef<HTMLElement>(null)
  const { project, selected: index } = current
  const slides = project.slides
  const slide = slides[index]

  useEffect(() => {
    try {
      const data = localStorage.getItem(storage)
      if (data) {
        const draft: Project = JSON.parse(data)
        if (
          Array.isArray(draft.slides) &&
          draft.slides.length &&
          draft.slides.every((s) => kinds.includes(s.activity.kind))
        ) {
          set({ project: draft, selected: 0 })
          saved('saved')
          return
        }
      }
      saved('ready')
    } catch {
      saved('offline')
    }
  }, [storage])

  function record(next: Snapshot) {
    set(next)
    try {
      localStorage.setItem(storage, JSON.stringify(next.project))
      saved('saved')
    } catch {
      saved('offline')
    }
  }
  function commit(project: Project, selected = index) {
    undo([...past.slice(-79), current])
    redo([])
    record({ project, selected })
  }
  function history(back: boolean) {
    const stack = back ? past : future
    const next = stack.at(-1)
    if (!next) return
    if (back) {
      undo(past.slice(0, -1))
      redo([...future, current])
    } else {
      redo(future.slice(0, -1))
      undo([...past, current])
    }
    record(next)
    reset((n) => n + 1)
  }

  useEffect(() => {
    const container = list.current
    const selected = container?.children[index]
    if (!selected || !container) return
    const bounds = container.getBoundingClientRect()
    const item = selected.getBoundingClientRect()
    container.scrollBy(
      Math.min(0, item.left - bounds.left) + Math.max(0, item.right - bounds.right),
      Math.min(0, item.top - bounds.top) + Math.max(0, item.bottom - bounds.bottom),
    )
  }, [index])

  if (!slide) return null
  const select = (selected: number) => {
    set({ ...current, selected })
    reset((n) => n + 1)
  }
  const change = (patch: Partial<Slide>) =>
    commit({ ...project, slides: slides.map((s) => (s.id === slide.id ? { ...s, ...patch } : s)) })
  function insert(item: Slide) {
    const next = slides.slice()
    next.splice(index + 1, 0, item)
    commit({ ...project, slides: next }, index + 1)
  }
  function move(from: number, to: number) {
    const next = slides.slice()
    const item = next.splice(from, 1)[0]
    if (!item || from === to || to < 0 || to >= slides.length) return
    next.splice(to, 0, item)
    commit({ ...project, slides: next }, to)
  }
  const mobileFocus = (element: HTMLElement | null) => {
    if (matchMedia('(max-width: 760px)').matches) element?.scrollIntoView({ block: 'start' })
  }
  function pick(kind: Kind) {
    if (panel === 'change') {
      if (slide && slide.activity.kind !== kind)
        change({ activity: activity(kind, ru), required: makeSlide(kind, ru, '').required })
    } else insert(makeSlide(kind, ru, crypto.randomUUID()))
    show(null)
  }
  const base = import.meta.env.BASE_URL
  const home = base + (ru ? 'ru/' : '')
  const docs = home + 'docs/'
  const modalTitles = {
    add: ru ? 'Добавить слайд' : 'Add slide',
    change: ru ? 'Сменить компонент' : 'Change component',
    templates: ru ? 'Шаблоны' : 'Templates',
    share: ru ? 'Поделиться историей' : 'Share story',
    code: ru ? 'Код истории' : 'Story code',
  }
  return (
    <div className="pb">
      <header className="pb-top">
        <a href={home} className="pb-brand">
          PlaySteps
        </a>
        <h1>Playground</h1>
        <nav>
          <a href={home + 'stories/'}>{ru ? 'Примеры' : 'Examples'}</a>
          <a href={docs + 'stories/'}>{ru ? 'Документация' : 'Docs'}</a>
          <a href={base + (ru ? 'playground/' : 'ru/playground/')} hrefLang={ru ? 'en' : 'ru'}>
            {ru ? 'EN' : 'RU'}
          </a>
        </nav>
        <button
          type="button"
          className="pb-button code"
          aria-label={modalTitles.code}
          onClick={() => show('code')}
        >
          <Icon name="code" size={18} />
          <span>{ru ? 'Код' : 'Code'}</span>
        </button>
        <button
          type="button"
          className="pb-button share"
          aria-label={modalTitles.share}
          title={modalTitles.share}
          onClick={() => show('share')}
        >
          <Icon name="share" size={18} />
          <span>{ru ? 'Поделиться' : 'Share'}</span>
        </button>
        <StoryPlayer project={project} ru={ru}>
          <Icon name="play" size={15} />
          {ru ? 'Запустить' : 'Play story'}
        </StoryPlayer>
      </header>
      <section className="pb-tools" aria-label={ru ? 'Инструменты истории' : 'Story tools'}>
        <label className="pb-name">
          <input
            aria-label={ru ? 'Название истории' : 'Story name'}
            value={project.name}
            placeholder={ru ? 'Новая история' : 'New story'}
            onChange={(e) => commit({ ...project, name: e.currentTarget.value })}
          />
          <Icon name="pen" size={16} />
        </label>
        <span className="pb-saved">
          {status === 'saved' && (
            <>
              <Icon name="check" size={14} />
              {ru ? 'Сохранено в браузере' : 'Saved locally'}
            </>
          )}
          {status === 'offline' && (ru ? 'Без автосохранения' : 'Autosave unavailable')}
        </span>
        <button type="button" className="pb-templates" onClick={() => show('templates')}>
          <Icon name="layers" size={16} />
          {modalTitles.templates}
        </button>
        <button
          type="button"
          disabled={!past.length}
          aria-label={ru ? 'Отменить' : 'Undo'}
          title={ru ? 'Отменить' : 'Undo'}
          onClick={() => history(true)}
        >
          <Icon name="undo" size={18} />
        </button>
        <button
          type="button"
          disabled={!future.length}
          aria-label={ru ? 'Повторить изменение' : 'Redo'}
          title={ru ? 'Повторить изменение' : 'Redo'}
          onClick={() => history(false)}
        >
          <Icon name="redo" size={18} />
        </button>
      </section>
      <main className="pb-grid">
        <aside className="pb-order" aria-label={ru ? 'Слайды' : 'Slides'}>
          <div className="pb-row">
            <h2>
              {ru ? 'Слайды' : 'Slides'} <small>{slides.length}</small>
            </h2>
            <div className="pb-icons">
              <button
                type="button"
                aria-label={ru ? 'Переместить выше' : 'Move up'}
                title={ru ? 'Переместить выше' : 'Move up'}
                disabled={index === 0}
                onClick={() => move(index, index - 1)}
              >
                <Icon name="up" size={18} />
              </button>
              <button
                type="button"
                aria-label={ru ? 'Переместить ниже' : 'Move down'}
                title={ru ? 'Переместить ниже' : 'Move down'}
                disabled={index === slides.length - 1}
                onClick={() => move(index, index + 1)}
              >
                <Icon name="down" size={18} />
              </button>
            </div>
          </div>
          <div className="pb-list" ref={list}>
            {slides.map((s, i) => (
              <button
                key={s.id}
                type="button"
                draggable

                aria-current={i === index ? 'true' : undefined}
                onDragStart={(e) => {
                  drag(i)
                  e.dataTransfer.setData('text/plain', s.id)
                }}
                onDragOver={(e) => e.preventDefault()}
                onDragEnd={() => drag(null)}
                onDrop={(e) => {
                  e.preventDefault()
                  if (dragging !== null) move(dragging, i)
                  drag(null)
                }}
                onClick={() => select(i)}
              >
                <span className="pb-position">{i + 1}</span>
                <span className="pb-mini" style={{ background: s.color, color: ink(s.color) }}>
                  {s.activity.kind === 'Text' && s.activity.art >= 0 ? (
                    <Sticker n={s.activity.art} />
                  ) : (
                    <Icon name={s.activity.kind} size={24} />
                  )}
                </span>
                <span className="pb-info">
                  <b>{s.title || titleFor(s.activity.kind, ru)}</b>
                  <small>
                    {titleFor(s.activity.kind, ru)}
                    {s.seconds > 0 ? ' · ' + s.seconds + (ru ? ' с' : ' s') : ''}
                  </small>
                </span>
              </button>
            ))}
          </div>
          <button
            type="button"
            className="pb-add"
            aria-label={modalTitles.add}
            onClick={() => show('add')}
          >
            <Icon name="plus" size={18} />
            <span>{modalTitles.add}</span>
          </button>
          <a className="pb-old" href={base + 'playground/gallery/'}>
            {ru ? 'Галерея демо' : 'Demo gallery (RU)'} <Icon name="arrow" size={15} />
          </a>
        </aside>

        <section ref={stage} className="pb-stage" aria-label={ru ? 'Предпросмотр' : 'Preview'}>
          <div className="pb-stagebar">
            <span>
              <i />
              {ru ? 'Предпросмотр' : 'Live preview'}
            </span>
            <button
              type="button"
              aria-label={ru ? 'Сбросить предпросмотр' : 'Reset preview'}
              title={ru ? 'Сбросить предпросмотр' : 'Reset preview'}
              onClick={() => reset((n) => n + 1)}
            >
              <Icon name="reset" size={17} />
            </button>
          </div>
          <Preview
            key={previewKey(slide) + ':' + revision}
            slide={slide}
            ru={ru}
            project={project}
            index={index}
            select={select}
          />
          <div className="pb-pager">
            <button
              type="button"
              aria-label={ru ? 'Предыдущий слайд' : 'Previous slide'}
              disabled={!index}
              onClick={() => select(index - 1)}
            >
              <Icon name="left" size={18} />
            </button>
            {index + 1} / {slides.length}
            <button
              type="button"
              aria-label={ru ? 'Следующий слайд' : 'Next slide'}
              disabled={index === slides.length - 1}
              onClick={() => select(index + 1)}
            >
              <Icon name="right" size={18} />
            </button>
            <button type="button" className="pb-mobile" onClick={() => mobileFocus(editor.current)}>
              <Icon name="pen" size={16} />
              {ru ? 'Настроить' : 'Edit'}
            </button>
          </div>
        </section>

        <aside
          key={slide.id}
          ref={editor}
          className="pb-settings"
          aria-label={ru ? 'Настройки слайда' : 'Slide settings'}
        >
          <div className="pb-row">
            <h2>
              {ru ? 'Слайд' : 'Slide'} {index + 1}
            </h2>
            <div className="pb-icons">
              <button
                type="button"
                aria-label={ru ? 'Дублировать слайд' : 'Duplicate slide'}
                title={ru ? 'Дублировать слайд' : 'Duplicate slide'}
                onClick={() => insert(cloneSlide(slide))}
              >
                <Icon name="copy" size={17} />
              </button>
              <button
                type="button"
                aria-label={ru ? 'Удалить слайд' : 'Delete slide'}
                title={ru ? 'Удалить слайд' : 'Delete slide'}
                disabled={slides.length === 1}
                onClick={() =>
                  commit(
                    { ...project, slides: slides.filter((s) => s !== slide) },
                    Math.min(index, slides.length - 2),
                  )
                }
              >
                <Icon name="trash" size={17} />
              </button>
            </div>
          </div>
          <Settings slide={slide} ru={ru} update={change} choose={() => show('change')} />
          {slide.seconds > 0 && (
            <small>
              {ru ? 'Таймер работает при запуске истории.' : 'Timers run when you play the story.'}
            </small>
          )}
          <button
            type="button"
            className="pb-mobile pb-button"
            onClick={() => mobileFocus(stage.current)}
          >
            {ru ? 'К предпросмотру' : 'Back to preview'} <Icon name="up" size={16} />
          </button>
        </aside>
      </main>
      {panel && (
        <Modal title={modalTitles[panel]} close={() => show(null)}>
          {panel === 'share' ? (
            <Share project={project} ru={ru} />
          ) : panel === 'code' ? (
            <Export ru={ru} project={project} />
          ) : panel === 'templates' ? (
            <>
              <p>
                {ru
                  ? 'Шаблон заменит текущую историю. Изменение можно отменить.'
                  : 'A template replaces this story. You can undo this change.'}
              </p>
              <div className="pb-picks">
                {(['start', 'recap', 'blank'] as const).map((mode, i) => {
                  const item = template(ru, mode)
                  return (
                    <button
                      type="button"
                      key={mode}
                      onClick={() => {
                        commit(item, 0)
                        reset((n) => n + 1)
                        show(null)
                      }}
                    >
                      <Sticker n={i} />
                      <span>
                        {item.name}
                        <small>
                          {mode === 'blank'
                            ? ru
                              ? 'С чистого листа'
                              : 'Start from scratch'
                            : item.slides.map((s) => titleFor(s.activity.kind, ru)).join(' · ')}
                        </small>
                      </span>
                    </button>
                  )
                })}
              </div>
            </>
          ) : (
            <div className="pb-picks">
              {kinds.map((k) => (
                <button type="button" key={k} onClick={() => pick(k)}>
                  <span className="pb-mini" style={{ background: makeSlide(k, ru, '').color }}>
                    <Icon name={k} />
                  </span>
                  <span>
                    {titleFor(k, ru)}
                    <small>{summary[k][ru ? 1 : 0]}</small>
                  </span>
                </button>
              ))}
            </div>
          )}
        </Modal>
      )}
    </div>
  )
}
