import { useContext, useRef } from 'react'
import { InteractionContext } from './interaction'
import { useCommit } from './model'
import type { Box } from '../types'
import type { PointerEvent } from 'react'
type Point = PointerEvent<HTMLDivElement>
const owners =
  'a,button,input,textarea,select,[contenteditable],[data-gesture-ignore],[data-flow-gesture]'
export function useGesture(
  props: Box,
  enabled: boolean,
  handlers: {
    start: (e: Point) => void
    move?: (e: Point) => void
    end?: (e: Point) => void
    cancel?: () => void
  },
) {
  const { active, pause } = useContext(InteractionContext)
  enabled = enabled && active
  const owner = useRef<{ node: HTMLDivElement; id: number; release: () => void } | null>(null)
  const cleanup = useRef(handlers.cancel)
  useCommit(() => {
    cleanup.current = handlers.cancel
  })
  useCommit(
    () => () => {
      const active = owner.current
      if (active) {
        owner.current = null
        active.release()
        if (active.node.hasPointerCapture(active.id)) active.node.releasePointerCapture(active.id)
        cleanup.current?.()
      }
    },
    [enabled],
  )
  function finish(e: Point, cancel: boolean) {
    if (owner.current?.id !== e.pointerId) return
    owner.current.release()
    owner.current = null
    if (cancel || e.defaultPrevented) handlers.cancel?.()
    else handlers.end?.(e)
  }
  return {
    'data-flow-gesture': enabled ? '' : undefined,
    onPointerDown(e: Point) {
      props.onPointerDown?.(e)
      if (!enabled || e.defaultPrevented || !e.isPrimary || e.button !== 0 || owner.current) return
      if ((e.target as Element).closest(owners) !== e.currentTarget) return
      e.currentTarget.setPointerCapture(e.pointerId)
      owner.current = { node: e.currentTarget, id: e.pointerId, release: pause() }
      handlers.start(e)
    },
    onPointerMove(e: Point) {
      props.onPointerMove?.(e)
      if (!e.defaultPrevented && owner.current?.id === e.pointerId) handlers.move?.(e)
    },
    onPointerUp(e: Point) {
      props.onPointerUp?.(e)
      finish(e, false)
    },
    onPointerCancel(e: Point) {
      props.onPointerCancel?.(e)
      finish(e, true)
    },
    onLostPointerCapture(e: Point) {
      props.onLostPointerCapture?.(e)
      finish(e, true)
    },
  }
}
