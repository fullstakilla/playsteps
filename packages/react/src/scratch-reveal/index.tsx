import { Children, createContext, forwardRef, isValidElement, useReducer, useRef } from 'react'
import type { PointerEvent } from 'react'
import { useModel, renderView, useCommit } from '../internal/model'
import { useGesture } from '../internal/gesture'
import { Button, useRequired } from '../internal/parts'
import { inert } from '../internal/inert'
import { createMask } from './mask'
import type { Action, Box, ScratchApi, ScratchProps, ScratchState } from '../types'

type Source = Parameters<NonNullable<ScratchProps['onReveal']>>[0]
const ScratchContext = /* @__PURE__ */ createContext<{
  api: ScratchApi
  options: ScratchProps
  epoch: number
  request: (source: Source) => void
} | null>(null)
function useScratch() {
  return useRequired(ScratchContext, 'ScratchReveal.Root')
}
function Root(props: ScratchProps) {
  const { threshold = 0.55, brushSize = 40, onReveal } = props
  const {
    value: { revealed },
    change,
    initial,
  } = useModel<ScratchState>(props, { revealed: false })
  const [epoch, clear] = useReducer((n: number) => n + 1, 0)
  if (!(threshold > 0 && threshold <= 1 && Number.isFinite(brushSize) && brushSize > 0))
    throw new Error('Invalid ScratchReveal threshold or brushSize')
  function request(source: Source) {
    change(
      (s) => (s.revealed ? s : { revealed: true }),
      (s) => {
        if (s.revealed) onReveal?.(source)
      },
    )
  }
  const api = {
    revealed,
    reveal: () => request('api'),
    reset: () => {
      clear()
      change((s) => (s.revealed === initial.revealed ? s : initial))
    },
  }
  return (
    <ScratchContext.Provider value={{ api, options: props, epoch, request }}>
      {renderView(props.children, api)}
    </ScratchContext.Provider>
  )
}

const Surface = /* @__PURE__ */ forwardRef<HTMLDivElement, Box>(function Surface(
  { style, children, ...rest },
  ref,
) {
  const { api } = useScratch()
  const parts = Children.toArray(children)
  if (
    parts.length !== 2 ||
    ![Content, Cover].every((component) =>
      parts.some((x) => isValidElement(x) && x.type === component),
    )
  )
    throw new Error('ScratchReveal.Surface requires one Content and one Cover')
  return (
    <div
      {...rest}
      ref={ref}
      data-state={api.revealed ? 'revealed' : 'covered'}
      style={{ position: 'relative', isolation: 'isolate', ...style }}
    >
      {children}
    </div>
  )
})
const Content = /* @__PURE__ */ forwardRef<HTMLDivElement, Box>(function Content(props, ref) {
  const { api } = useScratch()
  return (
    <div
      {...props}
      ref={ref}
      {...inert(!api.revealed)}
      aria-hidden={api.revealed ? props['aria-hidden'] : true}
    />
  )
})
const Cover = /* @__PURE__ */ forwardRef<HTMLDivElement, Box>(function Cover(props, ref) {
  const { api, epoch } = useScratch()
  return api.revealed ? null : <Paint key={epoch} {...props} ref={ref} />
})
const Paint = /* @__PURE__ */ forwardRef<HTMLDivElement, Box>(function Paint(props, ref) {
  const { options, request } = useScratch()
  const mask = useRef<ReturnType<typeof createMask> | null>(null)
  const frame = useRef(0)

  useCommit(() => () => cancelAnimationFrame(frame.current), [])
  function paint(e: PointerEvent<HTMLDivElement>, first = false) {
    const cover = e.currentTarget
    const { left, top, width, height } = e.currentTarget.getBoundingClientRect()
    mask.current ??= createMask()
    mask.current.stroke(
      e.clientX - left,
      e.clientY - top,
      width,
      height,
      options.brushSize ?? 40,
      first,
    )
    if (!frame.current)
      frame.current = requestAnimationFrame(() => {
        frame.current = 0
        const progress = mask.current?.flush(cover) ?? 0
        options.onProgress?.(progress)
        if (progress >= (options.threshold ?? 0.55)) request('scratch')
      })
  }
  const bind = useGesture(props, true, {
    start: (e) => paint(e, true),
    move: (e) => paint(e),
    end: (e) => paint(e),
  })
  return (
    <div
      {...props}
      {...bind}
      ref={ref}
      style={{
        position: 'absolute',
        inset: 0,
        zIndex: 1,
        touchAction: 'none',
        userSelect: 'none',
        ...props.style,
        maskSize: '100% 100%',
        maskRepeat: 'no-repeat',
      }}
    >
      <div {...inert(true)} style={{ pointerEvents: 'none', display: 'contents' }}>
        {props.children}
      </div>
    </div>
  )
})
const Trigger = /* @__PURE__ */ forwardRef<HTMLButtonElement, Action>(function Trigger(props, ref) {
  const { request, api } = useScratch()
  return (
    <Button
      {...props}
      disabled={props.disabled || api.revealed}
      ref={ref}
      perform={() => request('trigger')}
    />
  )
})
export const ScratchReveal = { Root, Surface, Content, Cover, Trigger }
