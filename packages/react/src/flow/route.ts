import type { FlowState } from '../types'
export type Command = { type: 'next' | 'previous' } | { type: 'goTo'; id: string }
export function transition(ids: string[], state: FlowState, action: Command): FlowState {
  if (state.finished) return state
  const { history, currentId } = state
  if (action.type === 'previous') {
    const id = history.at(-1)
    return id ? { currentId: id, history: history.slice(0, -1), finished: false } : state
  }
  const id = action.type === 'goTo' ? action.id : ids[ids.indexOf(currentId) + 1]
  if (id === undefined) return { ...state, finished: true }
  if (!ids.includes(id)) throw new Error('Unknown step ' + id)
  return id === currentId
    ? state
    : { currentId: id, history: [...history, currentId], finished: false }
}
