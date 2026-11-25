# Course Foundation (Milestone 1) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** A local Astro site in `~/Labs/kubestronaut-learn` with the shared project bar, a home and chapter pages for all 21 chapters, a clean-room isometric scene engine, and lesson 4.4 "ReplicaSets and Deployments" (8 steps) built to the critique's bar, guarded by unit, browser, accessibility, performance and freshness checks.

**Architecture:** Static Astro pages, no client framework. Each lesson is a typed `lesson.ts` (structure, scene states, code) plus `en.yaml` (every string). The scene engine is pure TypeScript over SVG: a lesson's scene script turns a step change into an ordered timeline of phases; a pure `reduce` gives the state after each phase, so the facts strip, code highlight and announcements follow the same clock as the animation. Lesson pages render every step's text server-side and enhance to one-step-at-a-time with a small client script.

**Tech Stack:** Astro 7, TypeScript, pnpm, Vitest 5, Playwright 1.65 with @axe-core/playwright, @fontsource IBM Plex Sans/Mono, `yaml`.

**Spec:** `docs/superpowers/specs/2026-11-25-course-foundation-design.md` (approved). Read it before every task; sections are cited as "Spec §N".

## Global Constraints

- Repo: `~/Labs/kubestronaut-learn`, local git only, branch `main`. Never add a remote, push, or create a GitHub repository.
- Runtime dependencies allowed: `astro`, `@fontsource/ibm-plex-sans`, `@fontsource/ibm-plex-mono`, `yaml`. Dev: `vitest`, `@playwright/test`, `@axe-core/playwright`, `@astrojs/check`, `typescript`, `jsdom`. Nothing else without asking. No animation or UI framework.
- Astro: `site: "https://camilool8.github.io"`, `base: "/kubestronaut-learn/"`, static output.
- Browser policy: Baseline Widely available freely; Newly available only as progressive enhancement (view transitions, `font-size-adjust`).
- Theme: key `ks-theme`; absent or `system` = follow system; `light`/`dark` pin. `<meta name="color-scheme">` content `light dark` | `light` | `dark`; pinned themes also set `data-theme` on `<html>`.
- Kubernetes target: `"1.37"`.
- Licences: code Apache-2.0 (`LICENSE`); lesson text and diagrams CC BY-SA 4.0 (`CONTENT-LICENSE.md`); Kubernetes community icons credited in `THIRD_PARTY_NOTICES.md` (Apache-2.0 or CC-BY-4.0, source `https://github.com/kubernetes/community/tree/master/icons`).
- Provenance: never open or copy anything under `~/Downloads/algo-lab-humanized/humanized/` or `.../decompiled/`. The mockup `~/Labs/kubestronaut-sim/.superpowers/brainstorm/38132-1795597261/content/lesson-page-v2.html` is our own code and may be read for reference.
- Every learner-facing string lives in `src/i18n/en.yaml`, `src/curriculum/en.yaml` or a lesson's `en.yaml`; components never hard-code copy.
- Motion: only `transform` and `opacity`; no animation loops or runs past 5000ms; reduced motion = opacity-only phases in the same order (no global duration kill).
- Contrast: every text pair ≥ 4.5:1 in both themes; scene ink and owner links ≥ 3:1 against their surface.
- External URLs (from `course.config.ts`): landing `https://camilool8.github.io/kubestronaut-sim/`, repo `https://github.com/Camilool8/kubestronaut-sim`, docs `https://github.com/Camilool8/kubestronaut-sim/blob/main/docs/README.md`, install `https://github.com/Camilool8/kubestronaut-sim/blob/main/docs/install.md`, drill `http://localhost:8080/#/exams/ckad-mock-01/mode?domain=Application%20Deployment`. Landing anchors `grading` and `examCkad` are `#exams` until the sim's edges plan ships `#grading` / `#exam-ckad`.
- Commits: conventional commits, one or more per task; end each message with the two attribution lines from the session's system reminder (`Co-Authored-By: ...`, `Claude-Session: ...`).
- Modern web guidance: before building a component in a task, run `npx -y modern-web-guidance@latest search "<what you are building>"` and follow any guide that matches (the design already applied: `dark-mode-toggle`, `motion`, `cross-document-transitions`, `visually-stable-font-fallbacks`, `accessibility`).

## Review Focus

1. **Rapid input mid-animation** (Next pressed five times in a second, or a dot clicked while a step plays): the scene, facts and highlight end on the last requested step, with no orphan Pods. Pinned in Task 5 (unit) and Task 8 (e2e).
2. **Bad or edited step hashes** (`#step-0`, `#step-99`, `#step-abc`, browser back/forward): the page clamps to a valid step and never throws. Pinned in Task 8.
3. **Storage blocked** (`localStorage` throws): no console error; the page follows the system theme; the toggle still works for the session. Pinned in Task 2.
4. **JavaScript disabled:** the lesson is still readable: every step's title, body and the code render as HTML; course links and nav work. Pinned in Task 8.
5. **Resize or rotation mid-lesson** (1440 → 390 → landscape 740×360): the current step survives; the stage is sticky only when the viewport is at least 480px tall. Pinned in Task 8.

---

### Task 1: Scaffold, tooling and quality harness

**Files:**
- Create: `package.json`, `pnpm-lock.yaml`, `astro.config.mjs`, `tsconfig.json`, `course.config.ts`, `vitest.config.ts`, `playwright.config.ts`, `.gitignore`, `.github/workflows/pages.yml`, `LICENSE`, `CONTENT-LICENSE.md`, `THIRD_PARTY_NOTICES.md`, `README.md`
- Create: `src/styles/tokens.css` (vendored), `src/styles/global.css`, `src/layouts/Base.astro`, `src/pages/index.astro` (placeholder), `src/i18n/en.yaml`, `src/i18n/t.ts`
- Test: `tests/unit/config.test.ts`, `tests/e2e/smoke.spec.ts`

