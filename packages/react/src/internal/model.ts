import { useEffect, useLayoutEffect, useRef, useState, useReducer, useCallback } from 'react'
import type { View } from '../types'

export const useCommit = typeof document === 'undefined' ? useEffect : useLayoutEffect
export function renderView<T>(children: View<T>, api: T) {
  return typeof children === 'function' ? children(api) : children
}

// Commands in one event see each other's proposed state. Only the next
// committed snapshot can confirm a controlled transition.
export function useModel<T extends object>(
  props: { state?: T; defaultState?: T; onStateChange?: (s: T) => void },
  fallback: T,
) {
  const [initial] = useState(() => props.defaultState ?? fallback)
  const [local, setLocal] = useState(initial)
  const [, retry] = useReducer((n: number) => n + 1, 0)
  const value = props.state ?? local
  const current = useRef(value)
  const controlled = useRef(props.state !== undefined)
  const pending = useRef<null | ((accepted: T) => void)>(null)
  if (controlled.current !== (props.state !== undefined))
    throw new Error('Do not switch between controlled and uncontrolled state')
  useCommit(() => {
    current.current = value
    const effect = pending.current
    pending.current = null
    effect?.(value)
  })
  const change = useCallback(
    (transition: (s: T) => T, after?: (state: T) => void) => {
      const prev = current.current
      const next = transition(prev)
      if (prev === next) return
      current.current = next
      pending.current = after ?? null
      if (controlled.current) retry()
      else setLocal(next)
      props.onStateChange?.(next)
    },
    [props.onStateChange],
  )
  return { value, change, initial }
}
