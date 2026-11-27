# Lesson experience redesign: design

Status: direction approved by the owner on 2026-11-25 ("I approve both, go ahead"): a one-screen desktop lesson,
an automatic camera without manual pinch or pan, rehearsal moved to chapter checkpoints, and a phone mode built on
Algo Lab's behaviour. Builds on `2026-11-25-course-foundation-design.md` and `docs/visual-vocabulary.md`.

Inputs:

- The owner's critique of the current lesson page (screenshot, 2026-11-25).
- A clean-room behaviour study of Algo Lab (`~/Downloads/algo-lab-humanized/reports/Algo Lab behaviour study.md`).
  It is a prose spec written by a separate agent from the live site and a de-minified copy. **Builders read only
  that study, never Algo Lab's files**; nothing from Algo Lab's code, text, identifiers or assets enters this repo
  (it is unlicensed).
- The simulator's README, `docs/api.md`, `docs/cli.md` and `PRODUCT.md` (kubestronaut-sim, read 2026-11-25).

## Intent

The scene and the step text are good; everything around them is not. On desktop, five boxes of equal weight
compete in one column, the page scrolls, and the manifest (which changes every step) is cut off below the screen.
Rehearse repeats a one-time install on every lesson. Sources are a list nothing points to. On phones the explanation
starts about 830px below the diagram, the diagram is too small to read, and the menu holds site links, not the
course. Theme switching is instant.

Algo Lab solves the presentation problems well. This design adopts its behaviour and keeps what the course does
better: lesson folders validated at build time, sources, the "verified against" and maturity badges, per-line code
comments and state-driven code lines, a description of the diagram for every step, a full no-JavaScript reading, a
skip link, axe checks, a System theme option and cross-tab theme sync.

## Scope

This design covers three pieces, built in this order:

1. **Lesson page**: desktop one-screen layout, phone mode, automatic camera, step text transitions, labelled step
   tracker, fixed phone bar, code panel, facts, sources and practise cards.
2. **Navigation shell**: course sidebar and phone drawer, progress, theme cross-fade.
3. **Practice**: chapter checkpoints with drill links, and a "Set up the simulator" page.

Out of scope, next: reusable Kubernetes scene builders (node with Pods, ownership chain, network path, control loop,
rollout timeline) before lesson two, and search (useful once more lessons exist).

## Non-goals and anti-goals

- No manual zoom, pinch, pan or swipe on the diagram. (Algo Lab has none; the camera makes them unnecessary.)
- No change to what lesson 4.4 teaches. Only additive model fields, listed below.
- No live connection to a running simulator; drill links are plain links.
- Anti-goals: anything that traps page scrolling on a phone; any lesson unreadable without JavaScript or without
  motion; install commands on more than one page; a drill link presented as working on a phone.

## Approaches considered

- Desktop: (1) code under the scene with a scrolling page, (2) three columns with a sticky manifest, (3) stage tabs.
  The owner first chose (1), then, after the study showed Algo Lab fits diagram, text, live code and counters in one
  1440x900 screen, approved **a one-screen app layout** (below), which supersedes (1).
- Mobile diagram: manual pinch and pan, or an **automatic camera** with enlarged labels (approved).
- Rehearsal: per lesson, or **per chapter checkpoint** with one setup page (approved), because the simulator drills
  by exam domain, needs minutes and about 9GB to start a bank, and needs a desktop screen for hands-on exams.

## 1. Lesson page

### Desktop, 1260px wide and up: one screen at every height

```
┌ bar 64px: brand · Learn Simulator Docs GitHub · theme ─────────────────────────────────────┐
│ course    │ title row: 4.4 ReplicaSets and Deployments · Chapter 4 · lesson 4 of 9 ·    │ rail 400–440px   │
│ sidebar   │            maturity · verified                                              │ step card        │
│ 262–276px │ ┌ stage: fills the remaining height ───────────────────────────────────┐    │ (constant height)│
│           │ │                                                                      │    │ web.yaml         │
│           │ └──────────────────────────────────────────────────────────────────────┘    │ (live lines)     │
│           │ step tracker: ① Before ② Service ③ Template ④ Surge ❺ Ready …              │ Sources          │
│           │ facts row                                 ◀ Back   Next: Second cycle ▶   │ Practise         │
└───────────┴─────────────────────────────────────────────────────────────────────────────┴──────────────────┘
```

