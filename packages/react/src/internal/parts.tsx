import { Slot } from '@radix-ui/react-slot'
import { forwardRef, type Context, useContext, Fragment, isValidElement } from 'react'
import type { Action } from '../types'

export function useRequired<T>(context: Context<T | null>, name: string): T {
  const value = useContext(context)
  if (!value) throw new Error('Missing ' + name + ' ancestor')
  return value
}
export const Button = /* @__PURE__ */ forwardRef<
  HTMLButtonElement,
  Action & { perform: (button: HTMLButtonElement) => void }
>(function Button({ asChild, perform, onClick, ...rest }, ref) {
  if (asChild && (!isValidElement(rest.children) || rest.children.type === Fragment))
    throw new Error('asChild expects one element')
  const Component = asChild ? Slot : 'button'
  return (
    <Component
      {...rest}
      ref={ref}
      type="button"
      onClick={(event) => {
        if (!event.defaultPrevented) onClick?.(event as React.MouseEvent<HTMLButtonElement>)
        if (!event.defaultPrevented) perform(event.currentTarget as HTMLButtonElement)
      }}
    />
  )
})
