# Scene brief: 17.1 What "cloud native" means

## Actors

| id | What it is | Box kind | Icon | Sticker |
|---|---|---|---|---|
| `doc` | The document card that holds the definition: a flat white plate, the stage of the scene. Drawn at every step. A seal sits on its corner | `config` | none | `definition` ("CNCF definition"); a seal sticker on the corner (a round stamp, no text) |
| `bubbles` | Three speech cards above the card: `bubble-cloud`, `bubble-containers`, `bubble-modern`. Step `many-meanings` only. The phrase "cloud native" is a sticker on the middle one's hub | `config` | none | `cloudNative` ("cloud native") on the hub; one each: `runsInCloud`, `usesContainers`, `isModern` |
| `strip` | The current definition as a short passage shown as words that can be tinted in groups. Lies on `doc`. From step `purpose` | `text-strip` (NEW) | none | none; it is made of the words |
| `tints` | Three colour groups of words in `strip`: `tint-purpose` (the purpose words of the first sentence), `tint-properties` (loosely coupled, secure, resilient, manageable, sustainable, observable), `tint-tech` (the seven listed technologies). A colour is never the only mark: each group also has a small tag | none (a tint on words of `strip`) | none | `purpose` ("purpose"), `properties` ("properties"), `technologies` ("technologies"); on the property group also `looselyCoupled` ("loosely coupled") |
| `links` | Five thin lines, one per property word, each ending in a small numeral chip: 12, 4 and 10, 16, 15, 18.7. From step `properties` | none (thin ink lines; link style `selector`, dashed) | none | none; the chips carry numerals only |
| `eg` | A small tag over the seven technology words. From step `technologies` | none | none | `exampleTag` ("e.g.") |
| `underline` | A line under the words "frequently" and "predictably" in the benefit sentence. From step `benefit` | none | none | `benefit` ("benefit") on the benefit sentence |
| `dials` | Four small dials beside the benefit sentence: `dial-lead`, `dial-deploy`, `dial-fail`, `dial-recover` (the four of lesson 15.5). From step `benefit` | `gauge` (NEW, asked for in 9.1 and used in 15.5) | none | none |
| `strip-old` | The 2018 text as a second `text-strip`, drawn translucent so it can lie over `strip`. Step `then-now` | `text-strip` (NEW) | none | `version2018` ("2018") |
| `added-marks` | A light-up on the words that exist only in the current text: secure, sustainable, practices, multi-tenancy, serverless. Steps `then-now` and `recap` | none (a tint on words of `strip`) | none | `added` ("added"); `versionNow` ("current") on `strip` at step `then-now` |

NEW kind `text-strip`: a short passage of text shown as words that can be tinted in groups. Nothing existing shows a
quoted document as the subject of a scene: `config` is a plate with a sticker, and a sticker holds one name, not a
sentence whose words are picked out in three groups.

NEW kind `gauge` (a dial): asked for in 9.1. Nothing existing shows a single measured value; `storage` reads as a
volume, not as a dial.

Icons: none are needed. No NEW icon.

Words of the strip (the text of the card is the definition in the lesson's own words, not a copy; the group of each
word is what matters here):

- Sentence 1: purpose words are the practices, the three verbs (develop, build, deploy), "workloads", the three kinds of
  environment (public, private, hybrid), "at scale", "programmatic and repeatable".
- Sentence 2: `looselyCoupled`, then the five property words.
- Sentence 3: the seven technology words, then "non-exhaustive".
- Sentence 4: the benefit sentence.

## Layout

Grid tiles, x to the right, y towards the viewer. The whole scene spans about 12 by 8 tiles, so it fits a phone.

- `doc`: at (0.5, 3.0), size 11 by 4.6. Its seal at (10.2, 3.2), 0.7 by 0.7.
- `bubbles`: `bubble-cloud` at (0.5, 0.2), `bubble-containers` at (4.2, 0.2), `bubble-modern` at (7.9, 0.2), each 3.4 by
  1.6. The hub with `cloudNative` at (4.9, 1.7), 2.0 by 0.8, between the bubbles and the card. Link lines: none.
- `strip`: at (0.9, 3.4), size 10.2 by 3.8, on `doc`, four rows of words: row 1 = sentence 1, row 2 = sentence 2, row 3 =
  sentence 3, row 4 = benefit sentence. Each word is about 1 tile wide.
- `links`: from each property word in row 2 straight up to a chip above `doc`, at y = 2.2, with chips at x = 1.2, 3.4,
  5.6, 7.8, 10.0 (each 0.9 by 0.6). The lines are dashed.
- `eg`: at (2.0, 4.6) over the row 3 technology words, size 1.0 by 0.5.
- `dials`: each 0.9 by 0.9, in a column on the right of row 4: at (9.9, 6.3) and (10.9, 6.3), then (9.9, 7.3) and
  (10.9, 7.3). They sit inside the card's frame, beside the benefit sentence, which is shortened to the left 9 tiles.
- `strip-old`: size 10.2 by 3.8, at (0.9, 3.4), the same place as `strip`, with offset (0.15, 0.15) so both can be read.
  It enters from (0.9, 0.0) above and lands on `strip` at step `then-now`.

## Steps

"hidden" means not drawn.

