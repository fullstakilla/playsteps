import type { ComponentPropsWithRef, ReactElement, ReactNode } from 'react'

export type View<T> = ReactNode | ((api: T) => ReactNode)
type Change<T> = (next: T) => void
type Control<T> =
  | { state: T; onStateChange: Change<T>; defaultState?: never }
  | { state?: never; defaultState?: T; onStateChange?: Change<T> }

export type Box = ComponentPropsWithRef<'div'>
export type Action = Omit<ComponentPropsWithRef<'button'>, 'type' | 'children'> & {
  type?: 'button'
} & ({ asChild: true; children: ReactElement } | { asChild?: false; children?: ReactNode })

export type GuessResult<T> = Readonly<{
  guess: T
  answer: T
  correct: boolean
}>
export type GuessState<T> = Readonly<{
  value: T
  result: GuessResult<T> | null
}>
export type GuessApi<T> = GuessState<T> & {
  setValue(value: T): void
  submit(): void
  reset(): void
}
export type GuessProps<T> = Control<GuessState<T>> & {
  initialValue: T
  answer: T
  isCorrect?: (guess: T, answer: T) => boolean
  onSubmit?: (result: GuessResult<T>) => void
  children: (api: GuessApi<T>) => ReactNode
}

export type ScratchState = Readonly<{ revealed: boolean }>
export type ScratchApi = ScratchState & {
  reveal(): void
  reset(): void
}
export type ScratchProps = Control<ScratchState> & {
  threshold?: number
  brushSize?: number
  onProgress?: (fraction: number) => void
  onReveal?: (source: 'scratch' | 'trigger' | 'api') => void
  children: View<ScratchApi>
}

export type DeckState<Id extends string = string> = Readonly<{
  activeId: Id
  flippedIds: readonly Id[]
}>
export type DeckApi<Id extends string> = DeckState<Id> & {
  canNext: boolean
  canPrevious: boolean
  next(): void
  previous(): void
  select(id: Id): void
  flip(id: Id): void
  reset(): void
}
export type DeckProps<Id extends string> = Control<DeckState<Id>> & {
  ids: readonly Id[]
  children: View<DeckApi<Id>>
}
export type CardApi = Readonly<{
  active: boolean
  flipped: boolean
  index: number
  offset: number
  select(): void
  flip(): void
}>

export type DetailsState = Readonly<{ open: boolean }>
export type DetailsApi = DetailsState & {
  setOpen(next: boolean): void
}
export type DetailsProps = Control<DetailsState> & {
  children: View<DetailsApi>
}

export type FlowState = Readonly<{
  currentId: string
  history: readonly string[]
  finished: boolean
}>
export type FlowApi = FlowState & {
  index: number
  count: number
  canPrevious: boolean
  isLast: boolean
  paused: boolean
  next(): void
  previous(): void
  goTo(id: string): void
  pause(): () => void
  restart(): void
}
// JSX can interleave individual steps and arrays produced by map().
type StepChildren = ReactElement | readonly StepChildren[]
export type FlowProps = Control<FlowState> & {
  children: StepChildren
  onFinish?: (finalState: FlowState) => void
}
export type StepProps = Omit<Box, 'children' | 'id'> & {
  id: string
  durationMs?: number
  children: View<FlowApi>
}

export type StoriesApi = {
  currentId: string
  index: number
  count: number
  isLast: boolean
  canPrevious: boolean
  canAdvance: boolean
  timed: boolean
  paused: boolean
  next(): void
  previous(): void
  close(): void
  pause(): () => void
}
export type StoriesReason = 'trigger' | 'close' | 'escape' | 'swipe' | 'backdrop' | 'finish'
export type StoriesLabels = Record<
  'previous' | 'next' | 'finish' | 'close' | 'pause' | 'resume' | 'progress',
  string
>
type OpenChange = (open: boolean, reason: StoriesReason) => void
export type StoriesRootProps = {
  children: ReactNode
  onSlideChange?: (id: string) => void
  onFinish?: () => void
} & (
  | { open: boolean; defaultOpen?: never; onOpenChange: OpenChange }
  | { open?: never; defaultOpen?: boolean; onOpenChange?: OpenChange }
)
export type StoriesContentProps = Omit<
  ComponentPropsWithRef<'dialog'>,
  'open' | 'children' | 'onClose' | 'onCancel'
> &
  ({ 'aria-label': string } | { 'aria-labelledby': string }) & {
    children: StepChildren
    header?: ReactNode
    footer?: ReactNode
    labels?: Partial<StoriesLabels>
    gestures?: boolean
    unstyled?: boolean
  }
export type StoriesSlideProps = Omit<Box, 'id' | 'children' | 'hidden' | 'inert'> & {
  id: string
  durationMs?: number
  canAdvance?: boolean
  children: ReactNode
}
