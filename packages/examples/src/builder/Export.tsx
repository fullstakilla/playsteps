import { useState } from 'react'
import type { Project } from './Player'
import player from './Player.tsx?raw'
import stickers from '../sticker.tsx?raw'
import css from './story.css?raw'
import { Icon } from '../gallery/art'

export function Export({ project, ru }: { project: Project; ru: boolean }) {
  const [file, select] = useState(0)
  const [copied, setCopied] = useState('')
  const app = `'use client'

import { StoryPlayer, type Project } from './Player'

const project: Project = ${JSON.stringify(project, null, 2)}

export default function MyStory() {
  return <StoryPlayer project={project} ru={${ru}} />
}
`
  const files = [
    { name: 'MyStory.tsx', source: app },
    { name: 'Player.tsx', source: player.replace("'../sticker'", "'./sticker'") },
    { name: 'sticker.tsx', source: stickers },
    { name: 'story.css', source: css },
  ]
  const active = files[file] ?? files[0]
  if (!active) return null
  return (
    <>
      <p>
        {ru
          ? 'Сохраните четыре файла в одной папке и подключите MyStory в React. Нужна локальная версия playsteps 0.2.0.'
          : 'Save all four files together and render MyStory in React. Requires the local playsteps 0.2.0 preview.'}
      </p>
      <div className="pb-files">
        {files.map((f, i) => (
          <button
            type="button"
            aria-pressed={i === file}
            key={f.name}
            onClick={() => {
              select(i)
              setCopied('')
            }}
          >
            {f.name}
          </button>
        ))}
      </div>
      <pre key={file}>
        <code>{active.source}</code>
      </pre>
      <div className="pb-files">
        <a
          className="pb-button"
          download={active.name}
          href={'data:text/plain;charset=utf-8,' + encodeURIComponent(active.source)}
        >
          {ru ? 'Скачать файл' : 'Download file'}
        </a>
        <button
          type="button"
          className="pb-button solid"
          onClick={async () => {
            try {
              await navigator.clipboard.writeText(active.source)
              setCopied(active.name)
            } catch {
              window.prompt(ru ? 'Скопируйте код' : 'Copy this code', active.source)
            }
          }}
        >
          <Icon name={copied === active.name ? 'check' : 'copy'} size={16} />
          {copied === active.name
            ? ru
              ? 'Скопировано'
              : 'Copied'
            : ru
              ? 'Копировать'
              : 'Copy code'}
        </button>
      </div>
    </>
  )
}
