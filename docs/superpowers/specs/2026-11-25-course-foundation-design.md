# kubestronaut-learn: course foundation (milestone 1)

Date: 2026-11-25. Status: approved by the owner, 2026-11-25. Licensing (owner decision): code Apache-2.0; lesson text and diagrams CC BY-SA 4.0.
Related: kubestronaut-sim `PRODUCT.md` (learners first; course in a sibling repo; English first, i18n-ready); kubestronaut-sim `docs/superpowers/specs/2026-11-25-project-route-design.md` (the project bar contract and the route between surfaces); curriculum report `~/Downloads/algo-lab-humanized/reports/Kubernetes learning site pensum.md` (21 chapters, 148 lessons); critique and audit of the lesson mockup in kubestronaut-sim `.superpowers/review/` and `.impeccable/critique/`.

## Intent

Build the frame every lesson will use and prove it with one complete lesson, so the remaining 147 lessons become content work rather than engineering. The course teaches Kubernetes in short steps, each with an animated isometric diagram, and hands the learner to the simulator when an idea is tested in an exam. Milestone 1 ships lesson 4.4 "ReplicaSets and Deployments" at the quality bar the critique set, plus the course home and chapter pages, in a local repository that can be published to GitHub Pages later.

## Goals

1. A static Astro site in `~/Labs/kubestronaut-learn` (local git; no GitHub remote yet) that builds for GitHub Pages at `https://camilool8.github.io/kubestronaut-learn/`.
2. A lesson model where structure (scene states, code highlights, facts) is typed code and every learner-facing string lives in a per-locale file.
3. Our own isometric scene engine (SVG + Web Animations API) where the diagram, the counters and the code highlight are driven by one timeline, so they can never disagree.
4. A lesson page that fixes every P1 from the critique: the views agree; scene, numbers and controls are visible together at every width; the route to the simulator is a moment at the end of the lesson, not a sidebar card.
5. The shared project bar (Learn · Simulator · Docs · GitHub) matching the sim spec's contract, with the same theme preference as the landing page.
6. Quality gates that hold the bar for later lessons: unit tests, browser tests with axe in both themes and at 320/390/1440, and a freshness check.

## Non-goals

