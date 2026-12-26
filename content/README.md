# Lesson drafts

This folder holds the written half of lessons that are not built yet. A draft is everything a lesson needs except its diagram: the text, the structure, a brief for the scene, a practice note and a record of how each claim was checked. The person who builds the scene works from the draft and moves it into `src/lessons/`.

Nothing here is published. The lesson loader reads only `src/lessons/`, and a lesson is ready only when its folder exists there.

`curriculum.md` is the list of chapters and lessons in course order, and the source the site's curriculum files are generated from (`node scripts/import-curriculum.ts`). `STATUS.md` lists every lesson of the course and where its draft stands. It is generated; see "Checks" below. `METHOD.md` describes how drafts are produced and checked, and `pipeline/` holds the scripts it uses.

## The package

One folder per lesson, at the same relative path it will have in `src/lessons/`:

```
content/lessons/<NN>-<chapter-slug>/<n>-<m>-<lesson-slug>/
  en.yaml            every word the learner reads; moves into the lesson folder unchanged
  lesson.yaml        the structure, as data that maps one to one onto defineLesson
  scene.md           the brief for the person who draws the scene
  practice.yaml      how the reader practises: a simulator question, or commands for their own cluster
  verification.yaml  every claim, its source, the supporting passage, who checked it and when
```

### `en.yaml`

Exactly the shape `docs/LESSONS.md` describes and lesson 4.4 uses: `title`, `summary`, `factsTitle`, `facts`, `sceneLabels`, `codeComments`, `steps`. Rules on top of the published ones:

- One idea per step. A body is at most 2 paragraphs and 85 words; a Recap at most 4 paragraphs and 120 words; a note at most 50 words. Side topics go in the note.
- The text names what the reader is watching in the diagram. A step with nothing to show is not a step.
- A step's `short` is at most 24 characters. At most three facts have a `short` (those are the counts on the stage).
- Body markup is `<b>` and `<code>` only. Text is written in our own words, never copied from documentation.
- The last step is a Recap.

### `lesson.yaml`

| Field | Maps to `defineLesson` |
|---|---|
| `id`, `chapter`, `slug` | the same |
| `verifiedAgainst` or `checkedOn` + `maxAgeDays` | the freshness clock: the Kubernetes minor for lessons that follow Kubernetes, a date for lessons tied to a calendar (exam curricula, CNCF project status, surveys). A published lesson moves on to each new minor; its draft keeps the one it was written against |
| `maturity` | `[{ api, stage, since, source }]` |
| `exam` | `{ cert, bank, domain, weight, source }` or `null` |
| `sources` | `[{ id, title, url, publisher }]` |
| `code` | `{ file, language, lines }`, or `null` when the lesson has no file to show. `language` is one of `yaml`, `helm`, `dockerfile`, `shell`, `json`, `toml`, `ini`, `go`, `text` (`src/lessons/languages.ts`) |
| `facts` | `[{ id, max? or floor? }]`, in display order |
| `scene.labelKeys`, `scene.labelParams` | the scene script's `labelKeys` and `labelParams` |
| `steps[]` | `{ id, lines, sources, facts: { <id>: value }, codeLines?: { <line>: text } }`. The step's scene `state` is the row for that step in `scene.md` |

### `scene.md`

Written for the person who draws the scene. These sections, with these headings:

- `## Actors`: a table of every actor: its id, what it is, its box kind and icon from `docs/visual-vocabulary.md` (`BOX_KINDS`, `ICON_IDS`), its sticker. A line that says plainly when a new kind or icon is needed, and why an existing one will not do.
- `## Layout`: a sketch in grid tiles (position and size of each block), and which links run where.
- `## Steps`: a table with one row per step id (in backticks) and one column per actor or group: what is visible and in what state.
- `## Motion`: one subsection per move, titled with the two step ids (`` `a` -> `b` ``), holding a numbered list of beats. Each beat starts with the engine's action word in backticks (`enter`, `show`, `hide`, `move`, `pulse`, `ready`, `terminate`, `remove`, `stamp`, `shake`, `hop`, `dim`, `undim`), then the actor, then what it means. Say which beats overlap; the rest run in order.
- `## Counts and labels`: the counts on the stage (three at most) with their limit or floor, and the scene labels.
- `## Must not show`: what would mislead.
- `## Reduced motion and small screens`: what a reader who gets no animation, or numbered markers in place of stickers, still learns from each step.

### `practice.yaml`

```yaml
simulator:
  testable: true            # a question in the bank exercises what this lesson teaches
  questions:
    - { bank: ckad-mock-01, question: q12, title: "Roll out, then roll back", domain: Application Deployment }
  reason: one sentence on why these questions fit, or why none does
ownCluster:                 # required when testable is false
  kubeadm: |                # commands that demonstrate the lesson on a kubeadm cluster
  k3s: |                    # the same on k3s
  differences: where the two behave differently, or "none"
  notApplicable: the reason, when the lesson has nothing to run (history, governance)
```

### `verification.yaml`

```yaml
lesson: "4.1"
claims:
  - id: c1
    where: steps.one-container.body.1   # or steps.<id>.note, codeComments.<line>, facts.<id>, summary, exam, maturity.<api>
    claim: the statement, in one sentence
    source: pods                        # a source id from lesson.yaml
    url: https://kubernetes.io/docs/concepts/workloads/pods/
    passage: the section and the words on the page that support the claim (a short quotation)
    check: docs                         # docs, cncf or cluster
    status: confirmed                   # confirmed, corrected (the text was fixed, then confirmed) or unconfirmed
    verifiedBy: docs verifier           # never the writer
    date: 2026-11-28
    note: what was corrected, when status is corrected
commands:
  - where: steps.one-container.cmd      # or practice.kubeadm, practice.k3s
    cmd: kubectl get pod web -o wide
    target: kind v1.37.0
    status: passed                      # passed (with output) or unverified (with reason)
    output: |
    verifiedBy: cluster verifier
    date: 2026-11-28
removed:
  - { claim: what the draft said, reason: why it was taken out }
open:
  - { question: what Camilo needs to decide or confirm, claims: [c7] }
```

A claim that fails its check is fixed or removed, never left in the text. A claim nobody could confirm is `unconfirmed` and has an entry in `open`.

## Checks

`tests/unit/content-drafts.test.ts` runs with `pnpm test`. For every package it runs the published lesson rules (`defineLesson`, `parseLessonText`, `validateLessonText`, `checkPractice`) and the draft rules above, and it fails when `STATUS.md` is out of date. Rewrite the status file with:

```sh
UPDATE_STATUS=1 pnpm vitest run tests/unit/content-drafts.test.ts
```

## From draft to lesson

1. Create the lesson folder in `src/lessons/` and move `en.yaml`, `practice.yaml` and `verification.yaml` into it. The two records stay with the lesson: they say how to practise it and how each claim was checked.
2. Write `scene.ts` from `scene.md`, as a storyboard (`docs/LESSONS.md`, "A scene as a storyboard"). It exports `scene`, `STATES` and `facts`.
3. Run `node scripts/draft-to-lesson.mjs <id>`: it writes `lesson.ts` and the lesson's story test from `lesson.yaml`, so the structure is never retyped.
4. Add the lesson to `READY`, run `pnpm check`, look at every step in both themes at desktop and phone width, and delete what is left of the draft folder (`lesson.yaml`, `scene.md`) in the same pull request.

## Licence

Drafts are lesson content: CC BY-SA 4.0, see `CONTENT-LICENSE.md`.
