# Production-grade foundation: design

Status: decisions made by the owner and the controller on 2026-11-26, after four audits of the course against Algo
Lab (tokens and type, layout and mobile, engine and motion, shell and code). Builds on
`2026-11-25-course-foundation-design.md`, `2026-11-25-lesson-page-layout-design.md` and `docs/visual-vocabulary.md`.
Plan: `docs/superpowers/plans/2026-11-26-foundation-grade.md`.

Licence: the legal associate approved adopting Algo Lab's code practices (`docs/legal-review.md` section 6). Builders
may read `~/Downloads/algo-lab-humanized/humanized/assets/{app.js,scene-engine.js,graph-scene.js,index-Y6bcg-HW.css}`
for technique and write their own code in this repo's idiom. Algo Lab's lesson text, diagrams, scene artwork and brand
(name, logo, coral palette, Inter) stay out.

## Intent

The course works and its behaviour is already ahead of Algo Lab in accessibility, testing and authoring checks. What
is not production grade is the foundation under it: text sizes chosen per rule (desktop step titles smaller than phone
ones, reading text at 13.5px), 396 raw lengths and about 50 raw durations outside any token, a desktop lesson that
scrolls the stage away on a 13-inch laptop, a phone step card that scrolls inside itself under a pinned stage, blocks
that look pillowy and heavily inked on a phone, an engine that reads layout on every camera frame and snaps when Next
is pressed mid-step, and a 972-line lesson runtime nothing can unit-test. This round fixes the foundation before more
lessons are written, so every later lesson inherits it.

## Goals

1. Every visible text size comes from a named role; reading text is 15px/1.55 on desktop and 16px on phones; no
   visible HTML text is under 12px.
2. One spacing scale, one duration scale, one control height rule, enforced by tests.
3. The desktop lesson is one screen at every viewport height; the phone first screen shows the step's title and
   paragraph; landscape phones show diagram and text together.
4. Blocks read as crisp objects: rounded only in plan, Pods sharp, ink that scales with the camera.
5. Camera frames do no layout work; a second Next mid-step continues from what is on screen.
6. Lessons are authored from builders and get a rewind for free; the runtime is split into testable controllers.

## Non-goals

- Search and command palette (deferred: one lesson exists).
- A "Continue" link on the home page or lesson list (the resume record is built; surfacing it is a later change).
- The hover lift on `.btn` (A7) and the `light-dark()` consolidation of dark tokens (A10). Each is a small follow-up;
  none blocks a lesson. (Amended 2026-11-27: tokenising borders, outlines, radii and ink shadows (A12) and one focus
  token (A8) were non-goals here; the owner added them as Task 14, which shipped them; see "Enforcement".)
- Font fallback metric overrides (`size-adjust`); the CLS budget in `perf.spec.ts` stays the guard.
- Layout helpers `nodeRow`, `ownership`, `pipeline` (no second lesson needs them yet).
- Anything audits rejected: SPA or hash router, Astro `ClientRouter`, film grain, Inter features or negative body
  tracking, sub-12px text, filters, masks or blend modes in scenes, blurred contact shadows, idle bob, `innerHTML`
  actor markup, label scaling that lets text fall under 12px, global arrow-key capture, prefetching every lesson.

## Decisions

### Tokens (new file `src/styles/learn.css`)

`src/styles/tokens.css` stays vendored and untouched. `learn.css` is imported by `global.css` right after it and holds
every new token. A codemod moves `var(--space-N)` and `var(--text-*)` out of our files. `scene.css` is outside the
token rules for geometry (stroke widths and SVG text are scene units scaled by the camera, guarded by the 12px label
rule); its two transition durations join the duration tokens.

Spacing, value-named: `--sp-2 --sp-4 --sp-6 --sp-8 --sp-12 --sp-16 --sp-20 --sp-24 --sp-32 --sp-40 --sp-48 --sp-64`.
Codemod: `--space-1..9` → `--sp-4, -8, -12, -16, -24, -32, -40, -48, -64` (same pixels). Raw lengths in spacing
properties go to the nearest step, ties rounding down.

