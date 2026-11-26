# Lesson Experience Redesign Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Rebuild the lesson page, the site navigation and the practice hand-off as the approved design describes: a one-screen desktop lesson, a phone mode with an automatic camera, a course sidebar and drawer, a theme cross-fade, progress, and rehearsal at chapter checkpoints plus one setup page.

**Architecture:** The lesson model gains source citations and short labels (validated at build time). A pure camera module computes frames and moves; the lesson client drives it after every step and scales labels on narrow stages. The page becomes a CSS grid app shell (`Base.astro`) with a course navigation component that is a sidebar at 1260px and up and an inert-when-closed drawer below. Practice moves out of lessons into chapter checkpoints and a `/practice/` page.

**Tech Stack:** Astro 7 (static), TypeScript 6, plain CSS (tokens in `src/styles/tokens.css`), Vitest 5 + jsdom, Playwright 1.65 + @axe-core/playwright, pnpm.

**Spec:** `docs/superpowers/specs/2026-11-25-lesson-page-layout-design.md` (read it; this plan argues from it). Shapes and colours: `docs/visual-vocabulary.md`. Lesson model and scene contract: README "Add a lesson".

## Global Constraints

- Repo `~/Labs/kubestronaut-learn`, branch `feat/course-foundation`, local git only: never push, never add a remote.
- Clean room: do not open anything under `~/Downloads/algo-lab-humanized/`. Every number you need from the Algo Lab study is in the spec.
- No new runtime dependency. Dev dependencies only if a task says so (none do).
- `pnpm check` (astro check, Vitest, Playwright) is green at the end of every task.
- Scene contract unchanged: `render` pure and idempotent; actor groups carry no `transform` attribute; only `transform` and `opacity` animate on actors; strokes non-scaling.
- Every motion has a reduced-motion form (a cut, or a 150ms cross-fade). Use `matchMedia("(prefers-reduced-motion: reduce)")`.
- Every user-facing string lives in `src/i18n/en.yaml` (site) or the lesson's `en.yaml` (lesson). Voice: plain, direct, second person, no hype.
- Touch targets at least 44px (drawer rows at least 40px); visible focus on every new control; axe clean at 320, 390 and 1440px in both themes.
- Breakpoints: phone bar at `max-width: 639.98px`; single column at `max-width: 899.98px`; drawer below `1259.98px`; sidebar at `min-width: 1260px`.
- The no-JavaScript reading keeps working: every step listed, the last step's scene, facts and code shown.
- Storage reads and writes are wrapped in try/catch; blocked storage must leave every feature working (unmarked, default theme).
- Commits: conventional commits, ending with the two trailer lines from the session's attribution reminder.

## Review Focus

1. **Blocked storage.** With `localStorage` throwing, lessons, the drawer, theme switching and progress all work; nothing is marked done; no console errors. Test owner: Task 7.
2. **Rapid stepping during motion.** Five quick Nexts while the camera and the step-text slide are mid-animation end on the right step, with its frame, its step text alone visible and its facts. Test owner: Task 6.
3. **Resize and rotation mid-lesson.** Going 1440 → 390 → 844x390 → 1440 keeps the step, refits the camera instantly, closes an open drawer when crossing 1260px, and never leaves the page with a horizontal scroll. Test owner: Task 7 (drawer) and Task 6 (camera).
4. **Long text.** A step text 3x longer than 4.4's longest keeps the step card at its tallest step's height (no layout shift on stepping), and at 1440x900 the rail scrolls instead of the page clipping. Test owner: Task 4.
5. **Module blocked / no JavaScript.** With `/_astro/*.js` aborted, the new layout still lists every step, the course menu button is a link to the course home, and the sidebar is a plain list. Test owner: Task 3 (lesson) and Task 7 (nav).

---

### Task 1: Lesson model — citations, short labels, practice consistency

**Files:**
- Modify: `src/lessons/define.ts`, `src/lessons/load.ts`, `course.config.ts`
- Modify: `src/lessons/04-workloads/4-4-replicasets-deployments/lesson.ts`, `…/en.yaml`
- Modify: `README.md` ("Add a lesson": the new fields and checks)
- Test: `tests/unit/lesson-model.test.ts`, `tests/unit/config.test.ts`, `tests/unit/lesson-4-4.test.ts`

**Interfaces:**
- Produces (types in `define.ts`):
  - `sources: { id: string; title: string; url: string; publisher: string }[]`
  - `steps: { id: string; state: S; lines: number[]; sources: string[] }[]`
  - `exam: { cert: "CKA" | "CKAD" | "KCNA"; bank: string; domain: string; weight: number; source: string } | null`
  - `maturity: { api: string; stage: …; since: string; source: string }[]`
  - `StepText.short: string`; `LessonText.facts[id].short: string` (now required)
