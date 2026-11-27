# Production-grade Foundation Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Raise the course's foundation (type, spacing, controls, layout, block form, scene engine, lesson runtime) to production grade before more lessons are written, with every rule pinned by a test.

**Architecture:** Phase 1 is the visible foundation: a new token file (`src/styles/learn.css`) with type roles, a spacing scale, durations and control sizes, enforced by a source guard and a browser census; the block form; the desktop, phone, landscape and tablet layouts; the per-frame engine fixes; font preload and next-lesson prefetch. Phase 2 is architecture: a rAF tween loop replaces Web Animations, pure bounds replace the measuring copy, Kubernetes builders and a default rewind carry lesson 4.4, and `lesson.ts` splits into controllers with one storage module and a resume record.

**Tech Stack:** Astro 7 (static), TypeScript, Vitest (jsdom), Playwright (Chromium), IBM Plex via fontsource, pnpm.

**Spec:** `docs/superpowers/specs/2026-11-26-foundation-grade-design.md`. Every value below is copied from it; when they disagree the spec wins and the plan is the bug. The four audits behind the spec were working notes outside the repo; the spec and this plan carry every value an implementer needs.

## Global Constraints

- Local git only. Base branch `feat/course-foundation`. One worktree per task (superpowers:using-git-worktrees), own `KS_E2E_PORT` per worktree. Conventional commits. Never push.
- `pnpm check` (astro check, vitest, playwright) green at the end of every task.
- `src/styles/tokens.css` is vendored: never edit it. New tokens go only in `src/styles/learn.css`, imported by `global.css` on the line after `tokens.css`.
- Type: IBM Plex Sans 400/500/600/700 and Plex Mono 400/600 only; Mono never 700. No `font-feature-settings`, no negative tracking below 17px, `tabular-nums` only where numbers change. No visible HTML text under 12px. Reading text 15px/1.55 desktop, 16px phone.
- Spacing only from `--sp-2 4 6 8 12 16 20 24 32 40 48 64`. Durations only from `--dur-1..4`, `--delay-1`, `--delay-swap`; easings from `--ease-settle`, `--ease-pop` or CSS keywords.
- Controls 40px on fine pointers, 44px on coarse; sidebar lesson rows 36px fine / 44px coarse (the documented exception); every link fragment at least 24px tall.
- Scenes: no SVG filters, masks or blend modes; ink and labels as in the spec's "Block form"; sticker text at least 12px on screen (unchanged guarantee).
- Keep (audits' Keep lists): the state/plan/reduce authoring and phase clock, `data-hidden`, reduced motion (150ms opacity beats, steps compressed into 1200ms), camera numbers and camera-first order, the e2e camera suite, focus rings and contrast, `aria-disabled` buttons, `inert` hidden steps, the live region, the no-JS reading and fallback, MPA with cross-document view transitions, `light-dark()` in `scene.css`.
- Rejected (do not build): SPA or hash router, `ClientRouter`, film grain, Inter features, sub-12px text, scene filters or masks, blurred shadows, idle bob, `innerHTML` actor markup, global arrow-key capture, prefetching every lesson, search palette (deferred).
- Algo Lab: implementers may read `~/Downloads/algo-lab-humanized/humanized/assets/{app.js,scene-engine.js,graph-scene.js,index-Y6bcg-HW.css}` for technique. Write our own code in this repo's idiom; never copy their lesson text, diagrams or brand. A comment citing them names file and function and quotes at most a few lines.
- A task only edits the files it lists under **Files**. If an existing test outside that list fails, fix the code, not the test (behaviour must be preserved), or stop and report.
- Copy: English, plain statements, no new user-facing claims.

## Review Focus

1. **Next pressed again mid-step** (250-600ms in, or Back during the camera's widen): every actor carries on from where it is on screen, no opacity jump over 0.15 and no move over 12px in one frame, and the scene ends on the latest step. Test in Task 8.
2. **A phone reader deep in a long step presses Next**: the new step's title is in view right under the pinned stage, not scrolled off above it; a reader at the top of a short step sees no page jump. Test in Task 4.
3. **A 13-inch laptop window (1440x780) and smaller (1366x650, 1280x720)**: the stage stays at least 360px tall, the page scrolls by at most the 860px shell's difference, and Back/Next plus most of the stage are reachable together. Test in Task 4.
4. **Resume against a hash, blocked storage and the first paint**: a `#step-N` link opens step N even with a stored step; blocked or corrupt storage opens step 1 without a throw; a resumed step is the first thing painted (step 1 never flashes). Test in Task 12.
5. **Larger browser text (root font size 125%)**: roles are rem, so text grows; at 390 and 1440 nothing scrolls sideways, and Back/Next labels stay inside their buttons (ellipsis allowed). Test in Task 2.

---

# Phase 1: the visible foundation

### Task 1: Token file, spacing scale, durations, and the source guard

**Files:**
- Create: `src/styles/learn.css`, `tests/unit/css-tokens.test.ts`, `tests/unit/helpers/css-source.ts`
- Modify: `src/styles/global.css` (import), `src/styles/lesson.css`, the `<style>` blocks of `src/components/{ChapterList,CourseNav,CodePanel,Checkpoint,FactsStrip,LessonList,ProjectBar,Sources,MaturityBadge,PractiseCard,ThemeControl,Toast}.astro`, `src/pages/index.astro`, `src/pages/practice.astro`, `src/pages/[chapter]/index.astro`, `README.md` (new "Styles and tokens" subsection under "The site shell")

**Interfaces:**
- Produces: tokens `--sp-2 --sp-4 --sp-6 --sp-8 --sp-12 --sp-16 --sp-20 --sp-24 --sp-32 --sp-40 --sp-48 --sp-64` (px); `--dur-1: 150ms; --dur-2: 220ms; --dur-3: 320ms; --dur-4: 400ms; --delay-1: 60ms; --delay-swap: 110ms; --ease-settle: cubic-bezier(0.2, 0.8, 0.2, 1); --ease-pop: cubic-bezier(0.3, 0, 0.2, 1)`.
- Produces in `tests/unit/helpers/css-source.ts`: `cssSources(): { file: string; css: string }[]` (every `src/styles/*.css` and every `<style>` block in `src/**/*.astro`) and `declarations(css: string): { selector: string; prop: string; value: string; line: number }[]` (comments stripped, nested at-rules walked). Tasks 2 and 3 add rules to `css-tokens.test.ts` with these.
- Produces the allowlist shape in `css-tokens.test.ts`: `const ALLOW: { file: string; prop: string; value: string; why: string }[]`.

Codemod (value-preserving): `var(--space-1)`→`var(--sp-4)`, `-2`→`--sp-8`, `-3`→`--sp-12`, `-4`→`--sp-16`, `-5`→`--sp-24`, `-6`→`--sp-32`, `-7`→`--sp-40`, `-8`→`--sp-48`, `-9`→`--sp-64`. Raw lengths in spacing properties go to the nearest step, ties rounding down (3px→`--sp-2`, 5px→`--sp-4`, 10px→`--sp-8`). Durations: 150, 160 → `--dur-1`; 200, 220, 240, 250, 260 → `--dur-2`; 300, 320, 360 → `--dur-3`; 400 → `--dur-4`; delays 60ms → `--delay-1`, 110ms → `--delay-swap`; `visibility 0s linear <d>` uses the same token as its partner transition. `cubic-bezier(0.2, 0.8, 0.2, 1)` → `--ease-settle`, `cubic-bezier(0.3, 0, 0.2, 1)` → `--ease-pop`. The step slide stays `--delay-swap` + `--dur-3` (= `SWAP_MS` 430 in `lesson.ts`, untouched).

- [ ] **Step 1: Write the failing guard** in `tests/unit/css-tokens.test.ts` over `cssSources()` minus `tokens.css`, `learn.css`, `scene.css`:
  - `"spacing properties use the --sp scale"`: for `prop` matching `/^(padding|margin|gap|row-gap|column-gap|inset|top|right|bottom|left|scroll-margin|scroll-padding)(-|$)/`, `value` has no `/(?<![\w-])\d*\.?\d+(px|rem|em)\b/` other than `0`, unless in `ALLOW`.
  - `"durations and curves come from tokens"`: no value matches `/(?<![\w-])\d*\.?\d+m?s\b/` except `0s`, and none contains `cubic-bezier(`.
  - `"no indexed spacing tokens"`: no value contains `var(--space-`.
  - `"learn.css defines the scale"`: `learn.css` declares each `--sp-*`, `--dur-*`, `--delay-*`, `--ease-*` above with the exact values.
- [ ] **Step 2: Run** `pnpm vitest run tests/unit/css-tokens.test.ts`. Expected: FAIL, listing the raw values file by file.
- [ ] **Step 3: Implement.** Create `learn.css`, import it in `global.css`, run the codemod (a throwaway script outside the repo is fine) and convert the remaining raw values by the rules above. Allowlist entries are for spacing that is geometry tied to a computed height (each with `why`); expect a handful in `lesson.css` (Task 4 removes the layout ones).
- [ ] **Step 4: Run** `pnpm vitest run tests/unit/css-tokens.test.ts`, then `pnpm check`. Expected: PASS. Rounded raw values may shift a control by 1-2px; fix by token choice, not by editing tests.
- [ ] **Step 5: Document** in `README.md`: where tokens live, that `tokens.css` is vendored, the spacing and duration scales, and that the guard enforces them.
- [ ] **Step 6: Commit** `refactor(styles): value-named spacing and duration tokens in learn.css, guarded`.

### Task 2: Type roles, root text defaults, and the text census

**Files:**
- Modify: `src/styles/learn.css`, `src/styles/global.css`, `src/styles/lesson.css`, the same component and page `<style>` blocks as Task 1, `tests/unit/css-tokens.test.ts`, `README.md` (roles line in "Styles and tokens")
- Create: `tests/e2e/census.spec.ts`, `tests/e2e/helpers/census.ts`

**Interfaces:**
- Consumes: `cssSources`, `declarations`, `ALLOW` (Task 1).
- Produces: per role `R` in `ROLES = ["page-title","section-title","step-title","card-title","lead","body","body-strong","small-body","label","row","caption","caption-strong","eyebrow","code","code-inline","code-meta","counter","stat","brand"]`: `--fs-R`, `--fw-R`, `--lh-R`, `--ls-R` and `--font-R` (shorthand `weight size/line-height family`). Values: the spec's role table, desktop in `:root`, phone overrides in one `@media (max-width: 639.98px)` block. `--fs-code-inline: 0.9em`.
- Mapping (today's token or rule → role): `.ch-num, .lesson-num, .caption-num, .tracker-num` → counter; `.ch-count, .key-hint, .credit, .tracker-label, .nav-count, .step-meta, .step-count, .captions li, .facts-summary, .fact-label, .badge, .verified, th` → caption; `.fact-formula, .file, .line-note`, code line numbers → code-meta; `.kind`, chapter eyebrow → eyebrow; `.note, .step-sources, .lesson-where`, practise text → small-body; theme buttons, `.places a, .foot-places a, .ch-row, .btn`, toast, home and chapter list titles, `.tracker-page` glyph → label; `.lesson-row` → row; step paragraphs, `.lesson-summary`, checkpoint text, page prose → body; `b, strong` in body → body-strong; `.steps code` and prose `code` → code-inline; code panel lines, `.cmd` → code; code panel `h2`, about summary, sources toggle, `.nav-title`, home `h2` (Start here...) → card-title; `.lead` → lead; `.steps h2` (every width) → step-title; page `h2` (Lessons, Checkpoint, Chapters, What you need) → section-title; every `h1` (`--text-4xl`, `--text-6xl`, raw `1.75rem`) → page-title; `.fact .value` → stat; `.brand` → brand.
- Produces in `tests/e2e/helpers/census.ts`: `roleSet(page): Promise<Set<string>>` (keys `"<px>/<weight>"`, read by probing an element styled `font: var(--font-R)` for each role) and `textNodes(page, root?): Promise<{ text: string; size: number; weight: number; lineHeight: string; selector: string }[]>` (visible, non-empty text nodes outside `svg`). Task 3 adds `targets(page)` here.

- [ ] **Step 1: Failing guard rules** in `css-tokens.test.ts`: `"font properties come from roles"`: for `font-size`, `font`, `line-height`, `letter-spacing`, the value is a `var(--fs-|--fw-|--lh-|--ls-|--font-…)`, `inherit` or `0`; no value contains `var(--text-` or `var(--tracking-`. `scene.css` stays exempt (SVG text in scene units).
- [ ] **Step 2: Failing census** in `tests/e2e/census.spec.ts`, for the lesson (4.4 step 1 and step 6), home, chapter 04 and `/practice/`, at 1440x900 and at 390x844 with `isMobile: true, hasTouch: true`:
  - `"every visible text is 12px or more"`: `min(size) >= 12`.
  - `"every text size is a role"`: each `"${size}/${weight}"` is in `roleSet(page)`, or is `0.9 ×` the body, small-body or lead size at weight 400 (code-inline).
  - `"no text sets line-height: normal"`.
  - `"step text reads at 15/1.55 on desktop and 16 on phones"`: `.steps > li:not([hidden]) > p:not(.step-meta)` is `15px` / `23.25px` at 1440, `16px` / `24.8px` at 390.
  - `"counters use tabular numerals"`: `.step-count, .nav-count, .tracker-num, .caption-num, .ch-count, .facts .value` computed `font-variant-numeric` contains `tabular-nums`.
  - Review Focus 5, `"125% root text: no sideways scroll, controls hold their labels"`: set `document.documentElement.style.fontSize = "125%"` at 390 and 1440 on the lesson; `scrollWidth <= innerWidth`; every `.btn` has `scrollHeight <= clientHeight + 1`.
- [ ] **Step 3: Run** `pnpm vitest run tests/unit/css-tokens.test.ts` and `pnpm playwright test tests/e2e/census.spec.ts`. Expected: FAIL (13.5px step text, 11-13px clusters, `line-height: normal`, the 19/22 step-title inversion).
- [ ] **Step 4: Implement.** Define the roles; `body { font: var(--font-body) }` in `global.css`; `html { text-size-adjust: 100%; -webkit-text-size-adjust: 100%; font-synthesis: none }`; map every font declaration by the table below; `.line-note` drops `font-style: italic` and takes `--text-muted`; Mono `font-weight: 700` becomes 600; `.tracker-label` uses `caption`, the current one `caption-strong` (the hidden bold clone reserves the 600 width); `.lesson-head h1` takes `text-wrap: balance`.
- [ ] **Step 5: Run** both test files, then `pnpm check`. Expected: PASS. Existing tests that measured old sizes are fixed by the role values, not by loosening them; if one asserts an old pixel size, update it to the role value inside this task only when it is in this task's files, else report it.
- [ ] **Step 6: Commit** `feat(styles): named type roles, 15px reading text, census of every page`.

### Task 3: Control heights, sidebar rows, link targets

**Files:**
- Modify: `src/styles/learn.css`, `src/styles/global.css`, `src/styles/lesson.css`, the same component and page `<style>` blocks as Task 1 (mainly `CourseNav`, `ProjectBar`, `ThemeControl`, `Toast`, `CodePanel`, `Sources`, `LessonList`, `ChapterList`), `tests/unit/css-tokens.test.ts`, `tests/e2e/census.spec.ts`, `tests/e2e/helpers/census.ts`, `tests/e2e/lesson.spec.ts` (only the two target tests named below), `docs/superpowers/specs/2026-11-25-lesson-page-layout-design.md` ("Constraints": the touch-target line)

**Interfaces:**
- Produces: `--control-h: 40px` (`@media (pointer: coarse)`: 44px), `--control-h-touch: 44px`, `--row-h: 40px` (coarse 44), `--row-h-nested: 36px` (coarse 44), `--target-min: 24px`, `--chip-h: 24px`, `--icon-s: 16px`, `--icon-m: 20px`.
- Produces in `census.ts`: `targets(page): Promise<{ selector: string; h: number; w: number; fragments: number[] }[]>` (`fragments`: heights of `getClientRects()` for links).

Where each goes: `.btn`, `.places a`, theme buttons, `.menu-button`, `.sources-toggle`, `.lesson-about > summary`, code panel header, toast → `--control-h`; phone bar buttons and drawer close → `--control-h-touch`; chapter rows → `--row-h`; lesson rows → `--row-h-nested`; tracker item `min-block-size: var(--control-h)`; kind chip `--chip-h`; icons `--icon-s`/`--icon-m`; skip link `min-block-size: var(--control-h)`. Prose and list links (`.page`, `.lesson-where`, `.lesson-summary`, `.note`, `.step-sources`, home and chapter lists, sources): `padding-block` from the scale so every fragment is at least 24px (inline padding does not move lines). Every `var(--tap-min)` is replaced.

- [ ] **Step 1: Failing guard rule** `"sizing properties use tokens"`: for `block-size, inline-size, min-block-size, min-inline-size, max-block-size, max-inline-size, width, height`, no px/rem literal except `1px` and entries in `ALLOW`; seed `ALLOW` with today's layout geometry in `lesson.css` (stage clamps, `--card-max`, `--phone-bar`), each `why: "layout geometry, Task 4"`. And `"no --tap-min"`: no value contains `var(--tap-min)`.
- [ ] **Step 2: Failing census** in `census.spec.ts` (same pages and contexts as Task 2):
  - `"controls are 40px on a fine pointer and 44px on touch"`: at 1440 (fine) every element matching the control list above has height 40 (±0.5); at 390 touch, 44. Phone bar buttons 44 in both.
  - `"sidebar rows: chapter 40, lesson 36 on a fine pointer; 44 on touch"` (1440 lesson page sidebar; 390 touch drawer opened).
  - `"every link fragment is at least 24px tall"`: every visible `a` outside `svg`, every entry of `fragments` `>= 24`.
  - `"the toast is at least 40px tall"`.
- [ ] **Step 3: Update the two touch tests in `lesson.spec.ts`** ("390x844: the tracker keeps the current item in view ... every item is 44px or taller" and "step source links are 44px tall on touch layouts and at least 24px elsewhere") to run with `isMobile: true, hasTouch: true` where they assert 44: a narrow fine-pointer window now gets 40.
- [ ] **Step 4: Run** `pnpm vitest run tests/unit/css-tokens.test.ts` and `pnpm playwright test tests/e2e/census.spec.ts tests/e2e/lesson.spec.ts`. Expected: FAIL on 44px controls and 18-20px links.
- [ ] **Step 5: Implement** the tokens and placements above.
- [ ] **Step 6: Run `pnpm check`.** Expected: PASS.
- [ ] **Step 7: Document** in the layout spec's "Constraints": controls 40/44 by pointer, rows 40 and 36 (coarse 44) with the reason for the 36px exception (list rows, 24px minimum met, about 20% more of the course in view), links at least 24px.
- [ ] **Step 8: Commit** `feat(styles): 40px controls on fine pointers, 44 on touch; 24px link targets`.

### Task 4: Lesson layout: desktop one screen, phone budget and growing card, landscape, tablet

Runs after Tasks 3 and 5 are merged.

**Files:**
- Modify: `src/styles/learn.css` (layout tokens), `src/styles/lesson.css`, `src/styles/global.css` (landscape `--bar-block-size`), `src/client/lesson.ts` (`stepScroll`, the step-change scroll, nothing else), `tests/unit/css-tokens.test.ts` (empty the "Task 4" allowlist entries), `tests/e2e/layout.spec.ts`, `tests/e2e/lesson.spec.ts` (the tests named below), `docs/superpowers/specs/2026-11-25-lesson-page-layout-design.md` (sections "Desktop", "Phone and tablet", the 2026-11-26 decision paragraph)

**Interfaces:**
- Produces: `--shell-min: 860px`, `--stage-min: 360px`, `--stage-phone: clamp(230px, 44dvh, 400px)`, `--stage-tablet: clamp(240px, 40dvh, 440px)`.
- Consumes: `--control-h-touch` (Task 3) for the phone bar height; the role `page-title` phone 24px (Task 2).

Values:
- 900px and up: the lesson grid fills `max(100dvh, var(--shell-min))` less the project bar; `--card-max` uses `max(100dvh, var(--shell-min))` in place of `100dvh`; the stage row has `minmax(var(--stage-min), 1fr)`; `.lesson-rail { overflow-y: auto; overscroll-behavior: contain; min-block-size: 0 }` at every height; drop the `(min-width: 900px) and (max-height: 520px)` variants and the `min-height: 860px` gate.
- Under 640px, taller than 520px: `.lesson-head` `padding-block: var(--sp-8)`; `.lesson-where` one line, `white-space: nowrap; overflow: hidden; text-overflow: ellipsis`; stage `--stage-phone`; phone bar height from `--control-h-touch` plus `2 × --sp-4` and the safe-area inset.
- Under 900px, taller than 520px: `.steps > li` loses `max-block-size`/`overflow-y` and the sticky edge fades; `lesson.ts` `stepScroll()` does its scroll-box work only when `(min-width: 900px)` matches (a `matchMedia` read once and on change, not per call). After a step change below 900px, if the incoming card's top is above the pinned stage's bottom, `scrollTo({ top: …, behavior: "instant" })` puts it at stage bottom + `--sp-8`; otherwise the page does not move.
- Tablet (640-899, taller than 520): stage `--stage-tablet`.
- Landscape `@media (max-width: 899.98px) and (max-height: 520px) and (orientation: landscape)`: `--bar-block-size: 3rem`; `.lesson-grid` two columns `minmax(0, 1.4fr) minmax(0, 1fr)`; stage in column 1 spanning every row, `position: sticky; inset-block-start: var(--sp-8)`, `block-size: calc(100dvh - var(--bar-block-size) - 1px - 2 * var(--sp-8))`; head, card, bar, tracker and the rest in column 2; the bar `position: sticky; inset-block-end: 0` (not fixed); one page scroller.

- [ ] **Step 1: Rewrite the obsolete tests** (they pin behaviour the spec replaces): in `layout.spec.ts` "falls back to page scroll ..." (both sizes), "844x390 landscape: stage not pinned", "390x844 and 320x640: once the stage pins, the step card's cap is the pinned --card-max", "768x1024 tablet: ... the card takes the pinned cap", the "1280x{height} short wide window" pair; in `lesson.spec.ts` "390x844: stepping never scrolls the page", "390x844: a long step scrolls inside the card, which fits under the pinned stage, with edge fades and a tab stop". Replace them with Step 2's tests.
- [ ] **Step 2: Write the failing tests** in `layout.spec.ts`:
  - Review Focus 3, `"desktop is one 860px shell at every height"` for 1440x780, 1366x650, 1280x720: `scrollingElement.scrollHeight <= max(innerHeight, 860) + 1`; stage height `>= 360`; at the maximum scroll, the Back/Next bar is inside the viewport and at least 300px of the stage is visible; at 1440x780 after `scrollTo(0, 80)` stage and bar are both fully inside; a wheel over `.lesson-rail` changes its `scrollTop` and leaves `scrollY` unchanged.
  - `"390x844 and 360x740 first screen"` (`isMobile`, `hasTouch`): `h1` is one line at 390 (height < 1.5 × line-height); stage top `<= 140`; active card top `<= 520`; at scrollY 0 the active step's `h2` bottom plus 4 × the body line-height is `<=` the bar's top.
  - `"below 900px only the code panel scrolls inside itself"` at 390x844 and 768x1024: no element under `.lesson-grid` except `[data-code]` and the tracker row has `scrollHeight > clientHeight + 1` with `overflow-y` auto or scroll.
  - Review Focus 2, `"390x844: Next from deep in a long step brings the new title under the stage"`: open the longest step, scroll the page until its last line is above the bar, press Next: the new card's top is within `[stage.bottom, stage.bottom + 24]`. From step 1 at scrollY 0, Next leaves `scrollY` unchanged.
  - `"844x390 landscape: diagram, step and controls together"` (`isMobile`, `hasTouch`): at scrollY 0 the stage is fully inside the viewport, the active `h2` intersects it, Back/Next are fully inside; after `scrollBy(0, 200)` the stage and Back/Next are still fully inside.
  - `"tablet pinned stack is at most half the window"` at 768x1024 and 820x1180 after scrolling 400px: `(bar.bottom - stage.top) <= innerHeight / 2`.
- [ ] **Step 3: Run** `pnpm playwright test tests/e2e/layout.spec.ts tests/e2e/lesson.spec.ts`. Expected: the new tests FAIL.
- [ ] **Step 4: Implement** the values above; move the stage clamps and shell numbers to the layout tokens and delete the "Task 4" `ALLOW` entries.
- [ ] **Step 5: Run `pnpm check`.** Expected: PASS, including the 1440x900 one-screen test, the 859/861 boundary tests and `perf.spec.ts`.
- [ ] **Step 6: Update the layout spec**: desktop "one screen at every height" with the 860px shell and 360px stage; phone budget numbers; "below 900px the card grows and the page scrolls; a step change brings the new card under the stage" replacing "stepping never scrolls the page" and the 2026-11-26 decision paragraph (keep a one-line note that it was superseded on 2026-11-26 by this plan); landscape two columns; tablet stage clamp.
- [ ] **Step 7: Commit** `feat(lesson): one-screen desktop at every height, growing phone card, landscape two columns`.

### Task 5: Engine per-frame fixes and camera hysteresis

**Files:**
- Modify: `src/client/lesson.ts` (camera `onChange`, `fitLabels`, `slideStickers`, `holdCaptions` call sites, `onPhase` handler, `pop`, `show()` post-play tighten, the `createScene` call), `src/engine/camera.ts`
- Test: `tests/unit/camera.test.ts`, create `tests/e2e/frame-cost.spec.ts`

**Interfaces:**
- Produces in `camera.ts`: `export function keepFrame(cur: Rect, next: Rect, objectsCur: Rect, objectsNext: Rect): boolean` — true when every edge of `objectsNext` is within `max(4, 1.5% of cur.w or cur.h)` of `objectsCur` and `next.w >= 0.9 × cur.w`.
- `lesson.ts` drops `waapiAnimator` from its imports and from `createScene(...)` (the default animator is the same); Phase 2 relies on `lesson.ts` not naming the animator.

What changes in `lesson.ts`:
- Camera frame (`onChange(r)`): `fade(r)`; when `data-small-labels` is set, marker `r` and `font-size` from `scale = stageW / r.w` with `stageW` cached by the existing svg `ResizeObserver`. Nothing else, and no reads.
- Before each `camera.moveTo(target)` / `camera.set(target)`: decide label mode once (`markersHere`, using the cached stage size), `slideStickers(target, stageW / target.w)` (new signature `slideStickers(frame: Rect, scale: number)`), write `--stamp-boost` only if its value rounded to 0.01 changed.
- `holdCaptions()` runs from the phase flush, not from the camera path.
- Phase events: `handle.onPhase` stores the latest `(phase, state)` and schedules one `requestAnimationFrame(flush)`; `flush` reads first (caption height), then writes (`paint`, pops, sticker slides). The state clock (`shown`) updates synchronously.
- `pop(el)`: when `el` already has `data-changed`, restart its running CSS animations with `getAnimations()` (`currentTime = 0`, `play()`); never `void el.offsetWidth`.
- Slide only stickers whose sub text changed since their last slide (compare `stickerSub(st)`).
- `show()`: the post-play tighten is skipped when `keepFrame(current, target, objects(from), objects(to))`.

- [ ] **Step 1: Failing unit tests** in `camera.test.ts`, `describe("keepFrame")`: identical rects → true; objects grown 1% on one edge and next 95% of current width → true; objects shrunk 20% (an actor left) → false; next 85% of current width → false; a 3-unit change on a 100-unit-wide frame (under the 4-unit floor) → true.
- [ ] **Step 2: Failing e2e** `tests/e2e/frame-cost.spec.ts`:
  - `"390x844: a camera move does no layout reads"`: an init script wraps `SVGGraphicsElement.prototype.getScreenCTM`, `getBBox`, `window.getComputedStyle`, `Element.prototype.getBoundingClientRect` and the `clientWidth`, `clientHeight`, `offsetWidth`, `offsetHeight` getters with a counter, and a `MutationObserver` records each `viewBox` change on `svg[data-scene]` with the counter's value; press Next on step 1; between the second and the last viewBox mutation the counter does not change.
  - `"4x CPU: no long task over 50ms while steps play"`: CDP `Emulation.setCPUThrottlingRate { rate: 4 }`, `PerformanceObserver({ type: "longtask" })`, steps 1→2, 3→4 and 5→6 each waited to `[data-busy]` cleared; every entry's `duration <= 50`.
- [ ] **Step 3: Run** `pnpm vitest run tests/unit/camera.test.ts` and `pnpm playwright test tests/e2e/frame-cost.spec.ts`. Expected: FAIL (no `keepFrame`; about 3.8 `getComputedStyle` reads per camera frame; 34-51ms tasks).
- [ ] **Step 4: Implement** the changes above.
- [ ] **Step 5: Run `pnpm check`.** Expected: PASS; `lesson.spec.ts` facts-on-the-phase-clock tests and `camera.spec.ts` stay green unchanged.
- [ ] **Step 6: Commit** `perf(lesson): no layout reads per camera frame, phase work in one frame, camera hysteresis`.

### Task 6: Block form and the last scene filter

**Files:**
- Modify: `src/engine/iso.ts`, `src/engine/shapes.ts`, `src/engine/glyph.ts`, `src/styles/scene.css`, `docs/visual-vocabulary.md` ("Form", "Rules every scene keeps")
- Test: `tests/unit/iso.test.ts`, `tests/unit/shapes.test.ts`, `tests/unit/glyph.test.ts`, create `tests/e2e/scene-ink.spec.ts`; `tests/e2e/camera.spec.ts` only if a frame-equality case moves past its 1.5% line because of the new footprint (report it)

**Interfaces:**
- Produces in `iso.ts`: `export function cornerRadius(w: number, d: number): number` (tiles; the spec's rule), `export function plate(r: { x: number; y: number; z: number; w: number; d: number }, radius: number): Pt[]` (footprint ring in screen units, arcs at 6 segments per 90°), `export function prism(b: BoxSpec, radius: number): BoxPaths` (`top`, `left`, `right`, `outline`, `edges`; `edges` is `""` when `radius > 0`). Deletes `roundedBox`, `roundedPolygon` and their `Corner` helper.
- `shapes.ts`: `drawBox(parent, b)` uses `prism(b, cornerRadius(b.w, b.d))` and keeps the `.edges` and `.outline` class names (the brand glyph's styles in `global.css` select them); `drawShadow` and `drawOutline` use `plate`; `BOX_RADIUS` is deleted. Signatures of `drawBox`, `drawShadow`, `drawOutline` unchanged, so lesson 4.4 needs no edit.

- [ ] **Step 1: Failing unit tests.** `iso.test.ts`: `cornerRadius(0.88, 1.056) === 0`, `cornerRadius(3.2, 3.2) === 0.3`, `cornerRadius(5.6, 2.5) === 0.25`, `cornerRadius(2.4, 1.7) ≈ 0.17`; `prism` with `radius 0` gives a 6-corner outline whose two vertical silhouette edges have equal x at top and base and a non-empty `edges`; with `radius 0.3` the vertical edges are still exactly vertical, the top ring has 4 arcs, `edges === ""`; `plate` with radius 0 is the 4 projected corners. `shapes.test.ts`: replace "drawBox paints rounded fills..." with the same paint order on `prism`; replace "drawOutline ... rounded" and "drawShadow feathers a rounded footprint" with `plate` footprints; a Pod-sized `drawBox` has an `outline` with no `Q`/`A`/curve commands.
- [ ] **Step 2: Failing e2e** `scene-ink.spec.ts` at 1440x900 and 390x844, on every step of 4.4: no element under `svg[data-scene]` has computed `filter` or `mask` other than `none`, and none has a `filter` or `mask` attribute; every `.box .outline` has computed `vector-effect: none`, `stroke-width: 1.5px`, `stroke-opacity: 1`, `stroke-linejoin: round`; `.sticker-face` has `stroke-width: 1.25px` and `vector-effect: non-scaling-stroke`.
- [ ] **Step 3: Run** `pnpm vitest run tests/unit/iso.test.ts tests/unit/shapes.test.ts tests/unit/glyph.test.ts` and `pnpm playwright test tests/e2e/scene-ink.spec.ts`. Expected: FAIL.
- [ ] **Step 4: Implement** the geometry; in `scene.css`: `.scene .box :is(.outline, .edges) { vector-effect: none; stroke-width: 1.5px; stroke-opacity: 1; stroke-linejoin: round; stroke-linecap: round }`; ghosts 1.25, `stroke-dasharray: 3 3`; sticker face, line and dot 1.25px; status ring 1.25px; status light 1px; `.svc-mark` 2px, `6 4`; replace `.is-terminating .box { filter: saturate(0.5) }` with `--face-pod-{old,new}-{top,left,right}-muted` light and dark values (each face colour at 50% of its HSL saturation, precomputed) applied by `.is-terminating .box--pod-{old,new} .face-{top,left,right}`.
- [ ] **Step 5: Run `pnpm check`.** Expected: PASS. Save before/after crops of step 6 at 1440 and 390 in both themes outside the repo and attach their paths to the task report.
- [ ] **Step 6: Document** in `docs/visual-vocabulary.md` "Form": plan-space rounding, the radius rule, Pods sharp, 1.5-unit ink that scales with the camera, constant 1.25px label ink, the muted terminating faces; and in "Rules every scene keeps": no filter, mask or blend mode, now tested by `scene-ink.spec.ts`.
- [ ] **Step 7: Commit** `feat(engine): blocks rounded in plan, Pods sharp, 1.5-unit ink; no scene filters`.

### Task 7: Font preload and next-lesson prefetch

**Files:**
- Modify: `src/layouts/Base.astro`, `astro.config.mjs`, `src/components/StepPanel.astro` and `src/components/StepControls.astro` (the `a[data-end-link]` and `.steps-end` link attributes only)
- Create: `tests/e2e/loading.spec.ts`

**Interfaces:**
- `Base.astro` imports the three files with Vite's `?url` suffix: `@fontsource/ibm-plex-sans/files/ibm-plex-sans-latin-400-normal.woff2`, `…-latin-600-normal.woff2`, `@fontsource/ibm-plex-mono/files/ibm-plex-mono-latin-400-normal.woff2`, and emits `<link rel="preload" as="font" type="font/woff2" crossorigin href={url}>` for each, before the stylesheet.
- `astro.config.mjs`: `prefetch: { prefetchAll: false, defaultStrategy: "hover" }`. End links carry `data-astro-prefetch="viewport"`.

- [ ] **Step 1: Failing e2e** `loading.spec.ts`:
  - `"the three first-paint fonts are preloaded from the URLs the CSS uses"`: on the lesson page, exactly three `link[rel=preload][as=font]`; each `href` is among the woff2 URLs the page requests; no woff2 URL is requested twice; at most 6 font requests in total.
  - `"the next lesson is prefetched once the last step shows its link"`: before the last step no request for the end link's `href`; after `#step-9` (or a tracker click to the last step) a request for it arrives (`page.waitForRequest`).
- [ ] **Step 2: Run** `pnpm playwright test tests/e2e/loading.spec.ts`. Expected: FAIL.
- [ ] **Step 3: Implement.** Confirm in the built HTML that the preload URLs are the hashed asset URLs the CSS references.
- [ ] **Step 4: Run `pnpm check`.** Expected: PASS, including `perf.spec.ts` (LCP under 2500ms, CLS under 0.1).
- [ ] **Step 5: Commit** `perf(shell): preload first-paint fonts, prefetch the next lesson`.

### Task 13: Brand mark and favicon from kubestronaut-sim

Owner decision (2026-11-26): the course's logo becomes the same as kubestronaut-sim's: the sim's mark plus the sim's
word-mark pattern. The isometric brand block (`src/engine/glyph.ts`) goes away.

**Files:**
- Create: `public/favicon.svg` (byte-for-byte copy of `~/Labs/kubestronaut-sim/site/favicon.svg`: 32x32 rounded tile `#101728` rx 9, orbit ring `#6f9cf8` r 8.3 stroke 1.6, planets `#8fd6a8` r 3.2 at 25.1,6.9 and `#e8c46a` r 2.1 at 6.9,25.1)
- Modify: `src/components/ProjectBar.astro` (markup and `<style>`), `src/layouts/Base.astro` (the icon link only), `src/styles/global.css` (remove the `.brand-glyph` rules and the `--brand-*` tokens they used, if nothing else uses them), `tests/e2e/nav.spec.ts` (the brand test only), `src/i18n` strings only if a new one is needed
- Delete: `src/engine/glyph.ts`, `tests/unit/glyph.test.ts`

**Interfaces:**
- Bar markup: `<a class="brand" data-brand href={base} aria-label={t("site.name")}>` holding the mark as inline SVG (same four shapes as the favicon, `viewBox="0 0 32 32"`, `aria-hidden="true"`, rendered 24x24 like the sim's `<img width="24" height="24">`) and `<span class="word-mark" data-word-mark>kubestronaut<span class="word-mark-tail">-learn</span></span>`.
- Word mark: IBM Plex Sans 600, 15px (the sim's `.brand-word`), tail in `--accent` (the sim's `.brand-word-tail`); gap between mark and word as the sim's `.brand` rule (read `~/Labs/kubestronaut-sim/site/styles.css` `.brand`, `.brand-word`, `.brand-word-tail` and match their values with the nearest tokens from Tasks 1-3).
- `Base.astro`: `<link rel="icon" type="image/svg+xml" href={`${base}favicon.svg`}>`.
- The accessible name of the link stays `t("site.name")` ("Kubestronaut Learn"); page titles are unchanged.

- [ ] **Step 1: Failing e2e** in `nav.spec.ts`, replacing the glyph assertions: `"the bar shows the kubestronaut-sim mark and the kubestronaut-learn word mark"`: `[data-brand] svg` is visible, 24x24, contains exactly one `rect`, two `circle` with fill and one stroked `circle`; `[data-word-mark]` text is `kubestronaut-learn`, the `-learn` span's computed colour equals `--accent`; the word mark still hides below 380px and the link keeps its name. `"the favicon is the sim's mark"`: `link[rel=icon]` resolves and the fetched SVG equals `public/favicon.svg`.
- [ ] **Step 2: Run** `pnpm playwright test tests/e2e/nav.spec.ts`. Expected: FAIL.
- [ ] **Step 3: Implement**; delete `glyph.ts` and its test; `grep -rn "glyph" src tests` returns nothing.
- [ ] **Step 4: Run `pnpm check`.** Expected: PASS. Screenshot the bar at 1440 and 390 in light and dark into the task report.
- [ ] **Step 5: Commit** `feat(brand): use the kubestronaut-sim mark and word mark`.

### Task 14: Borders, outlines, radii, shadows and strokes from tokens

Owner decision (2026-11-26): the source guard also covers border and outline thickness (and, with them, radii, ink
shadows and scene stroke widths), so no raw value of these kinds exists outside the token files.

**Files:**
- Modify: `src/styles/learn.css` (new tokens), `src/styles/global.css`, `src/styles/lesson.css`, `src/styles/scene.css`, every component and page `<style>` block that sets these properties, `tests/unit/css-tokens.test.ts`, `docs/visual-vocabulary.md` (Form: the stroke tokens)

**Interfaces:**
- Produces in `learn.css` (values chosen from today's usage, collapsed to the fewest distinct values; record the before/after mapping in the task report):
  - `--border-w: 1px`, `--border-w-strong: 2px` (or whatever the census of today's values shows as the second value), used by every `border*` width;
  - `--focus-w: 2px`, `--focus-offset: 2px` (match the current focus ring), used by every `outline-width`/`outline` and `outline-offset`;
  - radius roles replacing the 8 distinct radii: `--r-chip`, `--r-ctl`, `--r-card`, `--r-pill` (values from Task 1's audit `1-tokens-type.md`, radii section);
  - ink-shadow tokens for the cartoon offset shadows (`--ink-shadow-s`, `--ink-shadow-m`, whatever the distinct offsets are);
  - scene stroke tokens for the widths Task 6 set (box ink, label ink, links/leaders, grid, status ring), defined in `learn.css` or `scene.css`'s token block, used by every `stroke-width` in `scene.css` and global/component styles.
- Note: `src/styles/tokens.css` stays vendored; its existing `--radius-*` can be aliased by the new roles if the values match.

- [ ] **Step 1: Failing guard rules** in `css-tokens.test.ts`: `"border and outline widths use tokens"` (properties `border`, `border-*-width`, `border-width`, `border-block*`, `border-inline*`, `outline`, `outline-width`, `outline-offset`, `column-rule*`: no px/rem/em literal except `0`; `1px` is not exempt), `"radii use tokens"` (`border-radius` and longhands, SVG `rx`/`ry` in CSS), `"shadows use tokens"` (`box-shadow`, `text-shadow`: no length literal), `"stroke widths use tokens"` (`stroke-width` in any stylesheet). Every exception goes in `ALLOW` with a reason.
- [ ] **Step 2: Run** `pnpm vitest run tests/unit/css-tokens.test.ts`. Expected: FAIL, listing each raw value.
- [ ] **Step 3: Implement** the tokens and replace every raw value. No visual change intended except collapsing near-duplicate radii; screenshot home, chapter, lesson and practice at 1440 and 390 in both themes before and after into the task report and call out any visible difference.
- [ ] **Step 4: Run `pnpm check`.** Expected: PASS.
- [ ] **Step 5: Commit** `refactor(styles): borders, outlines, radii, shadows and strokes from tokens`.

---

# Phase 2: architecture

Starts when every Phase 1 task is merged.

### Task 8: One rAF tween loop replaces Web Animations

**Files:**
- Create: `src/engine/tween.ts`, `tests/unit/tween.test.ts`, `tests/e2e/interrupt.spec.ts`
- Modify: `src/engine/motion.ts`, `src/engine/scene.ts`, `src/engine/timeline.ts`, `src/engine/static.ts`, `src/styles/scene.css` (drop `transform-box`/`transform-origin` on `[data-actor]`, `.status-light`, `.stamp`; its two transitions take `--dur-2`/`--dur-1`), `tests/unit/css-tokens.test.ts` (narrow the `scene.css` exemption to geometry: durations now checked there), `tests/unit/motion.test.ts`, `tests/unit/scene.test.ts`, `tests/unit/lesson-contract.test.ts`, `tests/unit/static-scene.test.ts`, `docs/visual-vocabulary.md` ("Motion")

**Interfaces:**
- `tween.ts`:
  - `export type Pt3 = [number, number, number]` (x, y, z in tiles).
  - `export type Props = { x: number; y: number; z: number; o: number; s: number; sx: number; sy: number }` (x, y, z in tiles as offsets from where `build` drew the actor; `o` opacity; `s` uniform and `sx`/`sy` axis scale about the pivot).
  - `export const REST: Props = { x: 0, y: 0, z: 0, o: 1, s: 1, sx: 1, sy: 1 }`.
  - `export type Ease = (t: number) => number`; `export function bezier(x1: number, y1: number, x2: number, y2: number): Ease`; `export const EASE = { linear, inOut: bezier(.65,0,.35,1), out: bezier(.2,.8,.2,1), gravity: bezier(.55,0,1,.45), overshoot: bezier(.34,1.56,.64,1) }`.
  - `export interface Segment { to: Partial<Props>; ms: number; ease?: Ease; path?: Pt3[]; arc?: number; opaqueBy?: number }` (`opaqueBy`: rising opacity reaches its target at this fraction of the segment; `arc`: z lift `arc × sin(πt)`).
  - `export interface Loop { add(el: SVGGraphicsElement, pivot: [number, number]): void; run(el: SVGGraphicsElement, segments: Segment[]): Promise<void>; halt(el: SVGGraphicsElement): void; snap(el: SVGGraphicsElement, p: Partial<Props>): void; props(el: SVGGraphicsElement): Props; idle(): boolean; destroy(): void }` — `run` starts from the element's current props and resolves when its last segment ends or it is halted; `halt` drops running and queued segments and leaves props where they are.
  - `export function createLoop(opts?: { now?: () => number; frame?: (cb: FrameRequestCallback) => number; cancel?: (id: number) => void }): Loop` — one `requestAnimationFrame` chain that stops when idle; per moving element writes `transform="translate(tx ty) translate(px py) scale(sx·s sy·s) translate(-px -py)"` (translate from `iso(x, y, z)`, numbers rounded to 0.01) and `opacity`.
- `scene.ts`:
  - `export interface Animator { play(el: SVGGElement, phase: Phase, reduced: boolean): Promise<void> | null; halt(el: SVGGElement): void; rest(el: SVGGElement, ms: number): Promise<void> }` (`rest`: to the resting values `render` recorded; `ms = 0` snaps).
  - `setOpacity(el, o)` records the resting opacity and toggles `data-hidden`; it no longer writes `style.opacity`. New `export function place(el: SVGGElement, at: { x: number; y: number; z: number }): void` records a resting offset. `export function restingOf(el: Element): Props`.
  - Runner: a jump or settle halts every actor, renders, `rest(all, 0)`. A played step: when it interrupts a run, halt every actor (values stay), render `from`, `rest(all, REST_MS)` with `REST_MS = 180`, then the phases (a phase halts its actor's rest and starts from current props); otherwise render `from` and `rest(all, 0)`. After a phase: reduce, render, and `rest(el, 0)` for an actor that owes no more phases. `(null, from)` is still emitted at once on an interrupt. Reduced motion: unchanged rule (`REDUCED_MS` opacity-only, `at` scaled into `REDUCED_STEP_MS`).
  - Amended 2026-11-27 (ruling 170): a played step always renders `from` and eases every actor over `REST_MS`, interrupted or not (a no-op when the scene already shows `from`), so a second Next during the camera move never snaps. Under reduced motion that ease snaps place and scale and eases only the opacity (phase 2 final review M2). `Loop` gained `forget(el)` and `size()` (Task 10 fix round), then `has(el)` and a dead state after `destroy()` (phase 2 final review).
- `motion.ts`: `export function createTweenAnimator(loop?: Loop): Animator & { loop: Loop }` (`createScene`'s default, one per scene); `SceneHandle` gains `readonly loop: Loop` so runtime effects (Task 10's `flow`, `spot`) share the scene's loop; `export const PRESETS: Record<PhaseAction, (phase: Phase) => Segment[]>` with the motion table's numbers (enter: z from +1 tile to 0 over 480ms `gravity`, `opaqueBy` 0.4, then `sx/sy` 1.08/.88, .97/1.04, 1.01/.99, 1/1 over 460ms `out`; stamp from `s .3`, 400ms `overshoot`, `opaqueBy` .4; show `o` 1 and z from -0.15 tile over 560 `inOut`, `opaqueBy` .4, opacity-only when already in view; hide/dim/undim/terminate/remove/pulse/ready as today's table, ready on the `.status-light` element as its own tweened node). Deletes `waapiAnimator`, `FULL`, `REDUCED` keyframes.
- `timeline.ts`: `PhaseAction` adds `"move" | "shake" | "hop"`; `Phase` adds optional `to?: { x: number; y: number; z: number }`, `path?: Pt3[]`, `arc?: number`. `ACTION_MS` adds `move: 820`, `shake: 480` (six swings of ±0.08 tile on x, decaying), `hop: 420` (arc 0.4 tile).
- `static.ts`: after `render`, writes each actor's resting `opacity` (and `transform` from `place`) as attributes, so the build-time scene matches.

- [ ] **Step 1: Failing unit tests** `tween.test.ts` with an injected clock and frame function: each `EASE` maps 0→0 and 1→1; `gravity(0.5) < 0.5`; a rising-opacity segment with `opaqueBy: 0.4` is at full opacity at 40%; `path` sampling passes through each point at equal arc length; `arc 0.4` lifts z by 0.4 at t = 0.5 and 0 at the ends; a `run` halted at 50% and followed by a new `run` starts from the 50% props (no jump); the loop requests no frame when idle; the written transform is rounded to 0.01.
- [ ] **Step 2: Rewrite engine tests**: `motion.test.ts` asserts `PRESETS` against the motion table (durations, curves, landing at 480 of 940, `opaqueBy` 0.4, squash values) and `ACTION_MS` with the three new actions. `scene.test.ts`: "a second show mid-animation finishes the first..." becomes "...halts the first where it is and plays 4, 5, settled 5"; "an interrupt that snaps the scene to `from`..." becomes "an interrupt keeps on-screen values and still emits `(null, from)` before show returns"; "a jump while a step plays finishes it..." keeps "renders the jump target and emits one settled event"; "destroy cancels timers, finishes running animations" becomes "halts every actor". `lesson-contract.test.ts`: "actor groups carry no transform attribute" becomes "render never writes `transform`, `opacity` or `style.opacity` on an actor; it records them with setOpacity/place".
- [ ] **Step 3: Failing e2e** `interrupt.spec.ts` (Review Focus 1) at 1440x900 and 390x844: on 3→4 and 5→6, press Next, press Next again after 250ms; sample every `[data-actor]`'s computed opacity and `getBoundingClientRect()` centre each animation frame together with the svg's viewBox; per frame, opacity changes by at most 0.15 and the centre moves by at most 12px plus the camera's own shift that frame (viewBox delta × screen scale); the scene ends on the last requested step with its facts. Also Back during the widen (as `camera.spec.ts` "Review Focus 1") with the same bounds.
- [ ] **Step 4: Run** `pnpm vitest run tests/unit` and `pnpm playwright test tests/e2e/interrupt.spec.ts`. Expected: FAIL.
- [ ] **Step 5: Implement** `tween.ts`, the presets, the runner semantics and `static.ts`; measure each actor's pivot once at `createScene` (`getBBox` base centre where available, `[0, 0]` in jsdom), never per frame.
- [ ] **Step 6: Run `pnpm check`.** Expected: PASS, including every `camera.spec.ts` case, both reduced-motion order tests in `lesson.spec.ts`, `frame-cost.spec.ts` and `perf.spec.ts`.
- [ ] **Step 7: Document** in `docs/visual-vocabulary.md` "Motion": the engine is a rAF tween loop writing `transform` and `opacity` attributes; the table gains `move`, `shake`, `hop`; an interrupt continues from what is on screen. Remove the "stays on the compositor" claim wherever it appears.
- [ ] **Step 8: Commit** `feat(engine): one rAF tween loop; interrupts continue from what is on screen`.

### Task 9: Pure bounds and canvas text replace the measuring copy

Runs after Tasks 8 and 11.

**Files:**
- Create: `src/engine/text.ts`, `src/engine/bounds.ts`, `tests/unit/bounds.test.ts`, `tests/unit/fixtures/4-4-frames.json`
- Modify: `src/engine/scene.ts` (`SceneScript.view`), `src/engine/shapes.ts` (`drawSticker` width, bounds registration in `drawBox`/`drawShadow`/`drawSticker`/`drawOutline`/`drawLink`), `src/lessons/04-workloads/4-4-replicasets-deployments/scene.ts` (`view`, `render` reads it), `src/client/lesson/stage/director.ts`, `src/client/lesson/stage/labels.ts`, `src/client/lesson/stage/geometry.ts`, `tests/unit/lesson-contract.test.ts`, `tests/unit/shapes.test.ts`, `tests/unit/scene.test.ts` (toy scripts gain `view`), `tests/unit/static-scene.test.ts` (if its scripts need `view`), `tests/e2e/frame-cost.spec.ts`

**Interfaces:**
- Consumes: `setOpacity`, `place`, `restingOf` (Task 8); the `stage/*` files and `LessonCtx` (Task 11).
- `text.ts`: `export function textWidth(text: string, font: string): number` (cached 2D canvas `measureText`, cache keyed by `font`; under jsdom, `0.6 × font size × length`). `export function stickerFonts(svg: SVGSVGElement): { title: string; sub: string }` reads the computed font of one sticker title and sub once at start-up.
- `bounds.ts`: `export type ActorGeometry = { object: Rect | null; sticker: { anchor: Pt; offset: Pt; title: string; lines: number } | null }`; `export function declare(el: SVGGElement, g: Partial<ActorGeometry>): void` (called by the shape primitives; unions per actor);
- What a primitive declares (amended 2026-11-27, after Task 6's plan rounding): the bounds of the points it actually draws, never its projected corners. `drawBox` declares the bounds of `plate()` at its base (`z`) and top (`z + h`) with the block's `cornerRadius` (the rings `prism` draws; `tests/unit/iso.test.ts` "plate equals prism's top ring at z + h and its base ring at z" pins that they agree). For a rounded block these are inset from the projected corners by 2r(1 - 1/√2) × cos30 × TILE = 20.3 × r units on screen x and 11.7 × r on y (6.1 and 3.5 for the Deployment, r = 0.3; 5.1 and 2.9 for a ReplicaSet slab; 3.5 and 2.0 for the Service), so a corner rect misses the fixture by 2-6 units. `drawShadow` declares the union of its plates (each `plate()` grown by its layer's `grow`, with the grown radius) and `drawOutline` its grown plate, the same way. Sharp blocks (r = 0) are unchanged: their plate is the four corners. `export function geometryOf(el: SVGGElement): ActorGeometry`; `export function contentOf(actors: Map<string, SVGGElement>, view: Record<string, ActorView>, o: { labelScale: number; fonts: { title: string; sub: string } }): { all: Rect; objects: Rect } | null` (union of the objects, and of objects plus scaled sticker boxes, over actors with `o > 0`).
- `scene.ts`: `export interface ActorView { o: number; at?: { x: number; y: number; z: number }; sub?: string[] }`; `SceneScript.view(state: S): Record<string, ActorView>` (required). Contract: `render(actors, s)` and `view(s)` agree (`data-hidden` ⇔ `o === 0`; a sticker's sub lines equal `sub`).
- `stage/*`: `contentOf(state)` calls `bounds.contentOf(actors, script.view(state), …)`; `g.scene-measure`, `renderCopy` and the measuring render are deleted; `captionStates` folds states without the DOM.

- [ ] **Step 1: Capture the fixture before changing code**: on the current build at 1440x900, for each 4.4 step jump to it, wait for `[data-busy]` to clear, and record the union `getBBox` of visible actors with stickers (`all`) and without (`objects`) in scene units; save as `tests/unit/fixtures/4-4-frames.json` (`{ [stepId]: { all: Rect, objects: Rect } }`). Record the capture command in the commit message.
- [ ] **Step 2: Failing tests.** `bounds.test.ts`: for every 4.4 step, `contentOf` (label scale 1, fonts of Plex Sans 700 13px and the sticker sub's font) equals the fixture within 1 unit per edge; `textWidth` is cached (second call does not call `measureText`). `lesson-contract.test.ts`: `"view and render agree at every folded state"`. `shapes.test.ts`: `drawSticker` widens by `textWidth`; `drawBox` declares an `object` rect equal to the bounds of `plate()` at its base and top (for the Deployment, r = 0.3, that is inside its projected corners by 6.1 units on x and 3.5 on y), and `drawShadow` and `drawOutline` the bounds of their grown plates. The fixture tolerance stays 1 unit per edge: declarations from the drawn points meet the measured `getBBox` union to the paths' 0.01 rounding, so a miss of 2-6 units means a primitive declared corners, and is fixed in the primitive, not the tolerance.
- [ ] **Step 3: Failing e2e assertion** in `tests/e2e/frame-cost.spec.ts` (`"the scene has no measuring copy"`): no `.scene-measure` element and fewer than 400 descendants under `svg[data-scene]` after `[data-ready]`.
- [ ] **Step 4: Run** `pnpm vitest run tests/unit/bounds.test.ts tests/unit/lesson-contract.test.ts tests/unit/shapes.test.ts` and `pnpm playwright test tests/e2e/frame-cost.spec.ts`. Expected: FAIL.
- [ ] **Step 5: Implement.** Keep the font wait in `boot.ts` (canvas needs the fonts).
- [ ] **Step 6: Run `pnpm check`.** Expected: PASS; `camera.spec.ts` (frames, 12px stickers, markers at 320x640) unchanged.
- [ ] **Step 7: Commit** `feat(engine): camera frames from declared geometry and canvas text; no measuring copy`.

### Task 10: Kubernetes builders, default rewind, lesson 4.4 on them

Runs after Tasks 9 and 12.

**Files:**
- Create: `src/engine/builders.ts`, `src/engine/plan.ts`, `tests/unit/builders.test.ts`, `tests/unit/plan.test.ts`
- Modify: `src/lessons/04-workloads/4-4-replicasets-deployments/scene.ts`, `src/engine/shapes.ts` (only to move shared drawing into builders), `README.md` ("Add a lesson": builders, `view`, `directed`)

**Interfaces:**
- Consumes: `Pt3`, `Loop` (Task 8); `declare` and the shape primitives (Task 9); `ActorView`, `SceneScript.view` (Task 9).
- `builders.ts` (each returns actors that declare their geometry through Task 9's primitives):
  - `resource(parent: SVGGElement, o: { kind: string; at: { x: number; y: number; z: number }; size: { w: number; d: number; h: number }; icon?: IconId; sticker?: { title: string; sub?: string[]; offset: Pt }; mark?: { pad: number; cls: string } }): SVGGElement` — shadow, optional mark, box, top icon, sticker.
  - `slots(parent: SVGGElement, o: { on: { x: number; y: number; z: number; w: number; d: number }; count: number; size: { w: number; d: number; h: number }; pitch: number }): { at(i: number): { x: number; y: number; z: number }; ghosts: SVGGElement[] }`.
  - `ownerLink(parent: SVGGElement, from: Pt3, to: Pt3, via?: Pt3): SVGPathElement`. Amended 2026-11-27 (ruling 185): `ownerLink(parent, from, to, { via?, cls? }): SVGGElement`, the path in a group of its own, so it can be the actor.
  - `floor(parent: SVGGElement, extent: { x0: number; y0: number; x1: number; y1: number }): SVGGElement` (today's `drawFloor`, lines kept so the edge fade still applies).
  - `flow` and `spot` take the scene's loop (`SceneHandle.loop`, Task 8).
  - `flow(loop: Loop, parent: SVGGElement, o: { route: Pt3[]; every: number; speed: number; reduced: () => boolean }): { stop(): void }` — beads along a route on the tween loop; nothing under reduced motion.
  - `spot(loop: Loop, parent: SVGGElement, r: { x: number; y: number; w: number; d: number }, ms?: number): Promise<void>` — a transient highlight plate (default 900ms), opacity-only under reduced motion.
- `plan.ts`: `export function planDiff<S>(script: Pick<SceneScript<S>, "view" | "reduce">, from: S, to: S, o?: { gap?: number; ms?: number; interleave?: boolean }): Timeline` — defaults `gap: 120`, `ms: 420`; one phase per actor whose view differs, ordered appear, change, disappear (`interleave`: one appear then one disappear, in turn); its phases fold onto `to` through `script.reduce`.
- `plan.ts`: `export function directed<S>(o: { forward(from: S, to: S): Timeline; back?(from: S, to: S): Timeline; isForward(from: S, to: S): boolean; view: SceneScript<S>["view"]; reduce: SceneScript<S>["reduce"] }): (from: S, to: S) => Timeline` — a lesson's `plan`: `forward` one way, `back ?? planDiff` the other. `SceneScript.plan(from, to)` keeps its signature, so the runner, the page and `lesson-4-4.test.ts` (which calls `deployScene.plan`) do not change.

- [ ] **Step 1: Failing tests.** `builders.test.ts`: `resource` children in paint order (shadow, mark, box, icon, sticker) and a declared object rect equal to the bounds of the box's drawn rings (`plate()` at base and top, with its `cornerRadius`), not its projected corners (amended 2026-11-27; see Task 9); `slots(...).at(i)` spaced by `pitch` and centred on `on`; `flow` with `reduced: () => true` adds no bead; `spot` resolves after its `ms` on an injected clock. `plan.test.ts`: on a three-actor toy scene, `planDiff` folds onto `to`, orders appear before change before disappear, staggers by 120ms, and `interleave` alternates. `plan.test.ts` also: `directed` without `back` returns `planDiff`'s timeline for a backward pair and `forward`'s for a forward one. The existing `lesson-contract.test.ts` (every adjacent pair both ways lands on the target, within `MAX_STEP_MS` and within the facts' max and floor) is the arbiter for 4.4 and needs no change.
- [ ] **Step 2: Run** `pnpm vitest run tests/unit/builders.test.ts tests/unit/plan.test.ts`. Expected: FAIL.
- [ ] **Step 3: Implement** the builders, `planDiff` and `directed`; port 4.4's `build` onto `resource`, `slots`, `ownerLink`, `floor` and its `plan` onto `directed`; 4.4's `back` is `planDiff(..., { interleave: true })` if `lesson-contract.test.ts` and `lesson-4-4.test.ts` both pass with it, otherwise its current `planRewind` stays as `back` and the task report says which assertion failed.
- [ ] **Step 4: Run `pnpm check`.** Expected: PASS; `tests/unit/lesson-4-4.test.ts` passes unchanged; 4.4's `scene.ts` is under 350 lines (`wc -l`) with `planForward` and the domain model untouched. Amended 2026-11-27 (ruling 181): the line target is replaced by its intent (drawing in builders, 4.4's `build` is builder calls and layout); see the spec's amendment.
- [ ] **Step 5: Document** in `README.md` "Add a lesson": the builders, `view`, and `directed` (write `forward`; `back` only when the lesson has limits a plain rewind would break).
- [ ] **Step 6: Commit** `feat(engine): Kubernetes scene builders and a default rewind; lesson 4.4 built on them`.

### Task 11: Split the lesson runtime into controllers

**Files:**
- Create under `src/client/lesson/`: `boot.ts`, `controller.ts`, `context.ts`, `cards/steps.ts`, `cards/tracker.ts`, `cards/code.ts`, `cards/facts.ts`, `cards/captions.ts`, `stage/director.ts`, `stage/labels.ts`, `stage/geometry.ts`; `tests/unit/lesson-controller.test.ts`, `tests/unit/source-size.test.ts`
- Modify: `src/client/lesson.ts` (becomes a re-export of `startLesson` and `visibleBounds`, so the page import and the lesson glob keep working)

**Interfaces:**
- `context.ts`: `export interface LessonCtx { root: LessonRoot; def: LessonDef<unknown>; total: number; tpl: { announce: string; limit: string; floor: string; item: string; sep: string }; signal: AbortSignal; reduceMotion(): boolean; layout: LessonLayout }`;
  `export interface LessonLayout { rail(): boolean; onChange(fn: (rail: boolean) => void): void }` (amended 2026-11-27). `boot.ts` builds it from one `matchMedia(RAIL_LAYOUT)`, imported from `src/client/layout-queries.ts` (the queries' one source; `tests/unit/layout-queries.test.ts` fails on a media query string written anywhere else under `src/client`). `rail()` reads that one query's `matches`; `onChange` adds a `change` listener with `{ signal: ctx.signal }`, so it goes with the lesson. The code card's `fitCode` and its resize refit read `ctx.layout.rail()`; the steps card reads it for `stepScroll` (and re-runs it from `onChange`, clearing the tab stop, `data-scrolls` and `aria-labelledby` when the window leaves the rail layout) and for the step-change scroll. The steps card owns the pinned-edge read (`cardIntoView`: the stage and the tablet bar found under `ctx.root`, their computed `position`/`top` and rects, and the outgoing step's text bottom read before the change); no other card reads the stage for it. `export interface StepChange { from: number; animate: boolean; first: boolean }`; `export interface Card { el?: HTMLElement; update(n: number, change: StepChange): void; destroy(): void }`; `export type CardFactory = (ctx: LessonCtx) => Card`.
- `controller.ts`: `export function createController(ctx: LessonCtx, cards: Card[], o: { onChange?(n: number): void }): { go(n: number): void; current(): number; destroy(): void }` — `go` is the only writer of the current step; it calls `update` on every card once, in the order steps, tracker, code, facts, captions, stage; `go(current())` calls none; out-of-range requests clamp through `request()` from `steps.ts`. Key, hash and click wiring live here, every listener with `{ signal: ctx.signal }`. `destroy()` aborts the signal and calls each card's `destroy`.
- Each card registers its listeners with `ctx.signal` and disconnects its observers on `signal`'s `abort`.
- Move order: pure helpers (`geometry.ts`, `labels` maths) first, then cards, then the director last. Move code, not behaviour.

- [ ] **Step 1: Failing tests.** `lesson-controller.test.ts` (jsdom, fake cards recording calls): `go(3)` from 1 calls each card's `update(3, { from: 1, animate: false, first: false })` once, in order; `go(2)` from 1 has `animate: true`; `go(1)` from 1 calls none; `go(99)` clamps to `total`; after `destroy()`, a dispatched `hashchange` and a keydown `ArrowRight` inside the root call no card, and every card's `destroy` ran once. `source-size.test.ts`: every file under `src/client/lesson/` is at most 250 lines; `src/client/lesson.ts` is at most 15.
- [ ] **Step 2: Run** `pnpm vitest run tests/unit/lesson-controller.test.ts tests/unit/source-size.test.ts`. Expected: FAIL.
- [ ] **Step 3: Implement** the split.
- [ ] **Step 4: Run `pnpm check`.** Expected: PASS with `lesson.spec.ts`, `camera.spec.ts`, `lesson-a11y.spec.ts`, `layout.spec.ts`, `frame-cost.spec.ts` unchanged: they are the safety net.
- [ ] **Step 5: Commit** `refactor(lesson): controllers with one step writer and an AbortController per lesson`.

### Task 12: One storage module, a resume record, inline scripts pinned

Runs after Task 11.

Amended 2026-11-27 (ruling 166): the controller falls back to `data-first-step` when it cannot read the record, saves on opening a step link (not sticky: every `go` overwrites it), and `ks-theme` goes through `readText`/`writeText`. The phase 2 final review added the first-paint guard (CSS hides every step until `data-first-step`; see the spec's Shell amendment).

**Files:**
- Create: `src/client/store.ts`, `tests/unit/store.test.ts`, `tests/unit/inline-scripts.test.ts`, `tests/e2e/resume.spec.ts`
- Modify: `src/client/progress.ts`, `src/theme/theme.ts`, `src/client/steps.ts`, `src/client/lesson/controller.ts`, `src/client/lesson/boot.ts` (only where the start step is chosen), `src/components/StepPanel.astro` (inline script), `tests/unit/progress.test.ts`, `tests/unit/theme.test.ts`, `tests/unit/lesson-steps.test.ts`, `README.md` ("Progress" bullet)

**Interfaces:**
- `store.ts`: `export function safeStore(): Storage | null` (moved from `progress.ts`, re-exported there); `export function readJSON<T>(store: Pick<Storage, "getItem"> | null, key: string, guard: (v: unknown) => v is T, fallback: T): T`; `export function writeJSON(store: Pick<Storage, "setItem"> | null, key: string, value: unknown): boolean` (never throws; false when the write failed); `export const RESUME_KEY = "ks-resume"`; `export type Resume = Record<string, { step: number; at: number }>`; `export function readResume(store): Resume`; `export function saveStep(store, lessonId: string, step: number, now: number): void` (cap 50 entries, oldest `at` dropped); `export function clearStep(store, lessonId: string): void`.
- `steps.ts`: `export function firstStep(hash: string, total: number, resumed: number | null): number` — `parseStepHash(hash, total)` if not null, else `resumed` clamped to `1..total`, else 1.
- Keys `ks-progress` and `ks-theme` keep their names and shapes.
- `controller.ts`: on start, `cur = firstStep(location.hash, total, readResume(...)[def.id]?.step ?? null)` (in agreement with the first paint); on each step change, `saveStep` through a 400ms trailing debounce and a `pagehide` flush; reaching the last step calls `clearStep`.
- `StepPanel.astro` inline script computes `data-first-step` with the same rule (its `localStorage` read in a `try`), keyed by the root's `data-lesson` (the lesson id).

- [ ] **Step 1: Failing unit tests.** `store.test.ts`: a throwing store reads the fallback and `writeJSON` returns false; a wrong shape reads the fallback; a quota error on write returns false; `saveStep` past 50 lessons drops the oldest `at`; `clearStep` removes one entry. `lesson-steps.test.ts`: `firstStep` over a table: hash wins over resumed; no hash uses resumed; resumed out of range clamps; nothing gives 1. `inline-scripts.test.ts`: extract the `is:inline` script after the step list in `StepPanel.astro`, run it with stub `document`, `location` and `localStorage` (including one that throws) over the same table, and assert the `data-first-step` it writes equals `firstStep(...)`; extract FirstPaint's code-scroll function from `FirstPaint.astro` and assert it equals `codeScrollTop` over a table of `(first, last, view)` including fits, fits-only-at-bottom and does-not-fit cases, with `CODE_HEADROOM`.
- [ ] **Step 2: Failing e2e** `resume.spec.ts` (Review Focus 4): step to 3, reload without a hash: step 3 is shown and `#step-3` written, and a `MutationObserver` installed by an init script records that step 1's `li` was never shown; open `#step-5` with step 3 stored: step 5; with `localStorage` throwing (init script) or holding `"{"`: step 1, no page error; finishing the lesson then reopening it opens step 1.
- [ ] **Step 3: Run** `pnpm vitest run tests/unit/store.test.ts tests/unit/lesson-steps.test.ts tests/unit/inline-scripts.test.ts` and `pnpm playwright test tests/e2e/resume.spec.ts`. Expected: FAIL.
- [ ] **Step 4: Implement**; `progress.ts` and `theme.ts` read and write through `store.ts` with their existing keys and guards.
- [ ] **Step 5: Run `pnpm check`.** Expected: PASS; `progress.test.ts`, `theme.test.ts`, `project-bar.spec.ts` and `nav.spec.ts` keep their behaviour.
- [ ] **Step 6: Document** in `README.md` "Progress": `ks-resume`, what it holds, the 50-lesson cap, that a step link wins and that finishing clears it.
- [ ] **Step 7: Commit** `feat(shell): one storage module, resume where you stopped, inline scripts pinned to steps.ts`.

---

## Parallel lanes

Each task runs in its own worktree off `feat/course-foundation` with its own `KS_E2E_PORT`. No file is owned by two tasks that run at the same time. "After" means merged into the base branch.

| Wave | Run together | Must wait for | Shared files that force the order |
|---|---|---|---|
| 1a | Task 1 (CSS lane), Task 5 (lesson.ts + camera), Task 6 (scene geometry + scene.css), Task 7 (Base.astro, config, end links) | – | none between them |
| 1b | Task 2 (with 5, 6, 7 still running) | Task 1 | `learn.css`, `lesson.css`, `global.css`, component styles, `css-tokens.test.ts` |
| 1c | Task 3 | Task 2 | same as 1b, plus `census.spec.ts`, `lesson.spec.ts` |
| 1d | Task 4 | Tasks 3 and 5 | `lesson.css`, `global.css`, `lesson.spec.ts`, layout spec (with 3); `lesson.ts` (with 5) |
| 1e | Task 13 (brand) | Tasks 4 and 7 | `ProjectBar.astro`, `global.css` (with 4); `Base.astro` (with 7) |
| 1f | Task 14 (borders, outlines, radii, shadows, strokes) | Tasks 6 and 13 | every stylesheet and `css-tokens.test.ts`; `scene.css` (with 6) |
| 2a | Task 8 (engine), Task 11 (lesson split) | all of Phase 1 | Task 8 never touches `src/client/` (Task 5 removed the animator name from `lesson.ts`) |
| 2b | Task 9 (bounds), Task 12 (storage, resume) | 9: Tasks 8 and 11; 12: Task 11 | 9 owns `src/client/lesson/stage/*`, 12 owns `controller.ts`; `scene.ts`, `shapes.ts`, `lesson-contract.test.ts` (8 → 9) |
| 2c | Task 10 (builders, 4.4 port) | Tasks 9 and 12 | 4.4 `scene.ts`, `shapes.ts` (9 → 10); `README.md` (12 → 10) |

Sequential chains: 1 → 2 → 3 → 4 → 13 → 14; 5 → 4; 6 → 14; 7 → 13; 8 → 9 → 10; 11 → 9; 11 → 12 → 10. Task 6 and Task 7 are independent of everything else in Phase 1.

## Self-review notes

- Spec coverage: roles, spacing, durations, controls and the row exception, link targets, guard and census (Tasks 1-3); desktop shell, phone budget, growing card, landscape, tablet (4); block form and filter test (6); per-frame fixes, coalesced phases, no forced reflow, hysteresis (5); tween loop with interrupts and new actions (8); bounds and canvas text (9); builders, `planDiff`, 4.4 port (10); controllers and AbortController (11); storage, resume, inline pin (12); fonts and prefetch (7). Deferred items are in the spec's non-goals.
- Names used across tasks: `Pt3` (8, used by 10); `--control-h`, `--control-h-touch`, `--sp-*`, `--dur-*`, `--font-<role>` (1-4); `keepFrame`, `slideStickers(frame, scale)` (5); `prism`, `plate`, `cornerRadius` (6); `Loop`, `Segment`, `Animator.halt/rest`, `setOpacity`, `place`, `restingOf` (8, used by 9 and 10); `ActorView`, `SceneScript.view`, `contentOf` (9, used by 10); `planDiff`, `directed` (10); `LessonCtx`, `Card`, `createController` (11, used by 9 and 12); `firstStep`, `saveStep`, `clearStep` (12).