Durations: `--dur-1: 150ms` (press, fade, reduced-motion cross-fade), `--dur-2: 220ms` (state changes),
`--dur-3: 320ms` (step slide, drawer, folds, fact pop), `--dur-4: 400ms` (progress), `--delay-1: 60ms`,
`--delay-swap: 110ms`, `--ease-settle: cubic-bezier(0.2, 0.8, 0.2, 1)`, `--ease-pop: cubic-bezier(0.3, 0, 0.2, 1)`.
Mapping of today's raw values: 150, 160 → `--dur-1`; 200, 220, 240, 250, 260 → `--dur-2`; 300, 320, 360 → `--dur-3`;
400 → `--dur-4`. CSS keywords (`ease-out`, `ease-in-out`, `linear`) stay allowed.

Type roles: each role is `--fs-<role>`, `--fw-<role>`, `--lh-<role>`, `--ls-<role>` and a `--font-<role>` shorthand,
in rem (1rem = 16px) so browser text settings still scale them. Phones (`max-width: 639.98px`) switch values in one
block in `learn.css`. IBM Plex Sans 400/500/600/700 and Plex Mono 400/600 only; Mono never at 700.

| Role | Desktop size / weight / line-height / tracking | Phone | Used for |
|---|---|---|---|
| page-title | 30 / 700 / 1.15 / -0.02em | 24 / 700 / 1.15 / -0.02em | `h1` on every page |
| section-title | 22 / 700 / 1.25 / -0.012em | 20 / 700 / 1.25 / -0.01em | page `h2` |
| step-title | 20 / 700 / 1.2 / -0.012em | same | `.steps h2` |
| card-title | 17 / 700 / 1.3 / -0.005em | same | panel, facts, sources, about, practise, nav titles |
| lead | 17 / 400 / 1.5 / 0 | same | `.lead`, lesson summary line |
| body | 15 / 400 / 1.55 / 0 | 16 / 400 / 1.55 / 0 | step paragraphs, page prose |
| body-strong | body size / 600 | same | `b`, `strong` in body |
| small-body | 14 / 400 / 1.5 / 0 | 15 / 400 / 1.5 / 0 | notes, source entries, practise text |
| label | 14 / 600 / 1.25 / 0 | 15 / 600 / 1.25 / 0 | buttons, chapter rows, place links, toast, theme buttons |
| row | 14 / 400 / 1.25 / 0 | 15 / 400 / 1.25 / 0 | lesson rows in the course nav and lists |
| caption | 13 / 400 / 1.4 / 0 | same | step count and meta, tracker labels, counts, fact labels, credits, `th` |
| caption-strong | 13 / 600 / 1.4 / 0 | same | the current tracker label |
| eyebrow | 12 / 600 / 1.3 / +0.07em, uppercase | same | kind chip, chapter eyebrow |
| code | 13 / 400 / 1.6 / 0, Mono | same | code panel lines, `.cmd` |
| code-inline | 0.9em / 400 / inherit / 0, Mono | same | `code` in prose |
| code-meta | 12 / 400 / 1.4 / 0, Mono | same | line numbers, file name, `.line-note` |
| counter | 13 / 600 / 1 / 0, Mono, tabular-nums | same | tracker numbers, caption numbers, lesson numbers |
| stat | 20 / 600 / 1.1 / 0, tabular-nums | same | facts values |
| brand | 15 / 600 / 1.55 / 0 | 16 / 600 / 1.55 / 0 | the bar's word mark (kubestronaut-sim's Plex Sans 600, on body-strong's values) |

Amended 2026-11-27: the brand role was 18/700, which nothing used once the word mark (Task 13) took the simulator's
15px Plex Sans 600; the role is now the word mark's own values and `.word-mark` uses it. A role is also a face (Sans
or Mono, through `--font-<role>`): a `font-family` set apart from a role is no role.

The phone page title is 24, not the audit's 26: measured on 4.4, "ReplicaSets and Deployments" is 336px wide at 24px
and 364px at 26px, in a 358px column, so 26 wraps and breaks the first-screen budget below. `body` gets
`font: var(--font-body)` on `body`; `text-size-adjust: 100%` and `font-synthesis: none` on `html`; `.line-note` loses
its synthesised italic (colour carries it).

Controls: `--control-h: 40px` (44px under `pointer: coarse`), `--control-h-touch: 44px` (phone bar buttons, drawer
close: always thumb-sized), `--row-h: 40px` (chapter rows; coarse 44), `--row-h-nested: 36px` (lesson rows; coarse
44), `--target-min: 24px` (every link fragment, prose included), `--chip-h: 24px`, `--icon-s: 16px`,
`--icon-m: 20px`. `var(--tap-min)` (44 everywhere today) is replaced by these in our files.

