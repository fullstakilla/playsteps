import { Stories } from 'playsteps'
import { Breakdown } from './Breakdown'
import './Activity.css'

export function BreakdownStory({ ru = false } = {}) {
  const title = ru ? 'Итоги поездок' : 'Travel recap'
  const labels = ru
    ? {
        previous: 'Назад',
        next: 'Далее',
        finish: 'Готово',
        close: 'Закрыть',
        progress: 'Шаг',
        pause: 'Пауза',
        resume: 'Продолжить',
      }
    : {}

  return (
    <Stories.Root>
      <Stories.Trigger>{ru ? 'Открыть историю' : 'Open story'}</Stories.Trigger>
      <Stories.Content className="activity-story" aria-label={title} labels={labels}>
        <Stories.Slide id="activity" durationMs={12000}>
          <h2>{ru ? 'Ваши путешествия' : 'Your year in travel'}</h2>
          <Breakdown ru={ru} />
        </Stories.Slide>
        <Stories.Slide id="summary">
          <h2>{ru ? 'Каждая вторая поездка — на поезде' : 'Half your trips were by train'}</h2>
        </Stories.Slide>
      </Stories.Content>
    </Stories.Root>
  )
}
