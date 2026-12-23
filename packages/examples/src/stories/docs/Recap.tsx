import { useState } from 'react'
import { Stories } from 'playsteps'

export function Recap({ ru = false } = {}) {
  const [open, setOpen] = useState(false)
  const [finished, setFinished] = useState(false)
  const labels = ru
    ? {
        previous: 'Назад',
        next: 'Далее',
        finish: 'Готово',
        close: 'Закрыть',
        pause: 'Пауза',
        resume: 'Продолжить',
        progress: 'Шаг',
      }
    : {}

  return (
    <Stories.Root open={open} onOpenChange={setOpen} onFinish={() => setFinished(true)}>
      <Stories.Trigger>
        {finished ? (ru ? 'Повторить' : 'Replay') : ru ? 'Мой год' : 'My year'}
      </Stories.Trigger>
      <Stories.Content aria-label={ru ? 'Год в книгах' : 'Year in books'} labels={labels}>
        <Stories.Slide id="books" durationMs={5000}>
          <h2>{ru ? '24 книги за год' : '24 books this year'}</h2>
          <p>{ru ? 'В среднем две в месяц.' : 'That’s two a month.'}</p>
        </Stories.Slide>
        <Stories.Slide id="favorite">
          <h2>{ru ? 'Любимый жанр' : 'Your favorite genre'}</h2>
          <p>{ru ? 'Фантастика заняла половину полки.' : 'Sci-fi filled half your shelf.'}</p>
        </Stories.Slide>
      </Stories.Content>
    </Stories.Root>
  )
}
