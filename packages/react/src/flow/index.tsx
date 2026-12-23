import { Children, createContext, forwardRef, isValidElement, useReducer, useRef } from 'react'
import { Frame, useSequence } from '../internal/sequence'
import { useClock } from './clock'
import { useRequired } from '../internal/parts'
import { useModel, renderView, useCommit } from '../internal/model'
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
  return (
    <Frame
      {...rest}
      ref={ref}
      id={id}
      activeStep={activeStep}
      currentId={flow.currentId}
      pause={flow.pause}
      render={() => renderView(children, flow)}
    />
  )
})

function Root(props: FlowProps) {
  const steps = Children.toArray(props.children).map((child) => {
    if (!isValidElement<StepProps>(child) || child.type !== Step)
      throw new Error('Flow.Root needs direct Flow.Step children')
    return child
  })
  const ids = steps.map((s) => s.props.id)
  const first = useSequence(ids)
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
    paused: clock.paused,
    pause: clock.pause,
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
