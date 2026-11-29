# Configuration

The site has no environment file and no runtime configuration. Course-wide values are constants in `course.config.ts`, build behaviour is in `astro.config.mjs`, and two environment variables affect the browser tests only.

## Course (`course.config.ts`)

| Key | Type | Value | Notes |
|-----|------|-------|-------|
| `kubernetes` | string | `"1.37"` | The Kubernetes minor the course targets. A ready lesson verified against an older minor fails the freshness gate. `tests/unit/config.test.ts` pins the value. |
| `site` | string | `"https://camilool8.github.io"` | The site's origin. |
| `base` | string | `"/kubestronaut-learn/"` | The path the site is served under. |
| `landing` | string | `"https://camilool8.github.io/kubestronaut-sim/"` | The simulator's site, linked from checkpoints. |
| `repo` | string | the simulator's GitHub repository | Linked from the bar and the setup page. |
| `docs`, `install` | string | pages in the simulator's repository | Linked from the bar and the setup page. |
| `banks` | object | `CKA`, `CKAD`, `KCNA` to a bank id | The simulator's exam bank per certification. A lesson's `exam.bank` must match. |
| `drill(bank, domain)` | function | a `http://localhost:8080/...` URL | The link a checkpoint opens in a simulator running on the reader's computer. |
| `landingAnchors` | object | anchors on the simulator's site | Used by the checkpoint's "About the mock exams" links. |

## Build (`astro.config.mjs`)

| Key | Value | Notes |
|-----|-------|-------|
| `site`, `base` | as above | Must agree with `course.config.ts`. |
| `output` | `"static"` | The build is plain files. |
| `build.inlineStylesheets` | `"always"` | Every page carries its own CSS; no stylesheet request blocks the first paint. |
| `prefetch.prefetchAll` | `false` | Nothing is prefetched unless a link asks. |
| `prefetch.defaultStrategy` | `"hover"` | A link with `data-astro-prefetch` and no value is fetched on hover or touch. The home page's Start button and a lesson's end link ask for `"viewport"`. |

## Which lessons are published

A lesson is published when its id is in `READY` in `src/curriculum/ready.ts` and its folder exists. See [Writing a lesson](LESSONS.md#publish-it).

## Browser tests

| Variable | Default | Notes |
|----------|---------|-------|
| `KS_E2E_PORT` | `4321` | The port the built site is served on for the tests. Set it to run two checkouts at once. |
| `KS_E2E_PREBUILT` | unset | `1` makes Playwright serve the existing `dist/` instead of building. `pnpm e2e` sets it after building once. |

## Browser storage

The site keeps four keys in `localStorage`. Blocked, full or corrupt storage reads as empty and never throws.

| Key | Holds | Written by |
|-----|-------|------------|
| `ks-progress` | A JSON array of the ids of finished lessons | `src/client/progress.ts` |
| `ks-resume` | The step each lesson was left on | `src/lib/store.ts` |
| `ks-theme` | `"light"` or `"dark"`; absent means follow the system | `src/theme/theme.ts` |
| `ks-nav` | `"open"` or `"closed"`: the lesson sidebar's fold | `src/client/nav.ts` |
