import { useState } from 'react'
import { Stories, type GuessResult } from 'playsteps'
import { Quiz } from './Quiz'
import './Activity.css'

export function QuizStory({ ru = false } = {}) {
  const [result, setResult] = useState<GuessResult<number> | null>(null)
  const title = ru ? 'Книжные итоги' : 'Book recap'
  const labels = ru
    ? { previous: 'Назад', next: 'Далее', finish: 'Готово', close: 'Закрыть', progress: 'Шаг' }
    : {}

  return (
    <Stories.Root
      onOpenChange={(open) => {
        if (open) setResult(null)
      }}
    >
      <Stories.Trigger>{ru ? 'Открыть историю' : 'Open story'}</Stories.Trigger>
      <Stories.Content className="activity-story" aria-label={title} labels={labels}>
        <Stories.Slide id="activity" canAdvance={result !== null}>
          <h2>{ru ? 'Ваш год в книгах' : 'Your year in books'}</h2>
          <Quiz ru={ru} onResult={setResult} />
        </Stories.Slide>
        <Stories.Slide id="summary">
          <h2>
            {ru ? 'Ваш прогноз' : 'Your estimate'} — {result?.guess}
            <br />
            {ru ? 'Прочитано' : 'Books read'} — {result?.answer}
          </h2>
        </Stories.Slide>
      </Stories.Content>
    </Stories.Root>
  )
}
