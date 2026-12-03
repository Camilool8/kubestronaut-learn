# Scene brief: 17.5 Adoption by the numbers

## Actors

One tall bar for one headline figure. Around it, the diagram adds the things each question brings in: a crowd, shades
of the bar, a second bar, a publisher, a chart of challenges and three gauges. Four small numbered stickers attach to
the bar as footnotes.

| id | What it is | Box kind | Icon | Sticker |
|---|---|---|---|---|
| `bar` | One tall vertical bar with a value (82%) and a label, in the 2025 edition | `bar` (NEW) | none | `82%` on top; `thisEdition` ("this edition, 2025") below; `ofRespondents` from `who` on, replacing nothing else |
| `sentence` | The headline as a talk would say it, a flat card above the diagram | `config` | none | `headline` |
| `crowd` | A field of small dots, all organisations, grey. A small block of them (the lit subset) lights up | `crowd` (NEW) | none | `allOrganisations` on the field, `respondents` on the lit subset |
| `shades` | Three segments of the bar, tall to short: using in production (82), piloting or evaluating in tests (12), not using (6) | `bar` (NEW), three stacked segments | none | `production`, `piloting`, `evaluating` |
| `inset` | One small cluster block next to a large field of grey blocks | `node` for the cluster, `ghost` for the field | `node` on the cluster | `presenceNotShare` |
| `bar-prev` | A second bar beside the first, the 2024 edition, 80% | `bar` (NEW) | none | `80%` on top; `previousEdition` below |
| `counts` | Two stickers under the bars: 628 under `bar`, 750 under `bar-prev` | sticker | none | `sampleSize` with n = 628 and n = 750 |
| `publisher` | A sticker under the chart | sticker | none | `publisher` |
| `challenges` | A small table beside the bar: three rows, a label and a percentage each: cultural changes with the development team 47%, lack of training 36%, security 36% | `mini-table` (NEW, already asked for) | none | `challenges` as its title |
| `gauge-contributors`, `gauge-certified`, `gauge-ai` | Three small gauges. Only `gauge-ai` has a value (66%); the other two are empty dials with no number | `gauge` (NEW) | none | `contributors`, `certifiedProducts`, `aiWorkloads` |
| `footnote-1` .. `footnote-4` | Four small numbered stickers that attach to the bar. Each sits beside the label that raised it: 1 beside `ofRespondents`, 2 beside `presenceNotShare`, 3 beside `previousEdition`, 4 beside `publisher` | sticker | none | `footnote` with n = 1 to 4 |

NEW kind `bar`: a single vertical bar with a value and a label, optionally split into stacked segments. No existing
kind shows a quantity: the vocabulary has no gauge or bar. The gauge of lesson 9.1 drawn upright may be used instead if
the engine prefers it.

NEW kind `crowd`: a field of small dots, one of which can be lit. `ghost` is outline only and has no lit state, and
`pod` would say these dots are Pods.

NEW kind `gauge`: a small dial with a value. No existing kind shows a quantity; a `node` or `config` block cannot carry
a value.

NEW kind `mini-table`: already asked for in earlier lessons. A small table drawn as a block, rows of label and number.

No new icon. No link is drawn in this scene.

## Layout

Grid tiles, x to the right, y towards the viewer. The scene spans about 12 by 8 tiles, so it fits a phone. Positions
are absolute.

- `sentence`: x = 0.4, y = 0.2, size 11.2 by 0.9. Visible in every step.
- `crowd`: x = 0.4, y = 1.6, size 4.2 by 4.0, an 8 by 8 field of dots 0.5 apart. The lit subset is the 3 by 3 block at
  its front left corner (x = 0.4, y = 4.1). `allOrganisations` sticker at the back of the field.
- `inset`: x = 0.4, y = 6.0, size 4.2 by 1.8. The cluster block is 0.8 by 0.6 at x = 0.6, y = 6.6; the grey field is
  about 40 small blocks, 0.3 by 0.3, filling the rest.
- `bar`: x = 5.2, y = 3.4, footprint 1.2 by 1.2, height 3.3 (the 82% mark; scale: 100% is 4.0 tiles). In `what`,
  `shades` stack on it: the production segment stays 3.3 high, then 0.5 (12%) and 0.2 (6%), so the stack is 4.0.
- `bar-prev`: x = 7.0, y = 3.4, footprint 1.2 by 1.2, height 3.2 (80%, same scale as `bar`).
- `counts`: stickers at y = 4.8, under each bar (x = 5.2 and 7.0).
- `publisher`: sticker at x = 5.2, y = 5.6, below `counts`, centred under both bars.
- `challenges`: x = 8.8, y = 1.6, size 2.8 by 2.6.
- `gauge-contributors`, `gauge-certified`, `gauge-ai`: each 0.9 by 0.9 at y = 5.0, x = 8.8, 9.9 and 11.0.
- `footnote-1` .. `footnote-4`: next to the stickers they follow, as listed under Actors.
- Stickers: `thisEdition` and the percentage on `bar`; the rest as listed.

