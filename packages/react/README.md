# PlaySteps

Build interactive onboarding stories and personal recaps in React. Put your own JSX on each slide. PlaySteps handles the dialog, segmented progress, keyboard navigation, swipes and optional timers.

[Try the Playground](https://fullstakilla.github.io/playsteps/playground/) · [Live examples](https://fullstakilla.github.io/playsteps/stories/) · [API](https://fullstakilla.github.io/playsteps/docs/stories/) · [Русская документация](https://fullstakilla.github.io/playsteps/ru/docs/)

## Install

```sh
npm install playsteps
```

Use React and React DOM 18.3.x or 19.x. PlaySteps ships ES modules and TypeScript declarations. Import all components, hooks and types from `playsteps`. No global provider or stylesheet import is needed.

## Create an onboarding story

```tsx
import { Stories } from 'playsteps'

export function Onboarding() {
  return (
    <Stories.Root>
      <Stories.Trigger>Take a tour</Stories.Trigger>
      <Stories.Content aria-label="Project tour">
        <Stories.Slide id="welcome">
          <h2>All your projects in one place</h2>
          <p>Open a project to see its tasks.</p>
        </Stories.Slide>
        <Stories.Slide id="invite">
          <h2>Invite your team</h2>
          <p>Choose Share to copy a project link.</p>
        </Stories.Slide>
      </Stories.Content>
    </Stories.Root>
  )
}
```

Give the dialog an accessible name and each slide a unique, stable `id`. The dialog fills screens up to 600 CSS pixels wide. Going back preserves slide state. Reopening starts a new session.

- Set `durationMs={5000}` on a slide to advance after five seconds. Navigation is manual by default.
- Use `onSlideChange` and `onFinish` on `Stories.Root` to track progress. Dismissing a story early skips `onFinish`.
- Customize the player with CSS variables, replace the header and footer, or use `unstyled` and `useStories()` for your own controls. [See the styling guide](https://fullstakilla.github.io/playsteps/docs/stories/).

## Require an action before continuing

The first slide waits for the visitor to scratch the cover or activate the keyboard-accessible button. Setting `canAdvance` to false blocks forward gestures, keyboard shortcuts and the timer. Closing the story remains available.

```tsx
'use client'

import { useState } from 'react'
import { ScratchReveal, Stories } from 'playsteps'

export function RewardStory() {
  const [revealed, setRevealed] = useState(false)

  return (
    <Stories.Root
      onOpenChange={(open) => {
        if (open) setRevealed(false)
      }}
    >
      <Stories.Trigger>Open your recap</Stories.Trigger>
      <Stories.Content aria-label="Trail recap">
        <Stories.Slide id="distance" canAdvance={revealed}>
          <h2>Your year on the trail</h2>
          <ScratchReveal.Root onReveal={() => setRevealed(true)}>
            <ScratchReveal.Surface>
              <ScratchReveal.Content>You walked 240 miles!</ScratchReveal.Content>
              <ScratchReveal.Cover style={{ background: 'navy', color: 'white' }}>
                Scratch to reveal
              </ScratchReveal.Cover>
            </ScratchReveal.Surface>
            {!revealed && <ScratchReveal.Trigger>Show result</ScratchReveal.Trigger>}
          </ScratchReveal.Root>
        </Stories.Slide>
        <Stories.Slide id="next">
          <h2>Choose your next trail</h2>
        </Stories.Slide>
      </Stories.Content>
    </Stories.Root>
  )
}
```

## More interactions

Use each component on its own or inside a story.

- [ScratchReveal](https://fullstakilla.github.io/playsteps/docs/scratch-reveal/) lets a visitor uncover content with a pointer, touch or button.
- [Guess](https://fullstakilla.github.io/playsteps/docs/guess/) compares a prediction with the answer.
- [CardDeck](https://fullstakilla.github.io/playsteps/docs/card-deck/) supports swiping, selecting and flipping cards.
- [DrillDown](https://fullstakilla.github.io/playsteps/docs/drill-down/) expands details and returns focus to the trigger.
- [Flow](https://fullstakilla.github.io/playsteps/docs/flow/) and `useFlow()` support branching, history and timed steps.

Upgrading from 0.1.1? Existing imports still work. Stories and useStories are available from 0.2.0.

[Changelog](https://github.com/fullstakilla/playsteps/blob/main/packages/react/CHANGELOG.md) · [MIT license](https://github.com/fullstakilla/playsteps/blob/main/LICENSE)
