import { useRef } from 'react'
import { useModel } from '../internal/model'
import type { GuessProps, GuessState } from '../types'

function Root<T>(props: GuessProps<T>) {
  const { children, answer, initialValue, isCorrect = Object.is, onSubmit } = props
  const start = useRef(initialValue)
  const { value, change } = useModel<GuessState<T>>(props, { value: initialValue, result: null })
  return (
    <>
      {children({
        ...value,
        setValue(next) {
          change((s) => (s.result || Object.is(s.value, next) ? s : { value: next, result: null }))
        },
        submit() {
          change(
            (s) =>
              s.result
                ? s
                : { ...s, result: { guess: s.value, answer, correct: isCorrect(s.value, answer) } },
            (accepted) => {
              if (accepted.result) onSubmit?.(accepted.result)
            },
          )
        },
        reset() {
          change((s) =>
            !s.result && Object.is(s.value, start.current)
              ? s
              : { value: start.current, result: null },
          )
        },
      })}
    </>
  )
}
export const Guess = { Root }
