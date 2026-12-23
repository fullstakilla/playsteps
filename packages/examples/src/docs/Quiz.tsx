import { Guess, type GuessResult } from 'playsteps'
import './Quiz.css'

type Props = { ru?: boolean; onResult?: (result: GuessResult<number> | null) => void }

export function Quiz({ ru = false, onResult }: Props) {
  return (
    <Guess.Root
      initialValue={20}
      answer={32}
      isCorrect={(guess, answer) => Math.abs(guess - answer) <= 2}
      onStateChange={({ result }) => onResult?.(result)}
    >
      {({ value, setValue, result, submit, reset }) => (
        <div className="quiz">
          <label>
            {ru ? 'Сколько книг вы прочитали за год?' : 'How many books did you read this year?'}
            <strong>{value}</strong>
            <input
              type="range"
              min={0}
              max={60}
              value={value}
              disabled={!!result}
              onChange={(e) => setValue(e.currentTarget.valueAsNumber)}
            />
          </label>
          <p aria-live="polite">
            {result ? (
              <>
                {result.correct
                  ? ru
                    ? 'Зачтено!'
                    : 'You got it!'
                  : ru
                    ? 'Не угадали.'
                    : 'Not quite.'}{' '}
                {ru ? 'Ответ' : 'Answer'} — {result.answer}
              </>
            ) : ru ? (
              'Допуск ±2 книги'
            ) : (
              'A difference of 2 or less counts'
            )}
          </p>
          <button type="button" onClick={result ? reset : submit}>
            {result ? (ru ? 'Ещё раз' : 'Try again') : ru ? 'Проверить' : 'Check'}
          </button>
        </div>
      )}
    </Guess.Root>
  )
}
