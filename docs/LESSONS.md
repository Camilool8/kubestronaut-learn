# Writing a lesson

A lesson is one folder with three files. This page is the path from an empty folder to a published lesson, then the reference for each file.

Before you write a word, read [Writing a lesson](WRITING.md): who the reader is, how long a step may be, and how one lesson follows another.

Before you draw anything, read [Visual vocabulary](visual-vocabulary.md): it defines the shapes, colours and markers every scene shares. Then open the published lessons before and after yours and step through them: a lesson starts from what the learner has already seen ([Every lesson builds on the ones before it](visual-vocabulary.md#every-lesson-builds-on-the-ones-before-it)). If the lesson has an entry in [Lesson notes](lesson-notes.md), read that too: it holds the teaching move planned for it.

## The steps

1. Find the lesson in `src/curriculum/chapters.ts`. Its place there fixes the folder name.
2. Create the folder and its three files (below). Lesson 4.4, in `src/lessons/04-workloads/4-4-replicasets-deployments/`, is the full example.
3. Write `en.yaml`: every word the learner reads.
4. Write `lesson.ts`: the steps, the state each one settles on, the code, the facts and the sources.
5. Write `scene.ts`: the diagram.
6. Add the lesson's id to `READY` in `src/curriculum/ready.ts`. That publishes it.
7. If a published lesson comes later in the course and draws the same things, rebuild it on yours in the same pull request: its first step, its wording and what it no longer needs to introduce.
8. Run `pnpm check`.

## The folder

A lesson is one folder, named after its place in the curriculum (`src/curriculum/chapters.ts`):

```
src/lessons/<NN>-<chapter-slug>/<n>-<m>-<lesson-slug>/
  lesson.ts   structure: steps, states, code, facts, sources (export default defineLesson(...))
  scene.ts    the diagram: build, render, plan, reduce (a SceneScript)
  en.yaml     every word the learner reads
```

For example lesson 4.4 lives in `src/lessons/04-workloads/4-4-replicasets-deployments/`. The loader (`src/lessons/load.ts`) rejects a folder whose name, `id`, `chapter` or `slug` disagree with the curriculum.

## `lesson.ts`

`lesson.ts` calls `defineLesson` with:

- `id`, `chapter`, `slug` and exactly one freshness clock (see "Keeping lessons current").
- `sources`: each with an `id` (a short lowercase slug, unique in the lesson), `title`, `url` (`https://`) and `publisher`. Every claim in the text cites one, and every source must be cited by a step, the exam or a maturity entry.
- `maturity`: one entry per API the lesson teaches (`api`, `stage`, `since`), each with a `source` id that backs it.
- `exam` (or `null`): `cert` (`CKA`, `CKAD` or `KCNA`), `bank`, `domain`, `weight` and a `source` id (usually the exam curriculum).
  - Two practice checks run on load: `bank` must equal the cert's bank in `course.banks` (`course.config.ts`), and `domain` must be one of the domain names the chapter's checkpoint lists for that cert in `src/curriculum/chapters.ts` (codes, named in `src/curriculum/en.yaml` under `exams`).
  - A lesson in a chapter with no checkpoint for its cert cannot have that `exam`.
- `code`: the example file shown in the code panel, or `null` for a lesson with no manifest (a history or governance lesson): the page then has no code panel, and no step may highlight lines, rewrite them or comment on them. `codeLines(state)` may replace lines whose text depends on the state (4.4 swaps the image line), on the same clock as the facts. Its `language` is one of `yaml`, `helm` (YAML with `{{ }}` actions), `dockerfile`, `shell`, `json`, `toml`, `ini` (systemd units, sysctl files), `go` and `text` (uncoloured: command output, a Corefile, `/etc/hosts`); the list is `src/lessons/languages.ts`, and each has a line tokenizer in `src/client/syntax.ts` that uses the same seven colours.
- `steps`: an `id`, the scene `state` the step settles on, the code `lines` it highlights, and `sources`: the ids of the sources that back what the step's text claims (at least one, no duplicates). Read each paragraph against the source before you cite it. The last step's text must be a Recap.
- `facts(state)`: the numbers in the facts strip. Each fact may set `max` (a ceiling the value never passes, such as replicas + maxSurge) or `floor` (a minimum it never drops below, such as replicas - maxUnavailable), never both. Every step must return the same fact ids in the same order.

## `scene.ts`

`scene.ts` exports a `SceneScript`: `build(root, labels)` draws the actors once and returns them by id; `render(actors, state)` is pure and idempotent; `view(state)` says without the DOM what `render` records for each actor; `plan(from, to)` returns the timed phases of a move (forward and back); `reduce(state, phase)` applies one phase. Most of a scene is its state, its labels and builder calls; the drawing and the default rewind come from the engine.

- **Build with the builders** in `src/engine/builders.ts`. Positions are grid tiles (`src/engine/iso.ts`). Each builder declares what it draws, so the camera frames it.
  - `resource(parent, { kind, cls, at, size, icon, mark, sticker })` draws one object (contact shadow, optional marker under it, box, icon, sticker) in a group of its own, which is usually the actor.
    - `kind` is one of `BOX_KINDS` and names the object's role (`controller`, `set`, `pod`, `pod-alt`, `network`, `node`, `storage`, `config`, `container`, `control-plane`, and `chip` and `credential` for carried things); `icon` is one of `ICON_IDS` and names the resource (`src/engine/shapes.ts`).
    - A DaemonSet is a `controller` with its own icon, an Ingress a `network`.
    - `icon` is centred on the top face, or `{ id, at, size }` to place it (a slab's corner, clear of what stands on it).
  - `pod(parent, { kind, at, cls, size, icon, mark, id, sticker })` draws a Pod (`POD_SIZE`) with its status face (a lesson that looks inside one Pod gives it a `size`, a low slab its containers stand on, and an `icon` place in a corner; `podStatus(el, "absent")` on a shown Pod hides its status: not accepted yet); `kind` is `"pod"`, or `"pod-alt"` for one that differs from its neighbours (an older template). In `render`, call `podStatus(el, state)` with `"absent"`, `"pending"` (hollow light, dashed ring), `"starting"` (amber light, dashed ring), `"ready"` (green light, solid ring), `"terminating"` (hollow light, dotted ring, struck through, muted), `"succeeded"` (ink dot, solid ring, muted) or `"failed"` (red light, solid ring, crossed out), and `setOpacity(el, POD_OPACITY[state])`.
  - `slots(slab, { on, count, size, pitch })` lays out a row of places on a slab, draws a ghost in each and returns `at(i)` for the Pods that fill them.
  - `link(parent, from, to, { style, via, cls })` draws a link in a group of its own (the actor; `via` is one bend or a list of bends, to go round a block), in one of `LINK_STYLES`: `"owner"` (dotted: an owner to what it owns; the default, and what `ownerLink(parent, from, to, { via, cls })` draws), `"selector"` (dashed: a selector to what it matches), `"call"` (an arrow: who sends a request to whom) or `"mount"` (solid: a volume or config to the Pod that mounts it). `floor(root, extent)` draws the ground grid.
  - `stamp(parent, { at, text, template })` draws a tilted stamp sized for `text` (the widest it will show); `stampText(el, { n: 3 })` fills its template in `render`.
  - `region(parent, { at, size, shape, line, thin, fill, icon, sticker })` draws a line around other actors, or with `fill` a plate that holds them (a boundary, a Namespace with the `ns` icon, a ring). Draw it before what stands in it. `line` is one of `REGION_LINES`.
  - `chip(parent, { look, at, sticker })` draws a small flat thing another actor carries: `look` is `token` (a gold key), `identity` (a card with a head and shoulders) or `tag` (a luggage tag) (`CHIP_LOOKS`; `chipSize(look)` gives its footprint). It has no text; its word is its sticker.
  - `container(parent, { at, size, sticker })` draws a container (ribbed sides); `rim(group, box)` makes a slab a tray; `glyph(group, rings, at)` puts a sign on a top face for a thing with no icon of its own (`slotsGlyph`, `loopGlyph` in `src/engine/outlines.ts`).
  - `solid(parent, { kind, at, h, shape, marks, bands, icon, sticker })` draws an object that is not a box, from a plan outline in `src/engine/outlines.ts` (`disc(size)` is a cylinder: etcd, with `bands` for its stacked discs). `door(parent, { at, d, x, w, h })` draws a door on a block's front face: the API server is a `control-plane` block with the `api` icon and a door.
  - `lit(el, on)` lights an actor (render calls it, and `view` reports the same `lit`): its outline takes the highlight colour at twice the weight. Use it for the one thing a step is about, such as the API server every link ends at or the Pods a selector matches.
  - A sticker's text can change between steps: give the sticker `alts` (the other titles it will show, so its box is wide enough), call `stickerText(sticker, { title, sub })` (`src/engine/shapes.ts`) in `render`, and report the same `title` and `sub` in `view`. One actor then carries every wording.
  - `listSticker(parent, { anchor, offset, title, lines, widest, cls })` draws a sticker with room for `lines` sub lines (a Service's addresses); in `render`, `fillList(sticker, lines)` writes them and fits the box, and `view` reports them as `sub: padLines(lines, n)`.
  - `flow(loop, parent, { route, every, speed, reduced, before })` (beads along a route) and `spot(loop, root, rect, { ms, reduced })` (a short highlight plate) are runtime effects, started from the scene's `effects` hook (below).
    - They stop with the scene, leave the loop when done, and send nothing or only fade under reduced motion.
    - A spot goes under everything its parent holds (right after the floor), so pass the scene's root to light the ground under the actors; pass `before: <first actor>` to keep beads under the actors too.
  - For anything the builders do not cover, use `svgEl` and the primitives in `src/engine/shapes.ts`, and `declare` (`src/engine/bounds.ts`) the bounds of what you draw.
  - The camera frames where actors rest. A `move`'s `path` and `arc`, a `hop`, a `shake` and the stamp's boost on narrow stages are not in that bound, so they may cross the frame's edge while they play; keep them inside the space the steps already show.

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
- **`effects(fx, phase, state)`** (optional) starts runtime effects that are not actors.
  - The scene calls it with every phase (and the state after it) and every `(null, state)` event; `fx` is `{ loop, root, reduced }`: the scene's tween loop, the group `build` drew into, and the reduced-motion reading.
  - A played step leaves running effects alone, so the hook decides what to stop; a jump (several steps at once) and the end of the scene stop every effect at once, before the hook hears the jump's settled state.
  - The build-time scene never calls it.
  - For example, light the Service's floor when it appears and run traffic while it exists:

  ```ts
  let traffic: ReturnType<typeof flow> | null = null;

  function effects(fx: SceneEffects, phase: Phase | null, s: State) {
    if (phase?.actor === "svc" && phase.action === "show") void spot(fx.loop, fx.root, SVC, { reduced: fx.reduced });
    if (s.svc && !traffic?.live()) traffic = flow(fx.loop, fx.root, { route: [[0, 6, 0], [1.2, 5.7, 0.25]], every: 400, speed: 3, reduced: fx.reduced });
    if (!s.svc) traffic?.stop();
  }
  ```
- **A scene as pictures** (`pictures` in `src/engine/storyboard.ts`) is how every lesson is told unless it simulates a controller. Read "One idea, one picture, one move" in `docs/visual-vocabulary.md` first. Lesson 2.1 is the example, 4.1 the example of a scene where something changes in place.
  - The state names the picture. `HOLDS` lists the actors of each picture, `LIGHTS` what it lights, and `view` reads both. `pictures({ view })` returns `plan`, `reduce`, `free` and `still`: spread it into the scene.
  - Lay out with `seen(across, down, size, z)` from `src/engine/layout.ts`: how far right and how far down a block stands from the centre, as the reader sees it. Draw every picture about that centre and at about the same size.
  - The same thing at two sizes, or with and without its labels, is two actors in one place.
  - `told(from, to)` returns the rows of a move that is itself the lesson (4.1: a container that restarts), or null.
  - Traffic is `flow` with a `count`, started from `effects`, over within 5 seconds.
  - Judge it in motion: `node scripts/film-lesson.mjs <id> <dir>` films every click, Back, and three quick clicks; `shoot-lesson` then `sheet-lesson` put every step side by side; `zoom-lesson` takes the stage alone at three times the size, to check edges and small signs.
- **A scene as a storyboard** (`storyboard` in the same file) is the longer form, for a fixed sequence whose moves each have several beats.
  - The state is plain data: one field per thing that changes on screen. `STATES` holds each step's state by step id, in lesson order; `lesson.ts` uses the same objects.
  - `storyboard({ states, view, moves })` returns `plan` and `reduce`. `moves` holds, under `"<from id>><to id>"`, the rows of each move forward: a row is one beat or several that start together, and rows play in order. A beat is `{ actor, action, set }`: the actor plays the action, and the state takes `set` when it ends. Every field a move changes must be set by one of its beats.
  - Stepping back, and any move with no rows written, is a rewind made for you: the fields that differ change one at a time and each actor whose `view` changes plays a short beat.
  - Things that travel together (a Pod and what stands on it) are separate actors that share the same `at` in `view` and each get the same `move` beat in one row.
  - `scene.ts` also exports `facts(state)`; `scripts/draft-to-lesson.mjs <id>` then writes `lesson.ts` and a test that holds the scene to the draft's step ids and fact values.
  - Write `plan` by hand (below) only when the lesson simulates a controller with limits, as 4.4 does.
- **`view(state)`** returns, for every actor `build` returned, its resting opacity `o` (0 is hidden), its place `at` when `render` moves it with `place`, and its sticker's `sub` lines when `render` rewrites them.
  - The camera frames a step from `view` and the geometry the builders declared, without measuring the DOM, and the caption list follows it.
  - `render` must agree with `view` at every state a move passes through; `tests/unit/lesson-contract.test.ts` checks it.
- **`plan` is usually `directed({ forward, isForward, view, reduce })`** from `src/engine/plan.ts`.
  - Write `forward(from, to)`, the move the lesson teaches, and `isForward(from, to)`, which tells that move from a step back.
  - Stepping back defaults to `planDiff`: one short beat per actor whose view differs, 120ms apart, appearing actors first, then changes, then disappearing ones, each with an action your `reduce` turns into the actor's target view.
  - When no action does, `planDiff` uses the first one tried without a warning; the contract test's "every move lands on its target" fails for that lesson, so check it before writing `back`.
  - Pass `back` only when a plain rewind would break the lesson's limits or when the views cannot tell two states apart.
  - Lesson 4.4 keeps its own `planRewind` for both reasons: its controller limits (at most 4 Pods running, at least 3 available) must hold while stepping back, and a starting Pod and a ready one look the same in its view.

Visibility contract: `render` sets every actor's opacity with `setOpacity` from `src/engine/scene.ts` (never `display: none`, never removing nodes), which marks a hidden actor `data-hidden`; the page reads that attribute to list only the captions of actors on screen. Actor groups carry no `transform` attribute (motion owns it), and only `transform` and `opacity` animate. The scene is built at build time for the page without JavaScript and again in the browser, so `build` must not rely on element ids or on being called once. Stickers come from `resource` or `drawSticker`: they grow on narrow stages and slide inside the frame.

## `en.yaml`

`en.yaml` holds the text: `title`, `summary`, `steps.<id>` (`label`, `short`, `kind`, `body` with only `<b>` and `<code>`, optional `note`, `cmd` and `check` (a question whose answer stays closed) and `leadsTo` (on the last step, the question the next lesson answers), `sceneAlt`), optional `examDetails` (a list of `question`, `answer` and `source`, shown on the chapter page), optional `tryIt` (the exercise after the last step: `lead`, optional `needs`, and `steps` with `do`, `run` (one command per line), optional `see` and optional `file`, which has a `name` and either its `text` or `lesson: true` for the file in the code panel; the simulator's tasks beside it come from `practice.yaml`), `facts.<id>` (`label`, optional `short`, optional `formula`; a fact with a `short` is one of the counts shown on the stage, a fact without one appears in the facts card only; the card is drawn when a fact has a formula or no `short`), `factsTitle`, `sceneLabels` (one per key in the scene's `labelKeys`, with the placeholders its `labelParams` name) and `codeComments` (keyed by a line number of `code`). A step's `label` is its title and what the "Next" button before it says; its `short` names it under the step tracker's dots, at most 24 characters ("Surge"). A fact's `short` names it in the one line of counts under the picture ("running"); a countable name gives both its forms ("server|servers").

## Publish it

Mark the lesson ready by adding its id to `READY` in `src/curriculum/ready.ts` (one line). That publishes the page, lists it on the home page and links it as the previous lesson's Next lesson. A lesson is ready exactly when its folder exists: `tests/unit/curriculum.test.ts` fails if either side is missing. Re-importing the curriculum does not touch `ready.ts`.

Look at the lesson's cover too, the picture a shared link shows: `dist/cover/<chapter>/<lesson>.jpg` after a build. If the step on it does not say what the lesson is about, name a better one in `COVER_STEP` (`src/curriculum/covers.ts`).

## What the checks hold a lesson to

`pnpm check` runs these against every lesson:

- `tests/unit/lesson-contract.test.ts`, for every lesson folder: each adjacent step pair, forward and backward, folds onto its target, fits in 8000ms (`MAX_STEP_MS`) and comes out sorted; plans name only built actors; facts keep their ids and stay within `max` and `floor`; `render` is idempotent, sets no `transform` on actor groups and marks exactly the hidden actors `data-hidden`.
- `tests/unit/step-jumps-*.test.ts`, for every lesson folder: from any step to any other, and with a quick second click, no visible object changes place or brightness in one frame ("Nothing jumps, whichever step follows" in [visual-vocabulary.md](visual-vocabulary.md)).
- `tests/unit/lesson-continuity.test.ts`, across the published lessons in course order: an icon and a label's name keep the kind of block they first stood for, and the Pod changes between open and closed only at the steps listed there, whose text says so.
- `defineLesson` and `validateLessonText` (run on every load and at build time): structure, text completeness, markup, scene labels, fact labels, short labels, code line numbers, and citations (every id a step, the exam or a maturity entry names is a lesson source, and every source is cited).
- `checkPractice` (`src/lessons/load.ts`, run on every load): the exam's bank and domain agree with `course.banks` and the chapter's checkpoint.
- `tests/unit/freshness-gate.test.ts`: every ready lesson is current (below).
- The browser tests in `tests/e2e/`: stepping, interrupts, bad hashes, no-JavaScript and fallback reading, layout at phone and desktop widths, axe in both themes, and the performance budget. Most are written against lesson 4.4; give a new lesson its own story test next to `tests/unit/lesson-4-4.test.ts`.

## Add a box kind or an icon

Add one when a lesson needs something the scene vocabulary lacks.

- Look at the gallery page first (`/gallery/`, `src/pages/gallery.astro`): it draws every kind, region line, chip and icon with the real builders in both themes. Add a specimen there for anything you add, and judge it in the dark theme first.
- A box kind is a role, and the icon on it names the resource: a StatefulSet, a Job or a CronJob draws as a `controller` with its own icon, a PersistentVolumeClaim as `storage`, a Secret as `config` (`docs/visual-vocabulary.md` lists which resources use each kind).
  - So a new resource usually needs only an icon.
  - Add a kind only for a new role.
  - A kind is a face colour set: add its name to `BOX_KINDS` in `src/engine/shapes.ts`; in `src/styles/scene.css` define `--face-<kind>-top`, `-left` and `-right` for both themes (the `-l` and `-d` tokens, as the existing kinds do) and the three `.scene .box--<kind> .face-*` rules.
  - `tests/unit/scene-contrast.test.ts` fails until every kind has its rules and tokens, and holds the ink on each face to 3:1, flat and under its shade or sheen. The carried kinds (`chip`, `credential`) are light in both themes and only ever carry edge marks, so they are held to 3:1 against the edge and against the ground instead.
  - Read `docs/visual-vocabulary.md` for the palette's roles first.
- An icon is Kubernetes community artwork (The Kubernetes Authors, Apache-2.0), vendored unaltered as `public/icons/k8s/<id>.svg` and credited in `THIRD_PARTY_NOTICES.md`.
  - The vendored set is `ICON_IDS` in `src/engine/shapes.ts`; the rest of the upstream set waits for the lessons that draw it.
  - Draw no icon of your own.
  - A thing with no upstream icon is told apart by its outline instead: add a plan outline to `src/engine/outlines.ts` and draw it with `solid` (`docs/visual-vocabulary.md`, "Forms").
  - To add one:
  1. Download the unlabeled variant by commit (the control plane and node components exist only under `icons/svg/control_plane_components/labeled/`; `src/engine/icons.ts` leaves their name out of the inlined copy), never from a branch, so the bytes are fixed: `gh api "repos/kubernetes/community/contents/icons/svg/resources/unlabeled/<id>.svg?ref=<commit>" --jq .content | base64 -d > public/icons/k8s/<id>.svg` (infrastructure icons such as Node are under `icons/svg/infrastructure_components/unlabeled/`). Use the commit the notices name, or move every icon to a newer one together.
  2. Add the file's upstream git blob id (`git hash-object public/icons/k8s/<id>.svg`, compared with the blob GitHub lists for that path at that commit) and its resource name to the tables in `tests/unit/icons.test.ts`. The test fails if a vendored file differs from upstream by one byte.
  3. Add the id to `ICON_IDS` and import the file in `src/engine/icons.ts`; the `Record<IconId, string>` there does not type-check until both are there.
  4. Name the resource in `THIRD_PARTY_NOTICES.md` ("Kubernetes community icons"); `tests/unit/icons.test.ts` checks every id is listed.

## Keeping lessons current

Every lesson declares when it was last checked, in its `lesson.ts`. Set exactly one of:

- `verifiedAgainst: "1.38"` for lessons that follow Kubernetes. It is the minor version you checked the lesson against.
- `checkedOn: "2026-11-25"` with `maxAgeDays: 90` for lessons tied to something with a calendar, such as an exam curriculum. It is the date of the last check and how old it may get.

`pnpm check` fails (in `tests/unit/freshness-gate.test.ts`) when a lesson marked `ready` has a `verifiedAgainst` older than `course.kubernetes` in `course.config.ts`, or a `checkedOn` older than its `maxAgeDays` or in the future. Lessons marked `soon` are skipped. Minors compare as numbers, so 1.9 is older than 1.37.

To move to a new Kubernetes minor:

1. Change `kubernetes` in `course.config.ts`, and the version in `tests/unit/config.test.ts`.
2. Run `pnpm test`. Each stale lesson is listed by id.
3. Re-read each listed lesson against the release notes and the docs it cites, fix what changed, then set its `verifiedAgainst` to the new minor.
4. Run `pnpm check` again. The drafts in `content/lessons/` stay as they are: they record what was written, and against which minor.
