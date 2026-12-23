import { useState } from 'react'
import { Stories } from 'playsteps'
import { Phrases, words } from './Phrases'
import './Activity.css'

export function PhrasesStory({ ru = false } = {}) {
  const [word, setWord] = useState(words[0])
  const title = ru ? 'Урок французского' : 'French lesson'
  const labels = ru
    ? { previous: 'Назад', next: 'Далее', finish: 'Готово', close: 'Закрыть', progress: 'Шаг' }
    : {}

  return (
    <Stories.Root
      onOpenChange={(open) => {
        if (open) setWord(words[0])
      }}
    >
      <Stories.Trigger>{ru ? 'Открыть историю' : 'Open story'}</Stories.Trigger>
      <Stories.Content className="activity-story" aria-label={title} labels={labels}>
        <Stories.Slide id="activity">
          <h2>{ru ? 'Выберите фразу' : 'Pick a phrase'}</h2>
          <Phrases ru={ru} onPick={setWord} />
        </Stories.Slide>
        <Stories.Slide id="summary">
          <h2>
            {ru ? 'Слово дня' : 'Word of the day'}
            <br />
            <span lang="fr">{word}</span>
          </h2>
        </Stories.Slide>
      </Stories.Content>
    </Stories.Root>
  )
}