- Produces (`course.config.ts`): `course.banks: { CKA: "cka-mock-01"; CKAD: "ckad-mock-01"; KCNA: "kcna-mock" }`
- Produces (`load.ts`): `checkPractice(def, chapter): string[]` — problems list, empty when consistent.

- [ ] **Step 1: Write the failing tests** in `tests/unit/lesson-model.test.ts` (build a minimal valid lesson with the existing helpers there, then break one thing per test):

```ts
test("a step citing an unknown source is rejected", () => {
  expect(() => defineLesson(withStep({ sources: ["nope"] }))).toThrow(/step "a" cites unknown source "nope"/);
});
test("a source nothing cites is rejected", () => {
  expect(() => defineLesson(withExtraSource({ id: "spare" }))).toThrow(/source "spare" is cited by nothing/);
});
test("exam and maturity may be the only citation of a source", () => {
  expect(() => defineLesson(examCitesOnly("curriculum"))).not.toThrow();
});
test("duplicate or empty step sources are rejected", () => {
  expect(() => defineLesson(withStep({ sources: [] }))).toThrow(/step "a" cites no source/);
  expect(() => defineLesson(withStep({ sources: ["s1", "s1"] }))).toThrow(/step "a" cites "s1" twice/);
});
test("step short is required and at most 24 characters", () => {
  expect(() => parseLessonText("x", textWith({ short: undefined }))).toThrow(/step "a" short must be a non-empty string/);
  expect(() => parseLessonText("x", textWith({ short: "x".repeat(25) }))).toThrow(/step "a" short must be at most 24 characters/);
});
test("fact short is required", () => {
  expect(() => parseLessonText("x", factWithout("short"))).toThrow(/fact "f" short must be a non-empty string/);
});
test("checkPractice: bank must match the config, domain must be in the chapter checkpoint", () => {
  expect(checkPractice(examDef({ cert: "CKAD", bank: "cka-mock-01", domain: "Application Deployment" }), ch04)).toContain(
    'exam.bank "cka-mock-01" is not the CKAD bank "ckad-mock-01"',
  );
  expect(checkPractice(examDef({ cert: "CKAD", bank: "ckad-mock-01", domain: "Storage" }), ch04)).toContain(
    'exam domain "Storage" is not in chapter 04\'s CKAD checkpoint',
  );
  expect(checkPractice(examDef({ cert: "CKAD", bank: "ckad-mock-01", domain: "Application Deployment" }), ch04)).toEqual([]);
});
```

Add to `tests/unit/config.test.ts`: `expect(course.banks).toEqual({ CKA: "cka-mock-01", CKAD: "ckad-mock-01", KCNA: "kcna-mock" })`.

- [ ] **Step 2: Run** `pnpm vitest run tests/unit/lesson-model.test.ts tests/unit/config.test.ts` — Expected: FAIL (unknown fields, missing exports).

- [ ] **Step 3: Implement** the types and checks in `define.ts` (`defineLesson` problems) and `parseLessonText`; `checkPractice` in `load.ts`, mapping checkpoint domain codes to names through `c(\`exams.${cert}.domains.${code}\`)` from `src/curriculum/text.ts`; call it from `loadLesson` so a mismatch fails the build. A lesson whose chapter has no checkpoint entry for its cert gets `'chapter NN has no CKAD checkpoint'`.

- [ ] **Step 4: Cite and label lesson 4.4.** Give each source an id (`deployments`, `replicaset`, `service`, `endpointslices`, `pod-lifecycle`, `probes`, `deployment-api`, `release-1-35`, `ckad-curriculum`). Cite per step by what its text claims (re-read each paragraph against the source; e.g. `ready-retire` → `probes`, `pod-lifecycle`, `release-1-35`; `service` → `service`, `endpointslices`). `exam.source: "ckad-curriculum"`; maturity `source: "deployment-api"`. Step `short` labels: `one-rs` "Before", `service` "Service", `new-template` "New template", `surge` "Surge", `ready-retire` "Ready, retire", `cycle-2` "Cycle 2", `cycle-3` "Cycle 3", `rollback` "Roll back", `recap` "Recap". Fact shorts for `rsA` "web-7d9c4" and `rsB` "web-5f6b8".

- [ ] **Step 5: Run** `pnpm test` — Expected: PASS (all unit tests, including the lesson contract and 4.4 story tests).

- [ ] **Step 6: Update README "Add a lesson"** with the new fields (`sources[].id`, `steps[].sources`, `exam.source`, `maturity[].source`, `short` on steps and facts) and the two practice checks.

