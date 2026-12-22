import { createContext, forwardRef, useCallback, useContext, useId, useRef } from 'react'
import { InteractionContext } from '../internal/interaction'
import { Button, useRequired } from '../internal/parts'
import { renderView, useCommit, useModel } from '../internal/model'
import type { Action, Box, DetailsApi, DetailsProps, DetailsState } from '../types'

const DetailsContext = /* @__PURE__ */ createContext<
  (DetailsApi & { id: string; trigger: React.RefObject<HTMLButtonElement | null> }) | null
>(null)
function useDetails() {
  return useRequired(DetailsContext, 'DrillDown.Root')
}
function Root(props: DetailsProps) {
  const {
    value: { open },
    change,
  } = useModel<DetailsState>(props, { open: false })
  const id = useId(),
    trigger = useRef<HTMLButtonElement>(null)
  const setOpen = useCallback(
    (next: boolean) => change((s) => (s.open === next ? s : { open: next })),
    [change],
  )
  const { active, pause } = useContext(InteractionContext)
  useCommit(() => (open && active ? pause() : undefined), [active, pause, open])
  const last = useRef(active)
  useCommit(() => {
    if (last.current && !active && open) setOpen(false)
    last.current = active
  }, [active, open, setOpen])
  const wasOpen = useRef(open)
  useCommit(() => {
    if (active && !open && wasOpen.current) trigger.current?.focus()
    wasOpen.current = open
  })
  const api = { open, setOpen }
  return (
    <DetailsContext.Provider value={{ ...api, id, trigger }}>
      {renderView(props.children, api)}
    </DetailsContext.Provider>
  )
}
const Trigger = /* @__PURE__ */ forwardRef<HTMLButtonElement, Action>(function Trigger(props, ref) {
  const { id, open, setOpen, trigger } = useDetails()
  return (
    <Button
      {...props}
      ref={ref}
      aria-expanded={open}
      aria-controls={id}
      onKeyDown={(e) => {
        props.onKeyDown?.(e)
        if (open && !e.defaultPrevented && e.key === 'Escape') {
          e.preventDefault()
          e.stopPropagation()
          setOpen(false)
        }
      }}
      perform={(el) => {
        trigger.current = el
        setOpen(!open)
      }}
    />
  )
})
const Close = /* @__PURE__ */ forwardRef<HTMLButtonElement, Action>(function Close(props, ref) {
  const { setOpen } = useDetails()
  return <Button {...props} ref={ref} perform={() => setOpen(false)} />
})
const Content = /* @__PURE__ */ forwardRef<HTMLDivElement, Box>(function Content(
  { onKeyDown, ...props },
  ref,
) {
  const { open, id, setOpen } = useDetails()
  return (
    // biome-ignore lint/a11y/noStaticElementInteractions: Escape bubbles from interactive descendants. The disclosure container is not a control.
    <div
      {...props}
      id={id}
      ref={ref}
      data-state={open ? 'open' : 'closed'}
      hidden={!open || props.hidden}
      onKeyDown={(e) => {
        onKeyDown?.(e)
        if (open && !e.defaultPrevented && e.key === 'Escape') {
          e.preventDefault()
          e.stopPropagation()
          setOpen(false)
        }
      }}
    />
  )
})
export const DrillDown = { Root, Trigger, Content, Close }
