import { forwardRef, useCallback, useRef } from 'react'
import { InteractionContext, type Interaction } from './interaction'
import { useCommit } from './model'
import { inert } from './inert'
import type { Box } from '../types'

export function useSequence(ids: string[]) {
  const first = ids[0]
  if (!first || ids.some((id) => !id.trim()) || new Set(ids).size !== ids.length)
    throw new Error('Expected unique nonempty step ids')
  const original = useRef(ids)
  if (original.current.length !== ids.length || ids.some((id, i) => original.current[i] !== id))
    throw new Error('Use a new key when changing steps')
  return first
}

type FrameProps = Omit<Box, 'children'> & {
  id: string
  currentId: string
  pause: Interaction['pause']
  activeStep: { current: HTMLDivElement | null }
  render: () => React.ReactNode
}

// Lazily mount each step, then keep it inert instead of losing local input on Back.
export const Frame = /* @__PURE__ */ forwardRef<HTMLDivElement, FrameProps>(function Frame(
  { id, currentId, pause, activeStep, render, ...rest },
  ref,
) {
  const active = id === currentId
  const visited = useRef(false)
  const element = useRef<HTMLDivElement>(null)
  const attach = useCallback(
    (node: HTMLDivElement | null) => {
      element.current = node
      if (typeof ref === 'function') return ref(node)
      if (ref) ref.current = node
    },
    [ref],
  )
  useCommit(() => {
    if (active) {
      visited.current = true
      activeStep.current = element.current
    }
  }, [active, activeStep])
  if (!active && !visited.current) return null
  return (
    <InteractionContext.Provider value={{ active, pause }}>
      <div
        tabIndex={-1}
        {...rest}
        ref={attach}
        data-step={id}
        data-state={active ? 'active' : 'inactive'}
        hidden={!active || rest.hidden}
        {...inert(!active)}
      >
        {render()}
      </div>
    </InteractionContext.Provider>
  )
})
