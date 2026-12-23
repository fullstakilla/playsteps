# PlaySteps

**English** · [Русский](README.ru.md) · [npm](https://www.npmjs.com/package/playsteps) · [MIT](LICENSE)

[Website](https://fullstakilla.github.io/playsteps/) · [Documentation](https://fullstakilla.github.io/playsteps/docs/) · [Playground](https://fullstakilla.github.io/playsteps/playground/)

[Interactive demo](apps/playground/prototype/README.md) · Four stories and four standalone components. Run `pnpm gallery` after installing dependencies to build the offline HTML file.

Build onboarding stories in React. `Stories` opens a responsive modal with segmented progress, keyboard navigation, swipes and optional autoplay. Use your own JSX on every slide. Mix in individual interactions or use the lower-level `Flow` for branching.

Try the [three Stories examples](packages/examples/src/stories/index.tsx) locally with `pnpm web` at `/stories/`. Find the API and customization guide at `/docs/stories/`. The examples on this branch use PlaySteps 0.2.0.

| Component                                  | What it does                                                          |
| ------------------------------------------ | --------------------------------------------------------------------- |
| [Stories](docs/api.md#stories)             | Present an onboarding sequence or a timed recap in a modal.           |
| [ScratchReveal](docs/api.md#scratchreveal) | Reveal content by scratching a cover or pressing a button.            |
| [Guess](docs/api.md#guess)                 | Compare a guess with an answer using your own input and scoring rule. |
| [CardDeck](docs/api.md#carddeck)           | Swipe, select and flip cards in a layout you control.                 |
| [DrillDown](docs/api.md#drilldown)         | Show inline details and return focus when the panel closes.           |
| [Flow](docs/api.md#flow)                   | Connect steps with branching, navigation history and optional timers. |

## Install

```sh
npm install playsteps
```

Use React and React DOM 18.3.x or 19.x. PlaySteps ships ES modules and TypeScript declarations. Import components, hooks and types from `playsteps`.

## Start with an onboarding story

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

Navigation is manual by default. Set `durationMs` on a slide to advance automatically. Use `canAdvance={false}` until a required action is complete. [Customize the player](docs/api.md#stories) with your own controls or CSS. No global provider or stylesheet import is required.

## Start with one interaction

Save this component as `Reward.tsx`. Render `<Reward />` anywhere a visitor can uncover a message. The button gives keyboard users a way to reveal it.

```tsx
import { ScratchReveal } from 'playsteps'

export function Reward({ onContinue }: { onContinue?: () => void }) {
  return (
    <ScratchReveal.Root threshold={0.55}>
      {({ revealed }) => (
        <>
          <ScratchReveal.Surface>
            <ScratchReveal.Content>
              <strong>You explored 12 new trails!</strong>
            </ScratchReveal.Content>
            <ScratchReveal.Cover style={{ background: 'navy', color: 'white' }}>
              Scratch to reveal
            </ScratchReveal.Cover>
          </ScratchReveal.Surface>
          {!revealed && <ScratchReveal.Trigger>Show result</ScratchReveal.Trigger>}
          {revealed && onContinue && (
            <button type="button" onClick={onContinue}>
              Continue
            </button>
          )}
        </>
      )}
    </ScratchReveal.Root>
  )
}
```

## Reuse it in a flow

Pass `flow.next` to the same component. The user can read the message before advancing. Restarting resets the cover.

```tsx
import { Flow } from 'playsteps'
import { Reward } from './Reward'

export function TrailRecap() {
  return (
    <Flow.Root>
      <Flow.Step id="reward">{(flow) => <Reward onContinue={flow.next} />}</Flow.Step>
      <Flow.Step id="end">
        {(flow) => (
          <button type="button" onClick={flow.restart}>
            Start over
          </button>
        )}
      </Flow.Step>
    </Flow.Root>
  )
}
```

In a framework with React Server Components, put these examples behind a `'use client'` boundary. Covered content and quiz answers are available to the browser. Keep secrets and reward eligibility checks on the server.

[API guide](docs/api.md) · [TypeScript definitions](packages/react/src/types.ts) · [Examples](apps/storybook/recipes.tsx) · [Changelog](packages/react/CHANGELOG.md)

## Run the examples locally

From a checkout of this repository, use Node.js 26 and pnpm 10.34.10.

```sh
pnpm install --frozen-lockfile
pnpm build
pnpm dev
```

The Astro site lives in `apps/web`. Use Node.js 22.23.4+ and pnpm. After installing dependencies, run `pnpm web` for the English homepage at `/`, its Russian translation at `/ru/`, quick start at `/docs/`, and the live Stories builder at `/playground/`. Edit a template, play the result, or export the React files. Drafts stay in this browser, one per language. The original gallery is available at `/playground/gallery/`. Run `pnpm build:web` to generate the static site in `apps/web/dist`.

**Share** creates a link to a standalone player at `/play/`. The URL fragment holds the compressed story, including answers and rewards. Anyone with the link can read it. Create a fresh link after edits. A localhost link works only on the same device. To share across devices, open Playground on a host the recipients can reach.

### GitHub Pages

Run `pnpm check:pages` to build the site for `https://fullstakilla.github.io/playsteps/` and verify navigation and shared stories in Chromium. Install the browser once with `pnpm exec playwright install chromium`. Set `SITE_URL` to the full deployment URL to test a different domain or path.

Choose **GitHub Actions** in **Settings → Pages** once. Run **Actions → Deploy PlaySteps to GitHub Pages → Run workflow** on `main`. The workflow reads the Pages URL, tests the production build and deploys only `apps/web/dist`. The npm release is separate.

### Other demos

Open the URL Vite prints to try a hiking recap or an individual interaction. Visit `/prototype/` for the eight interactive examples. Run `pnpm gallery` to generate a standalone site in `apps/playground/dist/gallery/`. Run `pnpm docs` for Storybook. Both demos use Russian copy. To make a self-contained HTML demo, run `pnpm demo` and open `apps/playground/dist/playground.html`.

## Contribute

Read the [contribution guide](CONTRIBUTING.md) to run tests or propose a change. For security concerns, follow the [private reporting instructions](SECURITY.md).

Released under the [MIT license](LICENSE).
