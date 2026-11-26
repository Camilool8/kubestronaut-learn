# kubestronaut-learn

A free, static course that teaches Kubernetes in short steps. Each step pairs a short explanation with an animated isometric diagram, and each lesson ends by handing you to the [kubestronaut-sim](https://github.com/Camilool8/kubestronaut-sim) simulator to test the idea in an exam-style drill. Content is verified against Kubernetes 1.37.

Built with Astro (static output), TypeScript, Vitest and Playwright.

## Requirements

- Node.js 22.23.4 or newer (Astro 7's floor; `engines` in `package.json`). CI uses Node 24.
- pnpm 11 (`packageManager` pins 11.25.0; `corepack enable` picks it up).
- For the browser tests, Chromium from Playwright: `pnpm exec playwright install chromium`.

## Run it

```sh
pnpm i
pnpm dev      # local dev server at http://localhost:4321/kubestronaut-learn/
pnpm check    # astro check, unit tests, then browser tests on the built site
```

Other scripts: `pnpm build`, `pnpm preview`, `pnpm test` (Vitest), `pnpm e2e` (Playwright; it builds the site first). The first browser run needs `pnpm exec playwright install chromium`.

## Add a lesson

A lesson is one folder, named after its place in the curriculum (`src/curriculum/chapters.ts`):

```
src/lessons/<NN>-<chapter-slug>/<n>-<m>-<lesson-slug>/
  lesson.ts   structure: steps, states, code, facts, sources (export default defineLesson(...))
  scene.ts    the diagram: build, render, plan, reduce (a SceneScript)
  en.yaml     every word the learner reads
```

For example lesson 4.4 lives in `src/lessons/04-workloads/4-4-replicasets-deployments/`. The loader (`src/lessons/load.ts`) rejects a folder whose name, `id`, `chapter` or `slug` disagree with the curriculum.

**`lesson.ts`** calls `defineLesson` with:

- `id`, `chapter`, `slug`, exactly one freshness clock (see "Keeping lessons current"), `maturity`, `exam` (or `null`) and `sources` (every one `https://`; every claim in the text cites one).
- `code`: the example file shown in the code panel. `codeLines(state)` may replace lines whose text depends on the state (4.4 swaps the image line), on the same clock as the facts.
- `steps`: an `id`, the scene `state` the step settles on, and the code `lines` it highlights. The last step's text must be a Recap.
- `facts(state)`: the numbers in the facts strip. Each fact may set `max` (a ceiling the value never passes, such as replicas + maxSurge) or `floor` (a minimum it never drops below, such as replicas - maxUnavailable), never both. Every step must return the same fact ids in the same order.

**`scene.ts`** exports a `SceneScript`: `build(root, labels)` draws the actors once and returns them by id; `render(actors, state)` is pure and idempotent; `plan(from, to)` returns the timed phases of a move (forward and back); `reduce(state, phase)` applies one phase. Visibility contract: `render` sets every actor's opacity with `setOpacity` from `src/engine/scene.ts` (never `display: none`, never removing nodes), which marks a hidden actor `data-hidden`; the page reads that attribute to list only the captions of actors on screen. Actor groups carry no `transform` attribute (motion owns it), and only `transform` and `opacity` animate. Build nodes with `svgEl` and the primitives in `src/engine/shapes.ts`.

**`en.yaml`** holds the text: `title`, `summary`, `steps.<id>` (`label`, `kind`, `body` with only `<b>` and `<code>`, optional `note` and `cmd`, `sceneAlt`), `facts.<id>` (`label`, optional `formula` and `short`), `factsTitle`, `sceneLabels` (one per key in the scene's `labelKeys`, with the placeholders its `labelParams` name) and `codeComments` (keyed by a line number of `code`).

**Before drawing a scene**, read `docs/visual-vocabulary.md` (the shapes, colours and markers every scene shares) and, if the lesson has one, its entry in `docs/lesson-notes.md` (the teaching move planned for it).

**Mark it ready** by adding its id to `READY` in `src/curriculum/ready.ts` (one line). That publishes the page, lists it on the home page and links it as the previous lesson's Next lesson. A lesson is ready exactly when its folder exists: `tests/unit/curriculum.test.ts` fails if either side is missing. Re-importing the curriculum does not touch `ready.ts`.

**What the gates check** (`pnpm check`):

- `tests/unit/lesson-contract.test.ts`, for every lesson folder: each adjacent step pair, forward and backward, folds onto its target, fits in 5000ms and comes out sorted; plans name only built actors; facts keep their ids and stay within `max` and `floor`; `render` is idempotent, sets no `transform` on actor groups and marks exactly the hidden actors `data-hidden`.
- `defineLesson` and `validateLessonText` (run on every load and at build time): structure, text completeness, markup, scene labels, fact labels, code line numbers.
- `tests/unit/freshness-gate.test.ts`: every ready lesson is current (below).
- The browser tests in `tests/e2e/`: stepping, interrupts, bad hashes, no-JavaScript and fallback reading, layout at phone and desktop widths, axe in both themes, and the performance budget. Most are written against lesson 4.4; give a new lesson its own story test next to `tests/unit/lesson-4-4.test.ts`.

## Keeping lessons current

Every lesson declares when it was last checked, in its `lesson.ts`. Set exactly one of:

- `verifiedAgainst: "1.37"` for lessons that follow Kubernetes. It is the minor version you checked the lesson against.
- `checkedOn: "2026-11-25"` with `maxAgeDays: 90` for lessons tied to something with a calendar, such as an exam curriculum. It is the date of the last check and how old it may get.

`pnpm check` fails (in `tests/unit/freshness-gate.test.ts`) when a lesson marked `ready` has a `verifiedAgainst` older than `course.kubernetes` in `course.config.ts`, or a `checkedOn` older than its `maxAgeDays` or in the future. Lessons marked `soon` are skipped. Minors compare as numbers, so 1.9 is older than 1.37.

To move to a new Kubernetes minor:

1. Change `kubernetes` in `course.config.ts`, and the version in `tests/unit/config.test.ts`.
2. Run `pnpm test`. Each stale lesson is listed by id.
3. Re-read each listed lesson against the release notes and the docs it cites, fix what changed, then set its `verifiedAgainst` to the new minor.
4. Run `pnpm check` again.

`pnpm check` also holds a performance budget (`tests/e2e/perf.spec.ts`): on lesson 4.4 at 390x844 with the CPU throttled 4x and the network at 150ms latency, 1.6 Mbps down and 750 Kbps up, largest contentful paint stays under 2500ms and layout shift under 0.1.

The GitHub Pages workflow (`.github/workflows/pages.yml`) runs `astro check` and the unit tests, including the lesson contract and the freshness gate, before it builds.

## Licences

The licence wording is a draft, pending review by the project owner and legal counsel.

- Lesson content: CC BY-SA 4.0, see `CONTENT-LICENSE.md`. That is each lesson folder `src/lessons/<chapter>/<lesson>/` (its `en.yaml` text, and its `lesson.ts` and `scene.ts` as the lesson content and diagram) and `src/curriculum/en.yaml`.
- Everything else, including the lesson framework in `src/lessons/*.ts` and the curriculum code in `src/curriculum/*.ts`: Apache-2.0, see `LICENSE`.
- Fonts and Kubernetes community icons: see `THIRD_PARTY_NOTICES.md`.
- Open questions for counsel, including the name and logo permissions: `docs/legal-review.md`.

## Provenance rule

The scene engine and lesson pages are written from scratch for this repository. Do not copy code, text, diagrams or branding from other courses (including Algo Lab); only generic techniques are reused. Every factual claim in a lesson cites a source.
