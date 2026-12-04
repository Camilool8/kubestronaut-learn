# Scene brief: 17.6 Certifications and the Kubestronaut path

## Actors

A grid with two axes holds five exam cards. A terminal block with a clock and a docs tab shows the hands-on format. An
outline is drawn round all five cards. At the end the grid gives way to its back: a list of chapter numbers with lines
to the cards.

| id | What it is | Box kind | Icon | Sticker |
|---|---|---|---|---|
| `grid` | A flat table, three columns across (use, run, secure) and two rows up (choose answers, do the work), empty at first | `mini-table` (NEW, already asked for) | none | `use`, `run`, `secure` above the columns; `chooseAnswers`, `doTheWork` beside the rows |
| `card-kcna` | The KCNA exam card. Lower row, spanning the use and run columns | `config` | none | `kcna` |
| `card-kcsa` | The KCSA exam card. Lower row, under secure | `config` | none | `kcsa` |
| `card-ckad` | The CKAD exam card. Upper row, under use | `config` | none | `ckad` |
| `card-cka` | The CKA exam card. Upper row, under run | `config` | none | `cka` |
| `card-cks` | The CKS exam card. Upper row, under secure | `config` | none | `cks` |
| `arrow` | A link from `card-cka` to `card-cks` | link style `requires` (NEW) | none | `requiredFirst` |
| `terminal` | A terminal window block in front of the grid | `app` (NEW, already asked for) | none | `terminal`; a clock sticker `clock` beside it; a tab sticker `docs` on its top edge |
| `outline` | A closed outline round all five cards | `boundary` (NEW, already asked for) | none | `kubestronaut`, and `allFive` under it |
| `back` | The grid's reverse: a single column of chapter numbers | `mini-table` (NEW, already asked for), one column | none | `chapters` as its title |
| `line-kcna`, `line-kcsa`, `line-ckad`, `line-cka`, `line-cks` | One line from each card to the chapters that feed it | link style `selector` | none | `mappedTo` on the first one only |

NEW link style `requires`: a solid line with an arrowhead at the end, from one card to the card that needs it. The
three styles in the vocabulary say owns (`owner`), picks (`selector`) and mounts (`mount`); none says "must be done
first". The line is told apart from the others by its arrowhead and its sticker, not by colour.

Boxes: `mini-table`, `app` and `boundary` are already asked for in earlier lessons and are reused. No new box kind and
no new icon.

## Layout

Grid tiles, x to the right, y towards the viewer. The scene spans about 12 by 8 tiles. Positions are absolute.

- `grid`: x = 3.6, y = 0.8, size 8.0 by 5.0. Three columns of 2.6 tiles, a header row 0.6 high on the back edge, two
  rows of 2.1 tiles. The upper (do the work) row is at the back (y = 1.4 to 3.5); the lower (choose answers) row at the
  front (y = 3.5 to 5.6).
- `card-ckad`: x = 3.9, y = 1.7, size 2.2 by 1.4. `card-cka`: x = 6.5, y = 1.7, same size. `card-cks`: x = 9.1, y = 1.7,
  same size.
- `card-kcna`: x = 3.9, y = 3.9, size 4.8 by 1.4 (two columns). `card-kcsa`: x = 9.1, y = 3.9, size 2.2 by 1.4.
- `arrow`: from the right edge of `card-cka` (x = 8.7, y = 2.4) to the left edge of `card-cks` (x = 9.1, y = 2.4).
- `terminal`: x = 3.6, y = 6.2, size 4.2 by 1.5. `clock` sticker beside it at x = 8.0, y = 6.6. `docs` tab sticker on
  the terminal's top edge at x = 6.2, y = 6.2.
- `outline`: x = 3.6, y = 1.3, size 8.0 by 4.4, round all five cards. `kubestronaut` sticker on its back edge,
  `allFive` under its front edge.
- `back`: x = 0.4, y = 0.8, size 2.4 by 5.0, a column of 19 small number chips (0 to 18), 0.25 tiles apart. It is drawn
  where the grid's header and row labels were.
- `line-*`: from the left edge of each card to the chapter chips that feed it, as the course's mapping says: workloads
  to CKAD and CKA; operations and troubleshooting to CKA; security to CKS and KCSA; the opening chapters and this
  chapter to KCNA. All lines run over the grid's floor, which is empty by then.

## Steps

"hidden" means not drawn.