**Interfaces:**
- Produces: `course` (from `course.config.ts`): `{ kubernetes: "1.37"; site: string; base: "/kubestronaut-learn/"; landing: string; repo: string; docs: string; install: string; drill: (bank: string, domain: string) => string; landingAnchors: { grading: string; examCkad: string } }`.
- Produces: `t(key: string, vars?: Record<string, string | number>): string` in `src/i18n/t.ts`, reading `src/i18n/en.yaml` (dot paths, `{name}` placeholders); throws on a missing key at build time.
- Produces: `Base.astro` props `{ title: string; description: string }`; renders `<html lang="en">`, the `<head>` (meta charset, viewport, `color-scheme`, description, fonts via @fontsource imports in `global.css`), a `<slot name="bar"/>` and `<main id="main">` with a skip link.
- Produces: scripts `pnpm dev`, `pnpm build`, `pnpm preview`, `pnpm test` (vitest), `pnpm e2e` (playwright), `pnpm check` (`astro check && vitest run && playwright test`; Playwright's webServer builds the site; the freshness gate joins as a Vitest test in Task 10). One-off scripts run with Node's built-in TypeScript support (`node scripts/<name>.ts`).

- [ ] **Step 1: Initialise**

Run in `~/Labs/kubestronaut-learn`: `git init -b main`, `pnpm init`, add the allowed dependencies at their current versions (`astro@7`, `vitest@5`, `@playwright/test@1.65`), `pnpm exec playwright install chromium`.
Expected: `package.json` lists only allowed packages.

- [ ] **Step 2: Write the failing tests**

`tests/unit/config.test.ts`:
```ts
import { course } from "../../course.config";
test("course pins", () => {
  expect(course.kubernetes).toBe("1.37");
  expect(course.base).toBe("/kubestronaut-learn/");
  expect(course.drill("ckad-mock-01", "Application Deployment"))
    .toBe("http://localhost:8080/#/exams/ckad-mock-01/mode?domain=Application%20Deployment");
});
```
`tests/e2e/smoke.spec.ts`: `page.goto("./")` returns 200; `html` has `lang="en"`; `meta[name="color-scheme"]` content is `light dark`; computed `font-family` of `body` starts with `"IBM Plex Sans"`.

- [ ] **Step 3: Run to see them fail**

Run: `pnpm vitest run tests/unit/config.test.ts`
Expected: FAIL, cannot resolve `course.config`.

- [ ] **Step 4: Implement**

- `tokens.css`: byte-identical copy of `~/Labs/kubestronaut-sim/ui/src/styles/tokens.css`, preceded by one comment line `/* Vendored from kubestronaut-sim ui/src/styles/tokens.css @ 9a94651bda79376e4e3a22885d49cd2ce2b45d04. Do not edit; re-sync instead. */` (the comment is the only difference).
- `global.css`: imports @fontsource 400/500/600/700 for Plex Sans and 400/600 for Plex Mono; `body { font-family: var(--font-sans); font-size-adjust: from-font; background: var(--bg); color: var(--text-body) }`; a `.visually-hidden` utility; focus ring `outline: 2px solid var(--focus-ring); outline-offset: 2px` on `:focus-visible`.
- `playwright.config.ts`: `webServer: { command: "pnpm build && pnpm preview --port 4321", url: "http://localhost:4321/kubestronaut-learn/" }`, `use.baseURL` the same URL, projects `chromium` only.
- `pages.yml`: Astro's official GitHub Pages workflow (`withastro/action`, `actions/deploy-pages`), pnpm; a header comment saying it is inert until the repository exists on GitHub.
- `LICENSE` Apache-2.0 (copyright "2026 Camilo Joga"); `CONTENT-LICENSE.md` names CC BY-SA 4.0 for everything under `src/lessons/` and `src/curriculum/`; `THIRD_PARTY_NOTICES.md` lists IBM Plex (OFL-1.1) and the Kubernetes community icons.
- `README.md`: what the course is, how to run (`pnpm i`, `pnpm dev`, `pnpm check`), licences, the provenance rule.

- [ ] **Step 5: Run the tests**

Run: `pnpm vitest run && pnpm e2e tests/e2e/smoke.spec.ts`
Expected: both pass.

- [ ] **Step 6: Commit**

```bash
git add -A
git commit -m "chore: scaffold the Astro course site with tests and licences"
```

---

### Task 2: Theme and the project bar

**Files:**
- Create: `src/theme/theme.ts`, `src/components/ProjectBar.astro`, `src/components/ThemeControl.astro`
- Modify: `src/layouts/Base.astro` (head script right after the `color-scheme` meta; bar slot filled by default), `src/i18n/en.yaml`
- Test: `tests/unit/theme.test.ts`, `tests/e2e/project-bar.spec.ts`

**Interfaces:**
- Consumes: `course`, `t`, `Base.astro` (Task 1).
- Produces: `type ThemePref = "system" | "light" | "dark"`; `THEME_KEY = "ks-theme"`; `readPref(storage: Pick<Storage, "getItem"> | null): ThemePref` (invalid, missing or throwing → `"system"`); `applyPref(doc: Document, pref: ThemePref): void` (meta content and `data-theme` per Global Constraints); `savePref(storage: Pick<Storage, "setItem" | "removeItem"> | null, pref: ThemePref): void` (`system` removes the key; never throws).
- Produces: `<ProjectBar current="learn" />` with the places Learn (`aria-current="page"` when current), Simulator, Docs, GitHub, in that order, each `<a data-place="learn|simulator|docs|github">`; narrow screens (< 760px) show a menu button revealing the same four places and the theme control, with text labels.

- [ ] **Step 1: Write the failing tests**

`tests/unit/theme.test.ts` (jsdom):
```ts
test("readPref", () => {
  expect(readPref(null)).toBe("system");
  expect(readPref({ getItem: () => "dark" })).toBe("dark");
  expect(readPref({ getItem: () => "purple" })).toBe("system");
  expect(readPref({ getItem: () => { throw new Error("blocked"); } })).toBe("system");
});
test("applyPref", () => {
  applyPref(document, "dark");
  expect(document.querySelector('meta[name="color-scheme"]')!.getAttribute("content")).toBe("dark");
  expect(document.documentElement.dataset.theme).toBe("dark");
  applyPref(document, "system");
  expect(document.querySelector('meta[name="color-scheme"]')!.getAttribute("content")).toBe("light dark");
  expect(document.documentElement.hasAttribute("data-theme")).toBe(false);
});
```
`tests/e2e/project-bar.spec.ts`:
- places in order `learn, simulator, docs, github` with hrefs `./` (or the base), `course.landing`, `course.docs`, `course.repo`; Learn has `aria-current="page"`.
- clicking Dark sets `localStorage["ks-theme"] = "dark"` and `html[data-theme=dark]`; reload keeps it; System removes the key.
- the `<script>` immediately following `meta[name="color-scheme"]` in the served HTML is inline (no `src`, no `type=module`, no `defer`).
- Review Focus 3: with `page.addInitScript(() => { Object.defineProperty(window, "localStorage", { get() { throw new Error("blocked"); } }); })`, no `pageerror` events, `meta[name=color-scheme]` is `light dark`, and clicking Dark still sets `data-theme=dark`.
- at 320×640: `document.documentElement.scrollWidth <= 320`; the menu button opens a menu containing the four places and the theme control; Escape closes it and focus returns to the button.

- [ ] **Step 2: Run to see them fail**

Run: `pnpm vitest run tests/unit/theme.test.ts`
Expected: FAIL, module not found.

- [ ] **Step 3: Implement**

`theme.ts` as in Interfaces; the head script is the minimal inline equivalent of `readPref` + `applyPref` (wrapped in `try`), kept under 400 bytes. `ThemeControl` is a three-button group (`aria-pressed`) labelled via `t("theme.*")`; it listens to `storage` events to stay in sync. ProjectBar styles use `tokens.css` variables only.

- [ ] **Step 4: Run the tests**

Run: `pnpm vitest run tests/unit/theme.test.ts && pnpm e2e tests/e2e/project-bar.spec.ts`
Expected: pass.

- [ ] **Step 5: Commit**

```bash
git add -A
git commit -m "feat: add the shared project bar and the ks-theme preference"
```

---

### Task 3: Curriculum data, home and chapter pages

**Files:**
- Create: `scripts/import-curriculum.ts`, `src/curriculum/chapters.ts`, `src/curriculum/en.yaml`, `src/curriculum/urls.ts`
- Create: `src/pages/index.astro` (replace placeholder), `src/pages/[chapter]/index.astro`, `src/components/ChapterList.astro`
- Test: `tests/unit/curriculum.test.ts`, `tests/e2e/home.spec.ts`

**Interfaces:**
- Produces: `interface LessonRef { id: string; slug: string; status: "ready" | "soon" }`, `interface ChapterDef { id: string; slug: string; lessons: LessonRef[] }`, `chapters: ChapterDef[]` (ids `"00"`..`"20"`, lesson ids like `"4.4"`).
- Produces: `chapterPath(c: ChapterDef): string` → `` `${c.id}-${c.slug}/` `` and `lessonPath(c: ChapterDef, l: LessonRef): string` → `` `${c.id}-${c.slug}/${l.id.replace(".", "-")}-${l.slug}/` `` (relative to the base). Lesson 4.4 is `04-workloads/4-4-replicasets-deployments/`.
- Produces: `src/curriculum/en.yaml` with `chapters.<id>.{title,purpose}` and `lessons.<id>.{title,purpose}`.

- [ ] **Step 1: Generate the data**

`scripts/import-curriculum.ts <path-to-report>` reads `~/Downloads/algo-lab-humanized/reports/Kubernetes learning site pensum.md`: chapter headings `### NN Title` and table rows `| NN.M | **Title.** Purpose |`; writes `chapters.ts` (slugs kebab-case from titles, `status: "soon"` except `4.4` → `"ready"`) and `en.yaml`. Lesson id `04.4` becomes `4.4`; chapter `00` lessons become `0.1`…`0.11`. Run it once (`node scripts/import-curriculum.ts "<report path>"`) and commit its output and the script.
Expected: 21 chapters, 148 lessons.

- [ ] **Step 2: Write the failing tests**

`tests/unit/curriculum.test.ts`:
```ts
test("curriculum shape", () => {
  expect(chapters).toHaveLength(21);
  expect(chapters.flatMap((c) => c.lessons)).toHaveLength(148);
  const ids = chapters.flatMap((c) => c.lessons.map((l) => l.id));
  expect(new Set(ids).size).toBe(ids.length);
  expect(chapters.flatMap((c) => c.lessons).filter((l) => l.status === "ready").map((l) => l.id)).toEqual(["4.4"]);
  const ch4 = chapters.find((c) => c.id === "04")!;
  expect(lessonPath(ch4, ch4.lessons.find((l) => l.id === "4.4")!)).toBe("04-workloads/4-4-replicasets-deployments/");
});
```
Plus: every chapter and lesson id has a non-empty `title` and `purpose` in `en.yaml`.

`tests/e2e/home.spec.ts`: home shows 21 chapter headings; lesson 4.4 is a link to its path; a "soon" lesson is not a link and carries the "coming soon" label from `en.yaml`; the chapter 04 page lists 9 lessons and a checkpoint that names CKAD and CKA and links `course.landing + course.landingAnchors.examCkad`; axe finds no serious or critical violations on both pages in light and dark.

- [ ] **Step 3: Run to see them fail**

Run: `pnpm vitest run tests/unit/curriculum.test.ts`
Expected: FAIL until the pages and helpers exist (data tests may already pass after Step 1).

- [ ] **Step 4: Implement the pages**

Home per Spec §7: intro paragraph, "Start here" (chapter 00, coming soon), "Jump to the ready lesson" (4.4), then chapters. Chapter page per Spec §7. Both use `Base.astro` and `ProjectBar`.

- [ ] **Step 5: Run the tests**

Run: `pnpm vitest run tests/unit/curriculum.test.ts && pnpm e2e tests/e2e/home.spec.ts`
Expected: pass.

- [ ] **Step 6: Commit**

```bash
git add -A
git commit -m "feat: add the 21-chapter curriculum, home and chapter pages"
```

---

### Task 4: Scene engine geometry and primitives

**Files:**
- Create: `src/engine/iso.ts`, `src/engine/shapes.ts`, `src/styles/scene.css`
- Create: `public/icons/k8s/{pod,rs,deploy,svc}.svg` (from `https://github.com/kubernetes/community/tree/master/icons/svg/resources/unlabeled`), `src/engine/icons.ts`
- Test: `tests/unit/iso.test.ts`, `tests/unit/shapes.test.ts`

**Interfaces:**
- Produces: `type Pt = [number, number]`; `TILE = 40`; `iso(x: number, y: number, z: number, scale = TILE): Pt` = `[(x - y) * cos(30°) * scale, (x + y) * 0.5 * scale - z * scale]`.
- Produces: `interface BoxSpec { x: number; y: number; z: number; w: number; d: number; h: number; kind: string }`; `boxFaces(b: BoxSpec): { top: Pt[]; left: Pt[]; right: Pt[] }` (each 4 points, top = z+h plane, left = the y+d face, right = the x+w face); `drawBox(parent: SVGGElement, b: BoxSpec): SVGGElement` (`<g class="box box--{kind}">` with polygons `.face-left`, `.face-right`, `.hatch` over the right face, `.face-top`, in that paint order).
- Produces: `decalMatrix(x: number, y: number, z: number, w: number, d: number): [number, number, number, number, number, number]` mapping the unit square onto the top-face parallelogram; `drawDecal(parent, iconId: "pod" | "rs" | "deploy" | "svc", x, y, z, w, d): SVGGElement`.
- Produces: `drawSticker(parent: SVGGElement, anchor: Pt, offset: Pt, title: string, sub?: string): SVGGElement` (class `sticker`, leader line, rounded box with offset shadow, sized from text metrics); `drawLink(parent: SVGGElement, from: Pt, via: Pt, to: Pt): SVGPathElement` (class `owner-link`); `fitViewBox(svg: SVGSVGElement, nodes: SVGGraphicsElement[], pad: number): void`.
- Produces: scene CSS tokens in `scene.css` using `light-dark()`: `--ink`, `--face-{kind}-{top|left|right}` for kinds `deploy`, `rs`, `pod-old`, `pod-new`, `--status-starting`, `--status-ready`, `--hatch`; strokes `vector-effect: non-scaling-stroke` with `stroke-width` ≥ 1.5px.

- [ ] **Step 1: Write the failing tests**

```ts
test("iso projection", () => {
  const c = Math.cos(Math.PI / 6);
  expect(iso(1, 0, 0)).toEqual([c * 40, 20]);
  expect(iso(0, 1, 0)).toEqual([-c * 40, 20]);
  expect(iso(0, 0, 1)).toEqual([0, -40]);
});
test("box faces share edges", () => {
  const f = boxFaces({ x: 0, y: 0, z: 0, w: 2, d: 1, h: 1, kind: "rs" });
  expect(f.top).toContainEqual(iso(2, 1, 1));
  expect(f.right).toContainEqual(iso(2, 0, 0));
  expect(f.left).toContainEqual(iso(0, 1, 0));
});
test("decal maps unit square corners", () => {
  const [a, b, c, d, e, f] = decalMatrix(1, 2, 0.5, 3, 2);
  const map = (u: number, v: number) => [a * u + c * v + e, b * u + d * v + f];
  expect(map(0, 0)).toEqual(iso(1, 2, 0.5));
  expect(map(1, 0)).toEqual(iso(4, 2, 0.5));
  expect(map(0, 1)).toEqual(iso(1, 4, 0.5));
});
```
Use `toBeCloseTo` per component where floating point requires it. In `shapes.test.ts` (jsdom): `drawBox` appends exactly 4 polygons in the paint order above; `drawSticker` returns a group containing a line, two rects and the title text.

- [ ] **Step 2: Run to see them fail**

Run: `pnpm vitest run tests/unit/iso.test.ts tests/unit/shapes.test.ts`
Expected: FAIL, modules not found.

- [ ] **Step 3: Implement** per Interfaces. Icons are inlined once per page as `<symbol id="k8s-{name}">` by `icons.ts` (`iconSymbols(): string`), not fetched at runtime.

- [ ] **Step 4: Run the tests**

Expected: pass.

- [ ] **Step 5: Commit**

```bash
git add -A
git commit -m "feat(engine): add isometric projection and drawing primitives"
```

---

### Task 5: Timeline, motion and the scene runner

**Files:**
- Create: `src/engine/timeline.ts`, `src/engine/motion.ts`, `src/engine/scene.ts`
- Test: `tests/unit/timeline.test.ts`, `tests/unit/scene.test.ts`

**Interfaces:**
- Consumes: primitives from Task 4 (through lesson scene scripts, not directly).
- Produces (`timeline.ts`): `type PhaseAction = "enter" | "ready" | "terminate" | "remove" | "pulse" | "show" | "hide" | "dim" | "undim" | "stamp"`; `interface Phase { at: number; actor: string; action: PhaseAction; duration: number }`; `type Timeline = Phase[]`; `MAX_STEP_MS = 5000`; `sortTimeline(t: Timeline): Timeline` (stable by `at`); `timelineEnd(t: Timeline): number` (max of `at + duration`, 0 for empty).
- Produces (`scene.ts`): `interface SceneScript<S> { build(root: SVGGElement): Map<string, SVGGElement>; render(actors: Map<string, SVGGElement>, state: S): void; plan(from: S, to: S): Timeline; reduce(state: S, phase: Phase): S }`; `interface Animator { play(el: SVGGElement, phase: Phase, reduced: boolean): Animation | null; finish(el: SVGGElement): void }`; `createScene<S>(svg: SVGSVGElement, script: SceneScript<S>, opts?: { animator?: Animator; reducedMotion?: () => boolean }): SceneHandle<S>` where `interface SceneHandle<S> { show(to: S, o?: { from?: S; animate?: boolean }): Promise<void>; onPhase(cb: (phase: Phase | null, state: S) => void): () => void; destroy(): void }`. `onPhase` fires after each phase with the reduced state, and once with `phase = null` when the target is settled.
- Produces (`motion.ts`): `waapiAnimator: Animator`. Keyframes per action using only `transform`/`opacity`; with `reduced = true`, every action is an opacity change of 150ms at the same `at`, so order is preserved.

Behaviour of `show`: with `animate: false` or no `from`, it calls `render(actors, to)` and emits one settled event. With `animate: true`, it plays `plan(from, to)` in order, applying `reduce` after each phase to emit events. When `show` is called while another call is playing, the running animations are finished instantly (`animator.finish`), the previous target is rendered, and then the new call proceeds as above (played if `animate: true`, rendered if not). The promise of the interrupted call resolves; no `show` promise ever rejects.

- [ ] **Step 1: Write the failing tests**

`timeline.test.ts`: `sortTimeline` keeps the order of phases with equal `at`; `timelineEnd([])` is 0; `timelineEnd([{at:100,duration:300,...}])` is 400.

`scene.test.ts` (jsdom, with a fake `SceneScript<number>` whose state is a counter, `plan(a,b)` = one phase per increment 100ms apart, `reduce` = +1, and a fake `Animator` whose `play` returns an object with a `finished` promise you resolve manually):
- `show(3, { from: 0, animate: true })` emits states 1, 2, 3 then a settled event with 3, in that order.
- Review Focus 1: call `show(3, {from:0, animate:true})`, then immediately `show(5, {from:3, animate:true})`; both promises resolve; the last emitted settled state is 5; `render` was last called with a state ≤ 5 and the events after the second call are 4, 5, settled 5.
- `show(7, { animate: false })` calls `render` with 7 and emits exactly one settled event.

- [ ] **Step 2: Run to see them fail**

Run: `pnpm vitest run tests/unit/timeline.test.ts tests/unit/scene.test.ts`
Expected: FAIL, modules not found.

- [ ] **Step 3: Implement** per Interfaces. The runner schedules phases by `at` using the animator's `Animation.finished` promises and `setTimeout` for gaps; no `requestAnimationFrame` loop.

- [ ] **Step 4: Run the tests**

Expected: pass.

- [ ] **Step 5: Commit**

```bash
git add -A
git commit -m "feat(engine): add timelines, motion and the scene runner"
```

---

### Task 6: Lesson model and validation

**Files:**
- Create: `src/lessons/define.ts`, `src/lessons/load.ts`, `src/lessons/registry.ts`
- Test: `tests/unit/lesson-model.test.ts`

**Interfaces:**
- Consumes: `SceneScript<S>` (Task 5), `chapters` (Task 3).
- Produces: `interface FactValue { id: string; value: number; max?: number }`; `interface LessonDef<S> { id: string; chapter: string; slug: string; verifiedAgainst?: string; checkedOn?: string; maxAgeDays?: number; maturity: { api: string; stage: "Alpha" | "Beta" | "GA" | "Deprecated"; since: string }[]; exam: { cert: string; bank: string; domain: string; weight: number } | null; sources: { title: string; url: string; publisher: string }[]; code: { file: string; language: "yaml"; lines: string[] }; steps: { id: string; state: S; lines: number[] }[]; scene: SceneScript<S>; facts(state: S): FactValue[] }`.
- Produces: `interface StepText { label: string; kind: "Concept" | "Action" | "Rule" | "Process" | "Recap"; body: string[]; note?: { title: string; text: string }; cmd?: string; sceneAlt: string }`; `interface LessonText { title: string; summary: string; steps: Record<string, StepText>; facts: Record<string, { label: string; formula?: string }>; codeComments?: Record<string, string> }`.
- Produces: `defineLesson<S>(def: LessonDef<S>): LessonDef<S>` (throws `LessonError` listing every structural problem); `validateLessonText(def: LessonDef<unknown>, text: LessonText): void` (throws `LessonError` listing every text problem); `class LessonError extends Error { problems: string[] }`.
- Produces: `registry: Record<string, () => Promise<{ def: LessonDef<unknown>; text: LessonText }>>` keyed by lesson id, built with `import.meta.glob("./**/lesson.ts")` and the sibling `en.yaml`; `loadLesson(id: string): Promise<{ def; text }>` runs both validators.

Rules: exactly one of `verifiedAgainst` / `checkedOn`; `checkedOn` requires `maxAgeDays`; `sources` non-empty; step ids unique; every `lines` entry within `1..code.lines.length`; the lesson's chapter and slug exist in `chapters`; every step id has text; every step text has a non-empty `sceneAlt`; `body` allows only `<b>`, `</b>`, `<code>`, `</code>` tags; every fact id returned by `facts(steps[0].state)` has a label.

- [ ] **Step 1: Write the failing tests**

One passing minimal fixture lesson (`state: number`, two steps), then one test per rule above, each mutating the fixture and asserting `LessonError.problems` contains a message naming the rule (for example `step "two" has no sceneAlt`, `line 9 is outside deployment.yaml (6 lines)`, `body of step "one" uses <i>`).

- [ ] **Step 2: Run to see them fail**

Run: `pnpm vitest run tests/unit/lesson-model.test.ts`
Expected: FAIL, module not found.

- [ ] **Step 3: Implement** per Interfaces.

- [ ] **Step 4: Run the tests**

Expected: pass.

- [ ] **Step 5: Commit**

```bash
git add -A
git commit -m "feat: add the lesson model with build-time validation"
```

---

### Task 7: Lesson 4.4 content and scene script

**Files:**
- Create: `src/lessons/04-workloads/4-4-replicasets-deployments/lesson.ts`, `scene.ts`, `en.yaml`
- Test: `tests/unit/lesson-4-4.test.ts`

**Interfaces:**
- Consumes: `defineLesson`, `SceneScript`, primitives, `Phase`.
- Produces: `type PodState = "absent" | "starting" | "ready" | "terminating"`; `interface DeployState { image: "1.27" | "1.28"; current: "a" | "b"; a: PodState[]; b: PodState[]; bVisible: boolean; stampA: boolean }` (ReplicaSet `a` = nginx:1.27, `b` = nginx:1.28, three Pod slots each); `deployScene: SceneScript<DeployState>`; fact ids `running`, `available`, `terminating`, `rsA`, `rsB` with maxima 4, 3, —, 3, 3.

Content (Spec §10): the eight steps in order with ids `one-rs`, `new-template`, `surge`, `ready-retire`, `cycle-2`, `cycle-3`, `rollback`, `recap`. The manifest is the mockup's plus `revisionHistoryLimit: 10` and a `readinessProbe` (`httpGet: { path: /, port: 80 }`); step `ready-retire` highlights the probe lines; step `one-rs` highlights `replicas: 3`. Rollback ends with `a` at three ready Pods and `b` at zero, `current: "a"`. Facts are labelled "Pods and ReplicaSets" in `en.yaml`; the strip shows running (limit `replicas + maxSurge = 4`), available (floor `replicas − maxUnavailable = 3`), terminating, and each ReplicaSet's count. Sources: kubernetes.io Deployments (`https://kubernetes.io/docs/concepts/workloads/controllers/deployment/`), ReplicaSet (`https://kubernetes.io/docs/concepts/workloads/controllers/replicaset/`), the Deployment API reference (`https://kubernetes.io/docs/reference/kubernetes-api/workload-resources/deployment-v1/`), CKAD curriculum v1.37 (`https://github.com/cncf/curriculum/blob/master/CKAD_Curriculum_v1.37.pdf`). Before writing any sentence about the Deployment terminating-replicas status field, confirm its stage and version on kubernetes.io and cite that page; if it cannot be confirmed, leave it out. `verifiedAgainst: "1.37"`, maturity `{ api: "apps/v1", stage: "GA", since: "1.9" }`, exam `{ cert: "CKAD", bank: "ckad-mock-01", domain: "Application Deployment", weight: 20 }`.

- [ ] **Step 1: Write the failing tests**

```ts
const fold = (from: DeployState, to: DeployState) => {
  const states: DeployState[] = [];
  let s = from;
  for (const p of deployScene.plan(from, to)) { s = deployScene.reduce(s, p); states.push(s); }
  return { states, end: s };
};
const notTerminating = (s: DeployState) =>
  [...s.a, ...s.b].filter((p) => p === "starting" || p === "ready").length;

test("every adjacent step obeys the controller's limit and lands on its target", async () => {
  const { def } = await loadLesson("4.4");
  for (let i = 1; i < def.steps.length; i++) {
    const { states, end } = fold(def.steps[i - 1].state, def.steps[i].state);
    for (const s of states) expect(notTerminating(s)).toBeLessThanOrEqual(4);
    for (const s of states) expect([...s.a, ...s.b].filter((p) => p === "ready").length).toBeGreaterThanOrEqual(3);
    expect(end).toEqual(def.steps[i].state);
    expect(timelineEnd(deployScene.plan(def.steps[i - 1].state, def.steps[i].state))).toBeLessThanOrEqual(MAX_STEP_MS);
  }
});
test("surge happens before retire in every cycle", () => { /* in plan(surge→ready-retire) and each cycle, the first "enter" on b precedes the first "terminate" on a */ });
test("facts match the scene", () => { /* for every folded state, facts().running === notTerminating(state) and facts().terminating === count of "terminating" */ });
test("lesson text is complete", async () => { await expect(loadLesson("4.4")).resolves.toBeTruthy(); });
```

- [ ] **Step 2: Run to see them fail**

Run: `pnpm vitest run tests/unit/lesson-4-4.test.ts`
Expected: FAIL, lesson not found in the registry.

- [ ] **Step 3: Implement** `scene.ts` (`build` draws the Deployment slab with the deploy decal, two ReplicaSet slabs with rs decals, three Pod boxes per slab with pod decals and a status light, owner links, stickers; `render` sets each actor's classes and visibility for a state; `plan` emits per cycle: pulse on the owner link → `enter` new Pod (starting) → `ready` → `terminate` old Pod → `remove`; the final step stamps "rev 1" on `a` and draws ghost outlines), then `lesson.ts` and `en.yaml` with every string, including a `sceneAlt` per step that names what is on screen ("ReplicaSet web-5f6b8 has one starting Pod; web-7d9c4 still has three ready Pods.").

- [ ] **Step 4: Run the tests**

Expected: pass.

- [ ] **Step 5: Commit**

```bash
git add -A
git commit -m "feat(lesson): add 4.4 ReplicaSets and Deployments with its scene"
```

---

### Task 8: The lesson page

**Files:**
- Create: `src/pages/[chapter]/[lesson].astro`, `src/components/{LessonStage,StepPanel,CodePanel,FactsStrip,StepControls,LessonNav,Sources,MaturityBadge}.astro`, `src/client/lesson.ts`
- Modify: `src/styles/global.css` (view transitions), `src/i18n/en.yaml`
- Test: `tests/e2e/lesson.spec.ts`, `tests/e2e/lesson-a11y.spec.ts`

**Interfaces:**
- Consumes: `loadLesson`, `registry`, `createScene`, `waapiAnimator`, `chapters`, `lessonPath`, `ProjectBar`, `t`.
- Produces: DOM contract used by tests and later lessons: `[data-lesson]` root; `ol[data-steps] > li[data-step-id]` (all step texts, server-rendered); `svg[data-scene]` with `aria-labelledby="scene-alt"`; `#scene-alt`; `[data-facts] [data-fact-id]` each with `[data-value]`; `[data-controls] button[data-go="back|next"]` and `button[data-step-dot]` with `aria-current="step"` on the current one; `#lesson-live` (`aria-live="polite"`); `[data-code] li[data-line]` with `.is-hl`; `[data-captions]` caption list.

Page structure per Spec §4: breadcrumb and lesson switcher (`<details>` list of the chapter's lessons, at every width); title, maturity badges, "verified against 1.37"; stage (scene, facts strip, controls) with the step panel beside it at ≥ 900px and below it otherwise; code panel; sources with the icon credit. Without JavaScript, every step is listed in order and the scene shows the last step. The client script (`src/client/lesson.ts`) hides non-current steps, wires the controls, keys (← → only when `document.activeElement` is inside `[data-lesson]` and not inside `[data-code]`), `#step-N` read on load and on `hashchange` (clamped to 1..N, non-numbers → 1) and written with `history.replaceState`, live announcement `t("lesson.announce", { n, total, label, alt })`, adjacent steps animated and jumps rendered directly, the code panel scrolled so the first highlighted line is centred within the panel. Narrow layout: below 900px the stage is `position: sticky; top: 0; max-height: 60vh` containing the scene, a one-line facts summary and the controls; when `(max-height: 479px)` it is not sticky and `StepPanel` shows its own Back/Next. Stickers whose rendered font size would be under 12px are hidden and `[data-captions]` is shown. Cross-document view transitions inside `@media (prefers-reduced-motion: no-preference)` with `view-transition-name` on the stage.

- [ ] **Step 1: Write the failing tests**

`tests/e2e/lesson.spec.ts` (URL from `lessonPath`), at 1440×900 unless stated:
- 8 step dots; Next steps through all 8; the last step's text is the Recap.
- After Next from step 3 to 4, `[data-fact-id=running] [data-value]` reads 4 at some point during the transition and 3 when settled; no Pod group is visible beyond what `facts` reports at settle.
- Review Focus 1: press Next 5 times within 500ms from step 1; after 6s the current dot is 6 and the facts equal step 6's settled facts.
- `#step-4` opens step 4. Review Focus 2: `#step-0` and `#step-abc` open step 1, `#step-99` opens step 8; going back in history restores the previous step; no `pageerror`.
- `#lesson-live` text after Next contains "Step 2 of 8" and step 2's `sceneAlt`.
- In step 1 the `replicas: 3` line is highlighted and inside the code panel's visible box.
- At 390×844: the scene and `button[data-go=next]` are both inside the viewport on every step; no horizontal scroll at 320×640. Review Focus 5: at step 5 resize 1440 → 390 → 740×360: still step 5; at 740×360 the stage's computed `position` is not `sticky` and the step panel's own Next exists.
- Every visible `.sticker text` has a rendered font size ≥ 12px, or `[data-captions]` is visible.
- Review Focus 4: with `javaScriptEnabled: false`, all 8 step titles and the code are visible.
- With `page.emulateMedia({ reducedMotion: "reduce" })`, stepping 3 → 4 settles to the same facts and DOM classes as without it.

`tests/e2e/lesson-a11y.spec.ts`: axe (serious and critical = 0) on step 1 and step 8, light and dark, 1440 and 390; Tab reaches Back, the dots and Next with a visible focus outline.

- [ ] **Step 2: Run to see them fail**

Run: `pnpm e2e tests/e2e/lesson.spec.ts`
Expected: FAIL, 404 for the lesson URL.

- [ ] **Step 3: Implement** per Interfaces and Spec §4.

- [ ] **Step 4: Run the tests**

Run: `pnpm e2e tests/e2e/lesson.spec.ts tests/e2e/lesson-a11y.spec.ts`
Expected: pass.

- [ ] **Step 5: Look at it**

Open the lesson at 1440 and 390, light and dark, step through all 8 steps, and compare against the spec's visual rules (Spec §3 and §8): ink and owner links visible in dark, no grey "old" Pods, the final step's "rev 1" stamp visible. Fix anything off before committing.

- [ ] **Step 6: Commit**

```bash
git add -A
git commit -m "feat: add the lesson page with a sticky stage and step announcements"
```

---

### Task 9: Recap, Rehearse block and honest copy

**Files:**
- Create: `src/components/RehearseBlock.astro`, `src/client/copy.ts`
- Modify: `src/pages/[chapter]/[lesson].astro` (block after the Recap step; "Next lesson" disabled with "coming soon" when the next lesson is not ready), `src/i18n/en.yaml`
- Test: `tests/unit/copy.test.ts`, `tests/e2e/rehearse.spec.ts`

**Interfaces:**
- Consumes: `course`, lesson `exam`, `t`.
- Produces: `copyText(text: string, clip?: Pick<Clipboard, "writeText"> | undefined): Promise<"copied" | "failed">` (never rejects; `undefined` clipboard → `"failed"`).

Block copy per Spec §5, strings in `en.yaml`: "Tested in CKAD · Application Deployment (20% of the exam)"; requirements (Docker, about 9GB free RAM, about 12GB for CKA); commands `git clone https://github.com/Camilool8/kubestronaut-sim.git`, `cd kubestronaut-sim`, `./sim up ckad-mock-01`; links "How the simulator grades" (`course.landing + course.landingAnchors.grading`), "The CKAD mock" (`course.landing + course.landingAnchors.examCkad`), "Install guide" (`course.install`); secondary "Sim already running? Open the drill" (`course.drill("ckad-mock-01", "Application Deployment")`). The block renders only when `exam` is non-null and only after the Recap step is reached (it is in the server HTML for no-JS readers).

- [ ] **Step 1: Write the failing tests**

`copy.test.ts`: resolves `"copied"` when `writeText` resolves; `"failed"` when it rejects; `"failed"` when the clipboard is `undefined`.
`rehearse.spec.ts`: on step 8 the block is visible with the three commands in order and the four links with the exact hrefs above; with `navigator.clipboard` removed by an init script, clicking Copy shows the failure label and the live region says copying failed; with clipboard permission granted, it shows "Copied"; "Next lesson" is disabled and labelled coming soon.

- [ ] **Step 2: Run to see them fail**

Run: `pnpm vitest run tests/unit/copy.test.ts`
Expected: FAIL, module not found.

- [ ] **Step 3: Implement** per Interfaces.

- [ ] **Step 4: Run the tests**

Run: `pnpm vitest run tests/unit/copy.test.ts && pnpm e2e tests/e2e/rehearse.spec.ts`
Expected: pass.

- [ ] **Step 5: Commit**

```bash
git add -A
git commit -m "feat: hand learners to the simulator at the end of a lesson"
```

---

### Task 10: Freshness check, performance budget and the full gate

**Files:**
- Create: `src/lessons/freshness.ts`, `tests/unit/freshness.test.ts`, `tests/unit/freshness-gate.test.ts`, `tests/e2e/perf.spec.ts`
- Modify: `README.md` (how lessons are kept current)

**Interfaces:**
- Consumes: `registry`, `course.kubernetes`, `chapters`.
- Produces: `checkFreshness(lessons: { id: string; status: "ready" | "soon"; verifiedAgainst?: string; checkedOn?: string; maxAgeDays?: number }[], target: string, today: Date): string[]` (problem messages; ready lessons only; minor versions compared numerically, so `"1.9" < "1.37"`).

- [ ] **Step 1: Write the failing tests**

`freshness.test.ts`: `verifiedAgainst "1.36"` with target `"1.37"` → one problem naming the lesson; `"1.37"` → none; `"1.9"` vs `"1.37"` → a problem (numeric compare); `checkedOn "2026-07-01"`, `maxAgeDays 60`, today `2026-11-25` → a problem; a `soon` lesson is ignored.
`perf.spec.ts`: on lesson 4.4 at 390×844 with CPU throttled 4× via CDP (`Emulation.setCPUThrottlingRate`), LCP from a `PerformanceObserver` is under 2500ms and summed layout shift (without recent input) is under 0.1, measured after fonts load and after stepping to step 2.

- [ ] **Step 2: Run to see them fail**

Run: `pnpm vitest run tests/unit/freshness.test.ts`
Expected: FAIL, module not found.

- [ ] **Step 3: Implement** the function in `src/lessons/freshness.ts`, and the gate `tests/unit/freshness-gate.test.ts`: loads every ready lesson through `registry`, runs `checkFreshness(..., course.kubernetes, new Date())`, and expects `[]` (printing the problems in the failure message). The gate runs inside Vitest because `registry` uses `import.meta.glob`; `pnpm check` already runs Vitest.

- [ ] **Step 4: Run the full gate**

Run: `pnpm check`
Expected: `astro check` 0 errors, all Vitest tests (including the freshness gate) and all Playwright tests pass.

- [ ] **Step 5: Commit**

```bash
git add -A
git commit -m "chore: add the freshness check and the performance budget to pnpm check"
```
