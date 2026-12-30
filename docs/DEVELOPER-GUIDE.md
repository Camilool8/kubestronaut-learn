# Developer guide

This guide takes you from a fresh clone to a running site, through the checks a change must pass, to how the site is published. To write a lesson, continue with [Writing a lesson](LESSONS.md).

## Prerequisites

| Tool | Version | Notes |
|------|---------|-------|
| Node.js | **22.23.4** or newer | The floor Astro 7 sets (`engines` in `package.json`). The deploy workflow uses Node 24. |
| pnpm | **11** | `packageManager` pins 11.25.0; `corepack enable` picks it up. |
| Chromium for Playwright | — | Only for the browser tests: `pnpm exec playwright install chromium`. |

No account, service or environment file is needed. The site is static.

## Run it locally

```sh
pnpm i
pnpm dev
```

The dev server serves the site under its base path at <http://localhost:4321/kubestronaut-learn/>. If port 4321 is taken, Astro prints the port it chose.

| Page | Path |
|------|------|
| Home | `/kubestronaut-learn/` |
| A chapter | `/kubestronaut-learn/04-workloads/` |
| The lesson | `/kubestronaut-learn/04-workloads/4-4-replicasets-deployments/` |
| Your own cluster | `/kubestronaut-learn/cluster/` |
| Simulator setup | `/kubestronaut-learn/practice/` |

A lesson step is addressable: add `#step-5` to the lesson's URL to open it on step 5.

## Commands

| Command | What it does |
|---------|--------------|
| `pnpm dev` | Dev server with reload |
| `pnpm build` | Static build into `dist/` |
| `pnpm preview` | Serves `dist/` |
| `pnpm test` | Unit tests (Vitest) |
| `pnpm e2e` | Builds the site, then runs the browser tests (Playwright) |
| `pnpm check` | `pnpm types`, then the unit tests, then `pnpm e2e` |

## Validating a change

Run `pnpm check` before you open a pull request. It runs three gates in order:

1. **`pnpm types`** runs `astro check` over every `.ts` and `.astro` file. It fails on hints too, so unused code does not pass.
2. **Unit tests** (`tests/unit/`). Besides the engine and the lesson model, they hold the project's rules: the lesson contract, the freshness gate, the CSS token guard, and the diagram contrast rules.
3. **Browser tests** (`tests/e2e/`), against the built site: stepping, interrupts, layout at phone and desktop widths, accessibility (axe) in both themes, the home page, and a performance budget.

Run one file while you work:

```sh
pnpm vitest run tests/unit/lesson-4-4.test.ts
pnpm e2e tests/e2e/home.spec.ts
```

`pnpm e2e` builds first and serves the build on port 4321. To run the browser tests in two checkouts at once, give each its own port:

```sh
KS_E2E_PORT=4402 pnpm e2e
```

The browser tests run in two passes. The second pass runs the timing tests tagged `@quiet` on their own, so load from other tests cannot fail them.

### On an iPhone

The browser tests run in Chromium only, so check every visible change in Safari on the iOS simulator too, on an iPhone 18 Pro, before you open the pull request. The simulator shares the Mac's network, so it opens a local preview directly:

```sh
pnpm build && pnpm preview --port 4390
xcrun simctl openurl booted http://localhost:4390/kubestronaut-learn/
```

Look at the dark theme first. Tap through what changed with Next and Back, in portrait and landscape, and follow a link from one page to the next. Watch for labels cut off, text under Safari's bars, and motion that stutters. Say in the pull request what you looked at.

### The performance budget

`tests/e2e/perf.spec.ts` loads lesson 4.4 at **390x844** with the CPU throttled **4x** and the network at 150ms latency, 1.6 Mbps down and 750 Kbps up. Largest contentful paint must stay under **2500ms** and layout shift under **0.1**.

## How it is deployed

Pushing to `main` runs `.github/workflows/pages.yml`, which:

1. Installs with `pnpm install --frozen-lockfile`.
2. Runs `pnpm types` and `pnpm test`. The unit tests include the lesson contract and the freshness gate.
3. Runs `pnpm build` and publishes `dist/` to GitHub Pages.

A pull request runs the same checks before it is merged, side by side: types, the unit tests in two halves, the build, and the browser tests in eight parts (`.github/workflows/checks.yml`).

The deploy does not run the browser tests, so merge only when they pass on the pull request.

## Checklist before a pull request

- `pnpm check` passes.
- A visual change was looked at in **dark mode first**, then light, at a phone width and a desktop width.
- A new colour, length or duration is a token, not a raw value (the token guard fails otherwise; see [Architecture](ARCHITECTURE.md#styles-and-tokens)).
- A changed lesson still cites a source for every claim.

## Next steps

- [Writing a lesson](LESSONS.md)
- [Architecture](ARCHITECTURE.md)
- [Troubleshooting](TROUBLESHOOTING.md)
