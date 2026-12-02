# Scene brief: 3.3 Imperative, declarative and server-side apply

## Actors

One object, the Deployment `web`, stays in the centre for the whole lesson, drawn as a short list of its fields. Each
field carries a coloured tag with the name of whoever set it last. The reader watches the tags: first none, then one
owner, then two, then a clash over one line.

| id | What it is | Box kind | Icon | Sticker |
|---|---|---|---|---|
| `you` | The person at the keyboard, a chip | `identity` (NEW) | none | `you` ("you") |
| `arrow` | A hand-drawn arrow from `you` straight to `obj` (step `imperative` only) | `write` link (NEW) | none | none |
| `file` | The sheet `web.yaml`. Its replicas line is a sticker line of its own. Enters at step `replace` | `config` | none | `file` ("web.yaml"); the replicas line reads `rowReplicas3` ("replicas: 3") |
| `obj` | The live Deployment, a large sheet in the centre with four rows | `config` | `deploy` | the rows below |
| `row-image` | Row 1 of `obj`, a sticker line | part of `obj` | none | `rowImage` ("image: nginx:1.27") |
| `row-replicas` | Row 2 of `obj`, a sticker line | part of `obj` | none | `rowReplicas3` ("replicas: 3") until step `second-manager`, then `rowReplicas5` ("replicas: 5") |
| `row-labels` | Row 3 of `obj`, a sticker line | part of `obj` | none | `rowLabels` ("labels: app: web") |
| `row-strategy` | Row 4 of `obj`, a sticker line | part of `obj` | none | `rowStrategy` ("strategy") |
| `tag` | A small coloured tag at the end of each row, with a name in text. One per row that a tag can name, so three at most (`row-strategy` never has one) | `tag` (NEW element) | none | `tagKubectl` ("kubectl") or `tagOther` ("someone else") |
| `other` | A second person or controller that writes to the object. Appears briefly at step `replace` as "someone else", is reused as the second manager at step `second-manager` | `identity` (NEW) | none | `other` ("someone else") |
| `note` | A small sheet pinned to `obj`, step `apply` only | `config` | none | `lastApplied` ("last-applied") |
| `clash` | A red marker on the `row-replicas` row, step `conflict` only | `clash` marker (NEW element) | none | `conflict` ("conflict") |

NEW kind `identity`: a chip that stands for a writer, a person or a controller. Already asked for in earlier lessons;
reuse the name. No existing kind fits: `controller` keeps Pods running and the other kinds are objects, not writers.
It has no icon, so it needs a face set of its own in `scene.css`.

NEW link style `write`: a solid line with an arrowhead, from a writer to the object it changes (the arrow from `you`).
`owner` is dotted and means ownership, `selector` is dashed and means matching, `mount` is solid and means a mounted
volume: none says "this person changes that object".

NEW element `tag`: a small chip at the end of a row that carries a manager's name as text, in a colour that differs
for each manager. Stickers are plain labels with a leader; nothing in the vocabulary carries a name that changes owner.
Hue never carries the meaning alone: the name is always printed on the tag.

NEW element `clash`: a red marker with a shape of its own (a cross or a bar through a diamond), laid on one row. The
existing state markers (status lights, rings, strikes) belong to Pods, and a row is not a Pod.

No new icon is needed: `deploy` exists in `ICON_IDS`. `file`, `note`, `you` and `other` take no icon.

## Layout

Grid tiles, x to the right, y towards the viewer. The whole scene spans about 12 by 8 tiles (x from 0 to 12, y from 0
to 8), so it fits a phone.

- `obj`: at (3.2, 2), size 5 by 4, the largest block, in the centre. The `deploy` icon sits at its top left corner.
- `row-image`: a strip on the top face of `obj`, from (3.6, 2.6), size 4.2 by 0.8. `row-replicas` follows at y 3.4,
  `row-labels` at y 4.2, `row-strategy` at y 5.0, each 4.2 by 0.8.
