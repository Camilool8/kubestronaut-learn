# kubestronaut-learn

A free, static course that teaches Kubernetes in short steps. Each step pairs a short explanation with an animated isometric diagram. Practice happens in the [kubestronaut-sim](https://github.com/Camilool8/kubestronaut-sim) simulator: each chapter ends with a checkpoint that links to exam-style drills, and the practice page (`/practice/`) explains how to install and run it. Content is verified against Kubernetes 1.37.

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

Other scripts: `pnpm build`, `pnpm preview`, `pnpm test` (Vitest), `pnpm e2e` (Playwright; it builds the site first, runs the suite, then runs the timing tests tagged `@quiet`, such as frame-cost's 4x CPU long-task check, on their own so load from other tests cannot fail them). The first browser run needs `pnpm exec playwright install chromium`.

The browser tests build the site and serve it on port 4321. To run them in two checkouts or worktrees at once, give each its own port with `KS_E2E_PORT`, for example `KS_E2E_PORT=4402 pnpm e2e` (`playwright.config.ts` reads it; the default is 4321).

## The site shell

Every page shares the bar and the course navigation (`src/layouts/Base.astro`, `src/components/ProjectBar.astro`, `src/components/CourseNav.astro`, `src/client/nav.ts`).

- **Course navigation.** At 1260px and wider, lesson, chapter and practice pages show the course as a sidebar. Below 1260px the same nav is a drawer opened by the bar's menu button: while it is open the page behind is inert and does not scroll, and Escape, the scrim, the close button or choosing a link closes it. Below 900px the site links and the theme control move from the bar into the drawer's foot. The home page has no sidebar because it lists the course itself. Without JavaScript the menu button is a link to the home page and the nav is a plain list.
- **Progress.** A lesson counts as done when the reader reaches its last step. The done lesson ids are kept in `localStorage` under `ks-progress` as a JSON array (`src/client/progress.ts`), and the sidebar, the home page and the chapter pages mark them. Another tab's changes repaint the marks. When storage is blocked or full, every read returns "nothing done" and every write is ignored: the page works the same, nothing is marked, and no error is thrown.
- **Resume.** A lesson reopens at the step the reader left. The step is kept in `localStorage` under `ks-resume` as `{ "<lesson id>": { "step": N, "at": <ms> } }` (`src/client/store.ts`), written 400ms after the last step change and when the page is hidden, for at most 50 lessons (the oldest `at` is dropped first). A `#step-N` link always wins over the stored step, and opening one is remembered like any step change (it becomes the stored step for that lesson); reaching the last step clears the lesson's entry, so a finished lesson reopens at step 1. The first paint uses the same rule (`firstStep` in `src/client/steps.ts`, repeated by the inline script in `StepPanel.astro` and pinned to it by `tests/unit/inline-scripts.test.ts`), so the resumed step is the first thing painted. Until that script has chosen, `lesson.css` keeps every step hidden (an empty card for a frame at worst, never the wrong step), and Chromium holds the first render until the choice is made (`rel="expect"` on `#steps-end`); `tests/e2e/resume.spec.ts` holds the page right after the step list to check both. All storage reads and writes go through `src/client/store.ts`; blocked, full or corrupt storage reads as empty and never throws.
- **"Lesson done" toast.** The first time a lesson becomes done on a page, a toast says "Lesson done" (`src/components/Toast.astro`, `src/client/toast.ts`, a `role="status"` region). It shows even when storage is blocked. It appears about 500ms after the step's own announcement so screen readers do not read the two at once.
- **Theme.** The theme control offers System, Light and Dark. The choice is stored under `ks-theme` (System removes the key) and applied before first paint by the inline script in `Base.astro`. Changing it cross-fades the page for 220ms (`--dur-2`) with a same-document view transition, or switches at once under reduced motion or without the API. The `theme-color` meta follows the resolved theme (`THEME_COLOR` in `src/theme/theme.ts`, equal to the `--bg` token), so the browser chrome matches the page. A theme change in another tab is applied here too; other storage keys are ignored.
- **Practice.** Each chapter page ends with a checkpoint and `/practice/` explains the setup; see the next section.

### Styles and tokens

- **Where tokens live.** `src/styles/tokens.css` is vendored from the simulator and is never edited here. Everything this site adds is in `src/styles/learn.css`, imported by `global.css` on the line after `tokens.css`.
- **Spacing.** Value-named: `--sp-N` is N pixels, for N in 2, 4, 6, 8, 12, 16, 20, 24, 32, 40, 48 and 64. Padding, margin, gap, inset, `top`/`right`/`bottom`/`left` and scroll margins take these and nothing else (`0` and negative offsets written as `calc(-1 * ...)` are fine).
- **Type roles.** Every text size is a named role in `learn.css`: page-title, section-title, step-title, card-title, lead, body, body-strong, small-body, label, row, caption, caption-strong, eyebrow, code, code-inline, code-meta, counter, stat and brand. Each has `--fs-`, `--fw-`, `--lh-`, `--ls-` tokens and a `--font-<role>` shorthand, in rem so browser text settings scale them; phones (under 640px) switch values in one block. Reading text is 15px/1.55 on desktop and 16px on phones; no visible text is under 12px. Use `font: var(--font-<role>)`, plus `letter-spacing: var(--ls-<role>)` where the role has tracking.
- **Durations and curves.** `--dur-1` 150ms (press, fade), `--dur-2` 220ms (state changes), `--dur-3` 320ms (movement), `--dur-4` 400ms (progress), `--delay-1` 60ms, `--delay-swap` 110ms, `--ease-settle` and `--ease-pop`. The step slide is `--delay-swap` plus `--dur-3`, which is `SWAP_MS` (430) in `lesson.ts`; change them together.
- **Type roles carry a face.** Each role is Sans or Mono through its `--font-<role>` shorthand; do not set `font-family` on its own (Mono at a Sans role's size is no role). The `brand` role is the bar's word mark (Plex Sans 600, 15px, 16px on phones). Plex Mono loads at 400 and 600 only, so Mono is never set at any other weight.
- **Controls.** `--control-h` is 40px on a fine pointer and 44px on touch (buttons, the bar's links and menu, the theme control, the Sources and About toggles, the code panel's header, the skip link, the toast); the phone's Back/Next bar and the drawer's close button are always `--control-h-touch` (44px). Sidebar rows are `--row-h` 40px for chapters and `--row-h-nested` 36px for lessons (44px on touch), the one documented exception. Every link fragment is at least `--target-min` (24px) tall: prose links get block padding from the scale.
- **Frames and strokes.** Borders `--border-w` (1px), `--border-w-strong` (2px) and `--border-w-mark` (3px); one focus ring, `--focus-w` 3px at `--focus-offset` (2px outside, or `--focus-offset-inset` inside where a scroll box would clip it); radii by role (`--r-chip`, `--r-ctl`, `--r-card`, `--r-pill`); the cartoon hard shadows `--ink-shadow-*` and the soft `--ink-halo` and `--ink-drop`; scene and icon strokes `--stroke-*` and `--icon-stroke*`. `docs/visual-vocabulary.md` says which stroke goes where.
- **Layout queries.** The rail, landscape, tablet and phone media queries (and the sidebar's) are exported once from `src/client/layout-queries.ts`; TypeScript reads them from there, and `tests/unit/layout-queries.test.ts` pins every copy in the stylesheets to those strings and checks that the lesson layouts never overlap. The build rewrites every query into range syntax (`(width>=900px)`), so the supported browsers are those that read it (Safari 16.4+, Chrome 104+, Firefox 63+).
- **Enforced.** `tests/unit/css-tokens.test.ts` reads every `src/styles/*.css` and every `<style>` block in `src/**/*.astro` and fails on:
  - outside `tokens.css`, `learn.css` and `scene.css`: a raw length in a spacing property (padding, margin, gap, inset, the four sides, scroll margins and padding, and any custom property), a raw duration, `cubic-bezier(`, `var(--space-`, a `font-size`, `font`, `line-height` or `letter-spacing` that is not a role token, a `var(--text-…)` or `var(--tracking-…)` scale token in type, a raw px or rem length in a sizing property (`width`, `height` and the logical sizes; `1px` is fine), and `var(--tap-min)`;
  - outside the two token files, `scene.css` included: a raw border, outline or column-rule width, radius, box or text shadow length, a `stroke-width` that is not a token, a `font-family` outside the roles, and Mono at a weight other than 400 or 600;
  - and its own staleness: every `ALLOW` entry (file, selector, property, value, reason) must still match a declaration. Its CSS parser throws on unbalanced parentheses, strings or braces rather than skipping the rest of a file.

  Not checked, by design: lengths in `grid-template-columns`, `flex` bases, `translate`, `mask-image` stops and `overflow-clip-margin`, the keywords `thin`/`medium`/`thick`, `border-image-width` and `drop-shadow()` (none of the last three is in use), custom properties in `scene.css`, and SVG attributes such as the brand mark's `stroke-width`. `tests/e2e/census.spec.ts` checks the rendered pages (lesson steps 1 and 6, home, chapter 04, practice) at 1440x900 and at 390x844 touch: 12px minimum; every (size, weight, face) a role; no `line-height: normal`; controls 40px on a fine pointer and 44px on touch; sidebar rows 40 and 36 (44 on touch); every link fragment, the skip link and the expanded Sources list included, at least 24px; and at 125% root text no sideways scroll and every button's label inside it.

## Practice: checkpoints and the setup page

The simulator hand-off lives in two places, and the install commands live in only one.

- **Chapter checkpoint** (`src/components/Checkpoint.astro`, at the foot of each chapter page). Per exam the chapter covers (`checkpoint` in `src/curriculum/chapters.ts`, stored as domain codes), it shows a requirement line (`practice.req.<cert>` in `src/i18n/en.yaml`) and one "Rehearse <domain> in Training mode" link per domain, built with `course.drill(course.banks[cert], domainName)`. On a narrow touch-first screen (`pointer: coarse` and under 900px) CSS swaps the drill links for "Open this page on the computer where the simulator runs" and a link to the setup page, because a phone cannot reach a simulator on another machine's localhost. A chapter with no checkpoint says no exam covers it yet.
- **Setup page** (`src/pages/practice.astro`, `/kubestronaut-learn/practice/`): what the simulator is, the requirements per exam, the install commands with a copy button (`src/client/practice.ts`, using `copyText` from `src/client/copy.ts`), the three modes and how the checkpoint links work. These commands appear on no other page; `tests/e2e/practice.spec.ts` crawls the home page, chapter 04 and lesson 4.4 for `git clone` to keep it so.

The requirement and mode lines restate the simulator's own docs (its README "Quickstart", "The exams" and "Taking an exam", and `docs/api.md` "Attempt modes" and "The device gate"). When the simulator's requirements change, update `practice.req.*` and the mode table strings together.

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

- `id`, `chapter`, `slug` and exactly one freshness clock (see "Keeping lessons current").
- `sources`: each with an `id` (a short lowercase slug, unique in the lesson), `title`, `url` (`https://`) and `publisher`. Every claim in the text cites one, and every source must be cited by a step, the exam or a maturity entry.
- `maturity`: one entry per API the lesson teaches (`api`, `stage`, `since`), each with a `source` id that backs it.
- `exam` (or `null`): `cert` (`CKA`, `CKAD` or `KCNA`), `bank`, `domain`, `weight` and a `source` id (usually the exam curriculum). Two practice checks run on load: `bank` must equal the cert's bank in `course.banks` (`course.config.ts`), and `domain` must be one of the domain names the chapter's checkpoint lists for that cert in `src/curriculum/chapters.ts` (codes, named in `src/curriculum/en.yaml` under `exams`). A lesson in a chapter with no checkpoint for its cert cannot have that `exam`.
- `code`: the example file shown in the code panel. `codeLines(state)` may replace lines whose text depends on the state (4.4 swaps the image line), on the same clock as the facts.
- `steps`: an `id`, the scene `state` the step settles on, the code `lines` it highlights, and `sources`: the ids of the sources that back what the step's text claims (at least one, no duplicates). Read each paragraph against the source before you cite it. The last step's text must be a Recap.
- `facts(state)`: the numbers in the facts strip. Each fact may set `max` (a ceiling the value never passes, such as replicas + maxSurge) or `floor` (a minimum it never drops below, such as replicas - maxUnavailable), never both. Every step must return the same fact ids in the same order.

**`scene.ts`** exports a `SceneScript`: `build(root, labels)` draws the actors once and returns them by id; `render(actors, state)` is pure and idempotent; `view(state)` says without the DOM what `render` records for each actor; `plan(from, to)` returns the timed phases of a move (forward and back); `reduce(state, phase)` applies one phase. Most of a scene is its state, its labels and builder calls; the drawing and the default rewind come from the engine.

- **Build with the builders** in `src/engine/builders.ts`. Positions are grid tiles (`src/engine/iso.ts`). Each builder declares what it draws, so the camera frames it.
  - `resource(parent, { kind, cls, at, size, icon, mark, sticker })` draws one object (contact shadow, optional marker under it, box, icon, sticker) in a group of its own, which is usually the actor. `kind` is one of `BOX_KINDS` and names the object's role (`controller`, `set`, `pod`, `pod-alt`, `network`, `node`, `storage`, `config`, `container`); `icon` is one of `ICON_IDS` and names the resource (`src/engine/shapes.ts`). A DaemonSet is a `controller` with its own icon, an Ingress a `network`. `icon` is centred on the top face, or `{ id, at, size }` to place it (a slab's corner, clear of what stands on it).
  - `pod(parent, { kind, at, cls, mark, id, sticker })` draws a Pod (`POD_SIZE`) with its status face; `kind` is `"pod"`, or `"pod-alt"` for one that differs from its neighbours (an older template). In `render`, call `podStatus(el, state)` with `"absent"`, `"pending"` (hollow light, dashed ring), `"starting"` (amber light, dashed ring), `"ready"` (green light, solid ring), `"terminating"` (hollow light, dotted ring, struck through, muted), `"succeeded"` (ink dot, solid ring, muted) or `"failed"` (red light, solid ring, crossed out), and `setOpacity(el, POD_OPACITY[state])`.
  - `slots(slab, { on, count, size, pitch })` lays out a row of places on a slab, draws a ghost in each and returns `at(i)` for the Pods that fill them.
  - `link(parent, from, to, { style, via, cls })` draws a link in a group of its own (the actor), in one of `LINK_STYLES`: `"owner"` (dotted: an owner to what it owns; the default, and what `ownerLink(parent, from, to, { via, cls })` draws), `"selector"` (dashed: a selector to what it matches) or `"mount"` (solid: a volume or config to the Pod that mounts it). `floor(root, extent)` draws the ground grid.
  - `stamp(parent, { at, text, template })` draws a tilted stamp sized for `text` (the widest it will show); `stampText(el, { n: 3 })` fills its template in `render`.
  - `listSticker(parent, { anchor, offset, title, lines, widest, cls })` draws a sticker with room for `lines` sub lines (a Service's addresses); in `render`, `fillList(sticker, lines)` writes them and fits the box, and `view` reports them as `sub: padLines(lines, n)`.
  - `flow(loop, parent, { route, every, speed, reduced, before })` (beads along a route) and `spot(loop, root, rect, { ms, reduced })` (a short highlight plate) are runtime effects, started from the scene's `effects` hook (below). They stop with the scene, leave the loop when done, and send nothing or only fade under reduced motion. A spot goes under everything its parent holds (right after the floor), so pass the scene's root to light the ground under the actors; pass `before: <first actor>` to keep beads under the actors too.
  - For anything the builders do not cover, use `svgEl` and the primitives in `src/engine/shapes.ts`, and `declare` (`src/engine/bounds.ts`) the bounds of what you draw.
  - The camera frames where actors rest. A `move`'s `path` and `arc`, a `hop`, a `shake` and the stamp's boost on narrow stages are not in that bound, so they may cross the frame's edge while they play; keep them inside the space the steps already show.

**Add a box kind or an icon** when a lesson needs something the scene vocabulary lacks:

- A box kind is a role, and the icon on it names the resource: a StatefulSet, a Job or a CronJob draws as a `controller` with its own icon, a PersistentVolumeClaim as `storage`, a Secret as `config` (`docs/visual-vocabulary.md` lists which resources use each kind). So a new resource usually needs only an icon. Add a kind only for a new role. A kind is a face colour set: add its name to `BOX_KINDS` in `src/engine/shapes.ts`; in `src/styles/scene.css` define `--face-<kind>-top`, `-left` and `-right` for both themes (the `-l` and `-d` tokens, as the existing kinds do) and the three `.scene .box--<kind> .face-*` rules. `tests/unit/scene-contrast.test.ts` fails until every kind has its rules and tokens, and holds the ink on each face to 3:1, flat and under its shade or sheen. Read `docs/visual-vocabulary.md` for the palette's roles first.
- An icon is Kubernetes community artwork (The Kubernetes Authors, Apache-2.0), vendored unaltered as `public/icons/k8s/<id>.svg` and credited in `THIRD_PARTY_NOTICES.md`. The vendored set is `ICON_IDS` in `src/engine/shapes.ts`; the rest of the upstream set waits for the lessons that draw it. Draw no icon of your own. To add one:
  1. Download the unlabeled variant by commit, never from a branch, so the bytes are fixed: `gh api "repos/kubernetes/community/contents/icons/svg/resources/unlabeled/<id>.svg?ref=<commit>" --jq .content | base64 -d > public/icons/k8s/<id>.svg` (infrastructure icons such as Node are under `icons/svg/infrastructure_components/unlabeled/`). Use the commit the notices name, or move every icon to a newer one together.
  2. Add the file's upstream git blob id (`git hash-object public/icons/k8s/<id>.svg`, compared with the blob GitHub lists for that path at that commit) and its resource name to the tables in `tests/unit/icons.test.ts`. The test fails if a vendored file differs from upstream by one byte.
  3. Add the id to `ICON_IDS` and import the file in `src/engine/icons.ts`; the `Record<IconId, string>` there does not type-check until both are there.
  4. Name the resource in `THIRD_PARTY_NOTICES.md` ("Kubernetes community icons"); `tests/unit/icons.test.ts` checks every id is listed.

  A lesson page inlines only the icons its scene draws: `LessonStage.astro` passes `usedIcons` of the build-time scene to `iconSymbols`, so a new icon adds no weight to pages that do not use it. A scene builds every actor once in `build` (hidden ones at opacity 0), so its build-time markup names every icon the live scene shows. Draw icons in `build`: one drawn only later by `render` would be missing from the page, and `tests/unit/icons.test.ts` fails when a lesson's live scene, stepped through every state, draws an icon its page does not inline. `usedIcons` throws on an id that is not in `ICON_IDS`, so a mistyped icon fails the build.

  A `build` is builder calls and layout constants. A ReplicaSet slab with three Pod slots and a Service, for example (the slab's icon sits at its front-left corner and the Pods stand in a lane to its right, so they never cover it):

  ```ts
  const SLAB = { x: 0, y: 0, z: 0, w: 5.6, d: 2.5, h: 0.45 };
  const SVC = { x: 0, y: 4, z: 0, w: 2.4, d: 1.7, h: 0.5 };
  const LANE = { x: SLAB.x + 2.05, y: SLAB.y + 0.6, z: SLAB.h, w: 2 * 1.15 + POD_SIZE.w, d: POD_SIZE.d };

  function build(root: SVGGElement, labels: Record<string, string>) {
    const actors = new Map<string, SVGGElement>();
    floor(root, { x0: -2, y0: -2, x1: 8, y1: 7 });
    const icon = { id: "rs" as const, at: { x: 0.3, y: 1.2 }, size: 1 };
    const rs = resource(root, { kind: "set", at: SLAB, size: SLAB, icon, sticker: { title: labels.rs ?? "", offset: [34, -44] } });
    actors.set("rs", rs);
    const lane = slots(rs, { on: LANE, count: 3, size: POD_SIZE, pitch: 1.15 });
    for (let i = 0; i < 3; i++) actors.set(`pod-${i}`, pod(root, { kind: "pod", at: lane.at(i), id: String(i) }));
    const svc = resource(root, { kind: "network", cls: "service", at: SVC, size: SVC, icon: "svc" });
    listSticker(svc, { anchor: [1.2, 5.7, 0.25], offset: [0, 96], title: labels.svc ?? "", lines: 3, widest: "10.1.0.33" });
    actors.set("svc", svc);
    return actors;
  }
  ```

  Lesson 4.4's `build` is the full example. `build` sets no viewBox: the whole scene (the camera's widest frame, and what the page shows without JavaScript) is the union of what every step's `view` shows, from the geometry the builders declared, padded 24 (`sceneBounds` in `src/engine/bounds.ts`), so an actor that `place` moves is framed where each step puts it.
- **`effects(fx, phase, state)`** (optional) starts runtime effects that are not actors. The scene calls it with every phase (and the state after it) and every `(null, state)` event; `fx` is `{ loop, root, reduced }`: the scene's tween loop, the group `build` drew into, and the reduced-motion reading. A played step leaves running effects alone, so the hook decides what to stop; a jump (several steps at once) and the end of the scene stop every effect at once, before the hook hears the jump's settled state. The build-time scene never calls it. For example, light the Service's floor when it appears and run traffic while it exists:

  ```ts
  let traffic: ReturnType<typeof flow> | null = null;

  function effects(fx: SceneEffects, phase: Phase | null, s: State) {
    if (phase?.actor === "svc" && phase.action === "show") void spot(fx.loop, fx.root, SVC, { reduced: fx.reduced });
    if (s.svc && !traffic?.live()) traffic = flow(fx.loop, fx.root, { route: [[0, 6, 0], [1.2, 5.7, 0.25]], every: 400, speed: 3, reduced: fx.reduced });
    if (!s.svc) traffic?.stop();
  }
  ```
- **`view(state)`** returns, for every actor `build` returned, its resting opacity `o` (0 is hidden), its place `at` when `render` moves it with `place`, and its sticker's `sub` lines when `render` rewrites them. The camera frames a step from `view` and the geometry the builders declared, without measuring the DOM, and the caption list follows it. `render` must agree with `view` at every state a move passes through; `tests/unit/lesson-contract.test.ts` checks it.
- **`plan` is usually `directed({ forward, isForward, view, reduce })`** from `src/engine/plan.ts`. Write `forward(from, to)`, the move the lesson teaches, and `isForward(from, to)`, which tells that move from a step back. Stepping back defaults to `planDiff`: one short beat per actor whose view differs, 120ms apart, appearing actors first, then changes, then disappearing ones, each with an action your `reduce` turns into the actor's target view. When no action does, `planDiff` uses the first one tried without a warning; the contract test's "every move lands on its target" fails for that lesson, so check it before writing `back`. Pass `back` only when a plain rewind would break the lesson's limits or when the views cannot tell two states apart. Lesson 4.4 keeps its own `planRewind` for both reasons: its controller limits (at most 4 Pods running, at least 3 available) must hold while stepping back, and a starting Pod and a ready one look the same in its view.

Visibility contract: `render` sets every actor's opacity with `setOpacity` from `src/engine/scene.ts` (never `display: none`, never removing nodes), which marks a hidden actor `data-hidden`; the page reads that attribute to list only the captions of actors on screen. Actor groups carry no `transform` attribute (motion owns it), and only `transform` and `opacity` animate. The scene is built at build time for the page without JavaScript and again in the browser, so `build` must not rely on element ids or on being called once. Stickers come from `resource` or `drawSticker`: they grow on narrow stages and slide inside the frame.

**`en.yaml`** holds the text: `title`, `summary`, `steps.<id>` (`label`, `short`, `kind`, `body` with only `<b>` and `<code>`, optional `note` and `cmd`, `sceneAlt`), `facts.<id>` (`label`, `short`, optional `formula`), `factsTitle`, `sceneLabels` (one per key in the scene's `labelKeys`, with the placeholders its `labelParams` name) and `codeComments` (keyed by a line number of `code`). A step's `short` names it in the step tracker and the "Next" label, at most 24 characters ("Surge"); a fact's `short` names it in the one-line facts summary at every width, inside the stage on narrow screens and in the bar beside Back and Next on desktop ("running").

**Before drawing a scene**, read `docs/visual-vocabulary.md` (the shapes, colours and markers every scene shares) and, if the lesson has one, its entry in `docs/lesson-notes.md` (the teaching move planned for it).

**Mark it ready** by adding its id to `READY` in `src/curriculum/ready.ts` (one line). That publishes the page, lists it on the home page and links it as the previous lesson's Next lesson. A lesson is ready exactly when its folder exists: `tests/unit/curriculum.test.ts` fails if either side is missing. Re-importing the curriculum does not touch `ready.ts`.

**What the gates check** (`pnpm check`):

- `tests/unit/lesson-contract.test.ts`, for every lesson folder: each adjacent step pair, forward and backward, folds onto its target, fits in 8000ms (`MAX_STEP_MS`) and comes out sorted; plans name only built actors; facts keep their ids and stay within `max` and `floor`; `render` is idempotent, sets no `transform` on actor groups and marks exactly the hidden actors `data-hidden`.
- `defineLesson` and `validateLessonText` (run on every load and at build time): structure, text completeness, markup, scene labels, fact labels, short labels, code line numbers, and citations (every id a step, the exam or a maturity entry names is a lesson source, and every source is cited).
- `checkPractice` (`src/lessons/load.ts`, run on every load): the exam's bank and domain agree with `course.banks` and the chapter's checkpoint.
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