## Steps

"hidden" means not drawn.

| step | `sentence` | `bar` | `crowd` | `shades` | `inset` | `bar-prev` and `counts` | `publisher` and `challenges` | gauges | footnotes | counts on the stage |
|---|---|---|---|---|---|---|---|---|---|---|
| `headline` | drawn | one plain bar, 82%, `thisEdition` | hidden | hidden | hidden | hidden | hidden | hidden | none | questions 0, footnotes 0 |
| `who` | drawn | bar now labelled `ofRespondents` | drawn, grey, with the lit subset | hidden | hidden | hidden | hidden | hidden | 1 | questions 1, footnotes 1 |
| `what` | drawn | bar split into `shades` | drawn | drawn, three labelled segments | drawn | hidden | hidden | hidden | 1, 2 | questions 2, footnotes 2 |
| `compared` | drawn | as `what` | drawn | drawn | drawn | both drawn: `bar-prev` 80%, counts 628 and 750 | hidden | hidden | 1, 2, 3 | questions 3, footnotes 3 |
| `says-who` | drawn | as `what` | drawn | drawn | drawn | drawn | both drawn | hidden | 1, 2, 3, 4 | questions 4, footnotes 4 |
| `other-evidence` | drawn | as `what` | drawn | drawn | drawn | drawn | drawn | three drawn; `gauge-ai` at 66%, the other two empty | 1, 2, 3, 4 | questions 4, footnotes 4 |
| `recap` | drawn | as `what` | drawn | drawn | drawn | drawn | drawn | drawn | 1, 2, 3, 4 | questions 4, footnotes 4 |

## Motion

Beats run in order, 120 ms apart, except where a line says it overlaps. Every step stays well under 8000 ms.

### `headline` -> `who`

1. `show` `crowd` (560 ms): the large grey crowd appears behind the bar, labelled all organisations.
2. `show` the lit subset of `crowd` (560 ms): a small part of the crowd lights up, labelled respondents.
3. `pulse` `bar` (560 ms): the label changes to "of container users in the survey" at the start of the pulse.
4. `stamp` `footnote-1` (400 ms): the first footnote attaches to the bar.

### `who` -> `what`

1. `show` `shades` (560 ms): the bar splits into three shades, labelled production, piloting or evaluating, not using.
2. `show` `inset` (560 ms): one cluster next to a large field of other machines. Overlaps beat 1, starting 280 ms in.
3. `stamp` `footnote-2` (400 ms): the second footnote attaches, beside "presence, not share".

### `what` -> `compared`

1. `enter` `bar-prev` (940 ms): the 2024 bar drops in beside the first.
2. `show` `counts` (560 ms): the respondent count under each bar. Overlaps beat 1, starting 480 ms in.
3. `stamp` `footnote-3` (400 ms): the third footnote attaches, beside "previous edition".

### `compared` -> `says-who`

1. `show` `publisher` (560 ms): the publisher's name under the chart.
2. `show` `challenges` (560 ms): the small chart of top challenges. Overlaps beat 1, starting with it.
3. `stamp` `footnote-4` (400 ms): the fourth footnote attaches, beside the publisher.

### `says-who` -> `other-evidence`

1. `show` `gauge-contributors`, `gauge-certified` and `gauge-ai` (560 ms each, started together): three gauges beside
   the bar.
2. `pulse` `gauge-ai` (560 ms): the one gauge with a number.

### `other-evidence` -> `recap`

1. `pulse` `bar` (560 ms): the same figure, with its footnotes attached.
2. `pulse` `footnote-1`, `footnote-2`, `footnote-3` and `footnote-4` together (560 ms). Overlaps beat 1, starting with
   it.

## Counts and labels

- Counts on the stage: `questions` "Questions asked of the headline", max 4; `footnotes` "Footnotes on the number",
  max 4. Facts card title "One headline number".
- Scene labels: `headline`, `ofRespondents`, `allOrganisations`, `respondents`, `production`, `piloting`,
  `evaluating`, `presenceNotShare`, `previousEdition`, `thisEdition`, `sampleSize` (n), `publisher`, `challenges`,
  `contributors`, `certifiedProducts`, `aiWorkloads`, `footnote` (n). The report merges piloting and evaluating into
  one answer, so `piloting` reads "piloting or evaluating in tests" and `evaluating` reads "not using".

## Must not show

- A number that is not in the sources: the contributors and certified-products gauges stay empty dials with no figure.
- A bar without its edition year.
- The headline crossed out, struck through or marked as false.
- A share of "piloting plus evaluating" added to production: no total is shown.
- Logos or marks of the CNCF or of any other organisation.

## Reduced motion and small screens

Each step still shows the bar with its label, its shades once they exist, and the footnotes attached so far. Under
reduced motion every action is a short fade: the crowd, the shades, the second bar and the gauges fade in; the bar's
label changes at once. With numbered markers in place of stickers, the markers number the bar, its shades, the second
bar, the publisher, the challenges, the gauges and the footnotes, and the caption list repeats them.