| step | `grid` | `card-kcna`, `card-kcsa` | `card-ckad`, `card-cka`, `card-cks` | `arrow` | `terminal`, `clock`, `docs` | `outline` | `back` and `line-*` | counts on the stage |
|---|---|---|---|---|---|---|---|---|
| `why` | drawn, empty: axes labelled | hidden | hidden | hidden | hidden | hidden | hidden | exams 0, hands-on 0 |
| `associate` | drawn | both drawn on the lower row | hidden | hidden | hidden | hidden | hidden | exams 2, hands-on 0 |
| `hands-on` | drawn | drawn | all three drawn on the upper row | drawn, `requiredFirst` | hidden | hidden | hidden | exams 5, hands-on 3 |
| `format` | drawn | drawn | drawn | drawn | all three drawn | hidden | hidden | exams 5, hands-on 3 |
| `kubestronaut` | drawn | drawn | drawn | drawn | hidden | drawn, `kubestronaut` and `allFive` | hidden | exams 5, hands-on 3 |
| `this-course` | hidden (turned over) | drawn | drawn | drawn | hidden | drawn | drawn, five lines | exams 5, hands-on 3 |
| `recap` | hidden | drawn | drawn | drawn | hidden | drawn | drawn | exams 5, hands-on 3 |

## Motion

Beats run in order, 120 ms apart, except where a line says it overlaps. Every step stays well under 8000 ms.

### `why` -> `associate`

1. `enter` `card-kcna` (940 ms): the card lands on the lower row across use and run.
2. `enter` `card-kcsa` (940 ms): the card lands under secure.

### `associate` -> `hands-on`

1. `enter` `card-ckad` (940 ms): lands on the upper row under use.
2. `enter` `card-cka` (940 ms): lands under run.
3. `enter` `card-cks` (940 ms): lands under secure.
4. `show` `arrow` (560 ms): the line from CKA to CKS, with its `requiredFirst` sticker.

### `hands-on` -> `format`

1. `show` `terminal` (560 ms): the terminal block appears in front of the grid.
2. `show` `clock` (560 ms): the clock beside it. Overlaps beat 1, starting with it.
3. `show` `docs` (560 ms): the docs tab on its top edge. Overlaps beat 1, starting with it.

### `format` -> `kubestronaut`

1. `hide` `terminal`, `clock` and `docs` (420 ms, started together): the format block clears the front of the grid.
2. `show` `outline` (560 ms): the outline is drawn round all five cards.
3. `pulse` `outline` (560 ms): the outline settles round the five cards.

### `kubestronaut` -> `this-course`

1. `hide` `grid` (420 ms): the grid's headers and axis labels fade out as it turns over.
2. `show` `back` (560 ms): the list of chapter numbers fades in on the back. Overlaps beat 1, starting 140 ms in.
3. `show` `line-kcna`, `line-kcsa`, `line-ckad`, `line-cka` and `line-cks` (560 ms each, started together): a line
   from each card to the chapters that feed it.
4. `pulse` `line-kcna` (560 ms): the first line, the one that carries `mappedTo`.

### `this-course` -> `recap`

1. `pulse` `outline` (560 ms): all five cards, held at once.
2. `pulse` `back` (560 ms): the chapters that feed them. Overlaps beat 1, starting with it.

## Counts and labels

- Counts on the stage: `placed` "Exams placed on the grid", max 5; `hands` "Exams done in a terminal", max 3. Facts
  card title "Five exams".
- Scene labels: `use`, `run`, `secure`, `chooseAnswers`, `doTheWork`, `kcna`, `kcsa`, `ckad`, `cka`, `cks`,
  `requiredFirst`, `terminal`, `clock`, `docs`, `kubestronaut`, `allFive`, `chapters`, `mappedTo`.

## Must not show

- A price, a pass mark or a duration that is not in the fact sheet. The `clock` sticker carries the word and no number.
- A sixth exam card. The CKNE note is in the step text only.
- A logo.
- The `docs` tab with any claim beyond what the step text says: the exam allows the official Kubernetes documentation
  (Linux Foundation resources-allowed page).
- A line colour that carries meaning alone: each `line-*` ends on its card, and the card's sticker names it.

## Reduced motion and small screens

Each step still shows the grid with the cards placed so far, and the outline once it is drawn. Under reduced motion
every action is a short fade: the cards, the arrow, the terminal group, the outline and the lines fade in, and the grid
fades out in `this-course`. With numbered markers in place of stickers, the markers number the axes, the five cards, the
arrow, the terminal, the clock, the docs tab, the outline and the back's lines, and the caption list repeats them.
