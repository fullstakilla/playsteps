import {
  Children,
  createContext,
  forwardRef,
  isValidElement,
  useCallback,
  useReducer,
  useRef,
} from 'react'
import { InteractionContext } from '../internal/interaction'
import { useClock } from './clock'
import { useRequired } from '../internal/parts'
import { useModel, renderView, useCommit } from '../internal/model'
import { inert } from '../internal/inert'
import { transition } from './route'
import type { FlowApi, FlowProps, FlowState, StepProps } from '../types'

type FlowContextValue = {
  api: FlowApi
  activeStep: { current: HTMLDivElement | null }
}
const FlowContext = /* @__PURE__ */ createContext<FlowContextValue | null>(null)
function useFlowContext() {
  return useRequired(FlowContext, 'Flow.Root')
}
export function useFlow() {
  return useFlowContext().api
}

const Step = /* @__PURE__ */ forwardRef<HTMLDivElement, StepProps>(function Step(
  { id, durationMs: _durationMs, children, ...rest },
  ref,
) {
  const { api: flow, activeStep } = useFlowContext()
  const active = id === flow.currentId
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
    <InteractionContext.Provider value={{ active, pause: flow.pause }}>
      <div
        tabIndex={-1}
        {...rest}
        ref={attach}
        data-step={id}
        data-state={active ? 'active' : 'inactive'}
        hidden={!active || rest.hidden}
        {...inert(!active)}
      >
        {renderView(children, flow)}
      </div>
    </InteractionContext.Provider>
  )
})

function Root(props: FlowProps) {
  const steps = Children.toArray(props.children).map((child) => {
    if (!isValidElement<StepProps>(child) || child.type !== Step)
      throw new Error('Flow.Root needs direct Flow.Step children')
    return child
  })
  const ids = steps.map((s) => s.props.id)
  const first = ids[0]
  if (!first || ids.some((id) => !id.trim()) || new Set(ids).size !== ids.length)
    throw new Error('Flow needs unique nonempty step ids')
  const original = useRef(ids)
  if (original.current.length !== ids.length || ids.some((id, j) => original.current[j] !== id))
    throw new Error('Use a new Flow key when changing steps')
  const { value, change } = useModel<FlowState>(props, {
    currentId: first,
    history: [],
    finished: false,
  })
  const [epoch, remount] = useReducer((x: number) => x + 1, 0)
  const activeStep = useRef<HTMLDivElement | null>(null)
  const previous = useRef({ id: value.currentId, epoch })
  const restartFocus = useRef<boolean | null>(null)
  useCommit(() => {
    // An accepted restart commits the new state before replacing the old steps.
    // Wait for the fresh tree so focus is not sent to a node about to disappear.
    if (restartFocus.current !== null && previous.current.epoch === epoch) return
    const focus = restartFocus.current ?? previous.current.id !== value.currentId
    previous.current = { id: value.currentId, epoch }
    restartFocus.current = null
    const node = activeStep.current
    if (focus && node && !node.contains(node.ownerDocument.activeElement))
      node.focus({ preventScroll: true })
  }, [epoch, value.currentId])
  const index = ids.indexOf(value.currentId)
  if (index < 0 || value.history.some((id) => !ids.includes(id)))
    throw new Error('Invalid Flow state')
  function next() {
    change(
      (s) => (s.currentId === value.currentId ? transition(ids, s, { type: 'next' }) : s),
      (accepted) => {
        if (accepted.finished) props.onFinish?.(accepted)
      },
    )
  }
  const duration = value.finished ? undefined : steps[index]?.props.durationMs
  if (duration !== undefined && (!Number.isFinite(duration) || duration <= 0))
    throw new Error('durationMs must be positive')
  const clock = useClock(epoch + ':' + value.currentId, duration, next)
  const api: FlowApi = {
    ...value,
    index,
    count: ids.length,
    canPrevious: !value.finished && value.history.length > 0,
    isLast: index === ids.length - 1,
    ...clock,
    next,
    previous: () => change((s) => transition(ids, s, { type: 'previous' })),
    goTo: (id) => change((s) => transition(ids, s, { type: 'goTo', id })),
    restart() {
      const node = activeStep.current
      const hadFocus = node?.contains(node.ownerDocument.activeElement) ?? false
      // A controlled parent can veto a restart, just like any other transition.
      change(
        () => ({ currentId: first, history: [], finished: false }),
        (accepted) => {
          if (
            accepted !== value &&
            accepted.currentId === first &&
            !accepted.finished &&
            !accepted.history.length
          ) {
            restartFocus.current = hadFocus
            remount()
          }
        },
      )
    },
  }
  return (
    <FlowContext.Provider key={epoch} value={{ api, activeStep }}>
      {steps}
    </FlowContext.Provider>
  )
}
export const Flow = { Root, Step }