**The one exception:** sidebar lesson rows are 36px on fine pointers. They are list rows, not primary controls; 36
still clears the 24px WCAG 2.5.8 minimum and shows about 20% more of the course in the sidebar. On coarse pointers
they are 44.

Layout tokens: `--shell-min: 760px`, `--stage-min: 360px`, `--stage-phone: clamp(230px, 44dvh, 400px)`,
`--stage-tablet: clamp(260px, 48dvh, 540px)` (amended 2026-11-27 from 860px and `clamp(240px, 40dvh, 440px)`; reasons
under "Layout").

Code syntax tokens (added 2026-11-27, owner request): the code panel colours YAML by token (lesson-page layout spec,
"Code panel"). The panel is dark in both themes, so the colours are one set in `learn.css`, not the theme-switching
`--syntax-*` of `tokens.css`: `--code-key #79c0ff` (mapping keys, a sky blue), `--code-string #a3dc96` (plain and
quoted scalars), `--code-literal #f3c068` (numbers, booleans, null), `--code-comment #7ec8c8` (comments, a cyan-grey),
`--code-dash #f6b8af` (sequence dashes), `--code-doc #f6b8af` (`---`, `...`), `--code-anchor #e0b9fb` (anchors,
aliases, tags). Each reads at 4.5:1 or better on `--machine-surface`, on the live line's tint over it and at the dimmed
lines' 0.7 opacity (`tests/unit/code-contrast.test.ts`, which reads the tint and the opacity from `CodePanel.astro`).
Keys and comments are held well apart in hue from the grey-blue plain text, so a dimmed key-only line still reads as
coloured (same day, Task 2 review: the first keys, `#aac9fd`, and comments, `#b4cfd2`, at a 0.6 dim, did not).

Enforcement: a unit test reads every `.css` file under `src/styles` (except `tokens.css`, `learn.css`, and
`scene.css` geometry) and every `<style>` block in `src/**/*.astro`, and fails on: a length literal in a spacing
property; a duration literal or `cubic-bezier(` anywhere; a font-size, font, line-height or letter-spacing not taken
from a `var()`; `var(--text-*)`, `var(--space-*)`, `var(--tracking-*)` or `var(--tap-min)`; a length literal in a
sizing property outside a named allowlist. A browser census on the lesson, home, chapter and practice pages at
1440x900 (fine pointer) and 390x844 (touch) fails on visible text under 12px, a (size, weight) pair that is not a role,
`line-height: normal`, a control off its height, or a link fragment under 24px.

Amended 2026-11-27 (Task 14 and the Phase 1 review): the unit test also fails, in every stylesheet but the two token
files (`scene.css` included), on a raw border, outline or column-rule width, radius, box or text shadow length, a
`stroke-width` that is not a token, a `font-family` set apart from a role, and Plex Mono at a weight other than 400 or
600 (the faces that load). Allowlist entries name file, selector, property and value, each with a reason, and the test
fails on an entry no declaration needs any more; its CSS parser throws on unbalanced input instead of skipping the rest
of a file. The census keys a role by size, weight and face, and measures the skip link and the expanded Sources list.

### Block form

- Round in plan, not on screen: `prism(b, r)` in `iso.ts` rounds the footprint rectangle in grid units and lifts it
  to top and base; vertical silhouette edges stay straight. Arcs use 6 segments per 90°.
- Radius rule, in tiles: `r = min(w, d) < 1.5 ? 0 : min(0.1 × min(w, d), 0.3)`. Pods 0 (sharp), ReplicaSet slabs 0.25,
  Deployment 0.3, Service 0.17. Shadows (`drawShadow`) and outlines (`drawOutline`, the traffic mark) use the same plan
  rounding (`plate`). `BOX_RADIUS` and `roundedBox` go. The vertical front edge is drawn only when `r = 0`.
- Box ink (`.outline`, `.edges`) scales with the camera: `vector-effect: none`, `stroke-width: 1.5` scene units,
  full opacity, round joins and caps. That renders 1.27px at desktop scale, 0.81px at the widest phone frame (at
  least 1.6 device pixels), at most 2.5px at the 2x zoom cap. Ghost slots 1.25 units, dash `3 3`.
