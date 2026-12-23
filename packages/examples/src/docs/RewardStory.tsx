import { useState } from 'react'
import { Stories } from 'playsteps'
import { Reward } from './Reward'
import './Activity.css'

export function RewardStory({ ru = false } = {}) {
  const [revealed, setRevealed] = useState(false)
  const title = ru ? 'Стартовый бонус' : 'Start bonus'
  const labels = ru
    ? { previous: 'Назад', next: 'Далее', finish: 'Готово', close: 'Закрыть', progress: 'Шаг' }
    : {}

  return (
    <Stories.Root
      onOpenChange={(open) => {
        if (open) setRevealed(false)
      }}
    >
      <Stories.Trigger>{ru ? 'Открыть историю' : 'Open story'}</Stories.Trigger>
      <Stories.Content className="activity-story" aria-label={title} labels={labels}>
        <Stories.Slide id="activity" canAdvance={revealed}>
          <h2>{ru ? 'Откройте награду' : 'Reveal your reward'}</h2>
          <Reward ru={ru} onChange={setRevealed} />
        </Stories.Slide>
        <Stories.Slide id="summary">
          <h2>{ru ? '500 баллов на первую покупку' : '500 points toward your first order'}</h2>
        </Stories.Slide>
      </Stories.Content>
    </Stories.Root>
  )
}