- [ ] **Step 7: Commit** `feat(lessons): cite sources per step, short labels, practice consistency checks`.

---

### Task 2: Camera maths and driver

**Files:**
- Create: `src/engine/camera.ts`
- Test: `tests/unit/camera.test.ts`

**Interfaces:**
- Produces:
  - `type Rect = { x: number; y: number; w: number; h: number }`
  - `const CAMERA = { margins: { side: 34, top: 70, bottom: 38 }, maxZoom: 2, zoomInMs: 860, zoomOutMs: 620, minChange: 0.015, labelRef: 660, maxLabelScale: 1.8 }`
  - `fitFrame(content: Rect, full: Rect, aspect: number): Rect` — `content` plus margins, grown to the stage `aspect` (w/h) around its centre, never smaller than `full`'s fit divided by `maxZoom`, never larger than `full` grown to `aspect`.
  - `moveFor(from: Rect, to: Rect): { skip: boolean; ms: number }` — `skip` when every edge moves less than `minChange` of `from`'s size; `ms` = `zoomInMs` when `to.w < from.w`, else `zoomOutMs`.
  - `union(a: Rect, b: Rect): Rect`
  - `labelScale(stageWidthPx: number): number` — `clamp(labelRef / stageWidthPx, 1, maxLabelScale)`.
  - `easeInOutCubic(t: number): number`
  - `createCamera(svg: SVGSVGElement, opts: { reducedMotion: () => boolean; onChange: (r: Rect) => void }): { set(r: Rect): void; moveTo(r: Rect): Promise<void>; current(): Rect; cancel(): void }` — animates the `viewBox` with requestAnimationFrame; `moveTo` cancels any move in flight; reduced motion or `skip` sets instantly; `onChange` fires on every applied frame.

- [ ] **Step 1: Write the failing tests:**

```ts
test("fitFrame adds margins and matches the stage aspect", () => {
  const r = fitFrame({ x: 0, y: 0, w: 200, h: 100 }, { x: -500, y: -300, w: 1200, h: 800 }, 2);
  expect(r.w / r.h).toBeCloseTo(2, 5);
  expect(r.x).toBeLessThanOrEqual(-34);
  expect(r.y).toBeLessThanOrEqual(-70);
  expect(r.y + r.h).toBeGreaterThanOrEqual(100 + 38);
});
test("fitFrame never zooms past 2x the full fit, nor out past the full scene", () => {
  const full = { x: 0, y: 0, w: 1000, h: 500 };
  const tiny = fitFrame({ x: 400, y: 200, w: 10, h: 10 }, full, 2);
  expect(tiny.w).toBeCloseTo(500, 0);
  const huge = fitFrame({ x: -100, y: -100, w: 3000, h: 3000 }, full, 2);
  expect(huge).toEqual(full); // never wider than the whole scene grown to the stage aspect (here: the scene itself)
});
test("moveFor skips moves under 1.5% and zooms in slower than out", () => {
  const a = { x: 0, y: 0, w: 1000, h: 500 };
  expect(moveFor(a, { x: 5, y: 0, w: 1000, h: 500 }).skip).toBe(true);
  expect(moveFor(a, { x: 0, y: 0, w: 600, h: 300 })).toEqual({ skip: false, ms: 860 });
  expect(moveFor({ x: 0, y: 0, w: 600, h: 300 }, a)).toEqual({ skip: false, ms: 620 });
});
test("labelScale grows labels on narrow stages, capped at 1.8", () => {
  expect(labelScale(1320)).toBe(1);
  expect(labelScale(440)).toBeCloseTo(1.5, 5);
  expect(labelScale(200)).toBe(1.8);
});
test("createCamera applies instantly under reduced motion", async () => {
  const svg = makeSvg("0 0 100 100");
  const seen: Rect[] = [];
  const cam = createCamera(svg, { reducedMotion: () => true, onChange: (r) => seen.push(r) });
  await cam.moveTo({ x: 10, y: 10, w: 50, h: 50 });
  expect(svg.getAttribute("viewBox")).toBe("10 10 50 50");
  expect(seen).toHaveLength(1);
});
```

- [ ] **Step 2: Run** `pnpm vitest run tests/unit/camera.test.ts` — Expected: FAIL (module missing).
- [ ] **Step 3: Implement** `src/engine/camera.ts` (no DOM reads beyond the svg passed in; jsdom-safe).
- [ ] **Step 4: Run** the same command — Expected: PASS.
- [ ] **Step 5: Commit** `feat(engine): camera maths and a viewBox camera`.

---

