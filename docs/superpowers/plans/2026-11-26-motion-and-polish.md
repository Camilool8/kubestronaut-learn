# Motion and Polish Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Steps play at a calm, readable pace in a fixed order (the camera settles first, then new objects fall in with weight and a squash), and the follow-ups parked during the lesson-experience build are closed.

**Architecture:** Motion values live in `src/engine/motion.ts` (keyframes, easings, durations); the choreography of camera and scene lives in `show()` in `src/client/lesson.ts`; lesson plans (`scene.ts` per lesson) place beats in time using `ACTION_MS` and a beat gap. Follow-ups are small, file-local fixes with a test each.

**Tech Stack:** Astro 7, TypeScript, Web Animations API, Vitest (jsdom), Playwright.

**Spec:** `docs/superpowers/specs/2026-11-25-lesson-page-layout-design.md` (layout and camera) and `docs/superpowers/specs/2026-11-25-course-foundation-design.md` (engine). The motion values below supersede the foundation plan's "200-450ms per action" and "5000ms per step" rules; the user asked for Algo Lab's pacing (measured in `~/Downloads/algo-lab-humanized/reports/Algo Lab behaviour study.md`, "Motion timing summary" and "The automatic camera"). Implementers do not open anything under `~/Downloads/algo-lab-humanized/`; the values they need are copied here.

## Why

The user: "every step animation feels rushed ... Algo Lab first fixes the angle view, then ease-in animation for the new object appearance, all flawless and smooth."

Measured on 4.4 at 1440x900 (2026-11-26): a Pod's drop-and-squash runs 450ms on one ease-out curve (no gravity, the squash is barely visible); the Surge step is over in 474ms; on "New template" the ReplicaSet appears first and the camera then reframes for 534ms afterwards, so the view moves after the newcomer has landed. Algo Lab: default tween 560ms cubic in-out, drop 480ms on a gravity ease then a 460ms damped squash, pop-ins 400ms from 30% scale with overshoot, opacity reaches full in the first 40% of a tween, and the camera widens before something new appears.

## Global Constraints

- Only `transform` and `opacity` animate on scene actors (compositor only). Unchanged.
- Reduced motion: unchanged behaviour. Every phase is a 150ms opacity change at the same `at`; the camera snaps.
- Local git only. Branch `feat/course-foundation`. Conventional commits. No push.
- Never open or copy anything under `~/Downloads/algo-lab-humanized/`.
- `pnpm check` (astro check, unit, e2e) green at the end of every task.
- Copy rules: English, plain statements; no new user-facing claims.

## Review Focus

1. Interrupting a step mid-camera-move (press Next twice fast, or Back during the widen): the second request must start from where the camera is, never jump back, and the scene must end on the latest step. Test in Task 1.
2. Jumping several steps (tracker click) renders without animation; the camera must still frame the target once, without a widen-then-tighten double move. Test in Task 1.
3. Reduced motion: the new choreography must not add the settle pause or any delay. Test in Task 1.
4. The longest step (Roll back) must stay under the new cap and never leave `[data-busy]` set after it ends. Test in Task 1.
5. Phone 390x844 on arrival at scrollY 0: the step card's last line is not under the fixed bottom bar. Test in Task 2.

**Decision (2026-11-26), Review Focus 5: the phone card may sit under the bar on arrival.** At 390x844 on step 1 at scrollY 0, the
step card's lower part sits under the fixed bottom bar until the stage pins: the card ends at 932px against the bar's
top at 793px, and at 532px once the stage is pinned. The card's own scroll chains to the page, so a swipe on it scrolls
the page and the card clears the bar. Two alternatives were tried and rejected: shrinking the card's cap (it costs
about 176px of pinned card on every step) and growing the card with the page's scroll (the content below it stands
still while the card grows). Not fixed; recorded as accepted.

---

### Task 1: Calm motion and camera-first choreography

**Files:**
- Modify: `src/engine/motion.ts`, `src/engine/timeline.ts`, `src/lessons/04-workloads/4-4-replicasets-deployments/scene.ts`, `src/client/lesson.ts` (`show()` and its helpers only), `docs/visual-vocabulary.md` (add a "Motion" section), `README.md` (5000ms mention)
- Test: `tests/unit/motion.test.ts`, `tests/unit/timeline.test.ts`, `tests/unit/lesson-contract.test.ts`, `tests/e2e/camera.spec.ts`

**Interfaces:**
- Produces: `ACTION_MS` (same keys) with the values below; `BEAT_GAP_MS = 120` exported from `motion.ts`; `CAMERA_SETTLE_MS = 120` exported from `src/engine/camera.ts`; `MAX_STEP_MS = 8000`.
- Consumes: `createCamera`, `moveFor`, `fitFrame` (unchanged signatures).

