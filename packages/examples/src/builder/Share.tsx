import { useEffect, useRef, useState } from 'react'
import { Icon } from '../gallery/art'
import { storyLink } from './link'
import type { Project } from './Player'

export function Share({ project, ru }: { project: Project; ru: boolean }) {
  const [url, setUrl] = useState<string>()
  const [status, setStatus] = useState<'ready' | 'copied' | 'manual' | 'error'>('ready')
  const input = useRef<HTMLInputElement>(null)
  const local = ['localhost', '127.0.0.1', '[::1]'].includes(location.hostname)
  useEffect(() => {
    let active = true
    storyLink(project, ru, new URL(import.meta.env.BASE_URL, location.origin).href).then(
      (link) => {
        if (active) setUrl(link ?? '')
      },
      () => {
        if (active) setStatus('error')
      },
    )
    return () => {
      active = false
    }
  }, [project, ru])

  async function copy() {
    if (!url) return
    try {
      await navigator.clipboard.writeText(url)
      setStatus('copied')
    } catch {
      input.current?.focus()
      input.current?.select()
      setStatus('manual')
    }
  }

  if (status === 'error')
    return (
      <p role="alert">
        {ru
          ? 'Не удалось создать ссылку. Попробуйте обновить браузер.'
          : 'Could not create a link. Try updating your browser.'}
      </p>
    )
  if (url === '')
    return (
      <p role="alert">
        {ru
          ? 'История слишком большая для ссылки. Сократите текст или уберите несколько слайдов.'
          : 'This story is too large for a link. Shorten the text or remove a few slides.'}
      </p>
    )
  if (!url) return <p role="status">{ru ? 'Создаём ссылку…' : 'Creating link…'}</p>
  return (
    <div className="pb-sharing">
      <p>
        {ru
          ? 'По ссылке откроется только плеер. В ней сохранена текущая версия истории, включая ответы и награды. После правок создайте новую ссылку.'
          : 'The link opens the player only. It includes a snapshot of this story, including answers and rewards. Create a new link after making edits.'}
      </p>
      <input
        ref={input}
        aria-label={ru ? 'Ссылка на историю' : 'Story link'}
        readOnly
        value={url}
        onFocus={(e) => e.currentTarget.select()}
      />
      <div className="pb-share-actions">
        <a className="pb-button" href={url} target="_blank" rel="noopener noreferrer">
          {ru ? 'Открыть' : 'Open story'} <Icon name="external" size={16} />
        </a>
        <button type="button" className="pb-button solid" onClick={copy} aria-live="polite">
          <Icon name={status === 'copied' ? 'check' : 'copy'} size={16} />
          {status === 'copied'
            ? ru
              ? 'Скопировано'
              : 'Copied'
            : ru
              ? 'Копировать ссылку'
              : 'Copy link'}
        </button>
      </div>
      {status === 'manual' && (
        <p role="status">
          {ru
            ? 'Ссылка выделена. Скопируйте её вручную.'
            : 'The link is selected. Copy it manually.'}
        </p>
      )}
      {local && (
        <p className="pb-local">
          {ru
            ? 'Сейчас сайт запущен локально. Ссылка откроется только на этом устройстве.'
            : 'This site is running locally. The link only works on this device.'}
        </p>
      )}
    </div>
  )
}
