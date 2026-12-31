# Architecture

The site is a static Astro build: every page is HTML with its CSS inlined, and JavaScript adds the moving parts. Its organizing idea is that a lesson is data (steps, states, text, a scene script) and one shared runtime plays any lesson.

## Layout

| Path | Responsibility |
|------|----------------|
| `src/pages/` | The four page types: `index.astro` (home), `[chapter]/index.astro`, `[chapter]/[lesson].astro`, `practice.astro` |
| `src/layouts/Base.astro` | The page shell every page shares: head, project bar, course navigation |
| `src/components/` | The pieces of a page: the stage, step card, tracker, code panel, facts, sources, checkpoint |
| `src/curriculum/` | The chapters and lessons (`chapters.ts`), which are ready (`ready.ts`), the four tracks (`tracks.ts`), URLs, text |
| `src/lessons/` | The lesson framework (`define.ts`, `load.ts`, `registry.ts`, `freshness.ts`) and one folder per lesson |
| `src/engine/` | The scene engine: isometric geometry, shapes, builders, the tween loop, plans, the camera, the build-time scene |
| `src/client/lesson/` | The lesson runtime in the browser: `boot.ts`, `controller.ts`, the cards (`cards/`) and the stage (`stage/`) |
| `src/client/` | Other browser code: `nav.ts`, `progress.ts`, `toast.ts`, `practice.ts`, `continue.ts` (the home page's "Continue"), and `home-hero.ts` (its cluster) |
| `src/lib/store.ts` | The one place that touches browser storage |
| `src/theme/theme.ts` | The theme preference |
| `src/styles/` | `tokens.css` (vendored), `learn.css` (this site's tokens), `global.css`, `lesson.css`, `scene.css` |
| `src/i18n/` | Interface text (`en.yaml`) and the lookup (`t.ts`) |
| `course.config.ts` | Course-wide settings; see [Configuration](CONFIGURATION.md) |
| `public/icons/k8s/` | The vendored Kubernetes community icons |

## How a lesson page runs

1. **Build.** `src/pages/[chapter]/[lesson].astro` loads the lesson (`src/lessons/registry.ts`) and renders every step's text, the code, the facts and a build-time copy of the scene (`src/engine/static.ts`). Without JavaScript the page is a readable list of steps. The build-time scene shows the last step and is for those readers only: with JavaScript it is never on screen (`.ks-js [data-static]` in `lesson.css`), so a lesson never opens on a picture of its end. `scripts/preload-lesson.mjs` adds a `modulepreload` link for each script the lesson needs, so they download together.
2. **First paint.** Inline scripts in `StepPanel.astro` and `FirstPaint.astro` choose the step (from `#step-N`, else the stored step) and paint its chrome before any module loads, so the first frame is already the right step.
3. **Start.** `startLesson` (`src/client/lesson.ts`, `src/client/lesson/boot.ts`) builds the controller and the cards, and builds the live scene, which fades in on the step that is open.
4. **A step change.** `controller.ts` is the only writer of the current step. It tells each card (`cards/steps.ts`, `tracker.ts`, `code.ts`, `facts.ts`, `captions.ts`) and the stage (`stage/director.ts`).
5. **The scene.** The director moves the camera first, then asks the scene to play from the old state to the new one. The scene's `plan` gives the timeline; one `requestAnimationFrame` loop (`src/engine/tween.ts`) writes each moving actor's `transform` and `opacity`.
6. **Counts and code follow the scene.** Facts, the counts line on the stage, code line text and captions are painted on the scene's clock, so a count changes when its Pod arrives, not when the button is pressed.

## Where things go on a lesson page

The page has one job: the reader looks at the picture and reads one short text about it. Everything else stands back. `tests/e2e/layout.spec.ts`, `focus-order.spec.ts` and `lesson.spec.ts` hold these rules.

1. **The picture, the step's title and all of its text are on one screen.** On a phone (402x714, browser bars showing) the text ends above the bar (353 of 357 steps when this was written; the other four run over by 11px or less). Words and the picture they explain work best close together ([spatial contiguity](https://www.cambridge.org/core/books/abs/multimedia-learning/spatial-contiguity-principle/B9B79EDC777C375C7ED410B82EF80247)).
2. **From 900px the reading is on the left and the picture on the right.** New readers did not know where to start when the picture came first. People look at the left half of a page first ([horizontal attention](https://www.nngroup.com/articles/horizontal-attention-leans-left/)), and here the text does the explaining: the picture has no voice, unlike a video. The lesson's name, the progress, the title, the text and Next are one column. A step's title changes first and the picture moves 250ms later (`READ_FIRST_MS`), at every width.
3. **The step's title is the main heading, and it is read first.** Below 900px it stands above the picture and stays pinned with it, so a reader knows what the picture is about before looking at it. All of a lesson's titles share one cell, so the picture never moves between steps. A title fits one line on a 402px phone: about 35 characters (`tests/e2e/layout.spec.ts` checks every lesson). The lesson's name is one small row above the reading, and in the top bar below 900px.
4. **One order at every width:** title, text, note, command, sources, file, formulas, the closed row, the exercise after the last step, then Back and Next. The page's order, the tab order and what the eye meets are the same.
5. **Next is where the reading ends.** It is the foot of the reading column from 900px, and a bar at the bottom of the window below that. It names the next step with that step's own title, so a step never has two names on the button and the heading.
6. **Nothing is said twice.** The counts are on the picture; the facts card is drawn only when it adds a formula or a fact the picture leaves out. Progress is numbered, named dots where they fit, and one segment per step where they do not.
7. **Text has no frame.** A frame marks what is set apart from the reading: a command, a file, a note, a question. Lines stay under about 70 characters ([line length](https://baymard.com/blog/line-length-readability)).
8. **What is for checking comes last and closed.** Each step names its sources on one quiet line that links straight to the documents. The full list with publishers, the version checked, the summary and the licences are one closed row ([progressive disclosure](https://www.nngroup.com/articles/progressive-disclosure/)). Nothing a reader needs in order to go on may be put there ([accordions](https://www.nngroup.com/articles/accordions-on-desktop/)).
9. **The exercise comes after the reading.** "Try it" (`src/components/TryIt.astro`) shows with the last step only and is the last thing in the column, so nothing moves when it appears, and "Lesson complete" links to it. Below 900px it passes over the pinned picture: it is long, and it is not about the picture. Going back from inside it lands on the step. `tests/e2e/try-it.spec.ts` holds this.

## The home page

From the top: what the course is and one main link, three places to start, the whole course in four parts, and the simulator. It names no Kubernetes version, because the course teaches the core; `tests/e2e/home.spec.ts` checks that.

- **Continue.** For a reader who was here before, the main link becomes "Continue: lesson X" with a progress bar, and each chapter's card says how many lessons are done (`src/client/continue.ts`). It picks the unfinished lesson the reader was in last, else the next one after the lesson they finished last.
- **Chapter pictures.** Each card shows one step of one of the chapter's own lessons, drawn without words. `src/curriculum/art.ts` names the lesson and the step, `src/engine/art.ts` turns the scene into a standalone SVG, and `src/pages/art/[file].svg.ts` writes one file per theme at build time. A changed lesson changes its picture; nothing is exported by hand.
- **The simulator's screenshots** (`src/assets/sim/`) come from the simulator's own repository, cropped to the exam itself.

### The hero

The cluster on the home page is a canvas with its own small renderer, `src/client/home-hero.ts`. It shares nothing with the scene engine. It takes its colours from the same palette as the lessons through the class `.k8s-palette`, paints its backdrop once, and draws only while it is on screen and the tab is visible. The reader can pause it, as [WCAG 2.2.2](https://www.w3.org/WAI/WCAG22/Understanding/pause-stop-hide.html) asks of motion that lasts more than five seconds.

## Covers and search

A shared link shows a cover: a picture of 1200 by 630 with the page's title and one step of a lesson, without words. `src/engine/cover.ts` draws it at build time, and `src/pages/cover/[...file].jpg.ts` writes one for the home page, the exam page, the simulator guide, every chapter and every published lesson.

- The step is chosen for you: many objects, drawn large. Where another step says more, name it in `COVER_STEP` (`src/curriculum/covers.ts`).
- The words are drawn as outlines from the course's own font files, because the machine that builds the site does not have them installed. The build fails when a title or summary does not fit.
- sharp draws the picture with librsvg, which knows less CSS than a browser. `plainCss` works out what it does not know.

`Base.astro` writes the preview tags, the canonical address and the structured data (`src/curriculum/structured.ts`) of every page. A page with `listed={false}` (the gallery, "page not found") asks not to be indexed. `src/pages/sitemap.xml.ts` lists all the others.

There is no `robots.txt`: crawlers read it only at the root of the domain, and the course lives in a folder of it.

## The site shell

Every page shares the bar and the course navigation (`src/layouts/Base.astro`, `src/components/ProjectBar.astro`, `src/components/CourseNav.astro`, `src/client/nav.ts`).

- **Page changes.** Moving between pages is a cross-document view transition (`src/styles/global.css`).
  - The old page clears in 90ms and only then does the new one appear, in 220ms, so the two are never seen through each other. The bar is a layer of its own and stays where it is.
  - A browser without cross-document transitions (Firefox) swaps the page at once. Under reduced motion nothing fades.
  - `node scripts/film-nav.mjs <out dir>` films every kind of page change, frame by frame; `tests/e2e/page-change.spec.ts` holds them.
- **Course navigation.** At 1260px and wider, chapter and practice pages show the course as a sidebar.
  - A lesson page opens with the sidebar folded away, so the scene and the step have the page: the bar's menu button eases it open and closed, and the choice is kept in `localStorage` under `ks-nav`.
  - If the nav module never loads, the sidebar comes back on its own after three seconds.
  - Below 1260px the same nav is a drawer opened by the bar's menu button: while it is open the page behind is inert and does not scroll, and Escape, the scrim, the close button or choosing a link closes it.
  - Below 900px the site's pages (`src/components/places.ts`) move from the bar to the head of the drawer, always in view, and the theme control to its foot.
  - Chapters sit under the same four parts as on the home page.
  - The home page has no sidebar because it lists the course itself.
  - Without JavaScript the menu button is a link to the home page and the nav is a plain list.
- **Search.** One search for the whole site, a button in the bar of every page (`src/components/SiteSearch.astro`, `src/client/search.ts`). `/` and Ctrl/Cmd+K open it too.
  - It finds lessons, chapters, the site's pages, and exam questions by the words of the question or its answer. The words are in `search.json`, written at build time (`src/pages/search.json.ts`) and fetched the first time a reader reaches for the search.
  - A question has its own address on its chapter's page (`src/curriculum/questions.ts`), and opens when the address names it.
  - It needs JavaScript; without it the button is not shown.
- **Footer.** Every page but a lesson ends with the site's pages, where to report a mistake, the two projects and the licences (`src/components/SiteFooter.astro`). A lesson fills the window: it has its own credits, and its own "Report a mistake" link above its sources.
- **Nothing important is hidden.** What a reader needs has a link on the first screen of the page above it, not only at the end of a scroll or inside a menu. A new kind of page joins `places.ts`; a new section of a chapter joins the links under the chapter's name (`src/pages/[chapter]/index.astro`).
- **Progress.** A lesson counts as done when the reader reaches its last step.
  - The done lesson ids are kept in `localStorage` under `ks-progress` as a JSON array (`src/client/progress.ts`), and the sidebar, the home page and the chapter pages mark them.
  - Another tab's changes repaint the marks.
  - When storage is blocked or full, every read returns "nothing done" and every write is ignored: the page works the same, nothing is marked, and no error is thrown.
- **Resume.** A lesson reopens at the step the reader left.
  - The step is kept in `localStorage` under `ks-resume` as `{ "<lesson id>": { "step": N, "at": <ms> } }` (`src/lib/store.ts`), written 400ms after the last step change and when the page is hidden, for at most 50 lessons (the oldest `at` is dropped first).
  - A `#step-N` link always wins over the stored step, and opening one is remembered like any step change (it becomes the stored step for that lesson); reaching the last step clears the lesson's entry, so a finished lesson reopens at step 1.
  - The first paint uses the same rule (`firstStep` in `src/client/steps.ts`, repeated by the inline script in `StepPanel.astro` and pinned to it by `tests/unit/inline-scripts.test.ts`), so the resumed step is the first thing painted.
  - Until that script has chosen, `lesson.css` keeps every step hidden (an empty card for a frame at worst, never the wrong step), and Chromium holds the first render until the choice is made (`rel="expect"` on `#lesson-first-paint`); `tests/e2e/resume.spec.ts` holds the page right after the step list to check both.
  - All storage reads and writes go through `src/lib/store.ts`; blocked, full or corrupt storage reads as empty and never throws.
- **"Lesson done" toast.** The first time a lesson becomes done on a page, a toast says "Lesson done" (`src/components/Toast.astro`, `src/client/toast.ts`, a `role="status"` region).
  - It shows even when storage is blocked.
  - It appears about 500ms after the step's own announcement so screen readers do not read the two at once.
- **Theme.** The theme control offers System, Light and Dark.
  - The choice is stored under `ks-theme` (System removes the key) and applied before first paint by the inline script in `Base.astro`.
  - Changing it cross-fades the page for 220ms (`--dur-2`) with a same-document view transition, or switches at once under reduced motion or without the API. The `theme-color` meta follows the resolved theme (`THEME_COLOR` in `src/theme/theme.ts`, equal to the `--bg` token), so the browser chrome matches the page.
  - A theme change in another tab is applied here too; other storage keys are ignored.

## Practice hand-off

A chapter page ends with practice: its exam questions, then the hand-off to the simulator. The install commands live in only one place, the setup page.

- **The exam page** (`src/pages/exams.astro`, `src/curriculum/exams.ts`): for each exam, its domains with their weight, the chapters whose checkpoint names each domain, their exam questions, and the simulator's tasks. It is built from the checkpoints and the lessons, so it needs no upkeep of its own. `#cka` in the address opens it on that exam.
- **Exam questions** (`src/components/ExamDetails.astro`, before the checkpoint; each lesson's last step links to its own): the `examDetails` of the chapter's ready lessons, one closed question each. A chapter without any shows no section.
- **Chapter checkpoint** (`src/components/Checkpoint.astro`, at the foot of each chapter page).
  - Per exam the chapter covers (`checkpoint` in `src/curriculum/chapters.ts`, stored as domain codes), it shows a requirement line (`practice.req.<cert>` in `src/i18n/en.yaml`) and one "Rehearse <domain> in Training mode" link per domain, built with `course.drill(course.banks[cert], domainName)`.
  - On a narrow touch-first screen (`pointer: coarse` and under 900px) CSS swaps the drill links for "Open this page on the computer where the simulator runs" and a link to the setup page, because a phone cannot reach a simulator on another machine's localhost.
  - A chapter with no checkpoint says no exam covers it yet.
- **Your own cluster** (`src/pages/cluster.astro`, `/kubestronaut-learn/cluster/`): how to make a free cluster for the Try it exercises, in three ways: with clicks, with commands, or built by hand. Each Try it part links to it.
  - Its words, commands and results are data (`src/cluster/en.yaml`, read by `src/cluster/guide.ts`). `ClusterBlocks.astro` draws a step's parts. `ClusterPicture.astro` draws the numbered squares and arrows over a screenshot, so a screenshot in `src/assets/cluster/` stays clean.
  - The way, the system and the Linux distribution are radio buttons and CSS (`src/styles/guide.css`, shared with the setup page). `src/client/cluster.ts` remembers them, because some steps ask for a restart.
  - `tests/unit/fixtures/cluster-commands.txt` lists each command, and says whether it ran on a real machine. The unit test fails for a command that isn't on the list: run it first, then add it.
  - Each way ends with **Remove everything**. The unit test holds a list of what the steps install and the line that removes it, and it asks for a warning before each part that removes an app. Add a pair when a step installs something new.
- **Setup page** (`src/pages/practice.astro`, `/kubestronaut-learn/practice/`): what each exam needs, numbered install steps for the reader's own system, the three modes, how the checkpoint links work, and how to stop, update or remove the simulator. The system switch is radio buttons and CSS, so it works without JavaScript; `src/client/practice.ts` picks the reader's system and gives each command (`src/components/Command.astro`) its copy button. These commands appear on no other page; `tests/e2e/practice.spec.ts` crawls the home page, chapter 04 and lesson 4.4 for `git clone` to keep it so.

The requirement and mode lines restate the simulator's own docs (its README "Quickstart", "The exams" and "Taking an exam", and `docs/api.md` "Attempt modes" and "The device gate"). When the simulator's requirements change, update `practice.req.*`, `practice.memory.*` and the mode strings together.

## Styles and tokens

- **Where tokens live.** `src/styles/tokens.css` is vendored from the simulator and is never edited here. Everything this site adds is in `src/styles/learn.css`, imported by `global.css` on the line after `tokens.css`.
- **Code colours.** Every file and command is coloured by `src/client/syntax.ts` (`yaml.ts` for YAML): names and keys blue, values green, flags and list dashes pink, variables purple, comments teal. The text itself never changes, so a copy is what was typed.
  - Code on the page uses `--syntax-*` (`tokens.css`), which follows the theme. The code panel and a step's command are dark in both themes and use `--code-*` (`learn.css`), the dark theme's values. `tests/unit/code-contrast.test.ts` holds both to 4.5:1.
  - The simulator, its docs and its home page use copies of the two files, in its `ui/src/lib/`. After a change here, copy them there.
  - A command's result stays plain, because it is neither.
- **Spacing.** Value-named: `--sp-N` is N pixels, for N in 2, 4, 6, 8, 12, 16, 20, 24, 32, 40, 48 and 64. Padding, margin, gap, inset, `top`/`right`/`bottom`/`left` and scroll margins take these and nothing else (`0` and negative offsets written as `calc(-1 * ...)` are fine).
- **Type roles.** Every text size is a named role in `learn.css`: display, page-title, section-title, step-title, card-title, lead, body, body-strong, small-body, label, row, caption, caption-strong, eyebrow, code, code-inline, code-meta, counter, stat and brand.
  - Each has `--fs-`, `--fw-`, `--lh-`, `--ls-` tokens and a `--font-<role>` shorthand, in rem so browser text settings scale them; phones (under 640px) switch values in one block.
  - A lesson's text is the `lead` role, 17px/1.5 at every width, under a step title of 24px (22px on phones). Other reading text is 15px/1.55 on desktop and 16px on phones; no visible text is under 12px.
  - Use `font: var(--font-<role>)`, plus `letter-spacing: var(--ls-<role>)` where the role has tracking.
- **Durations and curves.** `--dur-1` 150ms (press, fade), `--dur-2` 220ms (state changes), `--dur-3` 320ms (movement), `--dur-4` 400ms (progress), `--delay-1` 60ms, `--delay-swap` 110ms, `--ease-settle` and `--ease-pop`. The step change (the text fades in place) is `--delay-swap` plus `--dur-3`, which is `SWAP_MS` (430) in `src/client/lesson/cards/steps.ts`; change them together.
- **Type roles carry a face.** Each role is Sans or Mono through its `--font-<role>` shorthand; do not set `font-family` on its own (Mono at a Sans role's size is no role).
  - The `brand` role is the bar's word mark (Plex Sans 600, 15px, 16px on phones).
  - Plex Mono loads at 400 and 600 only, so Mono is never set at any other weight.
- **Controls.** `--control-h` is 40px on a fine pointer and 44px on touch (buttons, the bar's links and menu, the theme control, the sources row on a lesson page, the code panel's header, the skip link, the toast); the Back/Next bar at the bottom of phones and tablets and the drawer's close button are always `--control-h-touch` (44px, growing with the root text size).
  - Sidebar rows are `--row-h` 40px for chapters and `--row-h-nested` 36px for lessons (44px on touch), the one documented exception.
  - Every link fragment is at least `--target-min` (24px) tall: prose links get block padding from the scale.
- **Frames and strokes.** Borders `--border-w` (1px), `--border-w-strong` (2px) and `--border-w-mark` (3px); one focus ring, `--focus-w` 3px at `--focus-offset` (2px outside, or `--focus-offset-inset` inside where a scroll box would clip it); radii by role (`--r-chip`, `--r-ctl`, `--r-card`, `--r-pill`); the cartoon hard shadows `--ink-shadow-*` and the soft `--ink-halo` and `--ink-drop`; scene and icon strokes `--stroke-*` and `--icon-stroke*`. `docs/visual-vocabulary.md` says which stroke goes where.
- **Layout queries.** The rail, landscape, tablet and phone media queries (and the sidebar's) are exported once from `src/client/layout-queries.ts`; TypeScript reads them from there, and `tests/unit/layout-queries.test.ts` pins every copy in the stylesheets to those strings and checks that the lesson layouts never overlap. The build rewrites every query into range syntax (`(width>=900px)`), so the supported browsers are those that read it (Safari 16.4+, Chrome 104+, Firefox 63+).
- **Enforced.** `tests/unit/css-tokens.test.ts` reads every `src/styles/*.css` and every `<style>` block in `src/**/*.astro` and fails on:
  - outside `tokens.css`, `learn.css` and `scene.css`: a raw length in a spacing property (padding, margin, gap, inset, the four sides, scroll margins and padding, and any custom property), a raw duration, `cubic-bezier(`, `var(--space-`, a `font-size`, `font`, `line-height` or `letter-spacing` that is not a role token, a `var(--text-…)` or `var(--tracking-…)` scale token in type, a raw px or rem length in a sizing property (`width`, `height` and the logical sizes; `1px` is fine), and `var(--tap-min)`;
  - outside the two token files, `scene.css` included: a raw border, outline or column-rule width, radius, box or text shadow length, a `stroke-width` that is not a token, a `font-family` outside the roles, and Mono at a weight other than 400 or 600;
  - and its own staleness: every `ALLOW` entry (file, selector, property, value, reason) must still match a declaration. Its CSS parser throws on unbalanced parentheses, strings or braces rather than skipping the rest of a file.

  Not checked, by design: lengths in `grid-template-columns`, `flex` bases, `translate`, `mask-image` stops and `overflow-clip-margin`, the keywords `thin`/`medium`/`thick`, `border-image-width` and `drop-shadow()` (none of the last three is in use), custom properties in `scene.css`, and SVG attributes such as the brand mark's `stroke-width`. `tests/e2e/census.spec.ts` checks the rendered pages (lesson steps 1 and 6, home, chapter 04, practice) at 1440x900 and at 390x844 touch: 12px minimum; every (size, weight, face) a role; no `line-height: normal`; controls 40px on a fine pointer and 44px on touch; sidebar rows 40 and 36 (44 on touch); every link fragment, the skip link and the expanded Sources list included, at least 24px; and at 125% root text no sideways scroll and every button's label inside it.

## Design decisions

### A lesson is data, played by one runtime

A lesson declares states and a pure `render`; it never animates anything itself. This was chosen over hand-animating each lesson so that stepping back, interrupting a step, jumping several steps and reduced motion work the same in every lesson, and so the lesson contract test can check any lesson without a browser.

### The scene is SVG, moved by one loop on the main thread

SVG keeps the diagram's text real (selectable, translatable, readable by assistive technology) and lets a build-time copy stand in without JavaScript. The cost is that WebKit repaints the scene on every frame, so the scene uses no filters and no masks, and the floor grid is a single path: as 144 separate gradient-stroked lines it dropped about one frame in seven in iOS Safari.

### The home hero is a canvas, not a scene

The hero has no text to keep real and must cost nothing when idle, so it is a canvas with a cached backdrop. It was kept apart from the engine so the home page does not load it.

### Every page's CSS is inlined

GitHub Pages caches for ten minutes only, so a shared stylesheet bought little, and waiting for one delayed the first paint. `build.inlineStylesheets` is `"always"` in `astro.config.mjs`.

### Two rules every diagram follows

Edges are dark and ink is light in both themes, and Kubernetes objects take one palette everywhere. Both are defined in [Visual vocabulary](visual-vocabulary.md) and held by `tests/unit/scene-contrast.test.ts` and `tests/e2e/home.spec.ts`.

### Rules are tests

Spacing, type, colour and stroke rules are enforced by `tests/unit/css-tokens.test.ts` and its neighbours, not by review. A new raw value fails the build unless it is added to the test's allow list with a reason.

## Known limitations

- Many browser tests are written against lesson 4.4 only. The tests for labels, motion and steps run on every published lesson.
- The browser tests run on a pull request (`.github/workflows/checks.yml`), not again when `main` is deployed (`pages.yml`). They run in Chromium only.
- The animation frame rate is verified in Chromium and in iOS Safari on a simulator, not on a range of physical phones.
- GitHub Pages sets the cache lifetime; the repository cannot change it.
