import { useState } from 'react'
import { Stories } from 'playsteps'
import { Plan } from './Plan'
import './Activity.css'

export function PlanStory({ ru = false } = {}) {
  const [saved, setSaved] = useState(false)
  const title = ru ? 'Настройка проекта' : 'Workspace setup'
  const labels = ru
    ? { previous: 'Назад', next: 'Далее', finish: 'Готово', close: 'Закрыть', progress: 'Шаг' }
    : {}

  return (
    <Stories.Root
      onOpenChange={(open) => {
        if (open) setSaved(false)
      }}
    >
      <Stories.Trigger>{ru ? 'Открыть историю' : 'Open story'}</Stories.Trigger>
      <Stories.Content className="activity-story" aria-label={title} labels={labels}>
        <Stories.Slide id="activity" canAdvance={saved}>
          <h2>{ru ? 'Ваш проект' : 'Your workspace'}</h2>
          <Plan ru={ru} onChange={setSaved} />
        </Stories.Slide>
        <Stories.Slide id="summary">
          <h2>{ru ? 'Можно начинать работу' : 'Ready to start your project'}</h2>
        </Stories.Slide>
      </Stories.Content>
    </Stories.Root>
  )
}