- **One screen at every height.** The page is `max(100dvh, 760px)` tall (`--shell-min`), with no page scroll at
  1440x900, 1440x780 or 1280x800: the stage and Back/Next are in view at scrollY 0. Below 760px of window height the
  page scrolls by the difference only (40px at 1280x720, 110px at 1366x650), never more: the stage keeps at least 360px (`--stage-min`), and at the maximum scroll Back/Next and at
  least 300px of the stage are in view together. The rail always scrolls on its own (thin scrollbar,
  `overscroll-behavior: contain`, so a wheel over it never moves the page); the step card keeps its cap (55% of the
  shell under the bar, at least 16rem) and its own scroll. The code box ends at the rail's bottom or the first
  screen's, whichever comes first. The short-window (520px tall or less) desktop variants are gone; under 480px tall
  the step card shows its own Back/Next, since the bar sits at the foot of the shell.
- **Centre column:** a title row (title, chapter, "lesson N of M", the maturity and verified badges; the summary is
  the page description and moves into an "About this lesson" disclosure in the rail), the stage filling the
  remaining height, then the step tracker, then a row with the facts and the controls.
- **Rail:** the step card, the code panel, a Sources card, a Practise card.
- **900–1259px:** the sidebar becomes the drawer (piece 2); the rail clamps to 340–430px (about 37vw); everything
  else as above.

### Phone and tablet, below 900px

Single column, in this order (CSS `order`, no DOM duplication where avoidable):

1. Compact lesson header: title (the 24px page-title role on phones, one line where it fits), the "Chapter · Lesson"
   trail on one line with an ellipsis, 8px head padding. Badges and summary move below the step card.
2. **Stage, pinned at the top**, edge to edge (no border or radius, negative side margins), height
   `--stage-phone: clamp(230px, 44dvh, 400px)`, a soft shadow under its bottom edge. Tablets (640–899px, taller than
   520px): `--stage-tablet: clamp(260px, 48dvh, 540px)`, pinned 8px from the top with the bar pinned under it and
   joined to its frame, keeps its card border; the pinned stage plus its bar take at most 55% of the window (not
   half: at 768x1024 a smaller stage drops lesson 4.4's stickers under 12px and the stage falls back to markers). The scene
   is letterboxed inside the stage at fit; the camera frames each step.
3. **Step card**, directly under the stage. It grows with its step ~~(as tall as the longest step, so stepping never
   changes its height)~~; below 900px nothing but the code panel scrolls inside itself. Amended 2026-11-27: the card
   is as tall as its current step; its height eases over the swap (`SWAP_MS`), the outgoing step held at the card's
   top; reduced motion snaps (see "Step card and step transitions").
4. Step tracker.
5. Code panel, then facts, then Sources and Practise, then "About this lesson" (summary, badges).

- **Phone bar (up to 639.98px):** Back and Next lift out into a bar fixed to the bottom of the viewport: page colour
  at 88% opacity, 10px backdrop blur, hairline top border, safe-area inset. Back is compact; Next is wide and names
  its target. The bar is the 44px touch control plus 4px above and below (`--phone-bar`, plus the safe-area inset);
  content gets that much bottom padding and 16px more.
- **Phone first-screen budget.** At 390x844 the stage starts by 140px (measured 131) and the step card by 520px
  (measured 514); at scrollY 0 the step's title and four body lines sit above the bar (360x740 too). The column keeps
  12px from the trail to the stage and from the stage to the card, and phones use the rail's tighter card (12px
  padding, 4px above the title).
