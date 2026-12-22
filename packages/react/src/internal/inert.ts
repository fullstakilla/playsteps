import { version } from 'react'
// React 18 forwards a string, React 19 treats inert as a boolean.
export function inert(disabled: boolean) {
  return disabled ? { inert: (version.startsWith('18.') ? '' : true) as boolean } : {}
}
