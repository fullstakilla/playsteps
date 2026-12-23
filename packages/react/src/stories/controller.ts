import { useMemo, useRef, useState } from 'react'
import { useClock } from '../flow/clock'
import { transition } from '../flow/route'
import { useCommit } from '../internal/model'
import { useSequence } from '../internal/sequence'
import type { FlowState, StoriesApi, StoriesReason, StoriesSlideProps } from '../types'

export type Request = (reason: StoriesReason) => void

export function usePlayer(slides: StoriesSlideProps[], request: Request) {
  const ids = slides.map((s) => s.id)
  const first = useSequence(ids)
  const [route, setRoute] = useState<FlowState>({ currentId: first, history: [], finished: false })
  const { currentId } = route
  const index = ids.indexOf(currentId)
  const { durationMs, canAdvance = true } = slides[index] ?? {}
  const [manual, setManual] = useState(false)
  const timed = durationMs !== undefined
  if (timed && (!(durationMs > 0) || !Number.isFinite(durationMs)))
    throw new Error('durationMs must be positive')

  // Commands retained by an old slide must not affect a later visit, even to the same id.
  const active = useRef<FlowState | null>(null)
  const allowed = useRef(canAdvance)
  useCommit(() => {
    active.current = route
    allowed.current = canAdvance
    return () => {
      active.current = null
    }
  }, [route, canAdvance])
  function move(type: 'next' | 'previous') {
    if (active.current !== route || (type === 'next' && !allowed.current)) return
    const next = transition(ids, route, { type })
    if (next === route) return
    if (next.finished) {
      request('finish')
    } else {
      active.current = null
      setRoute(next)
    }
  }
  const next = () => move('next')
  const { pause, paused, observe } = useClock(currentId, durationMs, next)
  const blocked = timed && (manual || !canAdvance)
  useCommit(() => (blocked ? pause() : undefined), [blocked, pause])

  const api: StoriesApi = {
    currentId,
    index,
    count: ids.length,
    isLast: index === ids.length - 1,
    canPrevious: index > 0,
    canAdvance,
    timed,
    paused,
    pause,
    next,
    previous: () => move('previous'),
    close: () => {
      if (active.current === route) request('close')
    },
  }
  const interaction = useMemo(() => ({ active: true, pause }), [pause])
  return { api, ids, observe, manual, toggle: () => setManual((v) => !v), interaction }
}