- **640–899px:** Back and Next sit in a bar pinned under the stage and joined to its frame.
- The phone header does not stay fixed; the stage takes the top once it scrolls away.
- **The card grows and the page scrolls; a step change brings the new card under the stage.** Back and Next never move
  (fixed bar on phones, pinned under the stage on tablets), so the card needs no fixed height. When a step changes
  while the reader is scrolled into a long step (its top under the pinned stage, and at least 64px of its text,
  `--sp-64`, still below the stage), the page jumps at once, no smooth scroll, so the new card's top sits 8px under
  the pinned stage (and the tablet bar; in the landscape layout, the window's top). A reader at the top of a step, or
  one who has scrolled past the step to the code panel, sees no page move, even with a sliver of the step (under 64px)
  still showing under the stage. (Amended 2026-11-27, controller ruling: with the card as tall as its step, the reader
  past the step keeps the code panel still, the page scrolling by the card's height change; see "Step card and step
  transitions".) The 64px are measured on the outgoing step's text, not the card's box (amended 2026-11-27): ~~every
  step shares one cell, so a short step leaves the card partly empty below its last line~~ the card ends after the
  step's bottom padding (amended again 2026-11-27, the card as tall as its step).
- **Landscape phones (520px tall or less, on its side, and under 900px wide or on a touch screen): two columns.**
  The touch case covers large phones wider than 900px on their side (a 6.7-inch iPhone is about 932x430, Androids
  about 915x412), which would otherwise get the desktop shell; a short fine-pointer desktop window keeps the shell.
  Query: `LANDSCAPE_LAYOUT` in `src/client/layout-queries.ts` (one source; `RAIL_LAYOUT` is its complement from
  900px), a comma list of `and` terms, copied into lesson.css, global.css and ProjectBar.astro and pinned there by
  `tests/unit/layout-queries.test.ts`. The build rewrites queries into range syntax, so the browser baseline is
  range-syntax support (Safari 16.4+) (amended 2026-11-27). The stage on
  the left (about 58%), sticky 8px from the top, `100dvh` less the 48px project bar and 16px of padding, fully in view at every scroll
  position; on the right the head, the step card, Back/Next (sticky to the bottom of the window), the tracker and the
  rest. One page scroller; one set of Back/Next.
- No gestures. Stepping is by the controls, the tracker and arrow keys.

The 2026-11-26 decision that let the phone card sit under the bar on arrival (and the rule "stepping never scrolls the
page" below 900px) was superseded on 2026-11-26 by the foundation-grade plan, Task 4.

### Automatic camera (all widths)

- After each settled step the camera fits the view to the actors visible in that step (not `data-hidden`), with fixed
  margins: about 34 units at the sides, 70 above (room for stickers), 38 below.
- Zoom is capped at 2x the whole-scene fit. Zooming out takes 620ms, zooming in 860ms, both cubic ease-in-out (making
  room is quick, tightening is slow). A change under about 1.5% does not move the camera.
- Before a step animates, if an actor that will appear lies outside the current frame, the camera widens first to the
  union of the current and target frames, then the step plays, then the camera settles.
- Resize refits instantly (ResizeObserver). Reduced motion: every camera move is a cut.
- The camera moves the view only: the SVG `viewBox`, animated with requestAnimationFrame. Actor groups stay free of
  `transform` attributes (scene contract). Strokes stay non-scaling.
- `fitViewBox` stays the whole-scene bound used for "fit" and for the no-JavaScript drawing.
- **Labels:** on narrow stages, stickers scale up by the ratio of a 780px reference width to the stage width, capped
  at 2.1x, so sticker text stays readable while geometry shrinks. *(Changed during the build from Algo Lab's 660px and
  1.8x: with our four wide stickers those values left numbered markers on 8 of 9 steps at 390px; 780 and 2.1 give real
  labels on every 4.4 step from 360px up, while 320px keeps markers rather than overlapping labels.)* The camera picks
  the widest frame that keeps sticker text readable (at least 12px), and whether a stage shows stickers or markers is
  decided once per stage size, not per step, so the mode never switches mid-lesson. `fitLabels` re-runs after every camera move; only if
  sticker text is still under 12px do the numbered markers and caption list return (the current fallback is kept).
- The floor grid fades out towards the stage edges (a mask on the floor layer only, so sticker text is never faded), so a clipped grid never ends hard. *(Built as a linear mask on the floor; the earlier radial overlay washed out corner stickers.)*

### Step card and step transitions

- Header: "Step 5 / 9" (tabular figures) and the kind chip; then the label as title, the body, the note and the
  command, as today.
- **All steps are rendered in the same grid cell**, only the current one visible, ~~so the card is as tall as its
  longest step and never changes height while stepping (no layout shift below it)~~. Amended 2026-11-27 (owner
  request): the card is as tall as its current step (capped from 900px); its height eases over the swap (`SWAP_MS`,
  430ms), the outgoing step held at the card's top; reduced motion snaps. Browser scroll anchoring is off on the
  lesson page; the steps card anchors by the step-change rule instead (controller ruling 2026-11-27): a reader on the
  card (its top in view, or at least 64px of the outgoing step's text below the pinned edge) keeps scrollY, the card's
  height eases and what lies below it moves, and the 64px jump applies as before; a reader past the card (under 64px
  of it below the edge: reading the code panel, facts or sources) keeps what they look at still: the card takes its
  new height at once and the page, or from 900px the rail, scrolls by the change in the same frame. Reduced motion:
  the same, instant. Only the current step is in flow; the others sit at the card's top, out of flow, at the card's
  width. The card clips its steps in the block direction, so an outgoing or hidden step is never painted or scrolled
  past it; for a reader past the card the outgoing step fades at the card's bottom.
- Direction-aware change: the outgoing step slides 30px and fades over 150ms ease-in; the incoming one slides in from
  the other side over 320ms ease-out after a 110ms delay. Reduced motion: a 150ms cross-fade.
- The step number and chip rise 5px when they change.
- Under the body: **"Sources for this step"**, the titles of the sources behind this step's claims, each linking to
  its entry in the Sources card.
- The live region and per-step `sceneAlt` announcement stay as they are.
- No JavaScript: all steps listed in order, as today.

### Step tracker

- A row of 30px numbered circles joined by a 1.5px line, each with its **short label** underneath (new text field,
  below). Done steps tinted, the current step solid with a soft 3px halo, the line accent up to the current step.
- Items at least 104px wide; the active label's bold width is reserved so labels never shift.
- When the row overflows it scrolls horizontally with 30px edge fades and small paging buttons, and keeps the
  current step in view. The arrow-key hint shows on wide screens only.
- It replaces the numbered dots in the controls; Back and Next remain.

### Next and the end of a lesson

- Next always names its target: "Next: <short label>". On the last step it names the next lesson ("Next lesson:
  <title>") when that lesson is ready, otherwise "Back to Chapter <n>".
- Reaching the last step marks the lesson done (piece 2) and shows a small toast (200ms fade with a slight nudge)
  saying so.
- The separate "next lesson" box and the recap gating (`data-after-recap`) go away.

### Code panel

- A dark block in both themes. Line numbers in a gutter; live lines (the step's highlighted lines) have an accent
  left border and tint; other lines drop to 42% opacity; all three transition over 300ms. The panel smooth-scrolls to
  keep live lines in view with 30px of headroom.
- **Comments show only for live lines**, as a muted note directly under the line, with a hanging indent, so YAML
  lines never wrap around a comment. Lines that wrap (narrow rail, phones) wrap with a hanging indent under their own
  number.
- State-driven lines (`codeLines`) keep their two clocks as today.
- **YAML is coloured by token** (amended 2026-11-27, owner request: "generic gray text is not appealing"): mapping keys,
  plain and quoted scalars, numbers/booleans/null, comments, sequence dashes, document markers (`---`, `...`), and
  anchors, aliases and tags each take a colour (`--code-*` in `learn.css`); punctuation and whitespace keep the panel's
  text colour. Every colour reads at 4.5:1 or better on the panel, on a live line's tint and on a dimmed line
  (`tests/unit/code-contrast.test.ts`); comments are told apart by a cyan-grey hue, not by being dimmer. Dimmed lines
  are at 70% opacity, not 42% (no text at 42% reaches 4.5:1; 70% keeps the colours' hue on a dimmed line). The tokens come
  from our own tokenizer (`src/client/yaml.ts`), run at build time for the markup and the first paint, and in the
  browser only when `codeLines` rewrites a line; the markup is spans, never `innerHTML`.

### Facts

- **Desktop:** the one-line facts summary (built from each fact's `short`, as on phones today: "3 running · limit 4 ·
  3 available · 1 terminating") sits beside the controls; the full facts, with labels and formulas, are a card in the
  rail after the code panel (where Algo Lab keeps its figures). Five long-labelled facts do not fit beside the
  controls in a 550–730px centre column. *(Builder's call, recorded.)*
- **Phones:** the summary line stays inside the pinned stage; the full facts card comes after the code panel.
- Every fact therefore needs `short`; it becomes required (4.4's `rsA` and `rsB` get one).
- A value that changed since the previous step pops briefly (a short scale on the number), so the eye goes to what
  the step changed. Reduced motion: no pop.

### Sources and Practise cards

- **Sources card:** "Sources (9)", collapsed to the titles, expandable to the full list with publishers. Each entry
  has an id that the step chips link to. One muted line underneath: icon credit and content licence.
- **Practise card** (only when the lesson has an `exam`): "Tested in CKAD · Application Deployment (20%)." and a link
  "Rehearse it at the end of Chapter 4" to that chapter's checkpoint. No commands.
- `RehearseBlock` and its client wiring are removed from the lesson page; the copy logic moves to the setup page.

### Lesson model additions

- Each `sources[]` entry gains `id` (short slug, unique in the lesson).
- Each step in `lesson.ts` gains `sources: string[]` (at least one id, no duplicates).
- `exam` and each `maturity` entry gain `source: string` (the id that backs them). The validator rejects unknown ids
  and any lesson source used by no step, exam or maturity entry.
- Each step's text in `en.yaml` gains `short` (the tracker and Next label, at most 24 characters).
- Each fact's text in `en.yaml` must have `short` (today optional).
- Lesson 4.4 gets all of these, written against its claims and checked against the sources.

## 2. Navigation shell

### Where the shell lives *(builder's call, recorded)*

- The bar and the drawer are **site-wide**: `Base.astro` becomes the shell for every page (home, chapters, lessons,
  practice), so there is one navigation system and one place for the theme control. Today's phone popover menu in
  `ProjectBar` goes away.
- The persistent **sidebar** (1260px and up) shows on lesson, chapter and practice pages. The course home is itself
  the full course list, so it shows no sidebar; its drawer still works below 1260px.
- 900–1259px: the site links (Learn, Simulator, Docs, GitHub) and the theme control stay inline in the bar; the
  drawer holds the course. Below 900px both move into the drawer's foot.

### Brand in the bar *(builder's call, recorded)*

- ~~A text word mark from `site.name` next to a small neutral glyph drawn in the scene style (an isometric block).~~
  Amended 2026-11-27 (foundation-grade Task 13): the bar carries the kubestronaut-sim mark (inline SVG in
  `ProjectBar.astro`; `public/favicon.svg` is a byte copy of the sim's) and the word mark "kubestronaut-learn" in the
  `brand` type role, the "-learn" tail in `--accent`; the link keeps `site.name` as its accessible name. The word mark
  hides below 380px. Change the mark in kubestronaut-sim first.

### Course sidebar (1260px and up) and drawer (below 1260px)

- One component, the whole course: a heading with the lesson count, a two-level tree of the 21 chapters (numbered,
  each showing done/total, such as "1/9"), one chapter open at a time (by default the one holding the current page),
  ready lessons as links, "soon" lessons shown but disabled. Lessons hang off a thin indented guide line. The current
  lesson is tinted; done lessons carry a check. A progress card at the bottom: a meter and "N of M lessons done".
- Chapter folding animates a grid row from 0fr to 1fr over 360ms, the children fading in 60ms later.
- **Drawer** (below 1260px): opened by a menu button in the bar. Slides from the start edge; width `min(330px, 88vw)`;
  opens in 300ms on a strong ease-out, closes in 260ms on ease-in-out; sits 104% off-screen with `visibility:
  hidden` when closed, and is `inert` when closed. A scrim fades in over 220ms; the page behind is scroll-locked and
  made `inert` while the drawer is open (closing a gap the study found in Algo Lab). Closes on scrim tap, Escape,
  choosing a lesson, and crossing the 1260px breakpoint. On open, focus moves to the current lesson, scrolled to the
  centre; on close, focus returns to the menu button. The drawer's foot holds the site links (Learn, Simulator, Docs,
  GitHub) and the theme control, replacing today's phone popover menu. Row targets at least 40px.
- *(Added during the build, approved in review)* The drawer has a 44px close button ("Close the course menu"):
  touch screen-reader users cannot press Escape and the scrim is not focusable. Each chapter in the tree starts with a
  "Chapter overview" row linking to the chapter page, because with JavaScript the chapter rows become toggles.
- The bar on phones shows the brand (mark plus short word mark, word mark hidden below 380px) and the menu button.
- The chapter "lessons in this chapter" disclosure on lesson pages is removed (the sidebar and drawer replace it).
- No JavaScript: the menu button is a link to the course home (which lists every chapter); the desktop sidebar
  renders as a plain list.

### Progress

- Browser storage key `ks-progress`: the set of lesson ids marked done (reaching a lesson's last step). Read safely
  (blocked storage leaves everything unmarked and working). Shown in the sidebar/drawer and on the course home and
  chapter pages as done marks.

### Theme

- Keep the three choices (System, Light, Dark): System is something Algo Lab lacks.
- Changing theme runs a same-document View Transition: a root cross-fade of about 250ms, linear. Skipped when the API
  is missing or under reduced motion (instant swap). It must not disturb the existing cross-document stage
  transition between lessons.
- A `theme-color` meta tag follows the resolved theme (light and dark page colours), set in the pre-paint script and
  on every change, so the phone browser chrome matches.

## 3. Practice

### Chapter checkpoint

- Per exam the chapter covers, per domain: "Rehearse <domain> in Training mode", linking to
  `course.drill(<bank>, <domain name>)`. A cert-to-bank map moves to `course.config.ts`
  (`CKAD → ckad-mock-01`, `CKA → cka-mock-01`, `KCNA → kcna-mock`).
- A requirements line **per exam**, stated as the simulator's docs state it: CKAD about 9GB of free RAM and a desktop
  screen; CKA about 12GB plus about 1GB per auxiliary-cluster question drawn, and a desktop screen; KCNA is multiple
  choice, builds no cluster and is not blocked on touch devices (confirm each against the sim's README and
  `docs/api.md` "The device gate" when writing).
- One line: the links open the simulator running on this computer (`./sim up`), plus a link to "Set up the
  simulator" and to the exam on the landing page.
- On narrow, touch-first screens (coarse pointer and under 900px) the drill links are replaced by "Open this page on
  the computer where the simulator runs" and the setup link: a phone cannot reach a simulator on another machine's
  localhost.
- Chapters with no exam coverage keep the "not tested" message.

### "Set up the simulator" page

At `/kubestronaut-learn/practice/`, linked from every checkpoint and from the Practise card's chapter link target.
The project bar's Simulator entry still points at the landing page.

- What the simulator is (two sentences), that it runs only on the reader's machine with no account.
- Requirements per exam, as above, citing the sim's README.
- Commands with the existing copy behaviour: clone, `cd`, `./sim doctor`, `./sim up`; then "open
  http://localhost:8080 and pick an exam"; and that `./sim up <bank>` prepares a bank in advance (minutes).
- The three modes in a short table, recommending Training for checkpoint practice.
- How checkpoint links work; links to the install guide, how grading works, the landing page.

### Consistency checks (build time)

- A lesson's `exam.bank` must equal the config map's bank for its cert.
- A lesson's `exam.domain` must be one of the domains its chapter's checkpoint lists for that cert; a lesson in a
  chapter with no checkpoint cannot have an `exam`.

## Constraints

- Astro static output; no new runtime dependency.
- Performance budget (`tests/e2e/perf.spec.ts`) and axe at 320, 390 and 1440px in both themes still pass; add 1280x800
  and 1024x768 layout checks for the one-screen grid and its fallback.
- Scene contract unchanged: render pure, no actor transforms, only transform and opacity animate on actors.
- Controls are 40px on a fine pointer and 44px on touch (`--control-h`); the phone bar's buttons and the drawer close
  are 44px on every pointer (`--control-h-touch`). Chapter rows are 40px (44 on touch). Lesson rows in the sidebar are
  36px (44 on touch): the one exception, because they are list rows rather than primary controls, 36px still clears the
  24px WCAG 2.5.8 minimum, and it shows about 20% more of the course in view. Every link fragment, prose included, is
  at least 24px tall (`--target-min`). Visible focus everywhere; the drawer traps and restores focus.
- Every motion has a reduced-motion form: cut, or a 150ms cross-fade.
- Strings in `src/i18n` (English, i18n-ready); voice plain and direct.

## Left to the builder

- Exact grid tracks, the height threshold for the scroll fallback, and how the rail's cards share its height.
- How the camera learns which actors a target state shows before it plays (for example by reading `data-hidden`
  after a measurement render in a detached copy, or a small optional scene-script hook).
- Toast styling and placement; the paging step of the tracker.
- Test layout: unit tests for the model additions, validators and camera maths; browser tests for both layouts, the
  drawer, the tracker, the phone bar, theme cross-fade, progress and the checkpoint links.
