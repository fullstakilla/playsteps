import { useEffect, useState } from 'react'
import { Sticker } from '../sticker'
import { StoryPlayer, type Project } from './Player'
import { readStory } from './link'
import './viewer.css'

export function Viewer({ ru }: { ru: boolean }) {
  const [project, setProject] = useState<Project | null>()
  useEffect(() => {
    let request = 0
    function load() {
      const current = ++request
      setProject(undefined)
      readStory(location.hash).then(
        (story) => {
          if (current === request) setProject(story)
        },
        () => {
          if (current === request) setProject(null)
        },
      )
    }
    load()
    window.addEventListener('hashchange', load)
    return () => {
      request++
      window.removeEventListener('hashchange', load)
    }
  }, [])

  if (project === undefined)
    return <p role="status">{ru ? 'Открываем историю…' : 'Opening story…'}</p>

  return (
    <section className="pv-card">
      <Sticker n={project ? 0 : 1} />
      {project ? (
        <>
          <h1>{project.name.trim() || (ru ? 'История' : 'Story')}</h1>
          <StoryPlayer project={project} ru={ru} defaultOpen>
            {ru ? 'Пройти ещё раз' : 'Play again'}
          </StoryPlayer>
        </>
      ) : (
        <>
          <h1>{ru ? 'Не удалось открыть историю' : 'Couldn’t open this story'}</h1>
          <p>
            {ru
              ? 'Проверьте, что ссылка скопирована целиком, или попросите автора прислать новую.'
              : 'Check that you copied the whole link or ask the author for a new one.'}
          </p>
        </>
      )}
    </section>
  )
}