- `tag`: one at the right end of `row-image`, `row-replicas` and `row-labels`, at x 6.9, size 0.9 by 0.6, centred on the row's y. `row-strategy` has none: the file never sets it.
- `you`: at (0, 0.4), size 1.6 by 1.2, upper left.
- `arrow`: a straight line from the right edge of `you` (1.6, 1) to the top left corner of `obj` (3.2, 2). Hidden after
  step `imperative`.
- `file`: at (9.2, 3.2), size 2.8 by 3, right of `obj`. Its replicas line sits at y 3.4, level with `row-replicas`.
- `note`: at (6.4, 1.2), size 2 by 0.8, pinned to the back right edge of `obj`.
- `other`: at (0, 6.2), size 1.8 by 1.2, lower left. Hidden except at step `replace` (briefly) and from step `second-manager`.
- `clash`: at (8.3, 3.5), size 0.6 by 0.6, on the right end of the `row-replicas` row.
- Links: only `arrow`, from `you` to `obj`. No other links.

## Steps

"Hidden" means not drawn. The counts are on the stage line. `row-image`, `row-labels` and `row-strategy` always read
as in the Actors table.

| step | `you` and `arrow` | `file` | `obj` rows | `tag` | `note` | `other` | `clash` | counts |
|---|---|---|---|---|---|---|---|---|
| `imperative` | `you` drawn; `arrow` drawn | hidden | four rows, replicas 3 | none | hidden | hidden | hidden | managers 0, conflicts 0 |
| `replace` | `you` drawn; `arrow` hidden | drawn, replicas 3 | four rows, replicas 3 | none (a "someone else" tag on `row-labels` shows and is wiped while the step plays) | hidden | hidden at rest | hidden | managers 0, conflicts 0 |
| `apply` | `you` drawn | drawn, replicas 3 | four rows, replicas 3 | none | drawn, pinned to `obj` | hidden | hidden | managers 1, conflicts 0 |
| `server-side` | `you` drawn | drawn, replicas 3 | four rows, replicas 3 | three tags, all "kubectl" (image, replicas, labels); `row-strategy` untagged | hidden | hidden | hidden | managers 1, conflicts 0 |
| `second-manager` | `you` drawn | drawn, replicas 3 | replicas row reads 5 | `row-replicas` tag "someone else"; `row-image` and `row-labels` "kubectl"; `row-strategy` untagged | hidden | drawn | hidden | managers 2, conflicts 0 |
| `conflict` | `you` drawn | drawn, replicas 3 | replicas row reads 5 | as `second-manager` | hidden | drawn | drawn on `row-replicas` | managers 2, conflicts 1 |
| `resolve` | `you` drawn | drawn, its replicas line greyed out (dimmed) | replicas row reads 5 | as `second-manager` | hidden | drawn | hidden | managers 2, conflicts 1 |
| `recap` | `you` drawn | as `resolve` | as `resolve` | as `resolve` | hidden | drawn | hidden | managers 2, conflicts 1 |

## Motion

Beat times use the engine's values: enter 940, show 560, hide 420, move 820, pulse 560, ready 520, terminate 560,
remove 560, stamp 400, shake 480, hop 420, dim 420, plus 120 between beats that run in order. No step comes near
8000 ms.

### `imperative` -> `replace`

1. `enter` `other`: the "someone else" chip drops in (940 ms).
2. `stamp` `tag`: a "someone else" tag appears on `row-labels`: someone added a label (400 ms), after beat 1 and a 120 ms gap.
3. `enter` `file`: the sheet `web.yaml` drops in beside `obj` (940 ms), after beat 2 and a 120 ms gap.
4. `pulse` `obj`: the object pulses as the file lands (560 ms), after beat 3 and a 120 ms gap.
5. `shake` `row-labels`: the row shakes as it is overwritten (480 ms). It starts together with beat 4.
6. `hide` `tag`: the "someone else" tag on `row-labels` goes (420 ms), after beats 4 and 5 and a 120 ms gap.
7. `hide` `other`: the chip goes (420 ms). It starts together with beat 6.
8. `hide` `arrow`: the arrow from `you` fades out (420 ms). It starts together with beat 1.

