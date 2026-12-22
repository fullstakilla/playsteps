import { createContext } from 'react'
export type Interaction = { active: boolean; pause: () => () => void }
export const InteractionContext = /* @__PURE__ */ createContext<Interaction>({
  active: true,
  pause: () => () => {},
})
