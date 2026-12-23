import { useCommit } from '../internal/model'

const locks = /* @__PURE__ */ new WeakMap<Document, { count: number; overflow: string }>()

// A parent may unmount dialogs in a different order than they were opened.
function lockPage(doc: Document) {
  const { style } = doc.documentElement
  const state = locks.get(doc) ?? { count: 0, overflow: style.overflow }
  locks.set(doc, state)
  state.count++
  style.overflow = 'hidden'
  return () => {
    if (--state.count === 0) {
      style.overflow = state.overflow
      locks.delete(doc)
    }
  }
}

export function useModal(
  dialog: { current: HTMLDialogElement | null },
  trigger: { current: HTMLElement | null },
  unstyled: boolean,
) {
  useCommit(() => {
    const node = dialog.current
    if (!node) return
    const doc = node.ownerDocument
    const before = trigger.current ?? doc.activeElement
    node.showModal()
    const unlock = lockPage(doc)
    return () => {
      node.close()
      unlock()
      if (before instanceof HTMLElement && before.isConnected) before.focus({ preventScroll: true })
    }
  }, [dialog, trigger])

  // Some mobile keyboards shrink only the visual viewport, leaving dvh unchanged.
  useCommit(() => {
    const node = dialog.current
    const viewport = node?.ownerDocument.defaultView?.visualViewport
    if (!node || !viewport || unstyled) return
    function resize() {
      if (!node || !viewport || viewport.scale !== 1) return
      node.style.setProperty('--ps-viewport-height', viewport.height + 'px')
      node.style.setProperty('--ps-viewport-top', viewport.offsetTop + 'px')
    }
    resize()
    viewport.addEventListener('resize', resize)
    viewport.addEventListener('scroll', resize)
    return () => {
      viewport.removeEventListener('resize', resize)
      viewport.removeEventListener('scroll', resize)
      node.style.removeProperty('--ps-viewport-height')
      node.style.removeProperty('--ps-viewport-top')
    }
  }, [dialog, unstyled])
}
