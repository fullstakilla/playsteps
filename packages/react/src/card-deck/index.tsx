import { createContext, forwardRef, useRef } from 'react'
import { renderView, useModel } from '../internal/model'
import { Button, useRequired } from '../internal/parts'
import { useGesture } from '../internal/gesture'
import type { Action, Box, CardApi, DeckApi, DeckProps, DeckState, View } from '../types'

const DeckContext = /* @__PURE__ */ createContext<{
  api: DeckApi<string>
  ids: readonly string[]
} | null>(null)
function useDeck() {
  return useRequired(DeckContext, 'CardDeck.Root')
}
const CardContext = /* @__PURE__ */ createContext<CardApi | null>(null)
function useCard() {
  return useRequired(CardContext, 'CardDeck.Card')
}

function Root<const Id extends string>(props: DeckProps<Id>) {
  const { ids } = props
  const original = useRef([...ids])
  const first = ids[0]
  if (!first || ids.some((id) => !id.trim()) || new Set(ids).size !== ids.length)
    throw new Error('CardDeck requires unique nonempty ids')
  if (original.current.length !== ids.length || ids.some((id, j) => id !== original.current[j]))
    throw new Error('Use a new CardDeck key when changing ids')
  const { value, change, initial } = useModel<DeckState<Id>>(props, {
    activeId: first,
    flippedIds: [],
  })
  function check(id: Id) {
    if (!ids.includes(id)) throw new Error('Unknown card ' + id)
  }
  check(value.activeId)
  for (const id of value.flippedIds) check(id)
  const index = ids.indexOf(value.activeId)
  function move(direction: number) {
    change((s) => {
      const id = ids[ids.indexOf(s.activeId) + direction]
      return id ? { ...s, activeId: id } : s
    })
  }
  const api: DeckApi<Id> = {
    ...value,
    canPrevious: index > 0,
    canNext: index < ids.length - 1,
    previous: () => move(-1),
    next: () => move(1),
    select(id) {
      check(id)
      change((s) => (s.activeId === id ? s : { ...s, activeId: id }))
    },
    flip(id) {
      check(id)
      change((s) => ({
        ...s,
        flippedIds: s.flippedIds.includes(id)
          ? s.flippedIds.filter((x) => x !== id)
          : [...s.flippedIds, id],
      }))
    },
    reset: () => change(() => initial),
  }
  return (
    <DeckContext.Provider value={{ api, ids }}>
      {renderView(props.children, api)}
    </DeckContext.Provider>
  )
}
const Card = /* @__PURE__ */ forwardRef<
  HTMLDivElement,
  Omit<Box, 'children'> & { cardId: string; children: View<CardApi> }
>(function Card({ cardId, children, ...rest }, ref) {
  const { api, ids } = useDeck()
  const index = ids.indexOf(cardId)
  if (index < 0) throw new Error('Unknown card ' + cardId)
  const card = {
    active: api.activeId === cardId,
    index,
    offset: index - ids.indexOf(api.activeId),
    flipped: api.flippedIds.includes(cardId),
    flip: () => api.flip(cardId),
    select: () => api.select(cardId),
  }
  return (
    <CardContext.Provider value={card}>
      <div
        {...rest}
        ref={ref}
        data-active={card.active}
        data-side={card.flipped ? 'back' : 'front'}
      >
        {renderView(children, card)}
      </div>
    </CardContext.Provider>
  )
})
const Front = /* @__PURE__ */ forwardRef<HTMLDivElement, Box>(function Front(props, ref) {
  const { flipped } = useCard()
  return <div {...props} ref={ref} hidden={props.hidden || flipped} />
})
const Back = /* @__PURE__ */ forwardRef<HTMLDivElement, Box>(function Back(props, ref) {
  const { flipped } = useCard()
  return <div {...props} ref={ref} hidden={props.hidden || !flipped} />
})
const Flip = /* @__PURE__ */ forwardRef<HTMLButtonElement, Action>(function Flip(props, ref) {
  const card = useCard()
  return <Button {...props} ref={ref} aria-pressed={card.flipped} perform={card.flip} />
})
const SwipeArea = /* @__PURE__ */ forwardRef<HTMLDivElement, Box>(function SwipeArea(props, ref) {
  const { api } = useDeck()
  const anchor = useRef([0, 0] as [number, number])
  const bind = useGesture(props, true, {
    start(e) {
      anchor.current = [e.clientX, e.clientY]
    },
    end(e) {
      const [x, y] = anchor.current,
        dx = e.clientX - x
      if (Math.abs(dx) >= 36 && Math.abs(dx) > Math.abs(e.clientY - y) * 1.25) {
        if (dx < 0) api.next()
        else api.previous()
      }
    },
  })
  return (
    <div
      {...props}
      {...bind}
      ref={ref}
      style={{ touchAction: 'pan-y pinch-zoom', ...props.style }}
    />
  )
})
export const CardDeck = { Root, Card, Front, Back, Flip, SwipeArea }
