import { createContext, forwardRef, useRef } from 'react'
import { Button, useRequired } from '../internal/parts'
import { useCommit } from '../internal/model'
import { Frame } from '../internal/sequence'
import type { Action, Box, StoriesLabels, StoriesSlideProps } from '../types'
import type { usePlayer } from './controller'

export const defaults: StoriesLabels = {
  previous: 'Previous',
  next: 'Next',
  finish: 'Done',
  pause: 'Pause',
  resume: 'Resume',
  close: 'Close',
  progress: 'Step',
}

type Player = ReturnType<typeof usePlayer> & {
  labels: StoriesLabels
  activeStep: { current: HTMLDivElement | null }
}
export const PlayerContext = /* @__PURE__ */ createContext<Player | null>(null)
function usePlayerContext() {
  return useRequired(PlayerContext, 'Stories.Content')
}
export function useStories() {
  return usePlayerContext().api
}

export const Slide = /* @__PURE__ */ forwardRef<HTMLDivElement, StoriesSlideProps>(function Slide(
  { id, durationMs: _duration, canAdvance: _gate, children, ...rest },
  ref,
) {
  const { api, activeStep } = usePlayerContext()
  return (
    <Frame
      {...rest}
      ref={ref}
      id={id}
      activeStep={activeStep}
      currentId={api.currentId}
      pause={api.pause}
      data-ps-part="slide"
      render={() => children}
    />
  )
})

export const Progress = /* @__PURE__ */ forwardRef<HTMLDivElement, Omit<Box, 'children'>>(
  function Progress(props, ref) {
    const { api, ids, labels, observe } = usePlayerContext()
    const current = useRef<HTMLSpanElement>(null)
    useCommit(() => {
      const node = current.current
      if (!node || !api.timed) return
      return observe((value) => node.style.setProperty('--ps-progress', String(value)))
    }, [observe, api.timed])
    return (
      <div
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={api.count}
        aria-valuenow={api.index + 1}
        aria-label={labels.progress}
        {...props}
        data-ps-part="progress"
        ref={ref}
      >
        {ids.map((id, i) => {
          const state = i === api.index ? 'current' : i < api.index ? 'past' : 'future'
          return (
            <span
              key={id + ':' + state}
              ref={i === api.index ? current : null}
              data-ps-part="segment"
              data-state={state}
              aria-current={i === api.index ? 'step' : undefined}
              style={
                {
                  '--ps-progress': state === 'past' || (state === 'current' && !api.timed) ? 1 : 0,
                } as React.CSSProperties
              }
            >
              <span data-ps-part="fill" />
            </span>
          )
        })}
      </div>
    )
  },
)

function StoryButton({
  part,
  forwarded,
  ...props
}: React.PropsWithoutRef<Action> & {
  part: 'previous' | 'next' | 'close' | 'pause'
  forwarded: React.ForwardedRef<HTMLButtonElement>
}) {
  const { api, labels, manual, toggle } = usePlayerContext()
  if (part === 'pause' && !api.timed) return null
  const label =
    labels[part === 'pause' && manual ? 'resume' : part === 'next' && api.isLast ? 'finish' : part]
  const disabled =
    props.disabled ||
    (part === 'next' && !api.canAdvance) ||
    (part === 'previous' && !api.canPrevious)
  const perform = part === 'pause' ? toggle : api[part]
  return (
    <Button
      {...(props.asChild ? props : { ...props, children: props.children ?? label })}
      ref={forwarded}
      data-ps-part={part}
      disabled={disabled}
      aria-label={props['aria-label'] ?? (props.children == null ? label : undefined)}
      aria-pressed={part === 'pause' ? manual : props['aria-pressed']}
      perform={() => {
        if (!disabled) perform()
      }}
    />
  )
}
export const Previous = /* @__PURE__ */ forwardRef<HTMLButtonElement, Action>(
  function Previous(props, ref) {
    return <StoryButton {...props} part="previous" forwarded={ref} />
  },
)
export const Next = /* @__PURE__ */ forwardRef<HTMLButtonElement, Action>(
  function Next(props, ref) {
    return <StoryButton {...props} part="next" forwarded={ref} />
  },
)
export const Close = /* @__PURE__ */ forwardRef<HTMLButtonElement, Action>(
  function Close(props, ref) {
    return <StoryButton {...props} part="close" forwarded={ref} />
  },
)
export const Pause = /* @__PURE__ */ forwardRef<HTMLButtonElement, Action>(
  function Pause(props, ref) {
    return <StoryButton {...props} part="pause" forwarded={ref} />
  },
)