**Values (exact):**

| action | ms | motion |
|---|---|---|
| enter | 940 | drop 40px over the first 480ms on a gravity ease-in `cubic-bezier(.55,0,1,.45)`; opacity 0 to 1 within the first 40% of the drop (by 192ms); then a damped squash over 460ms: `scale(1.08,.88)` on landing, `scale(.97,1.04)`, `scale(1.01,.99)`, rest, on `cubic-bezier(.2,.8,.2,1)` |
| stamp | 400 | from `scale(.3)` and opacity 0 to rest, `cubic-bezier(.34,1.56,.64,1)`; opacity full by 40% |
| show | 560 | opacity 0 to 1 and a 6px rise, `cubic-bezier(.65,0,.35,1)`; opacity full by 40% |
| hide | 420 | opacity to 0, `cubic-bezier(.65,0,.35,1)` |
| dim, undim | 420 | opacity, `cubic-bezier(.65,0,.35,1)` |
| pulse | 560 | `scale(1.06)` at 45%, back to rest, cubic in-out |
| ready | 520 | status light `scale(1.45)` at 40%, back to rest, ease-out |
| terminate | 560 | opacity to `TERMINATING_OPACITY`, cubic in-out |
| remove | 560 | lift 18px and fade, cubic in-out |

Per-segment easing uses the `easing` property on individual keyframes (Web Animations), with `linear` as the effect's overall easing where the keyframes carry their own. The opacity-by-40% rule may use a separate opacity keyframe offset or a second animation on the same element; the animator must track and release every animation it starts.

**Choreography in `show()` (lesson.ts):**
1. Animated step (`from` given): compute `wide = frameFor(contentFor([from, to]))` (what stays plus what comes). If the camera's move to `wide` is not skipped, move there first, then wait `CAMERA_SETTLE_MS`, then play the scene. Replace the current "only when the newcomer is outside the frame" check with this.
2. After the scene settles, frame `to` alone; this move happens only when something left (the frame shrank), so a step that only adds things ends without a camera move.
3. Jump (`animate: false`): one camera move to the target's frame, no widen.
4. Reduced motion: camera snaps, no settle pause.
5. Interrupts keep today's rules (token check after every await; camera cancels where it is).

**4.4 plan:** sequential beats in `planForward` start `BEAT_GAP_MS` after the previous beat ends (`t += ACTION_MS.x + BEAT_GAP_MS`). The rewind keeps its own short beats (`REWIND_MS`, `REWIND_GAP`) but `REWIND_MS` becomes 420. Every adjacent step pair must fit `MAX_STEP_MS`; if Roll back does not, overlap the next cycle's surge with the previous terminate (terminating Pods do not count toward the limit, per the plan's own comment).

- [ ] **Step 1: Write failing unit tests** in `tests/unit/motion.test.ts`: `ACTION_MS` equals the table; `enter` keyframes put the landing at offset `480/940` with the gravity easing on the segment before it, and opacity 1 at or before offset `0.4*480/940`; `show` and `stamp` reach opacity 1 by offset 0.4; `BEAT_GAP_MS === 120`. Replace the "200-450ms" test. In `timeline.test.ts`: `MAX_STEP_MS` is 8000.
- [ ] **Step 2: Write the failing e2e test** in `tests/e2e/camera.spec.ts`, "the camera settles before a newcomer moves": at 1440x900, on step 2 → 3 ("New template"), instrument `viewBox` changes and `document.getAnimations()` on `[data-actor]` per animation frame; assert the last viewBox change happens before the first actor animation starts, and no viewBox change follows the last actor animation. Add "a step that only adds things ends without a camera move" and the Review Focus 1-4 cases (interrupt mid-widen; jump does one move; reduced motion has no settle pause; Roll back clears `[data-busy]`).
- [ ] **Step 3: Run them** with `pnpm vitest run tests/unit/motion.test.ts tests/unit/timeline.test.ts` and `pnpm playwright test tests/e2e/camera.spec.ts`. Expected: FAIL on the new values and ordering.
- [ ] **Step 4: Implement** motion values, `MAX_STEP_MS`, `BEAT_GAP_MS`, `CAMERA_SETTLE_MS`, the 4.4 beat gaps and the `show()` choreography.
- [ ] **Step 5: Run `pnpm check`.** Expected: all green. Existing e2e tests that wait a fixed time for a step to settle must wait on `[data-busy]` being removed instead of a longer sleep.
- [ ] **Step 6: Document** the motion table and the camera-first order in `docs/visual-vocabulary.md` ("Motion"), and fix the 5000ms line in `README.md`.
- [ ] **Step 7: Commit** `feat(engine): calmer motion with weight, camera settles before newcomers`.

