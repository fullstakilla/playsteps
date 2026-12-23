# PlaySteps API

[Quick start](../README.md) · [Русский](../packages/react/README.md) · [Type definitions](../packages/react/src/types.ts)

Import only what you use from `playsteps`. Stories controls its dialog through `open`. For Flow and the four standalone interactions use `defaultState` for an initial snapshot, or supply both `state` and `onStateChange` for controlled use. Apply controlled updates on the next render and keep the mode stable for the lifetime of the root.

## Stories

Start with the [two-slide example](../README.md#start-with-an-onboarding-story) or run `pnpm web` and visit `/stories/` for the [interactive examples](../packages/examples/src/stories/index.tsx). All parts are exported through `Stories` from `playsteps`. Import `useStories` from the same package.

| Part           | Contract                                                                                                            |
| -------------- | ------------------------------------------------------------------------------------------------------------------- |
| Root           | One session per opening. Use `defaultOpen` or the controlled pair `open` and `onOpenChange`.                        |
| Trigger        | Optional button that opens the dialog.                                                                              |
| Content        | One native modal dialog with a required `aria-label` or `aria-labelledby`. Renders fullscreen up to 600 CSS pixels. |
| Slide          | A direct child of Content. Give each a unique, stable `id`. Keep the list fixed for the session.                    |
| Progress       | One segment per slide. The active segment has `aria-current="step"`.                                                |
| Previous, Next | The first previous button is disabled. Next on the last slide requests completion.                                  |
| Pause          | Appears on timed slides. The manual pause persists across slides until resumed.                                     |
| Close          | Requests dismissal without completion.                                                                              |

### Events and timing

- `onOpenChange(open, reason)` reports requests from the player. Reasons are `trigger`, `close`, `escape`, `backdrop`, `swipe` and `finish`. External prop changes are silent. Apply controlled changes in the next render. A rejected automatic finish waits for explicit navigation.
- `onSlideChange(id)` runs on entry and every committed transition. Visited slides stay mounted, hidden and inert. Pause application media based on `currentId`. Each return starts a fresh countdown. Closing unmounts the session.
- `onFinish()` runs once after a successful finish request closes the dialog. Keep Root mounted to receive it. A timer on the final slide may also finish the story. Handle consent or other explicit decisions separately.
- Positive `durationMs` enables autoplay per slide. `canAdvance={false}` blocks next, finish and countdown while preserving back and close. A hold, hidden tab, nested gesture or expanded DrillDown independently pauses the clock.
- Tap the outer 30% on either side, swipe horizontally, use arrow keys or the controls. Swipe down on the header to dismiss. Reserve custom widgets with `data-gesture-ignore`. Set `gestures={false}` on Content to turn off player gestures. Keyboard controls and backdrop dismissal remain available.

### Styling and composition

Use `className`, `style`, `ref`, and the CSS variables `--ps-accent`, `--ps-background` and `--ps-radius` on Content. The default stylesheet accepts a `nonce` from Content. Set `unstyled` to skip that sheet. Style the native `::backdrop` and select parts with `[data-ps-part]`. Values are `content`, `header`, `footer`, `slide`, `progress`, `segment`, `fill`, `previous`, `next`, `pause`, `close`. Segments expose `data-state` (`past`, `current`, `future`) and `--ps-progress` from 0 to 1. Slides expose `active` or `inactive`.

Set Content's `labels` to translate any of `previous`, `next`, `finish`, `pause`, `resume`, `close` and `progress`. Replace `header` or `footer` with JSX, or pass `null` to hide the region. Preserve keyboard access, a close control and a way to pause timed slides. A button can wrap one ref-forwarding control through `asChild`. Call `preventDefault()` to cancel its action.

```tsx
import { Stories, useStories } from 'playsteps'

export function Actions() {
  const { isLast } = useStories()
  return (
    <>
      <Stories.Previous>Back</Stories.Previous>
      <Stories.Next asChild>
        <button type="button" className="primary">
          {isLast ? 'Finish' : 'Continue'}
        </button>
      </Stories.Next>
    </>
  )
}
```

Pass `footer={<Actions />}` to Content. Inside Content, including the header and footer, `useStories()` exposes `currentId`, zero-based `index`, `count`, `isLast`, `canPrevious`, `canAdvance`, `timed`, `paused`, and the commands `next()`, `previous()`, `close()`, `pause()`. Call the function returned by `pause()` to release just that hold. Use Flow for branching.

## ScratchReveal

See the [complete example](../README.md#start-with-one-interaction). Put one `Content` and one `Cover` directly inside `Surface`. The content sets the size. Give the cover an opaque background. Place controls outside the cover.

- `threshold` defaults to 0.55 and accepts values greater than 0 up to 1. `brushSize` defaults to 40 CSS pixels.
- `onProgress` receives an estimated fraction from 0 to 1. `onReveal` identifies the source as `scratch`, `trigger` or `api`.
- The render function receives `revealed`, `reveal()` and `reset()`. An unfinished scratch lives only on the mounted surface.

The mask uses a canvas and a CSS data URL. If your app restricts image sources with a content security policy, check that the mask renders. Always include a keyboard alternative such as `ScratchReveal.Trigger`.

## Guess

```tsx
import { Guess } from 'playsteps'

export function Estimate() {
  return (
    <Guess.Root<number> initialValue={10} answer={12}>
      {({ value, setValue, result, submit, reset }) =>
        result ? (
          <button type="button" onClick={reset}>
            You guessed {result.guess}. The answer was {result.answer}. Try again
          </button>
        ) : (
          <>
            <label>
              How many trails did you explore? {value}
              <input
                type="range"
                max={30}
                value={value}
                onChange={(event) => setValue(event.currentTarget.valueAsNumber)}
              />
            </label>
            <button type="button" onClick={submit}>
              Check
            </button>
          </>
        )
      }
    </Guess.Root>
  )
}
```

`result` starts as `null`. Submitting locks the value until reset and sends `{ guess, answer, correct }` to `onSubmit`. The default comparison uses `Object.is`. Pass `isCorrect` to compare objects by ID or allow a numeric tolerance. Give each new question its own React key.

## CardDeck

```tsx
import { CardDeck } from 'playsteps'

const ids = ['lake', 'forest']

export function Routes() {
  return (
    <CardDeck.Root ids={ids}>
      {(deck) => (
        <>
          <CardDeck.SwipeArea>
            {ids.map((id) => (
              <CardDeck.Card key={id} cardId={id} hidden={deck.activeId !== id}>
                <CardDeck.Front>{id}</CardDeck.Front>
                <CardDeck.Back>{id === 'lake' ? '18 km' : '9 km'}</CardDeck.Back>
                <CardDeck.Flip>Flip</CardDeck.Flip>
              </CardDeck.Card>
            ))}
          </CardDeck.SwipeArea>
          <button type="button" onClick={deck.previous} disabled={!deck.canPrevious}>
            Previous
          </button>
          <button type="button" onClick={deck.next} disabled={!deck.canNext}>
            Next
          </button>
        </>
      )}
    </CardDeck.Root>
  )
}
```

Use a nonempty list of unique, stable IDs. The deck tracks `activeId` and `flippedIds`. Call `select(id)`, `flip(id)` or `reset()` for custom controls. Omit `hidden` to lay out all cards at once. Keep navigation buttons available for keyboard users. To reserve gestures for an embedded widget, set `data-gesture-ignore` on its container.

## DrillDown

```tsx
import { DrillDown } from 'playsteps'

export function Details() {
  return (
    <DrillDown.Root>
      <DrillDown.Trigger>View elevation</DrillDown.Trigger>
      <DrillDown.Content>
        You climbed 650 m.
        <DrillDown.Close>Close</DrillDown.Close>
      </DrillDown.Content>
    </DrillDown.Root>
  )
}
```

Escape closes the nearest open panel from within its controls or content. The close button returns focus to the trigger. For a custom dialog use `open` and `setOpen` from the root render function and manage modal focus in your dialog.

## Flow

Each direct child of `Flow.Root` must be a `Flow.Step` with a unique, stable ID. You can mix individual steps and arrays returned by `map()` in the same root. Keep the sequence fixed until the root is remounted. [See the two-step example](../README.md#reuse-it-in-a-flow).

- Access navigation from the step render function or call `useFlow()` in a component inside the step.
- `next()` advances, or marks the last step finished and fires `onFinish`. `goTo(id)` branches. `previous()` follows the actual visit history.
- Read `currentId`, `index`, `count`, `isLast`, `canPrevious`, `finished` and `paused` for custom navigation.
- Set a positive `durationMs` on a step for timed progression. `const resume = flow.pause()` acquires one pause. Call `resume()` to release it.
- Visited steps remain mounted while hidden. When a step becomes inactive, `DrillDown` requests that its panel close. Pause your own media and timers when their step is inactive. `restart()` clears history and remounts the steps. If focus was inside the active step, a successful restart returns it to the new first step unless a child has already taken focus.
