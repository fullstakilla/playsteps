import { useMemo, useRef, useSyncExternalStore } from 'react'
import { useCommit } from '../internal/model'

function createClock(duration: number | undefined) {
  let left = duration
  let since: number | undefined
  let frame = 0
  let holds = 0
  let finish: (() => void) | undefined
  const listeners = new Set<() => void>()
  // Progress does not belong to the React snapshot. Only the segment paints each frame.
  const observers = new Set<(fraction: number) => void>()
  let progress = 0
  function paint(remaining: number) {
    if (!duration || !observers.size) return
    progress = Math.min(1, Math.max(0, 1 - remaining / duration))
    for (const fn of observers) fn(progress)
  }
  const notify = () => {
    for (const fn of listeners) fn()
  }
  function stop() {
    cancelAnimationFrame(frame)
    if (since !== undefined && left !== undefined) left -= performance.now() - since
    since = undefined
    if (left !== undefined) paint(left)
  }
  function tick() {
    if (since === undefined || left === undefined) return
    const remaining = left - (performance.now() - since)
    paint(remaining)
    if (remaining <= 0) {
      since = undefined
      left = undefined
      finish?.()
    } else frame = requestAnimationFrame(tick)
  }
  function start() {
    if (holds || !finish || since !== undefined || left === undefined) return
    since = performance.now()
    frame = requestAnimationFrame(tick)
  }
  function pause() {
    if (++holds === 1) {
      stop()
      notify()
    }
    let released = false
    return () => {
      if (released) return
      released = true
      if (--holds === 0) {
        start()
        notify()
      }
    }
  }
  return {
    pause,
    observe(fn: (fraction: number) => void) {
      observers.add(fn)
      fn(progress)
      return () => {
        observers.delete(fn)
      }
    },
    subscribe(fn: () => void) {
      listeners.add(fn)
      return () => {
        listeners.delete(fn)
      }
    },
    snapshot: () => holds > 0,
    mount(done: () => void) {
      finish = done
      let release: (() => void) | undefined
      function sync() {
        if (document.hidden) release ??= pause()
        else {
          release?.()
          release = undefined
        }
      }
      sync()
      start()
      document.addEventListener('visibilitychange', sync)
      return () => {
        finish = undefined
        stop()
        release?.()
        document.removeEventListener('visibilitychange', sync)
      }
    },
  }
}
export function useClock(visit: string, duration: number | undefined, next: () => void) {
  const latest = useRef(next)
  useCommit(() => {
    latest.current = next
  })
  // Each visit has its own locks. A late release cannot resume another step.
  const clock = useMemo(() => ({ visit, ...createClock(duration) }), [visit, duration])
  const paused = useSyncExternalStore(clock.subscribe, clock.snapshot, () => false)
  useCommit(() => clock.mount(() => latest.current()), [clock])
  return { paused, pause: clock.pause, observe: clock.observe }
}