Total about 3700 ms.

### `replace` -> `apply`

1. `show` `note`: the "last-applied" note appears, pinned to `obj` (560 ms).

Total 560 ms.

### `apply` -> `server-side`

1. `hide` `note`: the note fades out (420 ms).
2. `stamp` `tag`: the "kubectl" tag on `row-image` (400 ms), after beat 1 and a 120 ms gap.
3. `stamp` `tag`: the "kubectl" tag on `row-replicas` (400 ms), after beat 2 and a 120 ms gap.
4. `stamp` `tag`: the "kubectl" tag on `row-labels` (400 ms), after beat 3 and a 120 ms gap.

The managers count is tinted in place with beat 4. `row-strategy` gets no tag.

Total about 2000 ms.

### `server-side` -> `second-manager`

1. `enter` `other`: the "someone else" chip drops in (940 ms).
2. `pulse` `row-replicas`: the replicas row pulses (560 ms), after beat 1 and a 120 ms gap.
3. `stamp` `row-replicas`: the row now reads 5 (400 ms). It starts together with beat 2.
4. `hide` `tag`: the "kubectl" tag on `row-replicas` goes (420 ms). It starts together with beat 2.
5. `stamp` `tag`: the "someone else" tag on `row-replicas` takes its place, in a new colour (400 ms), after beats 2 to 4 and a 120 ms gap. The managers count is tinted in place at the same time.

Total about 2200 ms.

### `second-manager` -> `conflict`

1. `shake` `file`: the file's replicas line meets the tagged row and bounces back (480 ms).
2. `show` `clash`: the red marker appears on `row-replicas` (560 ms), after beat 1 and a 120 ms gap. The conflicts count is tinted in place at the same time.

Total about 1200 ms.

### `conflict` -> `resolve`

1. `hide` `clash`: the marker clears (420 ms).
2. `dim` `file`: the file's replicas line greys out; the code panel shows line 6 as a comment at the same time (420 ms). It starts together with beat 1.

Total 420 ms.

### `resolve` -> `recap`

No beats: nothing moves. The step only changes the text.

## Counts and labels

Counts on the stage (two):

- `managers`, "Field managers", short "managers", limit 3.
- `conflicts`, "Conflicts", short "conflicts", no limit or floor.

Scene label keys (texts in `en.yaml`): `you`, `other`, `file`, `rowImage`, `rowReplicas3`, `rowReplicas5`, `rowLabels`,
`rowStrategy`, `tagKubectl`, `tagOther`, `lastApplied`, `conflict`. None takes a parameter.

## Must not show

- The HorizontalPodAutoscaler as a block: lesson 11.1 draws it. The second manager is only a "someone else" chip.
- The conflict resolved by silently overwriting: the file never wins over the 5 without a stated choice.
- `managedFields` as readable JSON or YAML: the tags stand for it.
- A tag on the `row-strategy` row: the file never sets strategy, so nobody owns it.
- A Pod, a ReplicaSet or a Service: this lesson is about how the object is written, not what it runs.

## Reduced motion and small screens

Each still picture must show the tag on the replicas row and whether the clash marker is on.

- `imperative`: `you` with an arrow to `obj`; no file; no tags; no clash marker.
- `replace`: `file` beside `obj`; no tags; no clash marker. The text carries the wipe.
- `apply`: `file` and `obj` side by side with the "last-applied" note; no tags; no clash marker.
- `server-side`: three "kubectl" tags (image, replicas, labels); the strategy row has none; no clash marker.
- `second-manager`: replicas reads 5, its tag reads "someone else"; image and labels read "kubectl"; strategy has no tag; no clash marker.
- `conflict`: as `second-manager`, with the clash marker on the replicas row and the file's replicas 3 line beside it.
- `resolve`: as `second-manager`, with the file's replicas line greyed out; the clash marker is off.
- `recap`: the same as `resolve`.

Where numbered markers replace stickers, the caption list repeats each sticker: `you`, the file name, the four rows,
the tag names, the "last-applied" note and the conflict marker. The tag names are text and stay readable.
