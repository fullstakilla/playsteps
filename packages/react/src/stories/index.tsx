import {
  Children,
  createContext,
  forwardRef,
  isValidElement,
  useImperativeHandle,
  useRef,
  useState,
  type Ref,
} from 'react'
import { useCommit } from '../internal/model'
import { Button, useRequired } from '../internal/parts'
import { InteractionContext } from '../internal/interaction'
import type {
  Action,
  StoriesRootProps,
  StoriesContentProps,
  StoriesReason,
  StoriesSlideProps,
} from '../types'
import { usePlayer, type Request } from './controller'
import { useModal } from './modal'
import { useInput } from './input'
import { Slide, Progress, Previous, Next, Close, Pause, PlayerContext, defaults } from './parts'
import { styles } from './styles'

export { useStories } from './parts'

type RootValue = {
  open: boolean
  request: Request
  trigger: { current: HTMLElement | null }
  report: StoriesRootProps['onSlideChange']
}
const RootContext = /* @__PURE__ */ createContext<RootValue | null>(null)
function useRoot() {
  return useRequired(RootContext, 'Stories.Root')
}

function Root({
  open: controlled,
  defaultOpen = false,
  onOpenChange,
  onFinish,
  onSlideChange,
  children,
}: StoriesRootProps) {
  const [local, setLocal] = useState(defaultOpen)
  const open = controlled ?? local
  const trigger = useRef<HTMLElement | null>(null)
  const [pending, setPending] = useState<StoriesReason | null>(null)
  const requested = useRef(false)
  const mode = useRef(controlled !== undefined)
  if (mode.current !== (controlled !== undefined))
    throw new Error('Do not switch Stories.Root control modes')

  function request(reason: StoriesReason) {
    const next = reason === 'trigger'
    if (requested.current || next === open) return
    requested.current = true
    setPending(reason)
    if (controlled === undefined) setLocal(next)
    onOpenChange?.(next, reason)
  }
  // A parent may reject the request. Never count a later external close as a finish.
  useCommit(() => {
    if (!pending || !requested.current) return
    requested.current = false
    setPending(null)
    if (!open && pending === 'finish') onFinish?.()
    if (!open) trigger.current = null
  }, [pending, open, onFinish])
  return (
    <RootContext.Provider value={{ open, request, trigger, report: onSlideChange }}>
      {children}
    </RootContext.Provider>
  )
}
const Trigger = /* @__PURE__ */ forwardRef<HTMLButtonElement, Action>(function Trigger(props, ref) {
  const { open, request, trigger } = useRoot()
  return (
    <Button
      {...props}
      aria-haspopup="dialog"
      aria-expanded={open}
      ref={ref}
      perform={(button) => {
        trigger.current = button
        request('trigger')
      }}
    />
  )
})

const Content = /* @__PURE__ */ forwardRef<HTMLDialogElement, StoriesContentProps>(
  function Content(props, ref) {
    const root = useRoot()
    return root.open ? <Session {...props} root={root} dialogRef={ref} /> : null
  },
)

function Session({
  root: { request, trigger, report },
  dialogRef,
  header,
  footer,
  labels,
  gestures = true,
  unstyled = false,
  children,
  onPointerDown,
  onPointerUp,
  onPointerMove,
  onPointerCancel,
  onLostPointerCapture,
  onKeyDown,
  ...rest
}: StoriesContentProps & { root: RootValue; dialogRef: Ref<HTMLDialogElement> }) {
  const slides = Children.toArray(children).map((child) => {
    if (!isValidElement<StoriesSlideProps>(child) || child.type !== Slide)
      throw new Error('Stories.Content needs direct Stories.Slide children')
    return child
  })
  const dialog = useRef<HTMLDialogElement>(null)
  const activeStep = useRef<HTMLDivElement>(null)
  const last = useRef<string | null>(null)
  useImperativeHandle(dialogRef, () => dialog.current as HTMLDialogElement, [])
  useModal(dialog, trigger, unstyled)

  const player = usePlayer(
    slides.map((s) => s.props),
    request,
  )
  const { api } = player
  const input = useInput(api, gestures, request)
  const text = { ...defaults, ...labels }
  useCommit(() => {
    if (last.current === api.currentId) return
    const step = activeStep.current
    if (step && !step.contains(step.ownerDocument.activeElement))
      step.focus({ preventScroll: true })
    last.current = api.currentId
    report?.(api.currentId)
  }, [api.currentId, report])

  return (
    <PlayerContext.Provider value={{ ...player, activeStep, labels: text }}>
      <InteractionContext.Provider value={player.interaction}>
        {!unstyled && <style nonce={rest.nonce}>{styles}</style>}
        <dialog
          {...rest}
          ref={dialog}
          data-ps-part="content"
          data-ps-styled={unstyled ? undefined : ''}
          onKeyDown={(e) => {
            onKeyDown?.(e)
            input.key(e)
          }}
          onPointerDown={(e) => {
            onPointerDown?.(e)
            input.down(e)
          }}
          onPointerMove={(e) => {
            onPointerMove?.(e)
            input.move(e)
          }}
          onPointerUp={(e) => {
            onPointerUp?.(e)
            input.up(e)
          }}
          onPointerCancel={(e) => {
            onPointerCancel?.(e)
            input.cancel()
          }}
          onLostPointerCapture={(e) => {
            onLostPointerCapture?.(e)
            input.cancel()
          }}
          onCancel={(e) => {
            if (e.target === e.currentTarget) {
              e.preventDefault()
              request('escape')
            }
          }}
          onClose={(e) => {
            if (
              e.target !== e.currentTarget ||
              e.currentTarget.open ||
              !e.currentTarget.isConnected
            )
              return
            // A form with method="dialog" can close the native element independently.
            e.currentTarget.showModal()
            request('close')
          }}
        >
          <span
            role="status"
            aria-atomic="true"
            style={{
              position: 'absolute',
              width: 1,
              height: 1,
              overflow: 'hidden',
              clipPath: 'inset(50%)',
            }}
          >
            {text.progress} {api.index + 1} / {api.count}
          </span>
          {header !== null && (
            <div data-ps-part="header">
              {header ?? (
                <>
                  <Progress />
                  <Pause />
                  <Close />
                </>
              )}
            </div>
          )}
          {slides}
          {footer !== null && (
            <div data-ps-part="footer">
              {footer ?? (
                <>
                  <Previous />
                  <Next />
                </>
              )}
            </div>
          )}
        </dialog>
      </InteractionContext.Provider>
    </PlayerContext.Provider>
  )
}
export const Stories = { Root, Trigger, Content, Slide, Progress, Previous, Next, Pause, Close }