### Task 3: Page shell and layouts

**Files:**
- Modify: `src/layouts/Base.astro` (app shell: bar slot, optional sidebar slot, main), `src/pages/[chapter]/[lesson].astro`, `src/styles/lesson.css`, `src/styles/global.css`, `src/components/FirstPaint.astro`
- Delete from the lesson page: `LessonNav` usage (component file deleted), `RehearseBlock` usage (component kept until Task 9 moves its copy logic), the `data-after-recap` / `data-recap-step` gating
- Test: `tests/e2e/layout.spec.ts` (new); update `tests/e2e/lesson.spec.ts`, `tests/e2e/rehearse.spec.ts` (delete the lesson-page Rehearse assertions; Task 9 adds practice tests)

**Interfaces:**
- Produces DOM contract (later tasks and tests rely on it): `.lesson-grid` root grid; regions `[data-region="head"]`, `[data-region="stage"]` (contains `[data-stage]`), `[data-region="tracker"]`, `[data-region="bar"]` (controls + facts summary), `[data-region="rail"]` (step card, code, facts card, sources, practise, about); `<details data-about>` holding summary and badges below 900px, the head row holding badges at 1260px and up.
- Produces `Base.astro` props: `{ title: string; description: string; sidebar?: boolean }` and named slot `sidebar` (filled in Task 7).

- [ ] **Step 1: Write the failing layout tests** in `tests/e2e/layout.spec.ts`:

```ts
test("1440x900: one screen, no page scroll; stage, step card, code and controls all in view", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await openLesson(page, 5);
  expect(await page.evaluate(() => document.scrollingElement!.scrollHeight - innerHeight)).toBeLessThanOrEqual(1);
  for (const sel of ["[data-stage]", "[data-steps] > li:not([hidden])", "[data-code] li.is-hl", '[data-go="next"]'])
    expect(await inViewport(page, sel), sel).toBe(true);
});
test("1280x800 and 1024x768: falls back to page scroll, stage and step card in the first screen", async ({ page }) => { /* both sizes */ });
test("390x844: compact head, stage pinned edge to edge at 230-400px, step card right under it", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await openLesson(page, 2);
  const stage = await box(page, "[data-stage]");
  expect(stage.left).toBe(0);
  expect(stage.width).toBe(390);
  expect(stage.height).toBeGreaterThanOrEqual(230);
  expect(stage.height).toBeLessThanOrEqual(400);
  expect(stage.top).toBeLessThan(200);
  const card = await box(page, "[data-steps] > li:not([hidden])");
  expect(card.top - (stage.top + stage.height)).toBeLessThan(48);
});
test("390x844: Back and Next are a fixed bottom bar; content is padded clear of it", async ({ page }) => { /* bar position fixed, bottom 0; last content element bottom <= bar top after scrolling to end */ });
test("844x390 landscape: stage not pinned", async ({ page }) => { /* getComputedStyle(stage).position !== "sticky" */ });
test("no horizontal scroll at 320, 390, 900, 1259, 1260, 1440", async ({ page }) => { /* scrollWidth <= innerWidth */ });
test("module blocked: the new layout still reads as the no-JavaScript lesson", async ({ page }) => {
  await page.route("**/_astro/*.js", (r) => r.abort());
  /* after fallback: every step listed and visible, static scene visible, controls hidden */
});
```

- [ ] **Step 2: Run** `pnpm playwright test tests/e2e/layout.spec.ts` — Expected: FAIL.
- [ ] **Step 3: Implement the grid** in `lesson.css` per the spec's three layouts: at `min-width: 1260px` `100dvh` grid with sidebar track 262–276px (empty until Task 7), centre (head, stage `1fr`, tracker, bar) and rail 400–440px (`overflow-y: auto`, thin scrollbar); 900–1259.98px rail `clamp(340px, 37vw, 430px)`; below 900px a single column ordered head → stage → step card → tracker → code → facts → sources → practise → about, stage `position: sticky; top: 0; height: clamp(230px, 44dvh, 400px)` edge to edge with a soft bottom shadow; 640–899.98px `clamp(260px, 48dvh, 540px)`, `top: 8px`, card border kept; `max-height: 520px` landscape: not sticky, `78dvh`. Fallback to page scroll when `max-height: 859.98px` or when the content overflows the grid (`grid-template-rows` with `min-height`, not clipping). Phone bar at `max-width: 639.98px`: controls `position: fixed; inset-inline: 0; bottom: 0`, background page colour at 88% with `backdrop-filter: blur(10px)`, hairline top border, `padding-bottom: env(safe-area-inset-bottom)`; `main` gets `padding-bottom: calc(84px + env(safe-area-inset-bottom))`. Radial vignette on the stage background.
- [ ] **Step 4: Restructure `[lesson].astro`** into the regions above; remove `LessonNav`, the recap gating and the Rehearse block from the page; keep the step-card, facts, code and captions components in place for Tasks 4–5. Update `FirstPaint.astro` for the removed gating.
- [ ] **Step 5: Run** `pnpm check` — Expected: PASS after updating the lesson e2e tests that asserted the removed pieces (dots stay until Task 4).
- [ ] **Step 6: Commit** `feat(lesson): one-screen desktop grid and phone layout`.