### Task 2: Phone and short-window layout follow-ups

**Files:**
- Modify: `src/styles/lesson.css`
- Test: `tests/e2e/layout.spec.ts`

- [ ] **Step 1: Failing tests** in `layout.spec.ts`: (a) 390x844 at scrollY 0 on 4.4 step 1 and on its longest step: the step card's bottom edge (or its scroll box's visible bottom) is at or above the fixed bottom bar's top; (b) 768x1024 tablet: stage, step card and bar all in view without page scroll; (c) the 860px-height boundary pair (859 and 861 tall at 1440 wide) both lay out without overlap; (d) a short wide window 1280x500: the step text's first line and Back/Next are reachable without the page scrolling past the stage; (e) `--card-max` is read with `getComputedStyle(...).getPropertyValue("--card-max")` resolved through a probe element, not recomputed in the test.
- [ ] **Step 2: Run** `pnpm playwright test tests/e2e/layout.spec.ts`. Expected: (a) and (d) FAIL, others may pass.
- [ ] **Step 3: Fix** in `lesson.css`: the phone card's cap accounts for the bar at scrollY 0 (the stage is not pinned yet); short wide windows drop the 16rem card floor and the 5-line code floor below 520px tall; `.lesson-stage-region`'s `contain: size` gets a `max-block-size` with `overflow: clip` so tall captions cannot overlap the tracker.
- [ ] **Step 4: Run `pnpm check`.** Expected: green.
- [ ] **Step 5: Commit** `fix(lesson): phone card clears the bar on arrival; short windows; stage containment`.

### Task 3: Data, practice and test-hygiene follow-ups

**Files:**
- Modify: `src/lessons/define.ts`, `course.config.ts`, the "About the mock exams" link on the checkpoint (`src/components/Checkpoint.astro`, with its anchor per cert), `tests/e2e/project-bar.spec.ts`
- Test: `tests/unit/` (the define/load test file that exists), `tests/e2e/practice.spec.ts`

- [ ] **Step 1: Failing tests:** `defineLesson` with an unknown `exam.cert` throws a message naming the cert and the known banks; each checkpoint's "About the mock exams" link points at its own cert's anchor on `/practice/`; in `project-bar.spec.ts`, replace the vacuous `removeItem` sub-check with one that clears storage via `localStorage.clear()` while the theme is System and asserts the page keeps following the OS scheme.
- [ ] **Step 2: Run** the three tests. Expected: FAIL (the project-bar one should fail if the guard is removed: confirm by temporarily commenting the guard, then restore).
- [ ] **Step 3: Implement** the validation, per-cert anchors (add the anchors on `/practice/` if missing), and fix the stale `banks` comment in `course.config.ts`.
- [ ] **Step 4: Run `pnpm check`.** Expected: green.
- [ ] **Step 5: Commit** `fix(practice): validate exam banks, per-exam anchors, a real storage test`.

### Task 4: Lesson client follow-ups (after Task 1)

**Files:**
- Modify: `src/client/lesson.ts`, `src/lessons/04-workloads/4-4-replicasets-deployments/scene.ts` (Service sticker only)
- Test: `tests/e2e/lesson.spec.ts`, `tests/e2e/camera.spec.ts`, `tests/e2e/lesson-a11y.spec.ts`

- [ ] **Step 1: Failing tests:** (a) clicking a step's source link keeps `#step-N` in the URL (the source is highlighted without changing the hash), and a reload opens that step; (b) the tracker is one tab stop with arrow-key roving (Left/Right move focus, Enter/Space go, Home/End); (c) at 1280x800, expanding Sources or About does not snap the code box back to the live lines; (d) a deep link to the last step whose fonts load late marks the lesson done only after the page is ready (no completion if it falls back); (e) at 390x844 step 1 the actors fill at least 60% of the stage height (no empty lower floor); (f) at 360x780 the Service sticker does not cover the Service block's top face and has no blank line under the third IP line.
- [ ] **Step 2: Run** them. Expected: FAIL.
- [ ] **Step 3: Implement.** For (e), let `frameContent` centre a frame clamped by `maxZoom` on the objects rather than on the full-scene fit when the clamp leaves empty floor; keep the 2x cap.
- [ ] **Step 4: Run `pnpm check`.** Expected: green.
- [ ] **Step 5: Commit** `fix(lesson): source links keep the step, roving tracker, steadier code box, phone framing`.

## Order

Tasks 1, 2 and 3 touch separate files and run in parallel worktrees (own `KS_E2E_PORT`). Task 4 touches `lesson.ts` and the 4.4 scene after Task 1 and runs once Task 1 is merged.