- Constant on screen, thinner: sticker face, leader and dot 1.25px; status ring 1.25px; status light 1px; traffic
  mark 2px, dash `6 4`.
- Dark theme keeps light ink (`#d3dae6`).
- The last scene filter goes: terminating Pods use precomputed muted face colours (50% saturation, both themes)
  instead of `filter: saturate(0.5)`. A test turns "no filters, no masks" into an assertion.
- ~~The brand glyph follows the rule (a 1x1 block, so sharp) and is checked at 16px.~~ Amended 2026-11-27: the glyph
  is gone (Task 13); the bar carries the kubestronaut-sim mark, an inline SVG that `public/favicon.svg` copies byte for
  byte, outside the scene's block form.
- Ink keeps at least 3:1 on every face, flat and where the face's shade or sheen peaks under it (the peaks lie on the
  face edges, so they are set per theme: `--shade-peak`, `--sheen-peak` in `scene.css`). Added 2026-11-27.

### Layout

- **Desktop (900px and up): one screen at every height.** The lesson page is `max(100dvh, --shell-min)` tall: below
  760px of viewport height the page scrolls by the difference only (at most about 110px at 650 tall), never more.
  1440x780 and 1280x800 are one screen with the stage and Back/Next in view at scrollY 0. The shell was 860px until
  2026-11-27: our Back/Next sit under the stage (Algo Lab's sit at the top of its rail), so at 860 they fell below a
  1440x780 window, the most common laptop size and the owner's original complaint.
  The stage never drops under `--stage-min` (360px). The rail always scrolls inside itself
  (`overflow-y: auto; overscroll-behavior: contain`). The step card in the rail keeps its cap and its own scroll (the
  rail is already a scroller there). The short-window (`max-height: 520px`) desktop variants go.
- **Phones (under 640px, taller than 520px): first-screen budget.** Page title on one line where it fits (24px role),
  the "Chapter · Lesson" trail on one line with an ellipsis, compact head padding. At 390x844 the stage top is at most
  140px and the step card top at most 520px; at scrollY 0 the step title and four body lines sit above the fixed bar.
- **Below 900px the step card grows; nothing but the code panel scrolls inside itself.** The page scrolls under the
  pinned stage (and, on phones, over the fixed bottom bar). Back and Next never move (fixed bar on phones, pinned
  under the stage on tablets), so the card needs no fixed height. When a step changes while the reader is scrolled
  into a long step (the card's top under the pinned stage and at least 64px, `--sp-64`, of the outgoing step's text
  still below it), the page scrolls at once (no smooth scroll) so the new card's top sits 8px under the pinned edge:
  the stage on phones, the bar pinned under it on tablets, the window's top in the landscape layout. A reader scrolled
  past the step to the code panel is not pulled back, even with a sliver of the step (under 64px) still showing.
  (Amended 2026-11-27: the 64px rule, measured on the step's text, not the card's box~~, which a short step leaves
  partly empty~~.) This replaces the 2026-11-26 decision that accepted the card under the bar on arrival, and the rule
  "stepping never scrolls the page" below 900px.
- **The step card is as tall as its current step** (owner request). Amended 2026-11-27 (owner request): the card is as
  tall as its current step (capped from 900px); its height eases over the swap (`SWAP_MS`, 430ms), the outgoing step
  held at the card's top; reduced motion snaps. Browser scroll anchoring is off on the lesson page; the steps card
  anchors by the step-change rule instead (controller ruling 2026-11-27): a reader on the card (its top in view, or at
  least 64px of the outgoing step's text below the pinned edge) keeps scrollY, the card's height eases and what lies
  below it moves, and the 64px jump applies as before; a reader past the card (under 64px of it below the edge:
  reading the code panel, facts or sources) keeps what they look at still: the card takes its new height at once and
  the page, or from 900px the rail, scrolls by the change in the same frame. Reduced motion: the same, instant. This
  replaces "the card is as tall as its longest step and never changes height while stepping" (layout spec, "Step card
  and step transitions"); from 900px the card is its step's height up to the cap, and the code card refits the code
  box once the height change ends.
- **Landscape phones (520px tall or less, on its side, and under 900px wide or on a touch screen): two columns.**
  The touch case covers large phones wider than 900px on their side (a 6.7-inch iPhone is about 932x430, Androids
  about 915x412), which would otherwise get the desktop shell; a short fine-pointer desktop window keeps the shell.
  Query: `LANDSCAPE_LAYOUT` in `src/client/layout-queries.ts`, the one source: `(max-width: 899.98px) and
  (max-height: 520px) and (orientation: landscape), (pointer: coarse) and (max-height: 520px) and
  (orientation: landscape)`; `RAIL_LAYOUT` is its complement from 900px. The stylesheets' copies (lesson.css,
  global.css, ProjectBar.astro) are pinned to it by `tests/unit/layout-queries.test.ts`. The build rewrites every
  query into range syntax, so the browser baseline is range-syntax support (Safari 16.4+), whatever the source's form.
  (Amended 2026-11-27.) Stage
  left (about 58%, sticky, height `100dvh` less the project bar and padding, fully in view at every scroll position), head, step card, Back/Next
  (sticky to the column's bottom), tracker and the rest on the right; one page scroller; the project bar is 48px here.
- **Tablets (640–899px, taller than 520px):** stage `--stage-tablet`, Algo Lab's tablet sizing; the pinned stage
  plus its bar take at most 55% of the window. Amended 2026-11-27 from "at most half" with a 40dvh stage: sticker
  legibility wins. At 768x1024 a half-window stack leaves a stage of about 450px, and lesson 4.4's stickers then drop
  under 12px (the stage falls back to markers); 48dvh (491px) keeps real stickers.

### Engine

In this order:

1. **Per-frame fixes.** A camera frame writes the viewBox, the floor fade and (only with small-label markers) marker
   sizes computed from a cached stage width: no `getScreenCTM`, `getComputedStyle`, `client*`, `offset*` or `getBBox`.
   Label mode, sticker slides and the stamp boost are decided once per move, for the target frame. Phase events do
   their DOM work in one animation frame, reads before writes, with no forced reflow (the fact pop restarts without
   `offsetWidth`); only stickers whose text changed slide. Camera hysteresis: after a play, no tighten when the
   objects' frame is unchanged within 1.5% per edge and the new frame is at least 90% of the current width.
2. **One rAF tween loop** (`src/engine/tween.ts`) replaces the Web Animations animator. Actors carry
   `{x, y, z, o, s, sx, sy}` offsets; one loop runs only while a tween is live and writes one `transform` and one
   `opacity` attribute per moving actor. The motion table in `docs/visual-vocabulary.md` keeps its numbers. New
   actions: `move` (820ms cubic in-out, optional path or arc), `shake`, `hop`. `render` keeps the state, plan and
   reduce authoring and records resting values (`setOpacity`, `place`); the engine owns what is on screen.
   Interrupts halt tweens where they are and carry on from there: no snap. All scene contract tests keep holding.
3. **Computed bounds.** A pure `view(state)` per scene plus geometry declared at build time and canvas text
   measurement (`src/engine/text.ts`) give the camera its frames. The hidden measuring copy (about 300 of 668 scene
   nodes) is deleted.
4. **Builders and a default rewind.** `resource`, `slots`, `ownerLink`, `floor`, `flow` (beads) and `spot` in
   `src/engine/builders.ts`; `planDiff` in `src/engine/plan.ts` as the default backward plan; 4.4 ported onto them
   (target: `scene.ts` under 350 lines, `planForward` and the domain model untouched, its story test unchanged).
   Amended 2026-11-27 (ruling 181): the 350-line target is replaced by its intent. Reusable drawing lives in
   `builders.ts` and 4.4's `build` is builder calls plus layout; its limits, plans and domain are lesson content, so
   `scene.ts` is about 470 lines. `planRewind` stays as 4.4's `back` (its limits must hold while stepping back, and its
   view cannot tell `starting` from `ready`).
   Amended 2026-11-27 (phase 2 final review): the whole-scene bound (the camera's `full`, the no-JavaScript viewBox) is
   computed by the engine from every step's `view` and the declared geometry (`sceneBounds`), so a lesson sets no
   viewBox; and a scene may add an `effects(fx, phase, state)` hook for runtime effects (`flow`, `spot`) on its loop,
   which a jump and the scene's end stop.

### Shell

- `src/client/lesson.ts` becomes controllers under `src/client/lesson/` with the contract
  `{ el?, update(n, change), destroy() }`, one `AbortController` per lesson for every listener and observer, and a
  controller whose `go()` stays the only writer of the current step. No file under `src/client/lesson/` passes 250
  lines. The layout queries come from `src/client/layout-queries.ts` through the lesson context (one `matchMedia`
  per lesson), never written inline in a card (amended 2026-11-27).
- One storage module (`src/client/store.ts`) behind progress, theme and resume. Keys stay `ks-progress` and
  `ks-theme` (the pre-paint theme script reads `ks-theme`); new `ks-resume` holds
  `{ [lessonId]: { step, at } }`, at most 50 entries. A `#step-N` hash wins over a stored step; reaching the last step
  clears the lesson's entry. The first paint (StepPanel's inline script) reads it, so a resumed step never flashes
  step 1. Amended 2026-11-27 (ruling 166 and phase 2 final review): the controller falls back to the painted step
  (`data-first-step`) when it cannot read the record, saves on opening a step link, and theme storage goes through
  `readText`/`writeText`; until the inline script has chosen, CSS hides every step (and Next's label until FirstPaint),
  and the controller's first render writes `data-first-step` and `data-chrome` too, so no frame shows a step other
  than the chosen one.
- A unit test runs the inline scripts in `StepPanel.astro` and `FirstPaint.astro` against the module functions they
  mirror (`firstStep`, `codeScrollTop`) over one table of inputs.
- Fonts: preload the latin woff2 files the first paint uses (Sans 400, Sans 600, Mono 400) from the same URLs the
  CSS references. Prefetch the next lesson: Astro's `prefetch` with the end link marked for viewport prefetch, which
  fires when the last step shows it and respects data-saver.

## Approaches considered

- **Where tokens live.** Edit `tokens.css` (rejected: vendored from the simulator, re-synced), utility classes per role
  (rejected: markup churn), **own `learn.css` with role shorthand tokens** (chosen).
- **Spacing names.** Keep indexed `--space-N` (names disagree with values, and 2, 6 and 20 are missing) or
  **value-named `--sp-N`** (chosen).
- **Phone step card.** Cap it and scroll inside (today: a scroll trap under a sticky stage, 2-3x taller content than
  the box), add `overscroll-behavior: contain` and keep it, or **let it grow and scroll the page** (chosen). The 2026-11-26
  record rejected growing "with the page's scroll" because content below stood still; this design grows the card
  itself, so the content below moves with it.
- **Landscape phones.** Copy Algo Lab's 78dvh in-flow stage (neither site shows diagram and controls together) or
  **two columns** (chosen; the one place to do better than the reference).
- **Animator.** Keep Web Animations and patch interrupts (cannot follow per-actor paths; WebKit runs SVG animation on
  the main thread anyway, so it buys nothing) or **one rAF loop over actor props** (chosen).
- **Camera bounds.** Keep the measuring copy, measure live actors by mutate-and-restore (Algo Lab `measureWith`), or
  **pure bounds from geometry and canvas text** (chosen: testable, no DOM).
- **Storage keys.** Migrate to versioned `ks:v1:*` (touches the pre-paint theme script for no user gain with one
  lesson) or **keep the two keys and add `ks-resume`** (chosen).
- **Font preload.** Astro's fonts API (would replace fontsource and its CSS) or **`?url` imports of the fontsource
  files with `<link rel="preload">`** (chosen; no dependency change).
- **Next-lesson warm-up.** Prefetch all lessons at idle (Algo Lab; wrong for a growing set of documents), speculation
  rules prerender (needs a `document.prerendering` guard on completion) or **Astro prefetch of the end link on
  viewport** (chosen).

## Left to implementers

- How each role is consumed (`font: var(--font-label)` plus `letter-spacing`, or a small mixin) as long as the token
  guard passes.
- Exact grid tracks for the landscape layout and the desktop minimum shell, within the tests' numbers.
- The tween loop's internals (easing solver, queue shape, depth sort) within the signatures in the plan.
- Which actions `planDiff` emits for a change, as long as its phases fold onto the target through the lesson's own
  `reduce`. If 4.4's limits (`maxSurge`) cannot be kept by `planDiff`, 4.4 keeps its own backward plan built on the
  builders, and the task report says why.
- Before/after crops for the block form and layout, attached to the task report for the owner (no screenshot tests:
  none exist and font rendering makes them flaky).