---

### Task 4: Step card, tracker and Next labels

**Files:**
- Modify: `src/components/StepPanel.astro`, `src/components/StepControls.astro`, `src/client/lesson.ts`, `src/client/steps.ts`, `src/styles/lesson.css`, `src/i18n/en.yaml`
- Test: `tests/unit/lesson-steps.test.ts`, `tests/e2e/lesson.spec.ts`, `tests/e2e/lesson-a11y.spec.ts`

**Interfaces:**
- Consumes: `StepText.short`, `steps[].sources`, `sources[].id` (Task 1).
- Produces: `nextLabel(n: number, total: number, shorts: string[], end: { kind: "lesson"; title: string } | { kind: "chapter"; n: number }, tpl: { step: string; lesson: string; chapter: string }): string` in `steps.ts`; `stepDirection(from: number, to: number): "forward" | "back"`.
- i18n keys: `lesson.nextStep` = "Next: {label}", `lesson.nextLessonTo` = "Next lesson: {title}", `lesson.backToChapter` = "Back to Chapter {n}", `lesson.stepSources` = "Sources for this step".
- DOM: tracker items keep `button[data-step-dot]` and `aria-current="step"` (existing contract); each shows its number and `short`.

- [ ] **Step 1: Write the failing unit tests:**

```ts
test("nextLabel names the next step, then the next lesson or the chapter", () => {
  const tpl = { step: "Next: {label}", lesson: "Next lesson: {title}", chapter: "Back to Chapter {n}" };
  const shorts = ["Before", "Service", "Recap"];
  expect(nextLabel(1, 3, shorts, { kind: "chapter", n: 4 }, tpl)).toBe("Next: Service");
  expect(nextLabel(3, 3, shorts, { kind: "lesson", title: "Deployment strategies" }, tpl)).toBe("Next lesson: Deployment strategies");
  expect(nextLabel(3, 3, shorts, { kind: "chapter", n: 4 }, tpl)).toBe("Back to Chapter 4");
});
test("stepDirection", () => {
  expect(stepDirection(2, 5)).toBe("forward");
  expect(stepDirection(5, 2)).toBe("back");
});
```

- [ ] **Step 2: Write the failing browser tests** (`tests/e2e/lesson.spec.ts`):
  - the step card's height is identical on every step (read `[data-steps]` box height after each Next);
  - **Review Focus 4:** inject a step body 3x the longest (page.evaluate appending text to one hidden step before stepping) — card height equals that tallest step on every step, and at 1440x900 the rail scrolls (`rail.scrollHeight > rail.clientHeight`) while the page does not;
  - on Next the outgoing step gets `data-leaving="forward"` and the incoming `data-entering="forward"`, cleared after 430ms; under reduced motion neither slide attribute is set and the change is a cross-fade;
  - the tracker shows each `short`, the current item stays in view when stepping to the last step at 390px, and the paging buttons appear only when the row overflows;
  - Next reads "Next: Service" on step 1 and, on the last step, "Back to Chapter 4" (4.5 is not ready);
  - each step card lists its "Sources for this step" links, each pointing at an existing `#source-<id>`.
