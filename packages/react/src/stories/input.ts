import { useRef, type PointerEvent, type KeyboardEvent } from 'react'
import { useCommit } from '../internal/model'
import type { StoriesApi } from '../types'
import type { Request } from './controller'

const ownsKeys =
  'input, textarea, select, [contenteditable], [role="slider"], [data-gesture-ignore]'
const ownsPointer =
  ownsKeys + ', button, a, label, summary, audio, video, [role="button"], [data-flow-gesture]'
type Point = PointerEvent<HTMLDialogElement>
function outside(e: Point) {
  const r = e.currentTarget.getBoundingClientRect()
  return (
    e.target === e.currentTarget &&
    (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom)
  )
}
type Drag = {
  id: number
  x: number
  y: number
  time: number
  backdrop: boolean
  header: boolean
  moved: boolean
  release: () => void
}
// Native dialogs isolate the page but a Tab at either end can enter browser chrome.
// Handle the cycle locally, including browsers that skip buttons by default.
function cycleFocus(dialog: HTMLDialogElement, backwards: boolean) {
  const controls = Array.from(
    dialog.querySelectorAll<HTMLElement>(
      'a[href],button,input,textarea,select,summary,[contenteditable],[tabindex],audio[controls],video[controls]',
    ),
  ).filter(
    (node) =>
      node.tabIndex >= 0 &&
      !node.matches(':disabled') &&
      !node.closest('[inert],[hidden]') &&
      node.getClientRects().length &&
      getComputedStyle(node).visibility === 'visible',
  )
  const index = controls.findIndex((node) => node === dialog.ownerDocument.activeElement)
  const next = backwards
    ? index <= 0
      ? controls.length - 1
      : index - 1
    : (index + 1) % controls.length
  const target = controls[next] ?? dialog
  target.focus()
}

export function useInput(api: StoriesApi, gestures: boolean, request: Request) {
  const pointer = useRef<Drag | null>(null)
  function cancel() {
    const drag = pointer.current
    pointer.current = null
    drag?.release()
  }
  useCommit(() => cancel, [api.currentId, gestures])
  function down(e: Point) {
    if (pointer.current || !e.isPrimary) {
      cancel()
      return
    }
    const target = e.target as Element
    if (e.defaultPrevented || e.button !== 0 || target.closest('dialog') !== e.currentTarget) return
    const backdrop = outside(e)
    if (!backdrop && (!gestures || target.closest(ownsPointer))) return
    const header = !!target.closest('[data-ps-part="header"]')
    // A downward mouse drag starting on the header background otherwise selects button labels.
    if (
      header &&
      e.pointerType === 'mouse' &&
      target.matches(
        '[data-ps-part="header"],[data-ps-part="progress"],[data-ps-part="segment"],[data-ps-part="fill"]',
      )
    )
      e.preventDefault()
    pointer.current = {
      id: e.pointerId,
      x: e.clientX,
      y: e.clientY,
      time: e.timeStamp,
      header,
      backdrop,
      moved: false,
      release: api.pause(),
    }
    if (e.currentTarget.hasPointerCapture(e.pointerId) || e.isTrusted)
      e.currentTarget.setPointerCapture(e.pointerId)
  }
  function move(e: Point) {
    const drag = pointer.current
    if (drag && e.pointerId === drag.id && Math.hypot(e.clientX - drag.x, e.clientY - drag.y) > 9)
      drag.moved = true
  }
  function up(e: Point) {
    const drag = pointer.current
    if (!drag || drag.id !== e.pointerId) return
    move(e)
    cancel()
    const dialog = e.currentTarget
    if (e.defaultPrevented || !dialog.ownerDocument.getSelection()?.isCollapsed) return
    const dx = e.clientX - drag.x,
      dy = e.clientY - drag.y
    const tap = !drag.moved && e.timeStamp - drag.time < 350
    if (drag.backdrop) {
      if (tap && outside(e)) request('backdrop')
    } else if (drag.header && dy > 65 && dy > Math.abs(dx) * 1.5) {
      request('swipe')
    } else if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) * 1.4) {
      if (dx < 0) api.next()
      else api.previous()
    } else if (tap && !drag.header && !outside(e)) {
      const rect = dialog.getBoundingClientRect()
      const x = (e.clientX - rect.left) / rect.width
      if (x <= 0.3) api.previous()
      else if (x >= 0.7) api.next()
    }
  }
  function key(e: KeyboardEvent<HTMLDialogElement>) {
    const target = e.target as Element
    if (
      e.defaultPrevented ||
      e.altKey ||
      e.ctrlKey ||
      e.metaKey ||
      (e.shiftKey && e.key !== 'Tab') ||
      e.nativeEvent.isComposing ||
      target.closest('dialog') !== e.currentTarget
    )
      return
    if (e.key === 'Tab') {
      e.preventDefault()
      cycleFocus(e.currentTarget, e.shiftKey)
    } else if (e.key === 'Escape') {
      e.preventDefault()
      request('escape')
    } else if ((e.key === 'ArrowRight' || e.key === 'ArrowLeft') && !target.closest(ownsKeys)) {
      e.preventDefault()
      if (e.key === 'ArrowRight') api.next()
      else api.previous()
    }
  }
  return { down, move, up, cancel, key }
}
