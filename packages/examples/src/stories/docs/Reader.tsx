import { useState } from 'react'
import { Stories, useStories } from 'playsteps'
import './reader.css'

function Actions({ ru }: { ru: boolean }) {
  const { isLast, canPrevious } = useStories()
  return (
    <>
      {canPrevious && <Stories.Previous>{ru ? 'Назад' : 'Back'}</Stories.Previous>}
      <Stories.Next>
        {isLast ? (ru ? 'Готово' : 'Done') : ru ? 'Посмотреть' : 'Preview'}
      </Stories.Next>
    </>
  )
}

export function Reader({ ru = false } = {}) {
  const [theme, setTheme] = useState('')
  return (
    <Stories.Root
      onOpenChange={(open) => {
        if (open) setTheme('')
      }}
    >
      <Stories.Trigger>{ru ? 'Выбрать тему' : 'Choose a theme'}</Stories.Trigger>
      <Stories.Content
        aria-label={ru ? 'Оформление' : 'Appearance'}
        className="reader"
        data-theme={theme}
        labels={{ close: ru ? 'Закрыть' : 'Close', progress: ru ? 'Шаг' : 'Step' }}
        header={
          <>
            <Stories.Progress />
            <Stories.Close />
          </>
        }
        footer={<Actions ru={ru} />}
      >
        <Stories.Slide id="theme" canAdvance={theme !== ''}>
          <h2>{ru ? 'Как вам удобнее читать?' : 'How do you like to read?'}</h2>
          <button type="button" aria-pressed={theme === 'paper'} onClick={() => setTheme('paper')}>
            {ru ? 'Бумага' : 'Paper'}
          </button>
          <button type="button" aria-pressed={theme === 'night'} onClick={() => setTheme('night')}>
            {ru ? 'Ночь' : 'Night'}
          </button>
        </Stories.Slide>
        <Stories.Slide id="preview">
          <h2>{ru ? 'Глава первая' : 'Chapter one'}</h2>
          <p>
            {ru
              ? 'Вечером маяк зажёгся впервые за сто лет.'
              : 'That evening, the lighthouse lit up for the first time in a century.'}
          </p>
        </Stories.Slide>
      </Stories.Content>
    </Stories.Root>
  )
}