- Any lesson other than 4.4 (the home and chapter pages list the full curriculum with honest "coming soon" states).
- Search, accounts, progress sync, or a second language.
- Publishing to GitHub, creating the remote, or a custom domain (later, after the name's legal check).
- Changes to kubestronaut-sim (its edges plan is separate and approved).
- Brand logos (Docker, CNCF, cloud providers) in the diagram; milestone 1 uses only the Kubernetes community resource icons.

## Anti-goals

- Reusing Algo Lab's code, lesson text, diagrams or brand. Only the format idea is borrowed.
- A numbered "1 → 2 → 3" funnel in the header.
- Any animation that loops indefinitely or runs longer than five seconds without a control (WCAG 2.2.2). Motion happens only in response to a step change.
- A scene state the numbers beside it contradict, or a claim without a source.
- A global `animation-duration: 0.01ms` reduced-motion kill; reduced motion keeps the sequence.

## Constraints

- Astro static output, no client framework: Astro components plus small TypeScript modules for the interactive parts. pnpm (house default), current Node LTS.
- Browser policy: Baseline Widely available features freely; Newly available features only as progressive enhancement (cross-document view transitions, `font-size-adjust`), following the modern-web-guidance fallbacks.
- Dependencies limited to: `astro`, `@fontsource/ibm-plex-sans`, `@fontsource/ibm-plex-mono`, `yaml` (if Astro's loader does not cover locale files), `vitest`, `@playwright/test`, `@axe-core/playwright`. No animation library.
- Theme storage key `ks-theme` (shared with the landing page on the same origin): absent or `system` means follow the system; `light` / `dark` pin it.
- Kubernetes version the course is verified against: 1.37 (same pin as the sim's banks).
- Icons: Kubernetes community resource icons (Apache-2.0 or CC-BY-4.0), credited in `THIRD_PARTY_NOTICES.md` and on each lesson that uses them.

## Approaches considered

**Scene rendering.** SVG + Web Animations API with a small engine of our own (**chosen**: DOM nodes are themeable with CSS custom properties, accessible, crisp at any size, and the mockup proved the motion quality). Canvas (rejected: no DOM for assistive tech or CSS theming). An animation library such as GSAP or a Lottie pipeline (rejected: a dependency for what WAAPI already does; Lottie needs an After Effects workflow and cannot use our theme tokens).

**Lesson format.** A typed `lesson.ts` for structure plus a per-locale `en.yaml` for every string, keyed by step id (**chosen**: scene states and highlights are code that benefits from types; text is translatable without touching code). MDX per lesson (rejected: steps are structured data bound to scene states, not prose). One YAML file with states and text together (rejected: loses types and mixes translatable and non-translatable data).

**Routing.** One static page per lesson, current step in the URL hash `#step-3` (**chosen**: each lesson is indexable and shareable; deep links to a step work; no client router). A single-page hash router like Algo Lab (rejected: weaker indexing and sharing; not needed with Astro).

## Design

### 1. Repository layout

```
astro.config.mjs            site + base (/kubestronaut-learn/), static output
course.config.ts            kubernetes: "1.37"; landing, repo and docs URLs; sim drill base
src/
  curriculum/chapters.ts    21 chapters, lesson ids and status (ready | soon)
  curriculum/en.yaml        chapter and lesson titles and one-line purposes
  lessons/04-workloads/4-4-replicasets-deployments/
    lesson.ts               defineLesson(...) — structure
    scene.ts                the lesson's scene script
    en.yaml                 every string for the lesson
  engine/                   iso projection, shapes, decals, stickers, timeline, motion, scene runner
  components/               ProjectBar, LessonStage, StepPanel, CodePanel, FactsStrip,
                            StepControls, LessonNav, RehearseBlock, Sources, MaturityBadge
  pages/                    index.astro, [chapter]/index.astro, [chapter]/[lesson].astro
  styles/                   tokens.css (vendored from the sim), scene.css, global.css
  i18n/en.yaml              UI strings
public/icons/k8s/           vendored Kubernetes community SVGs
scripts/check-freshness.ts
tests/unit, tests/e2e
.github/workflows/pages.yml committed, inert until a remote exists
THIRD_PARTY_NOTICES.md, LICENSE, README.md
```

### 2. Lesson model

`defineLesson` takes and validates (build fails on any violation):

- `id`, `chapter`, `order`; `verifiedAgainst` (Kubernetes minor, e.g. `"1.37"`) or, for calendar-clocked lessons, `checkedOn` (ISO date) with `maxAgeDays`.
- `maturity`: badges such as `{ api: "apps/v1", stage: "GA", since: "1.9" }`.
- `exam`: `{ cert: "CKAD", bank: "ckad-mock-01", domain: "Application Deployment", weight: 20 }` or `null` (no Rehearse block).
- `sources`: `{ title, url, publisher }[]`, at least one.
- `code`: `{ file: "deployment.yaml", language: "yaml", lines: string[] }`.
- `steps`: `{ id, state, lines: number[] }[]`; `state` is the scene's typed state; the facts strip derives from `state`, not from separate data.

`en.yaml` holds, per step id: `label`, `kind` (Concept | Action | Rule | Process | Recap, each with a one-line tooltip in `i18n/en.yaml`), `body` (paragraphs, limited inline markup: `<b>`, `<code>`), optional `note` (`title`, `text`), optional `cmd`, and **`sceneAlt`**: a sentence describing what the diagram shows at that step. Also lesson-level `title`, `summary`, code-line comments. A step without `sceneAlt` fails the build.

### 3. Scene engine

- `iso(x, y, z)` projection, `box`, `decal` (icon laid on a face), `sticker` (label), `link` (owner reference path) primitives; strokes use `vector-effect: non-scaling-stroke` with a minimum rendered width of 1.5px.
- A lesson's `scene.ts` declares actors and a `plan(from, to)` that returns an ordered **timeline**: phases like `{ actor, action: "enter" | "exit" | "ready" | "pulse" | "dim", at: ms }`.
- `createScene(svg, script)` returns `{ show(state, { from, direction }): Promise<void>, destroy() }`. Adjacent steps play the timeline; a jump of more than one step cross-fades straight to the target state.
- **One clock:** the facts strip, the code highlight and the live announcement subscribe to the same timeline events, so a counter changes at the moment its Pod enters or leaves. Unit tests assert, at every timeline event of every step, that the Pods visible in the scene equal the counts the facts strip shows and never exceed `replicas + maxSurge`.
- Motion uses only `transform` and `opacity`. Enter: drop with a small squash; exit: lift and fade; ready: status light turns green with a ring. The owner-link pulse plays only while the controller acts. No infinite animations.
- Reduced motion (`prefers-reduced-motion: reduce`): no translation or scaling; each phase becomes a short opacity change, still in order, so surge-then-retire stays visible. No global duration kill.
- Visual rules from the critique: the viewBox fits the content (no large empty floor); ink is lighter in dark mode so outlines and links stay visible (≥ 3:1 against their surface); image version is shown by hue, status by the status light and a ring, never by hue alone; old-version Pods are not grey; the final step has a visible change (the retired ReplicaSet gets a "rev 1" stamp and ghost outlines).
- Labels: stickers render at ≥ 12px at the current scale. When the scene is too small for that, stickers are hidden and the same labels appear as an HTML caption list under the scene, numbered to small markers in the scene.

### 4. Lesson page

- **Stage** (the focus): lesson title, maturity badges and "verified against 1.37"; the scene; directly under it the facts strip (the counters with their formulas); then the step controls: Back, step dots with labels, Next. The controls sit at a fixed place on the stage so they never move between steps.
- **Step panel** beside the stage on wide screens, below it on narrow ones: one step counter ("Step 3 of 7"), kind chip, title, body, note, command.
- **Code panel** with the highlighted lines kept in view by scrolling relative to the panel; comments wrap rather than clip.
- **Narrow screens (< 900px)** (my call on what gives way): the sticky stage holds only the scene, a one-line facts summary (for example "4 running · limit 4 · 3 available") and the controls, at no more than 60% of the viewport height; the full facts rows, the label captions, the step panel and the code scroll beneath. When the viewport is shorter than 480px (landscape phones), the stage is not sticky and the step panel ends with its own Back/Next controls instead.
- **URL and keyboard:** the current step is written to `#step-N` with `history.replaceState` and restored on load. ← / → step only when focus is inside the lesson region and not inside the code panel; a visible hint shows the keys.
- **Announcements:** a polite live region announces "Step N of M: <label>. <sceneAlt>" after each step; the scene SVG is `role="img"` with `aria-labelledby` pointing at the current `sceneAlt`. Step dots are buttons with `aria-current="step"` on the current one.
- **Navigation:** a lesson header row with the chapter link and a lesson switcher (a native `<details>`/popover list of the chapter's lessons) available at every width; breadcrumb Course › Chapter.
- **The end:** the last step is a **Recap** ("You saw: …"). Below it, when `exam` is set, the **Rehearse block**, then "Next lesson" (disabled with "coming soon" when the next lesson is not ready).
- **Between lessons:** cross-document view transitions, enabled only inside `@media (prefers-reduced-motion: no-preference)`, with the stage morphing in place; browsers without support navigate normally.

### 5. Rehearse block (the handoff)

Shown at the end of a lesson whose `exam` is set:
- "Tested in CKAD · Application Deployment (20% of the exam)".
- What you need: a computer with Docker and about 9GB of free RAM (about 12GB for CKA), from the sim's install guide.
- Copyable commands: `git clone https://github.com/Camilool8/kubestronaut-sim.git`, `cd kubestronaut-sim`, `./sim up ckad-mock-01`, with an honest copy button (success and failure, announced).
- Links: "How the simulator grades" → landing page `#grading`, "The CKAD mock" → landing `#exam-ckad` (these ids land with the sim's edges plan; until then both fall back to the landing page `#exams`), "Install guide" → the sim's `docs/install.md`.
- Secondary: "Sim already running? Open the drill" → `http://localhost:8080/#/exams/ckad-mock-01/mode?domain=Application%20Deployment` (the sim is hash-routed; checked against `useHashRoute.ts` and `drillHref`). `./sim up ckad-mock-01` is a valid command form.

### 6. Project bar and theme

- Places: **Learn** (current, `aria-current="page"`), **Simulator** (`https://camilool8.github.io/kubestronaut-sim/`), **Docs** (the sim's docs index), **GitHub** (the sim repo). Same markup contract as the sim spec's project bar; once the sim ships its block, a check compares the two.
- Theme control with three states (system / light / dark), following the modern-web-guidance dark-mode-toggle pattern adapted to the sim's tokens (my call): a tiny inline script right after `<meta name="color-scheme">` reads `ks-theme` (inside `try`) and, for `light` or `dark`, sets both the meta's content and `data-theme` on `<html>`, because the vendored `tokens.css` switches on `:root[data-theme]` and `prefers-color-scheme`. Scene CSS uses `light-dark()`, which follows the `color-scheme` that `tokens.css` sets. The `storage` event keeps tabs in sync. A persistent toggle is kept, against that guide's default, because the audience is developers and the landing page already has one in the same place.
- Contract with the sim (my call): the sim's landing block is the source of the project bar's **markup and head script**; `src/styles/tokens.css` stays byte-identical to the sim's `ui/src/styles/tokens.css` at the recorded commit. The later sync check compares markup, the head script and `tokens.css`, not the rest of the CSS (the landing page uses its own variable names).
- On narrow screens the places and the theme control collapse into a menu with text labels.

### 7. Home and chapter pages

- Home: what the course is (one paragraph), "Start here" (chapter 00, marked coming soon until it exists) and "Jump to the ready lesson" (4.4), then the 21 chapters with their lesson lists; lessons not built show "coming soon" and are not links.
- Chapter page: chapter title, purpose, lesson list with status, the chapter checkpoint (which exam domains it prepares for, linking the landing page's exam cards).

### 8. Tokens, type and visual language

- `src/styles/tokens.css` is a vendored copy of kubestronaut-sim `ui/src/styles/tokens.css` with its source commit in a header comment; the cartoon scene adds its own scene tokens (ink, faces per kind, hatch) in `scene.css`, with light and dark values.
- IBM Plex Sans and Mono self-hosted via @fontsource at 400/500/600/700; body text uses `font-size-adjust: from-font`.
- The cartoon language (ink outlines, hard offset shadows) extends from the scene to the stage frame and primary controls only; the rest stays in the sim's calm card language.
- Contrast: every text pair ≥ 4.5:1 in both themes, including chips, badges and code line numbers (the mockup's 3.2-4.1:1 pairs are fixed by token choice, not exceptions).

### 9. Freshness

`scripts/check-freshness.ts` reads `course.config.ts` (`kubernetes: "1.37"`) and fails when a ready lesson's `verifiedAgainst` is older than the course's Kubernetes minor, or when a calendar-clocked lesson's `checkedOn` is older than its `maxAgeDays`. Runs in CI and as `pnpm check`.

### 10. Lesson 4.4 content (fixes from the critique)

- The manifest gains a `readinessProbe` (HTTP GET on port 80), highlighted in the "Ready, then retire" step.
- Step list (my call), one surge-then-retire cycle per step so no step's motion passes five seconds:
  1. One Deployment, one ReplicaSet · 2. Change the Pod template · 3. Surge one Pod · 4. Ready, then retire · 5. Second cycle · 6. Third cycle: done · 7. Roll back (`kubectl rollout undo`: the old ReplicaSet scales back up while the new one scales down, the same surge-then-retire in reverse) · 8. Recap.
- Terminating Pods are taught accurately (my call). A Pod has the states `starting`, `ready` and `terminating`; a retiring Pod shows as terminating (desaturated, struck through) for its grace period before it disappears. The rule the lesson states and the engine test enforces is the controller's: **Pods that are not terminating** never exceed `replicas + maxSurge` (4). The step text says plainly that a terminating Pod can still be running alongside them for its grace period, and the facts strip shows terminating Pods as their own row. Facts about the newer terminating-replicas status field are used only after checking their version on kubernetes.io when the lesson is written (the research flagged it for re-check).
- Step 1 highlights `replicas: 3` and keeps it in view.
- The facts strip is titled for what it shows ("Pods and ReplicaSets"), not "kubectl get rs".
- A final Recap step, then the Rehearse block (CKAD, Application Deployment, 20%).
- Sources: kubernetes.io Deployments and ReplicaSet concepts, the Deployment API reference for the defaults (`maxSurge` and `maxUnavailable` 25%, `revisionHistoryLimit` 10), the CKAD curriculum v1.37.

### 11. Quality gates

- `astro check` (types), Vitest for the engine (projection, timeline ordering, the scene/facts invariant), the lesson schema and the freshness check.
- Playwright on the built site: lesson 4.4 and home at 320, 390 and 1440, light and dark: no horizontal scroll; axe with no serious or critical violations; every step reachable by keyboard; the live region announces each step; the sticky stage keeps scene and Next on screen at 390; stickers ≥ 12px or replaced by captions; `#step-4` deep link opens step 4; reduced-motion emulation still shows the surge before the retire.
- Lighthouse-style budget on the lesson page: LCP under 2.5s and CLS under 0.1 on a mid-tier mobile profile (measured with Playwright's tracing or Lighthouse CLI locally).

### 12. Deploy

`.github/workflows/pages.yml` (Astro's official Pages action) is committed but runs only once the owner creates the GitHub repository. `astro.config.mjs` sets `site: "https://camilool8.github.io"` and `base: "/kubestronaut-learn/"`.

## Provenance

The scene engine is written fresh for this repository. The lesson mockup (`kubestronaut-sim/.superpowers/brainstorm/.../lesson-page-v2.html`) is original code written for this project and may be used as a reference. Builders must not open or copy anything from the Algo Lab study package (`~/Downloads/algo-lab-humanized/humanized/`, `decompiled/`); generic techniques (isometric projection, squash-and-stretch easing) are common knowledge and are implemented from scratch.

## Left to the builder

- Exact easing curves, durations and sticker styling within the rules above.
- Component boundaries inside `src/components/` and how the engine is split across files.
- How locale YAML is loaded (Astro content collections or a small loader), as long as the build validates it.
- Test file layout.

## Open decisions (owner)

1. Final course name (pending legal review of "Kubestronaut"); the repo is named `kubestronaut-learn` locally and can be renamed before it goes public.
