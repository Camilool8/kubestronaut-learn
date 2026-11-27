# Leftovers Round Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking. Execution is subagent-driven in parallel worktrees, by the lanes in "Parallel lanes".

**Goal:** Close every open item logged in the foundation-grade round (deferred minors, parked items, keep-list items, open fix-report items, the next-lesson art list) and ship the owner's two new requests: a step card as tall as its current step, and YAML syntax colours in the code panel.

**Architecture:** Three waves. Wave 1 runs four lanes: the lesson page (step card, YAML highlighting, first-paint chrome), the scene runner's motion, the scene vocabulary (kinds by role, new kinds, Pod states, link styles, twelve more Kubernetes icons inlined per page), and the stage runtime (framing, phase flush, fonts, teardown). Wave 2 runs two lanes: reading order, the style guard and layout queries; and engine helpers plus test infrastructure. Wave 3 is one docs sweep and the final gate. The branch is then pushed to a new public GitHub repository with a PR to `main` (by the controller, not by a task).

**Tech Stack:** Astro 7 (static MPA), TypeScript, Vitest (jsdom), Playwright (Chromium), IBM Plex via fontsource, pnpm 11.

**Spec:** `docs/superpowers/specs/2026-11-26-foundation-grade-design.md` (with its amendments) and `docs/superpowers/specs/2026-11-25-lesson-page-layout-design.md` stay binding except where a task below amends them with a dated line. The owner's two new requests and every logged item are carried in this plan with their values; the round record (progress ledger, phase reviews, fix reports) lives outside the repo, and nothing in a task depends on reading it.

Base: branch `feat/course-foundation` at `045f46e`. `pnpm check` is green there (astro check 0 errors; vitest 507; Playwright chromium 354 passed, 1 skipped; quiet 1).

## Global Constraints

