# Contributing

## Development setup

```sh
git clone https://github.com/Camilool8/kubestronaut-learn.git
cd kubestronaut-learn
corepack enable
pnpm i
pnpm exec playwright install chromium
```

## Running locally

```sh
pnpm dev
```

The site is at <http://localhost:4321/kubestronaut-learn/>.

## Tests

```sh
pnpm check                                       # everything: types, unit tests, browser tests
pnpm test                                        # unit tests only
pnpm vitest run tests/unit/lesson-4-4.test.ts    # one unit test file
pnpm e2e tests/e2e/home.spec.ts                  # one browser test file
```

`pnpm check` must pass before a pull request is merged. On a pull request, GitHub runs `astro check`, the unit tests and the build (`.github/workflows/checks.yml`), so the browser tests are yours to run. The [Developer guide](docs/DEVELOPER-GUIDE.md#validating-a-change) says what each gate holds.

There is no separate lint or format command. `astro check` type-checks, and the unit tests enforce the style rules.

## What a change must keep

- **Tokens, not raw values.** Lengths, durations, type and stroke widths come from `src/styles/learn.css`.
- **The two diagram rules.** Edges are dark and ink is light; Kubernetes objects take the one palette. See [Visual vocabulary](docs/visual-vocabulary.md).
- **Sources.** Every factual claim in a lesson cites one.
- **Dark mode first.** Look at a visual change in dark mode before light, at a phone width and a desktop width.

## Commits and pull requests

- Commit messages follow Conventional Commits, for example `fix(theme): use spacing, size, and stroke tokens on the pill`.
- Branch names say the kind of change and the subject, for example `fix/theme-pill-tokens` or `refine/lesson-focus`.
- A pull request targets `main`. Its description is a short plain-language overview followed by a `### Changes` list.

## Licences

By contributing you agree that your contribution is licensed as the part of the repository it lands in: lesson content under CC BY-SA 4.0 ([`CONTENT-LICENSE.md`](CONTENT-LICENSE.md)), everything else under Apache-2.0 ([`LICENSE`](LICENSE)).

## Releasing

There are no releases. Merging to `main` publishes the site.