- [ ] **Step 3: Run** `pnpm vitest run tests/unit/lesson-steps.test.ts && pnpm playwright test tests/e2e/lesson.spec.ts` — Expected: FAIL.
- [ ] **Step 4: Implement.** Stack every `li[data-step-id]` in one grid cell (`grid-area: 1/1`), only the current one visible (`visibility` + `aria-hidden`, not `display: none`, so the cell keeps the tallest height; the no-JS reading still lists all). Slide: outgoing 30px and fade over 150ms ease-in; incoming from the other side over 320ms ease-out after 110ms; step number and kind chip rise 5px. Tracker: 30px circles on a 1.5px line, labels under, items at least 104px, active label width reserved, horizontal scroll with 30px edge masks and paging buttons, current kept in view; key hint only at `min-width: 900px` with hover. Next label via `nextLabel`.
- [ ] **Step 5: Run** `pnpm check` — Expected: PASS (update the a11y spec's tab-order expectation for the tracker).
- [ ] **Step 6: Commit** `feat(lesson): constant-height step card, labelled tracker, named Next`.

---

### Task 5: Code panel, facts, sources, practise and about cards

**Files:**
- Modify: `src/components/CodePanel.astro`, `src/components/FactsStrip.astro` (becomes the facts card), `src/components/Sources.astro`, `src/client/lesson.ts`, `src/styles/lesson.css`, `src/i18n/en.yaml`
- Create: `src/components/PractiseCard.astro`
- Test: `tests/e2e/lesson.spec.ts`, `tests/unit/lesson-steps.test.ts`

**Interfaces:**
- Consumes: `sources[].id` (Task 1), regions (Task 3), `course` chapter path helpers (`src/curriculum/urls.ts`).
- Produces: `#source-<id>` anchors; `PractiseCard` props `{ exam: NonNullable<LessonDef<unknown>["exam"]>; chapter: ChapterDef }`, linking to `${chapterPath(chapter)}#checkpoint`.
- i18n: `lesson.sourcesCount` = "Sources ({n})", `lesson.practise.tested` = "Tested in {cert} · {domain} ({weight}%).", `lesson.practise.link` = "Rehearse it at the end of Chapter {n}", `lesson.about` = "About this lesson".

- [ ] **Step 1: Write the failing browser tests:**
  - non-live code lines have computed opacity 0.42 and live lines an accent left border; a comment shows only under live lines (`[data-code] .line-note` count equals the step's lines with comments);
  - no code line's text wraps around a comment at 1440 (the note is its own element under the line);
  - the live lines are scrolled into the code panel's view on every step (existing `inPanel` helper);
  - the facts summary line sits in `[data-region="bar"]` at 1440 and inside the stage below 900px; the full facts card sits in the rail; a fact whose value changed since the previous step carries `data-changed` for one animation (none under reduced motion);
  - the Sources card shows "Sources (9)" collapsed, expands to all nine with publishers, and one credit line;
  - the Practise card reads "Tested in CKAD · Application Deployment (20%)." and links to `/kubestronaut-learn/04-workloads/#checkpoint`; there is no `git clone` text anywhere on the lesson page.
- [ ] **Step 2: Run** `pnpm playwright test tests/e2e/lesson.spec.ts` — Expected: FAIL.
- [ ] **Step 3: Implement** per the spec's "Code panel", "Facts", "Sources and Practise cards" sections (dark code block in both themes; dim to 42%, accent border and tint, 300ms transitions; smooth-scroll with 30px headroom; wrapped lines hang under their number).
- [ ] **Step 4: Run** `pnpm check` — Expected: PASS.
- [ ] **Step 5: Commit** `feat(lesson): live code panel, facts card, sources and practise cards`.

---

### Task 6: Camera on the lesson page

**Files:**
- Modify: `src/client/lesson.ts`, `src/engine/shapes.ts` (sticker scale origin), `src/styles/scene.css`
- Test: `tests/e2e/camera.spec.ts` (new)

**Interfaces:**
- Consumes: `createCamera`, `fitFrame`, `union`, `labelScale`, `CAMERA` (Task 2); the stage region (Task 3).
- Produces: `visibleBounds(actors: SVGGElement): Rect | null` (in `lesson.ts` or `camera.ts`): union of `getBBox()` of `[data-actor]:not([data-hidden])`; a measuring copy of the actors (built once with the scene script into a `visibility="hidden" aria-hidden="true"` group inside the svg) to read which actors a target state shows before it plays; CSS custom property `--label-scale` on `svg[data-scene]`, applied to `.sticker` with each sticker's `transform-origin` at its anchor dot (set by `drawSticker`).

- [ ] **Step 1: Write the failing browser tests:**
  - at 390x844 on step 1 the viewBox is narrower than the whole-scene fit (the camera framed Deployment and ReplicaSet a) and `svg[data-scene]` lacks `data-small-labels` (stickers readable);
  - stepping 1 → 3 (ReplicaSet b appears) widens the viewBox before ReplicaSet b's `enter` phase starts (record viewBox width at the first runner event);
  - a step whose frame changes by under 1.5% writes no viewBox change;
  - under reduced motion every camera change is applied in one frame;
  - **Review Focus 2:** five quick Nexts (90ms apart) end on step 6 with step 6's frame (viewBox equals the frame computed after a fresh load at `#step-6`), only step 6's text visible, step 6's facts;
  - **Review Focus 3 (camera):** resizing 1440 → 390 → 844x390 → 1440 refits instantly each time (viewBox aspect equals the stage aspect within 1%) and keeps the step.
- [ ] **Step 2: Run** `pnpm playwright test tests/e2e/camera.spec.ts` — Expected: FAIL.
- [ ] **Step 3: Implement:** after start-up, `camera.set(fitFrame(visibleBounds, full, aspect))`; on each request, compute the target's visible bounds with the measuring copy, `moveTo(union(current, target))` if the target lies outside the current frame, play the step, then `moveTo(fitFrame(target bounds))`; ResizeObserver → `set` (instant); `onChange` → `fitLabels()`; `--label-scale = labelScale(stage width)`. `fitViewBox` stays the "full" rect and the no-JS drawing.
- [ ] **Step 4: Run** `pnpm check` — Expected: PASS, including `perf.spec.ts`.
- [ ] **Step 5: Commit** `feat(lesson): automatic camera and readable labels on narrow stages`.

---

### Task 7: Site shell — bar, course sidebar and drawer, progress

**Files:**
- Create: `src/components/CourseNav.astro`, `src/client/nav.ts`, `src/client/progress.ts`
- Modify: `src/components/ProjectBar.astro` (brand, menu button, inline links 900–1259, no popover), `src/layouts/Base.astro`, `src/pages/index.astro`, `src/pages/[chapter]/index.astro`, `src/pages/[chapter]/[lesson].astro`, `src/client/lesson.ts` (mark done + toast on reaching the last step), `src/i18n/en.yaml`, `src/styles/global.css`
- Test: `tests/unit/progress.test.ts` (extend), `tests/e2e/nav.spec.ts` (new), update `tests/e2e/project-bar.spec.ts`, `tests/e2e/home.spec.ts`

**Interfaces:**
- Produces (`progress.ts`): `readDone(store: Storage | null): Set<string>`, `markDone(store: Storage | null, id: string): Set<string>`, key `ks-progress` (JSON array of lesson ids; anything unparsable reads as empty).
- Produces (`CourseNav.astro`): props `{ current?: { chapter: string; lesson?: string } }`; renders `nav[data-course-nav]` with the chapter tree; at `min-width: 1260px` it is the sidebar (on lesson, chapter and practice pages; not on the home page), below it is the drawer `#course-drawer` opened by `button[data-menu]` (`aria-expanded`, `aria-controls`).
- i18n: `nav.menu` = "Course menu", `nav.lessons` = "{n} lessons", `nav.chapterDone` = "{done}/{total}", `nav.progress` = "{done} of {total} lessons done", `lesson.doneToast` = "Lesson done".

- [ ] **Step 1: Write the failing unit tests** (`progress.test.ts`): `readDone(null)` is empty; `markDone(store, "4.4")` then `readDone(store)` has `"4.4"`; a store whose `getItem` throws reads as empty and `markDone` returns the in-memory set without throwing; garbage JSON reads as empty.
- [ ] **Step 2: Write the failing browser tests** (`nav.spec.ts`):
  - 1440: the sidebar shows 21 chapters, chapter 4 open with 4.4 marked current; soon lessons are not links; the home page has no sidebar;
  - 390: the bar shows the brand glyph, the word mark and the menu button; at 379px wide the word mark is hidden; opening the drawer moves focus to 4.4's link, sets `aria-expanded="true"`, makes `main` inert and locks scroll; Escape closes it and returns focus to the button; the closed drawer is `inert` and `visibility: hidden`;
  - the drawer foot holds Learn, Simulator, Docs, GitHub and the theme control;
  - **Review Focus 3 (drawer):** with the drawer open at 1000px, resizing to 1300px closes it and shows the sidebar;
  - **Review Focus 1:** with `localStorage` throwing (init script), the drawer, theme buttons and stepping to the last step all work, nothing shows as done, no page errors;
  - reaching 4.4's last step shows the "Lesson done" toast once and marks 4.4 done in the sidebar, on the course home and on chapter 04's lesson list;
  - **Review Focus 5 (nav):** with the module blocked, the menu button is a link to the course home and the sidebar is a plain list.
- [ ] **Step 3: Run** the new and changed tests — Expected: FAIL.
- [ ] **Step 4: Implement** per the spec's "Navigation shell" (drawer `min(330px, 88vw)`, from the start edge, 300ms open on `cubic-bezier(.2,.8,.2,1)`, 260ms close ease-in-out, 104% off-screen and `visibility: hidden` when closed, scrim 220ms; one chapter open at a time with a 360ms `0fr → 1fr` row and children fading 60ms later; brand = `site.name` word mark plus a small isometric block glyph drawn with the engine's `drawBox`; no image asset).
- [ ] **Step 5: Run** `pnpm check` — Expected: PASS.
- [ ] **Step 6: Commit** `feat(nav): course sidebar and drawer, brand, progress`.

---

### Task 8: Theme cross-fade and browser chrome colour

**Files:**
- Modify: `src/theme/theme.ts`, `src/components/ThemeControl.astro`, `src/layouts/Base.astro`, `src/styles/global.css`
- Test: `tests/unit/theme.test.ts`, `tests/e2e/project-bar.spec.ts`

**Interfaces:**
- Produces: `THEME_COLOR = { light: string; dark: string }` (the page background tokens' resolved values), `setThemeColor(doc: Document, resolved: "light" | "dark"): void`, `switchTheme(doc: Document, apply: () => void, reduce: boolean): void` — calls `doc.startViewTransition(apply)` when available and not `reduce`, else `apply()`.

- [ ] **Step 1: Write the failing tests:** unit — `switchTheme` calls `apply` directly when `startViewTransition` is missing or `reduce` is true, and through `startViewTransition` otherwise (stub); `setThemeColor` writes `meta[name=theme-color]` content. Browser — `meta[name="theme-color"]` matches the resolved theme on load (pre-paint) and after each toggle; with System selected it follows `colorScheme` emulation; clicking Dark starts a view transition (`document.getAnimations()` includes a `::view-transition` animation of about 250ms) and none under reduced motion.
- [ ] **Step 2: Run** them — Expected: FAIL.
- [ ] **Step 3: Implement:** the pre-paint script in `Base.astro` also sets `theme-color`; the root cross-fade CSS sets `::view-transition-old(root)`, `::view-transition-new(root)` to 250ms linear, scoped so the existing cross-document `lesson-stage` transition keeps its own timing.
- [ ] **Step 4: Run** `pnpm check` — Expected: PASS.
- [ ] **Step 5: Commit** `feat(theme): cross-fade theme changes and match the browser chrome`.

---

### Task 9: Chapter checkpoints and the setup page

**Files:**
- Create: `src/pages/practice.astro`, `src/components/Checkpoint.astro`, `src/client/practice.ts` (the copy button, moved from `lesson.ts`)
- Modify: `src/pages/[chapter]/index.astro`, `src/i18n/en.yaml`, `course.config.ts` (if a helper is needed), `README.md`, `docs/visual-vocabulary.md` (nothing visual changes there unless a new card style is introduced)
- Delete: `src/components/RehearseBlock.astro`, the copy wiring in `src/client/lesson.ts`
- Test: `tests/e2e/rehearse.spec.ts` → rename to `tests/e2e/practice.spec.ts`; `tests/unit/copy.test.ts` unchanged

**Interfaces:**
- Consumes: `course.banks`, `course.drill(bank, domainName)`, `course.landing`, `course.landingAnchors`, `course.install`, chapter checkpoints, `c("exams.<cert>.domains.<code>")`.
- Produces: `Checkpoint.astro` props `{ chapter: ChapterDef }`, rendering `section#checkpoint[data-checkpoint]`; per-exam requirement strings `practice.req.CKAD`, `practice.req.CKA`, `practice.req.KCNA` written from the sim's README and `docs/api.md` ("The device gate"), each read again before writing.

- [ ] **Step 1: Write the failing browser tests:**
  - chapter 04's checkpoint lists, under CKAD, "Rehearse Application Deployment in Training mode" linking to `http://localhost:8080/#/exams/ckad-mock-01/mode?domain=Application%20Deployment`, a requirement line per exam, and a link to `/kubestronaut-learn/practice/`;
  - at 390x844 with touch, the drill links are replaced by the "open this page on the computer where the simulator runs" line and the setup link;
  - a chapter with no checkpoint keeps the "not tested" message;
  - `/practice/` shows the commands (`git clone https://github.com/Camilool8/kubestronaut-sim.git`, `cd kubestronaut-sim`, `./sim doctor`, `./sim up`), the copy button works and reports its result, the modes table recommends Training, and the page passes axe in both themes;
  - the commands appear on no other page (crawl home, chapter 04 and lesson 4.4 for `git clone`).
- [ ] **Step 2: Run** `pnpm playwright test tests/e2e/practice.spec.ts` — Expected: FAIL.
- [ ] **Step 3: Implement** per the spec's "Practice" section; move the copy wiring to `practice.ts` unchanged in behaviour.
- [ ] **Step 4: Update README** (practice flow; where install commands live) and remove references to the Rehearse block.
- [ ] **Step 5: Run** `pnpm check` — Expected: PASS.
- [ ] **Step 6: Commit** `feat(practice): chapter checkpoints with drill links and a setup page`.
