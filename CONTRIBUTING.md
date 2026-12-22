# Contributing to PlaySteps

[Русский](CONTRIBUTING.ru.md) · [API guide](docs/api.md) · [Security reports](SECURITY.md)

For a bug, include a small reproduction, the affected browsers, React and PlaySteps versions, and the behavior you expected. For a feature, describe the experience you want to build and where the current API falls short. Use fictional data in examples.

## Run locally

Use Node.js 26 and pnpm 10.34.10. Create a branch from `main` in your fork or checkout.

```sh
pnpm install --frozen-lockfile
pnpm build
pnpm dev
```

Run `pnpm docs` for Storybook. In a separate terminal, `pnpm --filter playsteps exec tsdown --watch` rebuilds the package while you edit it.

## Make a change

- Reproduce behavior changes in [tests](tests) through the public `playsteps` import. Keep internal paths private.
- For interactive changes, check keyboard, touch and pointer use. Try the component on its own and inside a flow. Add a [Storybook example](apps/storybook/PlaySteps.stories.tsx) when it helps explain a new state.
- Keep the English and Russian guides aligned when the public API changes. Add a changeset with `pnpm changeset` for changes that should ship to npm.
- Open a pull request against `main`. Describe the change, how you tested it and any tradeoffs.

## Verify

```sh
pnpm exec playwright install chromium firefox webkit
pnpm check
pnpm --filter docs build
```

`pnpm check` builds the package and runs TypeScript, Biome, Prettier, Vitest, package checks and Playwright. Use `pnpm format` to apply Prettier. Set `SYSTEM_CHROME=1` to use an installed Chrome for Chromium tests. Firefox and WebKit are still required.

## Maintainer release

1. Review pending changesets and run `pnpm version-packages`. Check the package version and changelog.
2. Run `pnpm release:check`. It builds the docs, checks the package contents and performs an npm dry run. Test the resulting archive in a separate application.
3. After merging into `main`, confirm the version is unused. Run [Publish a reviewed version](https://github.com/fullstakilla/playsteps/actions/workflows/release.yml) on `main` with the exact stable version, without a `v` prefix. This publishes to the public npm registry.
4. Compare the SHA-512 value printed by the packaging step with `npm view playsteps@latest version dist.integrity`. Registry updates can take a few minutes.

Only `packages/react` ships to npm. The release job uses GitHub OIDC and the `npm` environment restricted to `main`. No personal npm token is required.