| step | `doc` | `bubbles` | `strip` | `tints` | `links` | `eg` | `underline` | `dials` | `strip-old` | `added-marks` | counts |
|---|---|---|---|---|---|---|---|---|---|---|---|
| `many-meanings` | drawn with its seal and sticker | three bubbles and the hub drawn | hidden | hidden | hidden | hidden | hidden | hidden | hidden | hidden | properties 0, examples 0 |
| `purpose` | drawn | hidden | drawn, all words plain | `tint-purpose` on, with its tag | hidden | hidden | hidden | hidden | hidden | hidden | 0, 0 |
| `properties` | drawn | hidden | drawn | `tint-purpose` stays; `tint-properties` on, five property words lit, with its tag | five lines and chips drawn | hidden | hidden | hidden | hidden | hidden | 5, 0 |
| `technologies` | drawn | hidden | drawn | purpose and properties stay; `tint-tech` on, seven words lit, with its tag | drawn | drawn over the seven words | hidden | hidden | hidden | hidden | 5, 7 |
| `benefit` | drawn | hidden | drawn | all three groups stay | drawn | drawn | drawn under "frequently" and "predictably" | four dials drawn | hidden | hidden | 5, 7 |
| `then-now` | drawn | hidden | drawn, `versionNow` sticker | all three groups dimmed to 0.4 | dimmed | dimmed | dimmed | dimmed | drawn over `strip`, translucent | five words lit | 5, 7 |
| `recap` | drawn | hidden | drawn | all three groups at full opacity | drawn | drawn | drawn | drawn | hidden | stay marked | 5, 7 |

## Motion

Beat times use the engine's values: enter 940, show 560, hide 420, move 820, pulse 560, ready 520, terminate 560,
remove 560, stamp 400, shake 480, hop 420, dim 420, plus 120 between beats that run in order. Beats listed as
"together" start at the same moment. No step comes near 8000 ms.

### `many-meanings` -> `purpose`

1. `hide` `bubbles`: the three bubbles and the hub fade out (420 ms), together.
2. `show` `strip`: the words of the definition appear on the card (560 ms), after beat 1 and a 120 ms gap.
3. `pulse` `tint-purpose`: the purpose words take the first colour and pulse once (560 ms), after beat 2 and a 120 ms
   gap. Total about 1800 ms.

### `purpose` -> `properties`

1. `show` `tint-properties`: the six words (loosely coupled and the five properties) take the second colour (560 ms).
2. `show` `links`: the five thin lines and their chips are drawn, one after another, each starting 200 ms after the
   previous one starts (560 ms each), after beat 1 and a 120 ms gap.
3. `pulse` `tint-properties`: the five property words pulse once (560 ms), after beat 2 and a 120 ms gap. The counter
   climbs from 0 to 5 as beat 2 runs. Total about 2900 ms.

### `properties` -> `technologies`

1. `show` `tint-tech`: the seven technology words take the third colour (560 ms).
2. `show` `eg`: the small `e.g.` tag appears over them (560 ms), after beat 1 and a 120 ms gap.
3. `pulse` `tint-tech`: the seven words pulse once (560 ms), after beat 2 and a 120 ms gap. The second counter climbs
   from 0 to 7 as beat 1 runs. Total about 2200 ms.

### `technologies` -> `benefit`

1. `show` `underline`: the line draws under "frequently" and "predictably" (560 ms).
2. `show` `dials`: the four dials appear one after another, each starting 200 ms after the previous one starts (560 ms
   each), after beat 1 and a 120 ms gap. Total about 1900 ms.

### `benefit` -> `then-now`

1. `dim` `tints`, `links`, `eg`, `underline` and `dials`: everything that is not text fades to 0.4 (420 ms), together.
2. `enter` `strip-old`: the 2018 strip drops onto the current one (940 ms), after beat 1 and a 120 ms gap.
3. `show` `added-marks`: the five words that exist only in the current text light up (560 ms), after beat 2 and a
   120 ms gap.
4. `pulse` `added-marks`: they pulse once (560 ms), after beat 3 and a 120 ms gap. Total about 2900 ms.

### `then-now` -> `recap`

1. `hide` `strip-old`: the 2018 strip fades out (420 ms).
2. `undim` `tints`, `links`, `eg`, `underline` and `dials`: they return to full opacity (420 ms), together with beat 1.
   Total about 420 ms.

## Counts and labels

Two counts on the stage:

- `properties` ("properties"): the properties the definition names, limit 5. 0 until step `properties`, then 5.
- `tech` ("examples"): the technologies it lists as examples, limit 7. 0 until step `technologies`, then 7.

Scene labels: `cloudNative`, `runsInCloud`, `usesContainers`, `isModern`, `definition`, `purpose`, `properties`,
`technologies`, `secure`, `resilient`, `manageable`, `sustainable`, `observable`, `looselyCoupled`, `exampleTag`,
`benefit`, `version2018`, `versionNow`, `added`. The chapter chips on `links` hold numerals only and need no label.

## Must not show

- Kubernetes among the listed technologies. It is not in the list.
- A vendor logo, in the bubbles or anywhere.
- The technologies tinted as properties, or the reverse. Each word is in one group only.
- A count or a percentage that the lesson does not state.

## Reduced motion and small screens

Each step still shows the strip with its tinted groups and the two counters.

- `many-meanings`: the three bubbles, the phrase and the card with its seal. No strip yet.
- `purpose`: the strip with the purpose words tinted.
- `properties`: the five property words tinted, each with its numeral chip. The counter shows 5.
- `technologies`: the seven technology words tinted under the `e.g.` tag. The second counter shows 7.
- `benefit`: the benefit sentence with its two underlines and the four dials.
- `then-now`: the 2018 strip over the current one, with the five added words marked. With numbered markers in place of
  stickers, marker 1 is the 2018 strip and marker 2 the added words.
- `recap`: the full strip with the three groups and the added words.