- Local git only. One worktree per task (superpowers:using-git-worktrees) on branch `lo/task-N`, based on the current `feat/course-foundation` head when the task starts. Merge each reviewed task into `feat/course-foundation` locally. Never push; the controller pushes once, after Task 12.
- **No AI attribution in commits.** No `Co-Authored-By` trailer, no `Claude-Session` line, no "Generated with" line, in any commit or PR text. Conventional commits (`feat(...)`, `fix(...)`, `test(...)`, `docs(...)`, `refactor(...)`, `chore(...)`).
- **Never use `git stash`** (the stash is shared across worktrees; it destroyed work in the last round) and never enable `rerere`. To compare against the base, use a throwaway worktree or a temporary commit.
- The repository becomes public: commit no absolute local paths, no user names, no scratch paths, no secrets, no client data. Scripts take paths as arguments.
- Each task's `KS_E2E_PORT` is `44NN` where NN is the task number (Task 1: 4401 ... Task 12: 4412). Stop every preview server you start.
- At most two lanes run Playwright at the same time (the machine timed out with three). The controller hands out two e2e slots; a lane without one runs unit tests and waits.
- `pnpm check` (astro check, vitest, both Playwright projects) green at the end of every task. If a test outside a task's files fails, fix the code, not the test, or stop and report. A test may change only where this plan says its behaviour is replaced, and the task report says why.
- A task edits only its **Files**. The **Parallel lanes** table guarantees no file is owned by two tasks that run at once.
- `src/styles/tokens.css` is vendored: never edit it. New page tokens go in `src/styles/learn.css`; scene tokens in `src/styles/scene.css`.
- Type: IBM Plex Sans 400/500/600/700 and Plex Mono 400/600 only; Mono never 700; no visible HTML text under 12px; reading text 15px/1.55 desktop, 16px phone; every text a role.
- Spacing only `--sp-2 4 6 8 12 16 20 24 32 40 48 64`; durations only `--dur-1..4`, `--delay-1`, `--delay-swap`; easings `--ease-settle`, `--ease-pop` or CSS keywords. Controls 40px fine / 44px coarse; sidebar rows 40/36 (44 coarse); every link fragment at least 24px.
- Scenes: no SVG filters, masks or blend modes; no `innerHTML` for actor or code markup (build DOM nodes); block ink at least 3:1 on every face, flat and under its shade or sheen peak; sticker text at least 12px on screen.
- Every Phase 1 and Phase 2 guarantee holds, each with its existing test:
  - Review Focus of the last round: interrupts continue from the screen (no opacity jump over 0.15, no move over 12px in a frame); a phone reader deep in a step lands on the new title under the pinned stage (64px rule measured on the outgoing step's text, `cardJumps` in `src/client/steps.ts`); laptop windows 1440x780, 1366x650, 1280x720 keep the 760px shell, a 360px stage and Back/Next reachable; `#step-N` beats the resume record, blocked storage opens step 1, the first paint never shows a step other than the chosen one; 125% root text causes no sideways scroll.
  - Hidden steps are `inert` and `aria-hidden`; the no-JavaScript reading and the fallback list every step; the live region announces each step; reduced motion is 150ms opacity beats inside 1200ms; MPA with cross-document view transitions.
  - A camera frame makes no layout reads (`tests/e2e/frame-cost.spec.ts`); no long task over 50ms at 4x CPU (`@quiet`); LCP under 2500ms and CLS under 0.1 (`tests/e2e/perf.spec.ts`).
  - Every file under `src/client/lesson/` is at most 250 lines; `src/client/lesson.ts` re-exports in at most 15 (`tests/unit/source-size.test.ts`).
  - Layout queries come only from `src/client/layout-queries.ts` and are pinned by `tests/unit/layout-queries.test.ts`.
- Algo Lab (`~/Downloads/algo-lab-humanized/humanized/assets/*.js`) may be read for technique only; write our own code; a citing comment names file and function and quotes at most a few lines.
- Kubernetes icons: only the official set from `kubernetes/community` (`icons/svg/...`, The Kubernetes Authors, Apache-2.0), vendored byte-identical. Resource icons may be skewed onto a face or animated with their actor; project logos, CNCF and cloud logos stay flat and unaltered; the Docker logo is not used (permission needed).
- Copy is English, plain statements, no new user-facing claims.

## Review Focus

1. **Stepping between a long and a short step on a phone, tablet and desktop rail**: the card ends with the step's last line (no blank space under "Sources for this step"); the outgoing step never moves vertically; what lies below the card moves smoothly, never in one jump; stepping again mid-change starts from the height on screen. Tests in Task 1.
2. **Reading the manifest in the code panel**: every coloured token reads at 4.5:1 or better on the panel, on the live line's tint and on a dimmed line; the live lines, the dimming, the line notes and the first-paint scroll are as before; a deep link to a step whose image line differs shows that line coloured before the module runs. Tests in Task 2.
3. **A new lesson drawing a Node, a StatefulSet with its claims, a Job whose Pods succeed or fail**: every new kind and state keeps 3:1 ink, its icon is the upstream artwork byte for byte, the page carries only the icons it draws, and lesson 4.4 looks the same after the kinds are renamed (status light colour aside). Tests in Tasks 5 and 6.
4. **A phone at 320px wide (markers mode) stepping through a lesson**: no layout read in a camera frame or in a phase flush; a sticker or stamp that grows on a narrow stage stays inside the frame. Tests in Task 7.
5. **A late web font, a torn-down lesson, an interrupted step that ends quickly**: stickers refit when fonts arrive late; teardown ends every card even when it throws; a step does not report settled while interrupt rest tweens still run. Tests in Tasks 4 and 7.
6. **A keyboard or screen-reader user on a phone, a tablet, a landscape phone and a laptop**: focus and reading order follow what is on screen (top to bottom in one column; column by column in two), Back/Next come before the step they act on, and every visible control is reached once. Tests in Task 13.

---

# Wave 1

### Task 1: The step card is as tall as its current step

Owner request: "The sources for this step part leaves a lot of empty space below the sources." Measured on the built site at `045f46e` (reduced motion, settled, blank = list bottom minus the step's lowest child bottom and bottom padding):

| Viewport | Card height (every step) | Blank per step 1..9 (px) | Worst |
|---|---|---|---|
| 390x844 touch | 909 | 284, 146, 213, 366, 1, 459, 365, 332, 102 | 459 (step 6) |
| 768x1024 touch | 594 | 136, 92, 113, 290, 1, 241, 241, 171, 149 | 290 (step 4) |
| 1440x900 rail | 464 (the cap) | steps 4, 6, 7: 91, 93, 70; the rest scroll in the cap | 93 (step 6) |

Cause: `lesson.css` stacks every step in one grid cell (`.ks-js .steps > li { grid-area: 1 / 1 }`, hidden ones `visibility: hidden`), so the cell is the tallest step. The binding rule "the card is as tall as its longest step and never changes height while stepping" (layout spec "Step card and step transitions", line 165; foundation-grade spec) is replaced by the owner's request.

Design: only the current step is in flow. Hidden steps are absolutely positioned in the same cell (`position: absolute`, top 0, full width), so each keeps a measurable height at the card's width. While a step changes, the outgoing step is absolutely positioned too, at the cell's top, so it never moves vertically; the list's block size animates from the outgoing height to the incoming one over the swap, clipped while it runs. Under reduced motion the height snaps and the steps cross-fade as today.

**Files:**
- Modify: `src/styles/lesson.css` (step panel section, `.ks-js .steps` rules near lines 899-990, the 900px rail block comment near 346-356), `src/client/lesson/cards/steps.ts`, `src/client/lesson/cards/code.ts` (its `[data-steps]` observer only), `src/client/steps.ts` (export constants only, if not exported), `tests/e2e/lesson.spec.ts` (the 390x844 live-lines and "scrollY unchanged" tests: a precondition only), `tests/e2e/layout.spec.ts` (only if a test pins the old equal-height card; say which in the report), `docs/superpowers/specs/2026-11-25-lesson-page-layout-design.md` (Phone and tablet item 3; "Step card and step transitions"), `docs/superpowers/specs/2026-11-26-foundation-grade-design.md` (Layout: dated amendment)
- Create: `tests/e2e/step-card.spec.ts`, `tests/unit/step-constants.test.ts`

**Interfaces:**
- Produces in `src/client/lesson/cards/steps.ts`: `export const SWAP_MS = 110 + 320`, `export const FADE_MS = 150`, `export const CARD_UNDER_STAGE = 8` (exported for the pin test; values unchanged).
- Produces on `[data-steps]`: attribute `data-resizing` while its height animates; a DOM event `new Event("ks-steps-resized")` dispatched on `[data-steps]` when the animation ends or is cut. The code card (same task) listens for it.
- Consumes: `ctx.layout.rail()`, `ctx.reduceMotion()`, `cardJumps` (unchanged).

- [ ] **Step 1: Write the failing tests** in `tests/e2e/step-card.spec.ts` (lesson 4.4; helper `blank(page)` = `[data-steps]` bottom minus (the current step's lowest laid-out child bottom + the step's computed `padding-bottom` + `border-bottom-width`)):
  - `"the card ends with its step at 390x844, 768x1024 and 1440x900"`: contexts 390x844 (`isMobile`, `hasTouch`), 768x1024 (`hasTouch`), 1440x900; `reducedMotion: "reduce"`; for every step N open `#step-N`, wait for `[data-ready]` and no `[data-busy]`; when the step does not scroll inside itself (`scrollHeight <= clientHeight + 1`), `blank <= 1`; when it does (rail), the list's height equals the step's `clientHeight` plus borders within 1px. Put the measured "before" table above in the test's header comment.
  - `"a step change eases the card's height and the outgoing step stays put"` at 390x844 touch, full motion: open step 5 (the tallest), press Next to step 6 (the shortest); sample on every animation frame until 600ms: the list height, and the outgoing step's (`[data-leaving]`) top minus the list's top. Expect: the outgoing top offset is 0 (±0.5) on every frame it is drawn; heights move monotonically from the step-5 height to the step-6 height; at least 3 distinct intermediate heights; no frame changes the height by more than 40% of the total change; the final height is within 1px of the step-6 card (and `blank <= 1`); `data-resizing` is gone after the swap. Then Back (6 to 5) with the same checks in the other direction.
  - `"stepping again mid-change starts from the height on screen"`: Next from 5, then Next again after 120ms; the first sampled height after the second press is within 2px of the last height before it.
  - `"no layout reads while the card resizes"` at 390x844: install the read-counting probe of `frame-cost.spec.ts` (getBoundingClientRect, clientWidth/Height, offsetWidth/Height, getComputedStyle, getBBox, getScreenCTM); from the second frame after Next until `data-resizing` clears, the count does not grow.
  - `"reduced motion: the height snaps and the steps cross-fade"`: with `reducedMotion: "reduce"`, after Next the list has no running animation on itself (`getAnimations()` on the list, not subtree, is empty) and its height equals the new card on the next frame.
  - `"hidden steps stay inert and the no-JS reading is unchanged"`: every non-current step has `inert` and `aria-hidden="true"`; with JavaScript disabled every step is in flow (`position` static) and visible.
  - `"1440x900: the code box refits after the card changes height"`: from step 5 to step 6, after the swap the code box's bottom is at most `rail.bottom - 13` (CODE_TAIL) and it is taller than before (the card gave room back).
- [ ] **Step 2: Write the failing pin test** `tests/unit/step-constants.test.ts`: read `src/styles/learn.css` with `declarations()` from `tests/unit/helpers/css-source.ts`; assert `SWAP_MS === ms(--delay-swap) + ms(--dur-3)`, `FADE_MS === ms(--dur-1)`, `CARD_UNDER_STAGE === px(--sp-8)`, `CARD_MIN_SHOWN === px(--sp-64)` (from `src/client/steps.ts`).
- [ ] **Step 3: Run** `KS_E2E_PORT=4401 pnpm playwright test tests/e2e/step-card.spec.ts` and `pnpm vitest run tests/unit/step-constants.test.ts`. Expected: the height tests FAIL with the numbers in the table; the pin test fails only on missing exports.
- [ ] **Step 4: Implement the CSS** in `lesson.css`:
  - `.ks-js .steps { position: relative; }`; the current step stays in `grid-area: 1 / 1`.
  - `.ks-js .steps > li[hidden]` and `.ks-js .steps > li:is([data-leaving], [data-fade="out"])`: `position: absolute; inset-block-start: 0; inset-inline: 0;` (still in grid area 1/1, so the width is the cell's). Hidden ones keep `visibility: hidden`; the outgoing one stays `visibility: visible; pointer-events: none` as today.
  - `.ks-js .steps[data-resizing] { overflow: clip; overflow-clip-margin: var(--focus-w); }`.
  - The first-paint guard (`:not([data-first-step])`) is unchanged: before the inline script, no step has `[hidden]`, so all are in flow; after it, one is.
  - Rewrite the comments that say "every step sits in the same cell, so the card is as tall as its longest step" (lesson.css near 346-356 and 916-920) to the new rule.
- [ ] **Step 5: Implement the height ease** in `cards/steps.ts`:
  - In `update()`, before any write (next to `readTo(out)`): `const h0 = cardList.getBoundingClientRect().height` and `const h1 = inc.offsetHeight` (border box; the incoming step is absolutely positioned at the list's width, so its height is final, capped from 900px by `--card-max`). Both reads happen before `chrome(n)`.
  - In `swap()`: cancel any running height animation (`anim?.cancel()`); when not reduced motion and `Math.abs(h1 - h0) > 1`: `cardList.setAttribute("data-resizing", "")`, `anim = cardList.animate([{ blockSize: `${h0}px` }, { blockSize: `${h1}px` }], { duration: SWAP_MS, easing: "cubic-bezier(0.2, 0.8, 0.2, 1)" })` (`--ease-settle`), and on `anim.finished` (or cancel) remove `data-resizing` and dispatch `ks-steps-resized` on `cardList`, then call `stepScroll()` once. `endSwap()` cancels it.
  - The card's own ResizeObserver (`stepScroll`) returns early while `data-resizing` is set.
  - `cardIntoView` and `readTo` are unchanged; update their comments (the list's top is still the card's top; the card is no longer the tallest step).
- [ ] **Step 6: Gate the code card's observer** in `cards/code.ts`: the `[data-steps]` ResizeObserver refits only `if (ctx.layout.rail() && !stepsList.hasAttribute("data-resizing"))`; add `stepsList.addEventListener("ks-steps-resized", () => ctx.layout.rail() && refit(), { signal })`. Below the rail layout the card's height never decides the code box, so nothing there reads layout per frame.
- [ ] **Step 7: Precondition in `lesson.spec.ts`**: in the 390x844 live-lines tests that assert "Next leaves `scrollY` unchanged", assert first that after the change `document.scrollingElement.scrollHeight - innerHeight >= scrollY` (the page can still hold the reader's place); if a step's shrink makes that false, the test must say so rather than flake. Change nothing else in those tests.
- [ ] **Step 8: Run** the new spec, `tests/e2e/lesson.spec.ts`, `tests/e2e/layout.spec.ts`, `tests/e2e/frame-cost.spec.ts`, `tests/e2e/resume.spec.ts`, then `KS_E2E_PORT=4401 pnpm check`. Expected: PASS. Record the "after" blank numbers (all `<= 1`) in the report.
- [ ] **Step 9: Amend the specs** with a dated line (2026-11-27): the card is as tall as its current step (capped from 900px); its height eases over the swap (`SWAP_MS`), the outgoing step held at the card's top; reduced motion snaps. Strike the "never changes height while stepping" sentence in both specs.
- [ ] **Step 10: Commit** `feat(lesson): the step card is as tall as its step; its height eases between steps`.

### Task 2: YAML colours in the code panel

Owner request: "The manifest code must have code colour YAML highlighting. Generic gray text is not appealing."

Design: a small tokenizer of our own, run at build time for the markup and the first paint, and in the browser only when `def.codeLines` rewrites a line (4.4's image line). Shiki is not used: its markup would replace the numbered `li` structure, and the runtime rewrite would still need a tokenizer. Tokens are `<span class="tok-…">` nodes inside `[data-text]`; no `innerHTML`.

Colours (new tokens in `learn.css`; the panel is dark in both themes, so `tokens.css`'s `--syntax-*`, which switch with the theme, are not used). Contrast measured against `--machine-surface` `#0d1320`, against the live line's tint (`rgba(111, 156, 248, 0.16)` over the surface) and at the dimmed lines' opacity 0.6 over the surface:

| Token | Value | Surface | Live tint | Dimmed 0.6 |
|---|---|---|---|---|
| `--code-key` (mapping keys) | `#aac9fd` | 11.04 | 8.62 | 4.66 |
| `--code-string` (plain and quoted scalars) | `#a3dc96` | 11.70 | 9.14 | 4.86 |
| `--code-literal` (numbers, booleans, null) | `#f3c068` | 11.10 | 8.67 | 4.63 |
| `--code-comment` (`# ...`) | `#b4cfd2` | 11.31 | 8.84 | 4.74 |
| `--code-dash` (sequence `- `) | `#f6b8af` | 10.96 | 8.56 | 4.60 |
| `--code-doc` (`---`, `...`) | `#f6b8af` | 10.96 | 8.56 | 4.60 |
| `--code-anchor` (`&a`, `*a`, `!tag`) | `#e0b9fb` | 11.05 | 8.64 | 4.65 |

Plain text (`:`, `[`, `]`, `{`, `}`, `,`, `|`, `>`, whitespace) keeps `--machine-text` (4.79 dimmed). A comment cannot be dimmer than the text and still pass 4.5:1 on a dimmed line, so it is told apart by hue (a grey-cyan) instead.

Amended 2026-11-27 (Task 2 review, controller ruling "Option B"): at 0.6 the keys (`#aac9fd`, the plain text's hue) read as grey on a dimmed key-only line. Dimmed lines go to 0.7 opacity; `--code-key` is `#79c0ff` (surface 9.55, live tint 7.46, dimmed 0.7 5.22) and `--code-comment` `#7ec8c8` (9.71, 7.59, 5.29); the other five keep their values (dimmed 0.7: string 6.21, literal 5.91, dash and doc 5.85, anchor 5.91; plain text 6.11). The table above is the first round's.

**Files:**
- Create: `src/client/yaml.ts`, `tests/unit/yaml.test.ts`, `tests/unit/code-contrast.test.ts`, `tests/e2e/code-highlight.spec.ts`
- Modify: `src/components/CodePanel.astro`, `src/components/FirstPaint.astro`, `src/client/lesson/cards/code.ts`, `src/styles/learn.css`, `src/pages/[chapter]/[lesson].astro` (the `<CodePanel ...>` line only: pass `language={def.code.language}`), `docs/superpowers/specs/2026-11-25-lesson-page-layout-design.md` ("Code panel": dated line), `docs/superpowers/specs/2026-11-26-foundation-grade-design.md` (dated line)

**Interfaces:**
- Produces in `src/client/yaml.ts`:
  - `export type YamlTok = "key" | "string" | "literal" | "comment" | "dash" | "doc" | "anchor";`
  - `export type Token = { text: string; tok: YamlTok | null };`
  - `export function yamlLines(lines: readonly string[]): Token[][]` (one token list per line; a block scalar after `|` or `>` makes the following more-indented lines one `string` token each; joining a line's `text`s gives the line exactly).
  - `export function tokensFor(language: string, lines: readonly string[]): Token[][]` (`yamlLines` for `"yaml"`, else one `{ text: line, tok: null }` per line).
  - `export function writeTokens(el: Element, tokens: readonly Token[]): void` (replaces `el`'s children with text nodes and `span.tok-<tok>` elements, built with `ownerDocument.createElement`).
- Produces CSS classes `.tok-key .tok-string .tok-literal .tok-comment .tok-dash .tok-doc .tok-anchor` (rules in `CodePanel.astro`'s `<style>`, colours only from the `--code-*` tokens).

- [ ] **Step 1: Failing tokenizer tests** in `tests/unit/yaml.test.ts`:
  - `"joining the tokens gives the line back"` for every line of 4.4's `code.lines` and for these extra lines: `"  # a comment"`, `"key: 'quoted # not a comment'"`, `"anchors: &base"`, `"merge: *base"`, `"tagged: !!str 3"`, `"list: [a, 1, true]"`, `"map: {a: 1}"`, `"script: |"`, `"empty:"`, `"..."`, `"url: http://x/#frag"`, `"null: ~"`.
  - `"4.4's manifest"`: line 1 `apiVersion: apps/v1` is `[key "apiVersion", null ": ", string "apps/v1"]`; line 6 `  replicas: 3` ends with `literal "3"`; line 11 `      maxSurge: 25%` ends with `string "25%"`; line 22 `      - name: nginx` has `dash "-"` then `key "name"`; line 23 `        image: nginx:1.27` ends with `string "nginx:1.27"`; line 30 `---` is one `doc` token.
  - Extras: `"  # a comment"` → whitespace null then `comment`; the quoted `#` stays inside the `string`; `&base` and `*base` are `anchor`; `!!str` is `anchor` and `3` after it is `literal`; in `[a, 1, true]` the items are `string`, `literal`, `literal`; after `script: |`, a following line `    echo hi` is one `string` token after its indent.
  - `"agrees with the yaml package's lexer on 4.4's manifest"`: for each line, every token our tokenizer marks `key`, `string`, `literal`, `comment`, `dash`, `doc` or `anchor` lies inside a lexer token of the matching kind (`import { Lexer } from "yaml"`: scalar or quoted scalar for key/string/literal, `#` comment, `-` seq-item, `---` doc-start, `&`/`*`/`!` anchor, alias, tag). Test-only use of `yaml`, which is already a dependency; the client bundle must not import it.
  - `"writeTokens builds spans, not markup"`: on a jsdom `span`, `writeTokens(el, yamlLines(["a: '<b>'"])[0])` leaves `el.textContent === "a: '<b>'"`, two `span` children with classes `tok-key` and `tok-string`, and no `b` element.
- [ ] **Step 2: Failing contrast test** `tests/unit/code-contrast.test.ts`: read `--code-*` from `learn.css`, `--machine-surface` and `--machine-text` from `tokens.css`, and from `CodePanel.astro`'s `<style>` (with `cssSources()`) the live tint (`li.is-hl` background) and the dimmed opacity (`.code:has(li.is-hl) li:not(.is-hl) .line` opacity). Assert for each `--code-*` token and `--machine-text`: contrast on the surface, on the tint composited over the surface, and the token composited at the dim opacity over the surface are each `>= 4.5`. Assert every `.tok-*` rule in `CodePanel.astro` sets only `color: var(--code-…)`.
- [ ] **Step 3: Failing browser tests** in `tests/e2e/code-highlight.spec.ts` (1440x900 and 390x844 touch):
  - `"the manifest is coloured"`: on `#step-1`, `[data-line="1"] .tok-key` is "apiVersion" and `.tok-string` "apps/v1"; `[data-line="30"] .tok-doc` is "---"; `[data-line="22"] .tok-dash` is "-"; `[data-line="6"] .tok-literal` is "3"; each `.tok-key` computed colour is `rgb(170, 201, 253)`.
  - `"the live lines, dimming and notes still work"`: on step 2 the live lines carry `is-hl`, a non-live line's `.line` opacity is 0.6, a live line with a comment shows its `.line-note`.
  - `"a rewritten line stays coloured"`: step through to the step whose image differs (`new-template`), wait for settle; `[data-line="23"] [data-text]` text is the step's image line and it has a `.tok-string`.
  - `"first paint colours the rewritten line"`: route-abort the lesson module chunk (`**/*lesson*.js` as `resume.spec.ts` does for the module, or block `_astro/*.js`), open `#step-3`; `[data-line="23"]` shows the step's text with a `.tok-string`; the code box is scrolled as `codeScrollTop` puts it (the live line inside the box).
  - `"without JavaScript the colours are in the markup"`: `javaScriptEnabled: false`; `.tok-key` count > 0.
- [ ] **Step 4: Run** `pnpm vitest run tests/unit/yaml.test.ts tests/unit/code-contrast.test.ts` and `KS_E2E_PORT=4402 pnpm playwright test tests/e2e/code-highlight.spec.ts`. Expected: FAIL (no module, no tokens, no classes).
- [ ] **Step 5: Implement `src/client/yaml.ts`.** Per line: leading whitespace (null); `---`/`...` alone (trailing spaces or a comment allowed) is `doc`; one or more `- ` at the start are `dash` each (the space null); a key is the text up to a `:` followed by a space or the end, outside quotes and not starting with `#`, `&`, `*`, `!`, `[`, `{`, `|`, `>`, `'`, `"` (a quoted key is the quoted run before such a `:`); `: ` is null; in a value, `&name`, `*name`, `!tag`/`!!tag` are `anchor`; `'…'` and `"…"` (with `\"` escapes) are `string`; a flow `[ … ]`/`{ … }` is split on `,` and `:` with brackets null; a plain scalar matching `^[-+]?(\d[\d_]*(\.\d*)?([eE][-+]?\d+)?|0x[0-9a-fA-F]+|0o[0-7]+|\.(inf|Inf|INF)|\.(nan|NaN|NAN))$` or `^(true|True|TRUE|false|False|FALSE|null|Null|NULL|~)$` is `literal`, any other plain scalar `string`; `|` or `>` (with `+`/`-`/digit) as the whole value is null and opens a block scalar for the lines indented deeper than the key; `#` at the start or after whitespace, outside quotes, starts a `comment` to the end. Keep the file under 120 lines; no dependency.
- [ ] **Step 6: Markup and first paint.**
  - `CodePanel.astro`: take a `language: string` prop (the page passes `def.code.language`), render each `[data-text]` from `tokensFor(language, lines)` as Astro `<span class={`tok-${t.tok}`}>` elements and text; add the `.tok-*` colour rules; remove the redundant `@media (min-width: 900px) { .code-head { padding-block: var(--sp-8) } }` (it equals the base rule; a logged Task 2/3 minor).
  - `learn.css`: the seven `--code-*` tokens in a "Code panel syntax" group with a one-line why (dark panel in both themes; values held to 4.5:1 dimmed by `code-contrast.test.ts`).
  - `FirstPaint.astro`: the chrome JSON carries `codeTokens: [text, tok | ""][][]` for the base lines and, per step, `code: { [line]: [text, tok | ""][] }` built with `tokensFor` at build time. The inline script compares the joined text with `[data-text].textContent`; when they differ it rebuilds the spans with `document.createElement("span")` (ES5, no `innerHTML`). The scroll code is unchanged.
  - `cards/code.ts` `paint(state)`: compute the wanted lines; if any line's text differs, run `tokensFor(def.code.language, wanted)` once and `writeTokens` only the changed lines.
- [ ] **Step 7: Run** the three test files, `tests/e2e/lesson.spec.ts`, `tests/e2e/lesson-a11y.spec.ts` (axe colour contrast in both themes), `tests/e2e/census.spec.ts`, `tests/unit/inline-scripts.test.ts`, then `KS_E2E_PORT=4402 pnpm check`. Expected: PASS.
- [ ] **Step 8: Amend the specs** (dated 2026-11-27): the code panel colours YAML by token (the table's roles), each colour at least 4.5:1 dimmed.
- [ ] **Step 9: Commit** `feat(code): YAML colours in the code panel, from our own build-time tokenizer`.

### Task 3: First-paint chrome for Back; lesson spec hygiene

**Files:**
- Modify: `src/styles/lesson.css` (the first-paint guard block near 241-254 and 929-935), `tests/e2e/resume.spec.ts`, `tests/e2e/layout.spec.ts` (the 932x430 heading check), `tests/e2e/lesson.spec.ts` (comments only, named below), `tests/e2e/loading.spec.ts`

**Interfaces:** none new.

Items: parked 197 (Back may look enabled for a frame in Safari and Firefox before `FirstPaint` runs); Task 4 keep "932x430 heading check uses intersects"; busy keep "'kept whole' reason overstated, no evidence for '<4s'"; Task 7 keep "loading.spec listener attached after goto plus a fixed 800ms wait".

- [ ] **Step 1: Failing test** in `resume.spec.ts`: extend `probeFirstPaint` so every sampled frame in the window (list parsed, no `data-chrome`) also records each `button[data-go="back"]`'s computed `visibility`; in the "hint removed (as Safari and Firefox)" case resumed at step 3, expect every Back `hidden` in every frame of the window. Add the negative control (guard overridden by `addStyleTag`) where Back is `visible`.
- [ ] **Step 2: Run** `KS_E2E_PORT=4403 pnpm playwright test tests/e2e/resume.spec.ts`. Expected: FAIL (Back visible).
- [ ] **Step 3: Implement** in `lesson.css`, next to the Next-label guard: `.ks-js [data-lesson]:not([data-chrome]) button[data-go="back"] { visibility: hidden; }` (keeps its box; `FirstPaint` sets `data-chrome` right after it writes `aria-disabled`; the controller's first render writes it too).
- [ ] **Step 4: Tighten the three tests**:
  - `layout.spec.ts` 932x430 landscape: the active step's `h2` is fully inside the viewport (top `>= 0`, bottom `<= innerHeight`), not merely intersecting. If it fails, the layout is wrong: report, do not loosen.
  - `loading.spec.ts`: attach the `request` listener (or `page.waitForRequest`) before `page.goto`, and replace the fixed 800ms wait with `waitForRequest(..., { timeout: 5000 })` for the prefetch it expects, plus a negative check bounded by the same event (no prefetch request for any other lesson by the time the expected one arrives).
  - `lesson.spec.ts`: the comment on the live-lines walk says it polls a transition, not an interruption; drop the "<4s" claim from the kept-whole walks' comments (no measurement backs it).
- [ ] **Step 5: Run** the three specs and `KS_E2E_PORT=4403 pnpm check`. Expected: PASS.
- [ ] **Step 6: Commit** `fix(lesson): Back waits for the first paint's chrome; tighter landscape and prefetch tests`.

### Task 4: The scene runner's motion leftovers

**Files:**
- Modify: `src/engine/scene.ts`, `src/engine/motion.ts`, `src/engine/tween.ts`, `src/engine/plan.ts`
- Test: `tests/unit/scene.test.ts`, `tests/unit/motion.test.ts`, `tests/unit/tween.test.ts`, `tests/unit/plan.test.ts`

**Interfaces:**
- Produces in `tween.ts`: `Segment` gains `named?: readonly (keyof Props)[]` and `restEase?: Ease` (additive, optional): props in `named` follow `ease`, the others `restEase ?? ease`. No other signature changes.
- Produces in `scene.ts`: `fx.loop.destroy()` is a no-op that reports (dev) instead of destroying the scene's loop; `SceneEffects` type unchanged.
- Dev reports use `report()` from `scene.ts`, gated on `import.meta.env.DEV` (true under Vitest, false in the production bundle).

Items: Task 8 M1 (a step can settle while interrupt rest tweens run), M6 (empty pivot at the first phase stays `[0,0]`), 172a (every actor enters `r.easing` on every play), 172b (unnamed props follow the leg's overshoot curve), 172c (a kept 0ms entrance leg does not snap unnamed x/y while invisible), 172f (dev report when a preset's final value differs from resting), parked 196 (`fx.loop` exposes `destroy`), 186 (planDiff's silent fallback).

- [ ] **Step 1: Failing tests** (injected clock, as the existing scene and motion tests do):
  - `scene.test.ts` `"a play that ends before the interrupt's rest tweens settles after them"`: interrupt a play mid-step, then show a step whose timeline ends at 60ms (under `REST_MS` 180); the show promise resolves no earlier than 180ms after the interrupt and the actors are at rest when it does.
  - `scene.test.ts` `"an actor already at rest when a play starts is not held easing"`: an actor with no phase whose resting values change mid-step (render moves it) and that was at rest when the play began snaps to the new rest (no tween running on it after the phase's paint).
  - `motion.test.ts` `"after an interrupt, props a phase does not name never overshoot"`: leave an actor at `x = rest.x + 0.5`, play `stamp` (overshoot ease on `s`); sample `x` every frame: it moves monotonically from now to rest.
  - `motion.test.ts` `"an entrance that keeps its 0ms leg snaps unnamed props while invisible"`: an actor at `o = 0` and `x = rest.x + 1` plays `enter`; after the 0ms leg, `x === rest.x` while `o` is still 0.
  - `motion.test.ts` `"dev: a phase ending away from its resting value is reported"`: a `move` phase whose `to` differs from where render placed the actor calls the reporter once with a message naming actor, action and prop.
  - `scene.test.ts` `"dev: an actor with an empty box reports its pivot"`: a stubbed `getBBox` returning a zero box makes the first phase report once; the pivot stays `[0,0]`.
  - `scene.test.ts` `"effects cannot destroy the scene's loop"`: an effects hook calling `fx.loop.destroy()` reports, and a later played step still animates its actors.
  - `plan.test.ts` `"dev: planDiff reports when no action folds onto the target"`: a scene whose `reduce` never reaches the target view for some actor reports once, naming the actor.
- [ ] **Step 2: Run** `pnpm vitest run tests/unit/scene.test.ts tests/unit/motion.test.ts tests/unit/tween.test.ts tests/unit/plan.test.ts`. Expected: the new tests FAIL.
- [ ] **Step 3: Implement.**
  - `scene.ts` `play()`: keep the promises of the initial `rest(el, REST_MS, reduced)` calls; the chain's last `.then` awaits `Promise.all(rests)` and re-checks `live()` before `run = null; paint(to); settleIdle(r); emit(null, to); resolve()`. Enter an actor in `r.easing` only when its rest started a tween (its loop props differ from `restingOf(el)` at that moment; `same()` in motion.ts semantics, 0.01 tolerance as the loop rounds). Fix the `settleIdle` and `easing` comments.
  - `scene.ts` `effectsLoop`: `destroy()` reports `new Error("effects may not destroy the scene's loop")` in dev and does nothing.
  - `scene.ts` `measureLate`: when `pivotOf` returns null for a node whose `getBBox` exists, report once per node in dev.
  - `motion.ts` `settleOn`: set `named` (the preset's named props) and `restEase: EASE.inOut` on every leg; when the first leg is 0ms and `now.o <= UNSEEN`, that leg sets every unnamed prop to its resting value. In `play`, after the run resolves, in dev, compare each named prop of the last leg (shift applied) with `restingOf(el)` and report a difference over 0.01.
  - `tween.ts`: interpolate `named` props with `ease`, the others with `restEase ?? ease`.
  - `plan.ts` `planDiff`: when no candidate action folds an actor onto its target view, report once in dev (the fallback stays).
- [ ] **Step 4: Run** the unit files, `tests/unit/lesson-contract.test.ts`, `tests/unit/lesson-4-4.test.ts`, then `KS_E2E_PORT=4404 pnpm check` (interrupt, camera and frame-cost specs must pass unchanged). Expected: PASS.
- [ ] **Step 5: Commit** `fix(engine): steps settle after their rest tweens; unnamed props ease to rest; dev reports for silent mismatches`.

### Task 5: Scene kinds by role, new kinds, Pod states and link styles

**Files:**
- Modify: `src/engine/shapes.ts`, `src/engine/builders.ts`, `src/styles/scene.css`, `src/lessons/04-workloads/4-4-replicasets-deployments/scene.ts` (kind names only), `README.md` ("Add a lesson" builders list and "Add a box kind or an icon"), `docs/visual-vocabulary.md` (Form, Objects, State markers)
- Test: `tests/unit/scene-contrast.test.ts`, `tests/unit/builders.test.ts`, `tests/unit/shapes.test.ts`, `tests/unit/iso.test.ts`, `tests/unit/static-scene.test.ts`, `tests/unit/labels.test.ts` (kind names only)

**Interfaces:**
- Produces in `shapes.ts`: `BOX_KINDS = ["controller", "set", "pod", "pod-alt", "network", "node", "storage", "config", "ghost"] as const` (a kind names a role, the icon names the resource). Renames: `deploy` → `controller`, `rs` → `set`, `pod-new` → `pod`, `pod-old` → `pod-alt`, `svc` → `network`; tokens `--face-<old>-*` → `--face-<new>-*` (muted too). Marker tokens `--svc`, `--svc-fill`, `.svc-mark` and actor ids stay as they are.
- Produces in `builders.ts`:
  - `export type PodStatus = "absent" | "pending" | "starting" | "ready" | "terminating" | "succeeded" | "failed";` `POD_OPACITY` gives 1 to the three new states.
  - `podStatus(el, state)` also toggles `.is-done` (succeeded) and `.is-failed` (failed).
  - `pod()` draws a second strike line `line.strike-back` (from `(0.12, 0.12)` to `(w - 0.12, h - 0.12)` in face units).
  - `export const LINK_STYLES = ["owner", "selector", "mount"] as const; export type LinkStyle = (typeof LINK_STYLES)[number];`
  - `export function link(parent: SVGGElement, from: Pt3, to: Pt3, o?: { style?: LinkStyle; via?: Pt3; cls?: string }): SVGGElement` (path class `<style>-link`); `ownerLink(parent, from, to, o)` stays and calls `link` with `style: "owner"`.
  - `spot()` inserts its plate after the last `.spot` already under the floor (a second spot paints over the first, not under it).
- Produces in `shapes.ts`: `drawLink(g, a, b, c, style: LinkStyle = "owner")`.

Values (`scene.css`; computed: ink `#101728` light, `#d3dae6` dark; shade peak 10%/20% black on sides, sheen peak 22%/6% white on tops; every face at least 3:1 flat and under its peak; every top lighter than its left):

| Kind | top-l | left-l | right-l | top-d | left-d | right-d |
|---|---|---|---|---|---|---|
| `node` (a machine: a wide low plate Pods stand on) | `#e4e8ec` | `#bec6d0` | `#9aa7b6` | `#4d5b6a` | `#424e5c` | `#333d47` |
| `storage` (PersistentVolume, claim, StorageClass) | `#dbf2f5` | `#a8e0e6` | `#79ced8` | `#277d86` | `#24727b` | `#1c585f` |
| `config` (ConfigMap, Secret) | `#def2e8` | `#aee0c7` | `#81cfa8` | `#308058` | `#2b734f` | `#22593d` |

DaemonSet, StatefulSet, Job and CronJob draw as `controller` (the Deployment's amber) and Ingress as `network` (the Service's orange); the icon tells them apart. Contrast of the worst new face: `--face-storage-top-d` 3.43 flat, 3.07 under the sheen.

Pod states (state never hue alone; the light's edge reads: light theme fill vs ink at least 3:1, dark theme fill vs each base Pod left face at least 3:1):

| State | Light fill | Ring | Faces | Marks |
|---|---|---|---|---|
| `pending` | `var(--scene-ground)` (hollow) | dashed `3 3` | base | none |
| `starting` (unchanged) | `--status-starting` | dashed `3 3` | base | none |
| `ready` | `--status-ready`; `--status-ready-d` `#57d183` → `#5cd387` (3.04:1 on `--face-pod-left-d`, was 2.96) | solid | base | none |
| `terminating` (unchanged) | ground | dotted `1 3` | muted | strike |
| `succeeded` | `var(--ink)` (a solid dot) | solid | muted | none |
| `failed` | `--status-failed`: `#c42b1c` light (3.16:1 vs ink), `#ffa599` dark (3.03 / 3.30 on the Pod left faces) | solid | base | strike and `.strike-back` (an X) |

Link styles: `.owner-link` unchanged (ink, `--stroke-mark`, dotted `1 7`); `.selector-link` (ink, `--stroke-label`, dashed `6 3`, butt caps); `.mount-link` (ink, `--stroke-mark`, solid, round caps and joins).

- [ ] **Step 1: Capture "before"** screenshots of 4.4 (1440x900 and 390x844, steps 1/3/6/8, light and dark, reduced motion, settled) from a throwaway build of the base, for the pixel diff in Step 7.
- [ ] **Step 2: Failing tests.**
  - `scene-contrast.test.ts`: the kind list comes from `BOX_KINDS`, so the rename and the three new kinds fail first; muted tokens are required for `pod` and `pod-alt`; new `"ink reaches 3:1 on the ground in both themes"` (`--ink-*` vs `--scene-ground-*`; this closes the "no face-vs-ground guard" item: the ink outline is each block's boundary); new `"every status light's edge reads"` (light: fill vs ink `>= 3`; dark: fill vs `--face-pod-left-d` and `--face-pod-alt-left-d` `>= 3`; `pending` and `terminating` are ground-filled and exempt; `succeeded` is ink); new `"each link style has its own dash"` (`owner` `1 7`, `selector` `6 3`, `mount` none).
  - `builders.test.ts`: `podStatus` for each of the seven states sets `data-state`, the lights' `data-status`, and `.is-terminating` / `.is-done` / `.is-failed` exactly for terminating / succeeded / failed; `pod()` draws `.strike-back`; `link(..., { style: "selector" })` draws one path `.selector-link`; `ownerLink` still draws `.owner-link`; a second `spot` on the same root is inserted after the first.
  - Rename every kind literal in the test files listed (no other change to them).
- [ ] **Step 3: Run** `pnpm vitest run tests/unit/scene-contrast.test.ts tests/unit/builders.test.ts`. Expected: FAIL.
- [ ] **Step 4: Implement** the rename (shapes, builders comments, scene.css tokens, the three fallback blocks, the face rules, 4.4's `kind:` values: `"deploy"` → `"controller"`, `"rs"` → `"set"`, `rs === "a" ? "pod-old" : "pod-new"` → `"pod-alt" : "pod"`, `"svc"` → `"network"`), the new kinds' tokens and rules, the status CSS (`.status-light[data-status=…]`, `.status-ring[data-status=…]`, `.is-done` muted faces for `pod` and `pod-alt`, `.is-failed .strike, .is-failed .strike-back { opacity: 1 }`), `--status-failed-{l,d}` with `light-dark()` and fallbacks, `--status-ready-d` `#5cd387`, the link builder and CSS, and the spot order.
- [ ] **Step 5: Docs.** `visual-vocabulary.md`: a kind is a role and the icon the resource (table of the nine kinds and which resources use each); the seven Pod states; the three link styles. README: the builders list (`link`, the new states) and "Add a box kind or an icon" (kinds are roles; add a kind only for a new role).
- [ ] **Step 6: Run** the unit suite, then `KS_E2E_PORT=4405 pnpm check`. Expected: PASS.
- [ ] **Step 7: Pixel diff** against Step 1: 0 changed pixels in the light theme; in the dark theme only the ready lights change (report counts and crops).
- [ ] **Step 8: Commit** `feat(scene): kinds named by role; node, storage and config kinds; pending, succeeded and failed Pods; selector and mount links`.

### Task 6: Twelve more Kubernetes icons, inlined per page

First set and why: the next lessons in chapter 04 (StatefulSets; DaemonSets and static Pods; Jobs and CronJobs) need `sts`, `pvc`, `pv`, `sc`, `ds`, `node`, `job`, `cronjob`; chapter 05 starts with ConfigMaps and Secrets (`cm`, `secret`); the reviews also name Ingress (`ing`) and Namespace (`ns`). The other 19 icons of the set wait for their lessons. Each page inlines only the icons its scene draws, so the set can grow without page weight.

Upstream: `kubernetes/community` at commit `a620d469b204a55912856084eae1f92a299b4852` (2026-11-18). Files are the unlabeled variants. Git blob SHA-1 of each file (the byte-identity check):

| id | upstream path | blob |
|---|---|---|
| pod | `icons/svg/resources/unlabeled/pod.svg` | `f88d2dbca1900966a423974e9c172a01d2914cb3` (vendored) |
| rs | `.../resources/unlabeled/rs.svg` | `facd3cacc55490683f93e02fcf5c23305e4705b2` (vendored) |
| deploy | `.../resources/unlabeled/deploy.svg` | `b11d2085f7c10d636bbafc241e7ef8a96c8d0894` (vendored) |
| svc | `.../resources/unlabeled/svc.svg` | `779b6140582739e26f4f05673cb086ed6046c590` (vendored) |
| node | `icons/svg/infrastructure_components/unlabeled/node.svg` | `c0f2b8e13d6004c3c518834b03083eb206b4ed4f` |
| ds | `.../resources/unlabeled/ds.svg` | `4602e630c8c061bc14c6944f792026693297284d` |
| sts | `.../resources/unlabeled/sts.svg` | `ab104f8d2b91e33a455411d1d5102ceb8b5bcb3c` |
| job | `.../resources/unlabeled/job.svg` | `d4b7f85c47f729c6b2f96ae7c1094ab9b324e68a` |
| cronjob | `.../resources/unlabeled/cronjob.svg` | `db19b0abf39dd6c0a3bc42609f96c462591722b4` |
| cm | `.../resources/unlabeled/cm.svg` | `85ac9b4767bb7ddcfc00434d513575f1503c0560` |
| secret | `.../resources/unlabeled/secret.svg` | `195727e1e184b7a5ab02dabca5da04fd65ecf1c3` |
| pvc | `.../resources/unlabeled/pvc.svg` | `bf7518eb53b6453e10e4922ad500c7127cef6088` |
| pv | `.../resources/unlabeled/pv.svg` | `dba1bd2d73dd65efcf83713ec5d1fe41efe9a999` |
| sc | `.../resources/unlabeled/sc.svg` | `012382062a14c19dfa6a2006b1fc2ce9fc349cdf` |
| ing | `.../resources/unlabeled/ing.svg` | `0dde2751422a87b4c286bf29d62b8cc7640d638d` |
| ns | `.../resources/unlabeled/ns.svg` | `231c21c9eb061b8e58335c1215d65084763b155e` |

**Files:**
- Create: `public/icons/k8s/{node,ds,sts,job,cronjob,cm,secret,pvc,pv,sc,ing,ns}.svg` (downloaded byte for byte, e.g. `gh api repos/kubernetes/community/contents/<path>?ref=<commit> --jq .content | base64 -d`), `tests/unit/icons.test.ts`
- Modify: `src/engine/icons.ts`, `src/engine/shapes.ts` (`ICON_IDS` only), `src/components/LessonStage.astro`, `THIRD_PARTY_NOTICES.md`, `README.md` (icon how-to), `docs/visual-vocabulary.md` (icons line), `tests/unit/builders.test.ts` and `tests/unit/shapes.test.ts` (their icon-id lists only)

**Interfaces:**
- Produces: `ICON_IDS = ["pod", "rs", "deploy", "svc", "node", "ds", "sts", "job", "cronjob", "cm", "secret", "pvc", "pv", "sc", "ing", "ns"] as const`.
- Produces in `icons.ts`: `iconSymbols(ids?: Iterable<IconId>): string` (only those ids, in `ICON_IDS` order; all when omitted) and `usedIcons(svgMarkup: string): IconId[]` (every `#k8s-<id>` the markup references).
- `LessonStage.astro` passes `usedIcons(<the static scene markup>)`.

- [ ] **Step 1: Failing tests** in `tests/unit/icons.test.ts`:
  - `"every vendored icon is the upstream file, byte for byte"`: for each id, the git blob SHA-1 of `public/icons/k8s/<id>.svg` (`sha1("blob " + byteLength + "\0" + bytes)`, `node:crypto` through the same variable-specifier import the other tests use) equals the table.
  - `"every icon id has a vendored file and a symbol"`: `iconSymbols()` has one `<symbol id="k8s-<id>">` per `ICON_IDS` entry; no `id=` attribute inside the artwork; the artwork paths equal the file's paths (the `d` attributes in order).
  - `"a page inlines only the icons it draws"`: `iconSymbols(["pod"])` has exactly one symbol; `usedIcons('<use href="#k8s-rs"/><use href="#k8s-pod"/>')` is `["pod", "rs"]`.
  - `"THIRD_PARTY_NOTICES lists every vendored icon"`: each id's resource name appears in the icons section.
  - `"lesson 4.4's page carries exactly its four icons"`: run `staticScene` for 4.4 (as `static-scene.test.ts` does) and check `usedIcons` of its markup is `["pod", "rs", "deploy", "svc"]`.
- [ ] **Step 2: Run** `pnpm vitest run tests/unit/icons.test.ts`. Expected: FAIL.
- [ ] **Step 3: Implement**: download the twelve files, extend `ICON_IDS` and the `ICONS` record, add `ids` to `iconSymbols` and write `usedIcons`, pass the used ids in `LessonStage.astro`.
- [ ] **Step 4: Notices.** `THIRD_PARTY_NOTICES.md` "Kubernetes community icons": the sixteen resources by name, the upstream commit, the two upstream folders, the licence (Apache-2.0, as today; confirm the repository's `LICENSE` is Apache-2.0 and say so), the changes made to the inlined copies (as today), and that only the icons a page draws are inlined. README "Add a box kind or an icon": download by commit, the blob test, `ICON_IDS`, per-page inlining.
- [ ] **Step 5: Run** the unit suite and `KS_E2E_PORT=4406 pnpm check` (perf.spec must still pass; 4.4's HTML should be the same size or smaller). Expected: PASS.
- [ ] **Step 6: Commit** `feat(scene): twelve more Kubernetes community icons, inlined only where a page draws them`.

### Task 7: Stage runtime: framing what moves, flush without reads, late fonts, teardown

**Files:**
- Modify: `src/engine/bounds.ts`, `src/engine/text.ts`, `src/client/lesson/stage/director.ts`, `src/client/lesson/stage/labels.ts`, `src/client/lesson/stage/geometry.ts`, `src/client/lesson/cards/captions.ts`, `src/client/lesson/cards/facts.ts`, `src/client/lesson/controller.ts`, `src/client/lesson/boot.ts`
- Create (only if a file would pass 250 lines): `src/client/lesson/stage/fonts.ts`
- Test: `tests/unit/bounds.test.ts`, `tests/unit/lesson-controller.test.ts`, `tests/e2e/frame-cost.spec.ts`, `tests/e2e/camera.spec.ts`, `tests/e2e/moved-sticker.spec.ts`, `tests/e2e/fixtures/moved-sticker.ts`; create `tests/unit/fonts-refit.test.ts`, `tests/unit/boot-fonts.test.ts`

Do not edit `tests/unit/labels.test.ts` (Task 5 owns it in this wave).

**Interfaces:**
- Produces in `bounds.ts`:
  - `export function motionBounds(actors: Map<string, SVGGElement>, phases: readonly Phase[], view: Record<string, ActorView>): Rect | null`: for each `move` (its `to`, every `path` point and the arc's peak), `hop` (the object lifted by its arc, 0.4 tile) and `shake` (the object widened by 0.08 tile on x), the actor's declared object rect moved there; null when no phase moves anything. Segments come from `PRESETS` (motion.ts, read only).
  - `contentOf(actors, view, o: { labelScale: number; fonts: StickerFonts; stampBoost?: number })`: a stamp's declared rect scaled by `stampBoost` about its left-centre (the CSS `transform-origin: left center` of `.stamp-body`).
  - `geometryOf` memoised per element, invalidated by any `declare()` (a module generation counter).
- Produces in `text.ts`: `export function clearTextWidths(): void`.
- Produces in `boot.ts`: `export function fontsSettled(root: HTMLElement, signal: AbortSignal, ready: Promise<unknown> | undefined, ms: number): Promise<boolean>` (false when the lesson fell back or the signal aborted during the wait).
- `CaptionsCard.size()` returns a size cached from a ResizeObserver on the list (`borderBoxSize`), reading no layout.

Items: parked 199 (Phase 2 M4, one forced layout per phase in markers mode), M14 and 178c (a move's path and arc, a hop, a shake and the stamp boost are not framed), 178b (refit and clear the text-width cache on late fonts), 178g (memoise `geometryOf`), parked 198 (`controller.destroy()` throws on a foreign signal before the cards end), parked 200 (`boot.ts`'s aborted check has no test), Task 5 keep (`pop()` restarts every CSS animation in the fact, not only `fact-pop`).

- [ ] **Step 1: Failing tests.**
  - `frame-cost.spec.ts` `"320x640 (markers mode): a phase flush does no layout reads"`: with the read probe installed, at 320x640 (`isMobile`, `hasTouch`) step 2 → 3 and 4 → 5; reads counted inside each phase flush's frame (mark it with a `performance.mark` from a `requestAnimationFrame` wrapper, or count reads between viewBox/attribute mutations of `[data-captions]`' `min-block-size`) are 0. Assert first that markers mode is on (`svg[data-small-labels]`).
  - `bounds.test.ts`: `motionBounds` for a `move` with `path` and `arc` covers every path point and the arc peak; for `hop`, the object raised by 0.4 tile; for `shake`, widened by 0.08 tile; null for a plan of `show`/`hide` only. `contentOf` with `stampBoost: 2` widens a stamp's rect to the right only. `geometryOf` returns the same object twice and a new one after a `declare()` inside the actor.
  - `moved-sticker.spec.ts` (and its fixture): play a `move` with an `arc` of 1.5 tiles; on every frame the actor's box stays inside the svg.
  - `camera.spec.ts` `"390x844: the boosted stamp stays inside the stage"`: on every step that shows the stamp, the `.stamp-face` bounding box lies inside the svg's.
  - `fonts-refit.test.ts`: with a fake `document.fonts` (an `EventTarget`), `createLabels` re-measures stickers after a `loadingdone` event: `clearTextWidths` is called and the camera is re-set to the same step's frame (spy on the camera's `set`).
  - `boot-fonts.test.ts`: `fontsSettled` resolves false when the signal aborts during the wait, false when the root has `data-fallback`, true otherwise, and true after `ms` when `ready` never resolves.
  - `lesson-controller.test.ts` `"destroy ends every card even when the signal is foreign"`: a ctx whose signal is not from `lessonSignal()`; `destroy()` throws, and every card's `destroy` was called first.
  - `lesson-controller.test.ts` or a facts test: `pop()` restarts only animations whose `animationName` is `fact-pop`.
- [ ] **Step 2: Run** the unit files and `KS_E2E_PORT=4407 pnpm playwright test tests/e2e/frame-cost.spec.ts tests/e2e/camera.spec.ts tests/e2e/moved-sticker.spec.ts`. Expected: FAIL.
- [ ] **Step 3: Implement.**
  - `captions.ts`: a ResizeObserver on the list (with `ctx.signal`, `untilEnd`) caches `{ width, height }` from `borderBoxSize`; `size()` returns it (null while hidden or before attach); `measureCaptions` keeps its reads (it runs on a resize timer, not per phase).
  - `director.ts` / `labels.ts`: framing a play uses `union(contentOf(from), contentOf(to), motionBounds(actors, timeline, view(to)))` (the timeline is `def.scene.plan(from, to)`, already computed by the scene; get it once per play). The stamp boost: compute the frame, the boost at that frame, then the frame again with `stampBoost` in `contentOf`; draw with the second frame's boost (two passes, no loop).
  - `labels.ts` (or `stage/fonts.ts`): on `document.fonts` `loadingdone` (with `ctx.signal`), `clearTextWidths()`, re-measure the stickers and re-set the camera on the current step's frame (as a resize does). Keep `director.ts` and `labels.ts` at or under 250 lines.
  - `controller.ts` `destroy()`: end every card in a `try`/`finally` before `endLesson(signal)`, so a throw still leaves no card running.
  - `boot.ts`: `init` awaits `fontsSettled(root, signal, document.fonts?.ready, FONT_WAIT_MS)` and returns when it is false.
  - `facts.ts` `pop()`: filter running animations by `animationName === "fact-pop"`.
- [ ] **Step 4: Run** the unit suite, the three specs, then `KS_E2E_PORT=4407 pnpm check`. If 4.4's frames change at any size, report before/after viewBox strings per step; a `camera.spec.ts` expectation that encodes "resting places only" is replaced behaviour and may be updated with the reason in the report.
- [ ] **Step 5: Commit** `fix(stage): frame what a step moves and the boosted stamp; flush without reads; refit on late fonts; teardown ends every card`.

---

# Wave 2

Starts when every Wave 1 task is merged and `pnpm check` is green on the merged head. Lane E runs Task 13 first.

### Task 13: Focus and reading order follow the visual order at every width

Controller ruling (2026-11-27): the divergence between visual and DOM order below 900px (WCAG 2.4.3 Focus Order, 1.3.2 Meaningful Sequence) is fixed this round.

Today the DOM is `head`, stage region (stage, captions), `tracker`, `bar`, rail (step card, code, facts, sources, practise, about), and below 900px `lesson.css` reorders it with `order` (lines 57-85) over `display: contents` regions: head 1, stage and bar 2, step card 3, tracker 4, captions 5, code 6, facts 7, sources and practise 8, about 9; in landscape, column 2 is head, step card (order 2), bar (order 3), tracker, captions... So keyboard and screen-reader order is head → tracker → Back/Next → step card while the eye reads head → step card → tracker (phone, tablet) or head → card → Back/Next → tracker (landscape).

Why the DOM must change, not only the CSS: at 1440x900 everything in the left column (head, stage, captions, tracker, bar) precedes the rail in the DOM, so below 900px each would have to render above the step card. For the tracker that breaks the binding first-screen budget (measured at `045f46e`: the tracker region is 60px tall, +16 gap; above the card, the card's top at 390x844 goes from 514 to 590, budget 520; at 360x740 the title plus four lines ends at 759, under the fixed bar's top at 687). Captions above the card in landscape markers mode (844x390) would push the active title (bottom 294 today) below the 390px window.

Approach: move the tracker and the captions into the rail, right after the step panel, so every layout reads in source order and `order` goes away.

- New DOM order in `src/pages/[chapter]/[lesson].astro`: `head`, stage region (stage only), `bar`, rail (step panel, **tracker**, **captions**, code, facts, FirstPaint, sources, practise, about). The tracker keeps its wrapper `div.lesson-tracker[data-region="tracker"]`; the captions keep `div.captions[data-captions]`. FirstPaint still follows everything it paints.
- 1440x900 (rail layout): the left column is head, stage, bar (grid rows `auto minmax(var(--stage-min), 1fr) auto`, areas `"head rail" "stage rail" "bar rail"`); the stage gains the tracker's 80px. The rail reads step card, tracker, captions (markers mode only), code, facts, sources, practise, about. The tracker row scrolls sideways in the rail as it does on phones. The code box keeps its fit (`fitCode` measures from its own top) and at least `CODE_MIN_LINES`. The stage region's caption clip (`overflow: clip` and its comment) goes: the region holds only the stage.
- Phone (under 640px, taller than 520): visual order unchanged (head, stage, step card, tracker, captions, code...). The bar stays `position: fixed` at the bottom; its source position (after the stage, before the card) puts Back/Next before the step they act on in focus order. First-screen budget unchanged.
- Tablet (640-899px): unchanged (stage and bar pinned, the bar before the card in both orders).
- Landscape (two columns): column 1 the stage; column 2 head, **bar**, step card, tracker, captions, code... The bar becomes `position: sticky; inset-block-start: 0` (pinned at the top of column 2, was sticky to the bottom), so Back/Next stay in view at every scroll. The step-change rule's pinned edge in landscape becomes the bar's bottom (`cardIntoView` already takes the bottom of any sticky element overlapping the card's column; no runtime change).
- Every `order:` on lesson regions in `lesson.css` is deleted (the one-column block and the landscape block); `.lesson-rail::after { order: 99 }` (a pseudo-element) stays. `grid-row: 1 / span 12` for the landscape stage stays (column 2 still has 10 items).

**Files:**
- Modify: `src/pages/[chapter]/[lesson].astro`, `src/styles/lesson.css`, `src/components/StepTracker.astro` (only if its styles assume the centre column), `src/client/lesson/boot.ts` (the contract comment's region list only), `tests/e2e/layout.spec.ts`, `tests/e2e/lesson.spec.ts`, `tests/e2e/camera.spec.ts` (only stage-size expectations that encode the old desktop rows; say which), `docs/superpowers/specs/2026-11-25-lesson-page-layout-design.md` (Desktop, the phone and tablet item list, landscape)
- Create: `tests/e2e/focus-order.spec.ts`

**Interfaces:** none new. The regions keep their `data-region` names; `[data-region="tracker"]` is now inside `[data-region="rail"]`.

- [ ] **Step 1: Failing test** `tests/e2e/focus-order.spec.ts`, lesson 4.4 on step 2 (Back enabled), at 390x844 (`isMobile`, `hasTouch`), 768x1024 (`hasTouch`), 932x430 (`isMobile`, `hasTouch`) and 1440x900. Helper `tabOrder(page)`: focus the document start, press Tab until focus leaves `[data-lesson]` after entering it (at most 80 presses), recording each focused element inside `[data-lesson]`: a unique selector, whether it or an ancestor is `position: fixed`, and its column (rail layout: 1 when its left is under the rail's left, else 2; landscape: 1 when its left is under the stage's right, else 2; otherwise 1). Then `scrollTo(0, 0)` and measure each element's page box (`getBoundingClientRect()` plus `scrollY`; sticky elements at their scrollY-0 place). Assertions:
  - `"focus follows the visual order"`: without the fixed elements, the sequence is sorted by (column, page top, left), tops within 2px counted as one row (then left to right).
  - `"fixed controls come before the step they act on"`: at 390x844 the bar's Back and Next are consecutive, after the last head control and before the first control inside `[data-steps]`.
  - `"every visible control is reached once"`: each visible, enabled, focusable element in `[data-lesson]` (`a[href]`, `button`, `summary`, `[tabindex="0"]`) appears exactly once, except the tracker's non-current items (roving tabindex -1) and hidden steps' links.
  - The same walk with `javaScriptEnabled: false` at 390x844: no tracker or bar, order sorted by page top.
  - `"the reading order is the visual order"`: the `[data-region]` elements plus `[data-steps]`, `[data-captions]`, `[data-code]`, `[data-facts]`, `.sources`, `details[data-about]`, in DOM order, equal the same list sorted by (column, page top), leaving out `position: fixed` and hidden ones.
- [ ] **Step 2: Run** `KS_E2E_PORT=4413 pnpm playwright test tests/e2e/focus-order.spec.ts`. Expected: FAIL at 390x844, 768x1024 and 932x430; 1440x900 passes today (column-wise already) and must keep passing.
- [ ] **Step 3: Move the regions** in `[lesson].astro`; update its regions comment (lines 106-110).
- [ ] **Step 4: Rewrite the layout CSS** in `lesson.css`: remove the `order` rules; the desktop's three rows and areas; the landscape bar sticky at the top (`inset-block-start: 0`, its border on the block-end side, same background and blur); remove the stage region's caption clip; captions and tracker in the rail with the rail's `gap`. Update the header comment's layout list.
- [ ] **Step 5: Update the tests that pin the replaced layout** (only these expectations; give the reason in each test's comment): `layout.spec.ts:203-212` (the desktop centre column is head, stage, bar; the tracker is in the rail under the step card); the landscape cases of "Next from inside a long step brings the new title just under the pinned edge" (the edge is the bar's bottom, not the window's top); the landscape "diagram, step and controls together" (Back/Next inside the viewport at scrollY 0 and after `scrollBy(0, 200)`, expected to hold as before); any `lesson.spec.ts` or `camera.spec.ts` expectation reading the tracker's place in the centre column or the old desktop stage height. Every other test passes unchanged, notably the 390x844 and 360x740 first-screen budget, the tablet half-window stack, Review Focus 3 laptop windows, the code box in the first screen and the rail wheel.
- [ ] **Step 6: Run** the focus-order spec, `layout.spec.ts`, `lesson.spec.ts`, `camera.spec.ts`, `lesson-a11y.spec.ts` (axe clean in both themes), `census.spec.ts`, `perf.spec.ts`, `step-card.spec.ts`, then `KS_E2E_PORT=4413 pnpm check`. Expected: PASS. Before/after screenshots of 4.4 at 1440x900, 768x1024, 390x844 and 932x430, steps 1 and 6, for the owner (the desktop tracker moves to the rail; the landscape bar to the top of its column; nothing else should move).
- [ ] **Step 7: Amend the layout spec** (dated 2026-11-27): source order is reading order at every width; the desktop tracker sits in the rail under the step card; the landscape bar is pinned at the top of column 2; no `order` reorders lesson regions.
- [ ] **Step 8: Commit** `fix(lesson): focus and reading order follow the page at every width; the tracker joins the rail`.

### Task 8: Style guard and token leftovers

**Files:**
- Modify: `tests/unit/css-tokens.test.ts`, `tests/unit/helpers/css-source.ts`, `src/styles/learn.css`, `src/styles/lesson.css`, `src/styles/global.css`, `src/styles/scene.css` (custom properties only), the `<style>` blocks of `src/components/{MaturityBadge,Sources,Toast,CodePanel,CourseNav,LessonList,ChapterList,FactsStrip,LessonBadges,PractiseCard,Checkpoint}.astro`, `src/pages/{index,practice}.astro`, `src/pages/[chapter]/index.astro`
- Create: `tests/unit/svg-attrs.test.ts`

Do not edit `ProjectBar.astro` or `ThemeControl.astro` (Tasks 9 and 10 own them); README lines go to Task 12 (list them in the report).

Items: Task 1 keeps (LENGTH/TIME lookbehind over-flags hyphen-joined identifiers; calc-of-tokens comments in Sources and Toast); Task 3 keeps (`.credit a` inline-flex duplicated; MaturityBadge and the verified pill's 1.75rem in ALLOW); Task 14 keeps (custom properties holding border, shadow or stroke values; `thin`/`medium`/`thick`, `border-image-width`, `drop-shadow()` not caught; inline SVG `stroke-width` attributes outside the guard); Phase 1 M5 exemptions (lengths in `grid-template-columns`, `flex` bases, `translate`, `mask-image` stops, `overflow-clip-margin`).

**Interfaces:**
- Produces in `learn.css`: `--pill-h: 1.75rem` (the 28px badge and verified pill; rem so it grows with text, as today), `--icon-l: 24px` (the bar's mark, used by Task 9), and layout-length tokens for every raw grid column or flex basis the guard finds (named by use, e.g. `--code-ln-w: 2.5rem`, `--sidebar-w`, each with a one-line why).

- [ ] **Step 1: Failing guard rules** in `css-tokens.test.ts`:
  - The LENGTH and TIME patterns no longer match inside identifiers: `var(--x-1px)` and `--dur-2s`-style names are not flagged (add both as parser tests), while `1px`, `-2px`, `.5rem` still are.
  - `"border keywords and shadow filters are tokens too"`: `thin`, `medium`, `thick` in `border*`/`outline*` widths, any `border-image-width` length, and `drop-shadow(` with a raw length fail outside the token files.
  - `"custom properties in scene.css hold no raw border, shadow or stroke length"`.
  - `"layout lengths are tokens"`: raw px/rem in `grid-template-columns`, `grid-template-rows`, `flex`/`flex-basis`, `translate`, `mask-image`/`-webkit-mask-image` stops and `overflow-clip-margin` fail outside the token files unless in `ALLOW` with a reason.
  - `"the badge and verified pill use --pill-h"`: no ALLOW entry for `1.75rem`.
- [ ] **Step 2: Failing scan** `tests/unit/svg-attrs.test.ts`: in every `src/**/*.{ts,astro}`, a `stroke-width` attribute (markup `stroke-width="…"` or a `"stroke-width"` key) is either a `var(--stroke-…)` token or the brand mark in `ProjectBar.astro` (allowed, with its reason: a byte copy of kubestronaut-sim's mark).
- [ ] **Step 3: Run** `pnpm vitest run tests/unit/css-tokens.test.ts tests/unit/svg-attrs.test.ts`. Expected: FAIL, listing each value.
- [ ] **Step 4: Implement**: fix the regexes in `css-source.ts`/`css-tokens.test.ts`; move each flagged length to a token (or ALLOW with a reason when it is geometry tied to a computed size, such as the tracker's 30px `mask-image` stop equal to `TRACKER_EDGE`); put the pills on `--pill-h`; delete the duplicated `.credit a` rule; add one-line comments to the calc-of-tokens expressions in `Sources.astro` and `Toast.astro`.
- [ ] **Step 5: Run** `KS_E2E_PORT=4408 pnpm check`. Expected: PASS with 0 changed pixels on home, chapter 04, practice and 4.4 at 1440 and 390 (screenshot diff against the wave-1 head; report any change).
- [ ] **Step 6: Commit** `test(styles): the guard covers layout lengths, border keywords, shadow filters and SVG stroke attributes`.

### Task 9: Layout queries, census and the bar

**Files:**
- Modify: `src/client/layout-queries.ts`, `src/styles/lesson.css`, `src/styles/global.css`, `src/components/ProjectBar.astro`, `src/components/CourseNav.astro` (its 520px query only), `tests/unit/layout-queries.test.ts`, `tests/e2e/census.spec.ts`, `tests/e2e/helpers/census.ts`, `tests/e2e/project-bar.spec.ts`, `docs/superpowers/specs/2026-11-25-lesson-page-layout-design.md`

Items: Task 4 keeps (the 0.02px band between `max-height: 520px` and `min-height: 520.02px`; the layout spec's long lines); Task 13 keeps (the mark's 24px only in SVG attributes; focus rings cut by the viewport edge at touch landscape `scrollY` 0); Task 3 keeps (sidebar density claim "about 20% more in view" with 5 of 10 rows wrapping at 1440; the link-fragment count asserted on one page only).

**Interfaces:**
- Produces in `layout-queries.ts`: the complements of `max-height: 520px` written as `(height > 520px)` (range syntax, the shipped baseline already), in `RAIL_LAYOUT`, `TABLET_LAYOUT`, `PHONE_LAYOUT`; the pin test's "no gap" check loses its 0.02px exception.

- [ ] **Step 1: Failing tests.**
  - `layout-queries.test.ts`: the evaluator over widths x heights (add heights 520.01 and 520.5) finds exactly one lesson layout for every size; no query uses `520.02`.
  - `project-bar.spec.ts` `"932x430 touch landscape: every bar control's focus ring is inside the viewport at scrollY 0"` (ring = outline width + offset around the control's box).
  - `census.spec.ts`: the link-fragment test asserts its counted link total per page (lesson, home, chapter, practice), not only on the lesson; and `"the bar's mark is --icon-l"` (24px rendered).
- [ ] **Step 2: Run** `pnpm vitest run tests/unit/layout-queries.test.ts` and `KS_E2E_PORT=4409 pnpm playwright test tests/e2e/project-bar.spec.ts tests/e2e/census.spec.ts`. Expected: FAIL.
- [ ] **Step 3: Implement**: replace every `(min-height: 520.02px)` with `(height > 520px)` in the module and the stylesheet copies (lesson.css, global.css, ProjectBar.astro, CourseNav.astro as applicable); bar controls in the landscape layout take `outline-offset: var(--focus-offset-inset)` (or `padding-block` from the scale on `.bar-inner`, whichever keeps the 48px bar); the mark's size from `--icon-l` in CSS (attributes stay as a fallback).
- [ ] **Step 4: Measure and amend the spec**: at 1440x900 count the sidebar rows in view with chapter 04 open and how many wrap; replace "about 20% more of the course in view" with the measured numbers; reflow the layout spec's long lines to the 120-column width the other specs use. Add a dated line for the range-syntax complement.
- [ ] **Step 5: Run** `KS_E2E_PORT=4409 pnpm check`. Expected: PASS.
- [ ] **Step 6: Commit** `fix(layout): one boundary at 520px, bar focus rings inside the window, census counts every page`.

### Task 10: Engine helpers: one number formatter, framing module name, a neutral store path

**Files:**
- Create: `src/engine/num.ts`, `src/lib/store.ts` (moved), `tests/unit/num.test.ts`
- Modify: `src/engine/{iso,shapes,builders,camera,static,tween}.ts`, rename `src/client/lesson/stage/labels.ts` → `src/client/lesson/stage/framing.ts` and `tests/unit/labels.test.ts` → `tests/unit/framing.test.ts`, `src/client/lesson/stage/director.ts` (import), `tests/e2e/fixtures/moved-sticker.ts` and `tests/e2e/moved-sticker.spec.ts` (import and comment), delete `src/client/store.ts`, update importers `src/theme/theme.ts`, `src/components/ThemeControl.astro`, `src/client/progress.ts`, `src/client/lesson/controller.ts`, `tests/unit/store.test.ts`, `tests/unit/inline-scripts.test.ts`, `tests/unit/lesson-controller.test.ts`

Comments in `scene.css` and `StepPanel.astro` that name the old paths go to Task 12 (list them).

Items: Task 6 keep (duplicated two-decimal formatter and ring writer in shapes, iso, builders, camera, static, tween); 160g (`labels.ts` does the framing); 167f (`theme.ts` imports `../client/store`).

**Interfaces:**
- Produces in `src/engine/num.ts`: `export const r2 = (n: number): number` (round to 0.01, `-0` as 0) and `export const num2 = (n: number): string` (its string), `export function ringPath(pts: readonly Pt[]): string` (closed polyline, two decimals). Every engine file uses these; tween's attribute writer keeps its sign handling inside `num2`.
- `framing.ts` exports exactly what `labels.ts` did (`createLabels` keeps its name, so the API does not churn; the file name says what it does).
- `src/lib/store.ts` exports exactly what `src/client/store.ts` did.

- [ ] **Step 1: Failing test** `tests/unit/num.test.ts`: `r2(1.005)`, `r2(-0.001) === 0`, `num2(-0.004) === "0"`, `ringPath([[0,0],[1.234,2]]) === "M0 0L1.23 2Z"`; and a source scan: no `Math.round(n * 100) / 100` outside `num.ts` in `src/engine/`.
- [ ] **Step 2: Run** `pnpm vitest run tests/unit/num.test.ts`. Expected: FAIL.
- [ ] **Step 3: Implement** the helper and its uses; rename the framing file and the store path with `git mv`; update imports.
- [ ] **Step 4: Run** `KS_E2E_PORT=4410 pnpm check`. The static build's HTML for 4.4 must be byte-identical before and after (diff `dist/04-workloads/4-4-replicasets-deployments/index.html`).
- [ ] **Step 5: Commit** `refactor(engine): one number formatter; the stage's framing module and the store get names that say what they are`.

### Task 11: One build per e2e run; the capture script

**Files:**
- Create: `scripts/e2e.mjs`, `scripts/capture-4-4-frames.mjs`
- Modify: `package.json` (`e2e` script), `playwright.config.ts`, `README.md` ("Run it" and the e2e paragraph), `tests/unit/bounds.test.ts` header comment only (point at the script)

Items: parked 140 (`pnpm e2e` builds twice and passes CLI args only to the second run); 178a (commit the fixture capture script).

**Interfaces:**
- `scripts/e2e.mjs`: runs `pnpm build` once, then `playwright test --project=chromium <args>` and, if it passes, `playwright test --project=quiet <args>`, both with `KS_E2E_PREBUILT=1`; exits with the first failure's code.
- `playwright.config.ts`: `webServer.command` is `pnpm preview --port <port> --ignore-lock` when `KS_E2E_PREBUILT` is set, else `pnpm build && pnpm preview ...` as today (so `pnpm playwright test <file>` still builds).
- `package.json`: `"e2e": "node scripts/e2e.mjs"`.

- [ ] **Step 1: Verify the problem**: run `pnpm e2e -- tests/e2e/home.spec.ts` and count builds in the output (expected: two; the chromium run ignores the file argument).
- [ ] **Step 2: Implement** the script and config; `node scripts/e2e.mjs tests/e2e/home.spec.ts` builds once and runs only that file in both projects (quiet finds no test there and must not fail the run: pass `--pass-with-no-tests`).
- [ ] **Step 3: The capture script.** The controller supplies the kept copy (`keep/capture-4-4.mjs` from the round record). Commit it as `scripts/capture-4-4-frames.mjs` unchanged in logic, with a header: it captured `tests/unit/fixtures` (name the fixture files `bounds.test.ts` reads) from a build of commit `8b1cf8e` (the last build with the scene's measuring copy, `.scene-measure`, which Task 9 of the last round removed), so it cannot run against later builds; usage with a port and output paths as arguments; no local paths.
- [ ] **Step 4: Run** `KS_E2E_PORT=4411 pnpm check` and report the e2e time before and after.
- [ ] **Step 5: Commit** `chore(test): one build per e2e run, arguments to both projects; keep the 4.4 frame capture script`.

---

# Wave 3

### Task 12: Docs sweep and the final gate

**Files:**
- Modify: `README.md`, `docs/visual-vocabulary.md`, `docs/superpowers/plans/2026-11-26-motion-and-polish.md` (one superseded note), `docs/superpowers/specs/2026-11-26-foundation-grade-design.md`, `src/styles/scene.css` and `src/components/StepPanel.astro` (comments only), any other comment that names `stage/labels.ts` or `client/store.ts`

- [ ] **Step 1:** Write the README lines Tasks 4, 7, 8 and 9 listed: the camera frames a play's moves, hops, shakes and the boosted stamp (replace the "resting places only" sentence); the effects loop cannot be destroyed by effects; dev reports; the guard's new rules and the shrunken "Not checked" list; `--pill-h`, `--icon-l`; the 520px boundary in range syntax.
- [ ] **Step 2:** `visual-vocabulary.md` "Motion": a step settles after its rest tweens; unnamed props ease (in-out) to rest; the camera frames a move's path. Add the superseded note to `motion-and-polish.md:21` ("compositor only": superseded by the tween loop, see `visual-vocabulary.md` "Motion").
- [ ] **Step 3:** Repoint comments that name `stage/labels.ts` or `client/store.ts`; `grep -rn "stage/labels\|client/store" src tests docs README.md` returns nothing.
- [ ] **Step 4:** Spec: one dated line per behaviour this round changed that no task amended yet (check Tasks 1, 2, 5, 7, 9 and 13 did theirs).
- [ ] **Step 5:** `KS_E2E_PORT=4412 pnpm check` on the merged head, on a quiet machine. Record the totals.
- [ ] **Step 6: Commit** `docs: bring README, visual vocabulary and specs in line with the leftovers round`.

---

## Parallel lanes

| Wave | Lane | Tasks, in order | Owns (exclusive while the lane runs) | e2e |
|---|---|---|---|---|
| 1 | A: lesson page | 1 → 2 → 3 | `lesson.css`, `learn.css`, `cards/steps.ts`, `cards/code.ts`, `src/client/steps.ts`, `src/client/yaml.ts`, `CodePanel.astro`, `FirstPaint.astro`, `[lesson].astro`, `lesson.spec.ts`, `layout.spec.ts`, `resume.spec.ts`, `loading.spec.ts`, `step-card.spec.ts`, `code-highlight.spec.ts`, unit tests it creates, both specs | heavy (slot 1) |
| 1 | B: motion | 4 | `scene.ts`, `motion.ts`, `tween.ts`, `plan.ts`, their four unit tests | final gate only |
| 1 | C: vocabulary | 5 → 6 | `shapes.ts`, `builders.ts`, `icons.ts`, `scene.css`, 4.4 `scene.ts`, `LessonStage.astro`, `public/icons/k8s/`, `THIRD_PARTY_NOTICES.md`, `README.md`, `visual-vocabulary.md`, `scene-contrast`/`builders`/`shapes`/`iso`/`static-scene`/`labels`/`icons` unit tests | final gates only |
| 1 | D: stage runtime | 7 | `bounds.ts`, `text.ts`, `stage/director.ts`, `stage/labels.ts`, `stage/geometry.ts`, `stage/fonts.ts`, `cards/captions.ts`, `cards/facts.ts`, `controller.ts`, `boot.ts`, `bounds`/`lesson-controller`/`fonts-refit`/`boot-fonts` unit tests, `frame-cost.spec.ts`, `camera.spec.ts`, `moved-sticker.spec.ts` and fixture | heavy (slot 2) |
| 2 | E: page order and styles | 13 → 8 → 9 | Task 13: `[lesson].astro`, `StepTracker.astro`, `boot.ts` (comment), `layout.spec.ts`, `lesson.spec.ts`, `camera.spec.ts`, `focus-order.spec.ts`; then `css-tokens.test.ts`, `css-source.ts`, `svg-attrs.test.ts`, `learn.css`, `lesson.css`, `global.css`, `scene.css`, component and page `<style>` blocks (not ProjectBar, ThemeControl), `ProjectBar.astro` and `CourseNav.astro` (Task 9), `layout-queries.ts`/test, `census.spec.ts` and helper, `project-bar.spec.ts`, layout spec | slot 1 |
| 2 | F: engine and infra | 10 → 11 | `src/engine/{num,iso,shapes,builders,camera,static,tween}.ts`, `stage/framing.ts` (renamed), `director.ts`, `src/lib/store.ts` and its importers (`theme.ts`, `ThemeControl.astro`, `progress.ts`, `controller.ts`), their unit tests, `moved-sticker` spec and fixture, `scripts/`, `package.json`, `playwright.config.ts`, `README.md`, `bounds.test.ts` (comment) | slot 2 |
| 3 | G: docs | 12 | docs, README, comments | final gate |

- Wave 1 runs A, B, C and D at once. Only A and D hold e2e slots by default; B and C take a free slot for their end-of-task `pnpm check` (the controller queues them). At most two lanes run Playwright at any moment.
- No file is owned by two concurrent lanes: `labels.test.ts` belongs to C in wave 1 (kind renames only; D adds its label tests in new files); `README.md` belongs to C in wave 1 and to F in wave 2 (E lists its README lines for Task 12); `builders.ts` and `shapes.ts` belong to C in wave 1 and to F in wave 2.
- Merge order inside a wave is the order lanes finish; each merge reruns `pnpm check` on the merged head before the next merge (two slots permitting).
- Wave 2 starts on the wave-1 merged head; wave 3 on the wave-2 merged head.

## Already done (verified against `045f46e`)

| Item | Where |
|---|---|
| Height-only resize refit pinned (P1 parked 137) | `e8fc124` (layout.spec 1366x720 to 650) |
| Tracker observes its items (P1 parked 138) | `c192730` |
| Duplicate `--shade-peak`/`--sheen-peak` (P1 parked 139) | removed in Task 8 of the last round (`8c4246b`); scene.css has one definition each |
| Teardown test asserts listener effects; `endLesson` throws on a foreign signal; `untilEnd` when aborted; `boot` checks `signal.aborted` (160a, 160b, 160c) | `edc480a` (the boot check's missing test is Task 7) |
| `wireSourceLinks` and first-render `fitCode` order documented (160d, 160e) | `edc480a` |
| Stale `lesson.ts` references; `director.ts:58` drift; `lesson.spec.ts:66`; `bounds.ts` declare comment; ThemeControl blank line (160f, 160h, 178e, 178f, 167e) | `a657453` |
| Inline `Number.isFinite`, table rows, no-flash negative control, first-paint guard (167a, 167c, 183, Phase 2 I1) | `80c9464` |
| Controller save paths unit-tested (167b) | `edc480a` |
| README: a step link is remembered; planDiff fallback noted; example icon in a corner (167d, 186) | `f48fa15` |
| Reduced motion after an interrupt; reduced `dip` aims at resting `o` (169 M2, 172e) | `65e1af0` |
| `loop.run` after destroy (172d) | `aec944c` |
| Squash spread, one-sample settle check, allocations (169 M3, M4, M7) | accepted at task review |
| `camera.spec:625` reduced-motion flake (173) | `30a7917` |
| Dead `visibleBounds`, `boundsOf`, `fitViewBox` (178d) | `834438b` |
| `.spot` contrast covered (184) | `031b289` |
| Typed `kind` and `IconId`; `pod()` sticker (186, M11, M12.5) | `f3da730` |
| `spot` takes `reduced`; `flow` clamps `every` and idles under reduced motion; `unstubAllGlobals` in `afterEach`; beads can go under the actors (`before`) (186, 187, 189 bead order) | `6746524` |
| Sticker slide with `place`; whole-scene bound from declared geometry (Phase 2 I2, I3) | `834438b` |
| Effects hook for `flow`/`spot` (Phase 2 I4) | `6746524` |
| Interrupt bound measured from the camera's prediction (Phase 2 M1) | `5ca55ab` |
| Spec and plan amendments for rulings 166, 170, 181, 185 (Phase 2 M10) | `f48fa15` |
| Phase 1: docs, layout-query source, 64px rule on the step's text, rail focus rings, safety-net tests, census face key, Mono weights, 3:1 under overlays, plan amendments (Phase 1 I1-I4, M1-M9 and their triaged minors) | `d448677`..`8b47ff0`, merged at `3c0f397` |
| `fitCode` matchMedia per call; webServer timeout (Task 4, Task 5 minors) | Task 4 fix round; `453668e` |
| `data-busy` rAF documented; stale `fitLabels` comments (Task 5 minors) | `aba0ea9`/`a72b476` (Phase 1 wave) |
| Plate equals prism's rings (Task 6 minor) | Phase 1 wave (`iso.test.ts`) |
| Multi-step walks split; 64px boundary unit test; `cardCap` both sides (merged-head 58, 103, busy 123) | `10d6369`, `ac3801b` |
| Task 11's `lessonSignal` registry concern | resolved by `endLesson` throwing (`edc480a`) |

## Closed without change

Each can be reopened by the owner; the reason is why no code is planned.

1. **Durations rounded to the four tokens (Task 1 keep).** Whether 320ms "feels" right is the owner's eye, not a code fact. If a value feels wrong, name it and it becomes a one-token change.
2. **`--sp-N` in px (Task 1 ruling).** Binding spec decision; text roles are rem, so 1.4.4 text resize holds; browser zoom scales px.
3. **Face-to-ground contrast for faces (Task 6 keep).** A block's boundary is its ink outline (WCAG 1.4.11 needs one adjacent colour to reach 3:1), and Task 5 adds the ink-on-ground test. Requiring faces themselves at 3:1 against the ground would force dark faces in the light theme, against the palette.
4. **The brand mark's `stroke-width="1.6"` (Task 14 keep).** A byte copy of kubestronaut-sim's mark; the rule is "change the mark in the sim first". Task 8 allows it by name.
5. **`--stroke-line` equal to `--stroke-box` (Task 14 keep).** Two names for two meanings (the tracker's line, block ink); merging them would tie the tracker to the scene's ink weight.
6. **The Sources highlight ring uses `--border-w-strong` (Task 14 keep).** It is a strong border by meaning; a token for one use adds nothing.
7. **Spot plate fill under 3:1 on the light ground (189).** The rim (tested at 3:1) is the boundary; a 3:1 plate would be a dark slab, not a highlight. Ruling stands.
8. **CrashLoopBackOff as a Pod state (M12.2 list).** It is a container's waiting reason with a restart count, not a Pod phase; its look (a restart counter) belongs to the probes and restarts lesson's teaching move. Pending, succeeded and failed are done (Task 5).
9. **A Namespace box kind.** The `ns` icon is vendored (Task 6), but a Namespace is a zone around objects, a new plate primitive whose design belongs to the names-and-namespaces lesson.
10. **A traffic link style (M12.4 list).** `flow` beads already draw traffic along a route.
11. **The four interrupt-style multi-step walks kept whole (busy).** They must press Next mid-play; split into one step per test they no longer test an interrupt.
12. **Label scale 1.19 at 1440x900 in the fixture (Task 9 concern).** Answered: the fixture was captured at both scales and the tests use each where intended.
13. **`code` inside a 13px caption would be 11.7px (Task 2 concern).** None exists; the census's 12px rule fails the day one appears.
14. **Pod traffic-mark corners differ from the prototype (Task 6 note).** Spec-compliant (same plan rounding as the Pod); informational.
15. **Translucent faces would show the left-under-right seam fix (Task 6 concern).** Conditional on a future change that nobody plans.

## Controller rulings (2026-11-27)

Binding; the plan above already reflects them.

1. The step card follows the current step's height (Task 1 amends both specs).
2. Kinds are renamed by role: `controller`, `set`, `pod`, `pod-alt`, `network`, plus `node`, `storage`, `config` (Task 5).
3. Colours as listed in Task 5: node stone, storage teal, config mint, failed `#c42b1c` / `#ffa599`, `--status-ready-d` `#5cd387`.
4. YAML palette as listed in Task 2, with the grey-cyan comment `#b4cfd2` at the 0.6 dim. Superseded 2026-11-27 (Task 2 review, Option B): dim 0.7, key `#79c0ff`, comment `#7ec8c8`.
5. Closing accepted for: duration feel, CrashLoopBackOff, the Namespace plate, the spot plate fill (items 1, 8, 9 and 7 above). The visual order below 900px is not closed: Task 13.
6. The 272px sidebar stays; Task 9 replaces the density claim with measured numbers.
7. History: the controller strips the existing `Co-Authored-By` / `Claude-Session` trailers from every commit before the first push; no task does it, and no task adds them (Global Constraints).

## Self-review

- Every logged item is in a task, in "Already done" with a commit, or in "Closed without change" with a reason: progress.md deferred and parked lines 34-200; Phase 1 triage (Tasks 1-14, busy, branch-wide); Phase 2 triage (160-200); the Phase 2 fix report's keep-list and "next lesson" list (icons, kinds, Pod states, Pod colour names, link styles); task-report concerns (Tasks 2, 3, 6, 8, 9, 11, 13, 14).
- Controller ruling 5: Task 13 makes focus and reading order follow the visual order (DOM moved, `order` removed), with a Tab-walk test at four sizes and the no-JS reading.
- Owner requests: request 1 is Task 1 (with before numbers and a test per behaviour named in the request); request 2 is Task 2 (token roles, contrast pinned by test, live line, dimming, notes, first-paint scroll, no runtime library).
- File ownership was checked pair by pair for each wave (table above). `README.md`, `labels.test.ts`, `builders.ts`, `shapes.ts`, `lesson.css` and `learn.css` each have one owner per wave.
- Values: every colour in Tasks 2 and 5 was computed against the repo's tokens at `045f46e`; the icon blobs were read from upstream at the pinned commit and the four vendored files match theirs.
