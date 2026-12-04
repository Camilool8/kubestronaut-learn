# Scene brief: 16.1 Helm

## Actors

| id | What it is | Box kind | Icon | Sticker |
|---|---|---|---|---|
| `pile-a` | A stack of five config cards: the manifests of one copy of the application. Four cards in it are raised and outlined (the values that differ) | `config` | none | `staging` ("staging") |
| `pile-b` | The same stack for the second copy, with the same four cards raised and outlined at the same places | `config` | none | `prod` ("prod") |
| `person` | A person standing between the piles, keeping them in step by hand | `person` (NEW) | none | none |
| `chart` | The chart, a folder on the left | `config` | none | `chart` ("chart shop") |
| `card-chart` | A card the folder opens into | `config` | none | `chartYaml` ("Chart.yaml") |
| `card-values` | A card the folder opens into | `config` | none | `valuesYaml` ("values.yaml") |
| `card-templates` | A card the folder opens into: one manifest with hollow marks (the blanks) that turn solid when filled | `config` | none | `templates` ("templates"); `blank` ("blank") while the marks are hollow, `filled` ("filled") once they are solid |
| `values` | A thin sheet that slides over `card-templates` | `config` | none | `yourValues` ("your values") |
| `cluster` | The cluster edge, an outline on the right | `boundary` (NEW) | none | none |
| `frame` | A labelled outline round the Deployment, inside `cluster` | `release-frame` (NEW) | none | `release` + `revisionN`, read as "release shop, revision N" |
| `deploy` | The Deployment inside `frame`, with a small Pod-shaped chip on its top face: purple (`pod-alt` colour) for the first image, blue (`pod` colour) for the second | `controller` | `deploy` | none |
| `ledger` | A flat card below `cluster`, outside it | `mini-table` (NEW) | none | `ledger` ("releases") |
| `row1`, `row2`, `row3` | Rows of `ledger`. Each has four cells: `release`, `revisionN`, a status, `chart` ("chart shop"). The status is `deployed` on the newest row except row 3, which says `rollbackTo1`; older rows have an empty status cell | `mini-table` (NEW) | none | cells as listed |
| `repo` | A shelf outside the cluster that holds the chart | `storage` | none | `chartRepository` ("chart repository") |
| `parcel` | A copy of the chart as a parcel (added by this brief: the blueprint's "chart parcel") | `config` | none | `chart` ("chart shop") |
| `magnifier` | A magnifier above the parcel's resting place | sticker only | none | `readFirst` ("read first") |

Links: none are drawn.

NEW kind `person`: asked for in 13.5. A figure that does something by hand; no existing kind is a person.

NEW kind `boundary`: already asked for in earlier lessons, reused here as the cluster edge: a solid outline round a region.

NEW kind `release-frame`: a labelled outline round the set of objects that one release tracks, with a tab for a sticker that changes (`revisionN`). `boundary` could draw the outline, but two nested outlines of one kind would read as a cluster inside a cluster, so the builder should either give the frame a visibly different edge and a tab, or add this kind. The brief asks for the kind.

NEW kind `mini-table`: already asked for in earlier lessons. A flat card of rows and cells; here three rows of four cells under a title.

No new icon is needed.

## Layout

Grid tiles, x to the right, y towards the viewer. The scene spans 12 by 8 tiles.

Step `pile`:

- `pile-a`: at (0.8, 1.8), size 4 by 3. `pile-b`: at (6.4, 1.8), size 4 by 3. The four raised cards sit at the same four places in both piles.
- `person`: at (5.0, 5.0), size 1.2 by 1.2, in front and between the piles.

Steps `chart` to `recap`, left side (x from 0 to 6.6):

- `chart`: at (0.2, 2.6), size 2.2 by 2.0, with its sticker above.
- `card-chart`: at (2.8, 0.4), size 2.8 by 1.3. `card-values`: at (2.8, 2.3), size 2.8 by 1.3. `card-templates`: at (2.8, 4.2), size 2.8 by 1.8.
- `values`: waits at (4.7, 6.3), size 1.6 by 1.1, and rests on `card-templates` at (3.4, 4.6) (a move of -1.3 in x and -1.7 in y).
- `repo`: at (0.2, 1.4), size 2.6 by 2.2, used from step `care`. `parcel`: starts in `repo` at (0.6, 1.9), size 1.6 by 1.2, and rests at (4.6, 2.5). `magnifier`: a sticker at (4.6, 1.4), above the resting place.

Right side (x from 6.8 to 12):

- `cluster`: at (6.8, 0.2), size 5.2 by 5.2.
  - `frame`: at (7.2, 0.8), size 4.4 by 4.0, its sticker on the top edge.
    - `deploy`: at (7.6, 1.4), size 3.6 by 1.4.
- `ledger`: at (6.8, 5.8), size 5.2 by 1.9, below `cluster` and outside it. `row1`, `row2`, `row3`: each 0.4 high, under a 0.5 title strip.

The three boxes in a row read left to right: `chart`, then `values` laid over it, then `cluster` with `frame`.

## Steps

"hidden" means not drawn; "visible" means drawn at rest.

| step | `pile-a`, `pile-b`, `person` | `chart`, `card-*` | `values`, marks | `cluster`, `frame` | `deploy` | `ledger`, rows | `repo`, `parcel`, `magnifier` | counts |
|---|---|---|---|---|---|---|---|---|
| `pile` | visible, four cards highlighted in each pile | hidden | hidden | hidden | hidden | hidden | hidden | revision 0, objects 0 |
| `chart` | hidden | visible, the folder open into three cards | `values` rests on `card-templates`; marks solid, sticker `filled` | hidden | hidden | hidden | hidden | revision 0, objects 0 |
| `install` | hidden | visible | as `chart` | visible; frame sticker "release shop, revision 1" | visible; chip purple | hidden | hidden | revision 1, objects 1 |
| `look` | hidden | visible | as `chart` | visible; revision 1 | visible; chip purple | visible; `row1` (release shop, revision 1, deployed, chart shop) | hidden | revision 1, objects 1 |
| `upgrade` | hidden | visible | as `chart` | visible; frame sticker `revision2` | visible; chip blue | `row1` with empty status; `row2` (revision 2, deployed) | hidden | revision 2, objects 1 |
| `rollback` | hidden | visible | as `chart` | visible; frame sticker `revision3` | visible; chip purple | `row2` with empty status; `row3` (revision 3, `rollbackTo1`) | hidden | revision 3, objects 1 |
| `care` | hidden | hidden | hidden | visible; revision 3 | visible; chip purple | visible; three rows | `repo` visible; `parcel` at rest under `magnifier`, outside `cluster` | revision 3, objects 1 |
| `recap` | hidden | hidden | hidden | visible; revision 3 | visible; chip purple | visible; three rows | as `care` | revision 3, objects 1 |

## Motion

Beat times use the engine's values: enter 940, show 560, hide 420, move 820, pulse 560, ready 520, terminate 560,
remove 560, stamp 400, shake 480, hop 420, dim 420, plus 120 between beats that run in order. No step comes near
8000 ms.

Step `pile` is the first step: every actor is shown at rest with no beats.

### `pile` -> `chart`

1. `hide` `pile-a`: the first pile leaves (420 ms).
2. `hide` `pile-b`: the second pile leaves (420 ms). Beats 1 to 3 start together.
3. `hide` `person`: the person leaves (420 ms).
4. `enter` `chart`: the folder drops in on the left, closed (940 ms), after beats 1 to 3 and a 120 ms gap.
5. `show` `card-chart`: the folder opens: its first card appears (560 ms), after beat 4 and a 120 ms gap.
6. `show` `card-values`: its second card appears (560 ms).
7. `show` `card-templates`: its third card appears, with hollow marks and the sticker `blank` (560 ms). Beats 5 to 7 start together.
8. `enter` `values`: the sheet drops in at its waiting place, below the right edge of `card-templates` (940 ms), after beats 5 to 7 and a 120 ms gap.
9. `move` `values`: the sheet slides over `card-templates` (820 ms), after beat 8 and a 120 ms gap.
10. `pulse` `card-templates`: the marks turn solid and the sticker `blank` gives way to `filled` (560 ms), after beat 9 and a 120 ms gap. Total about 4840 ms.

### `chart` -> `install`

1. `pulse` `card-templates`: the filled template is sent on to the cluster (560 ms).
2. `show` `cluster`: the cluster edge appears on the right (560 ms), after beat 1 and a 120 ms gap.
3. `show` `frame`: the empty frame appears inside it, without its sticker (560 ms). Beats 2 and 3 start together.
4. `enter` `deploy`: the Deployment drops into the frame, chip purple (940 ms), after beats 2 and 3 and a 120 ms gap.
5. `stamp` `frame`: the sticker "release shop, revision 1" is stamped on the frame's tab (400 ms), after beat 4 and a 120 ms gap. Total about 2480 ms.

### `install` -> `look`

1. `show` `ledger`: the card appears below the cluster, with its title "releases" (560 ms).
2. `show` `row1`: the first row appears (560 ms), after beat 1 and a 120 ms gap. Total about 1240 ms.

### `look` -> `upgrade`

1. `hop` `deploy`: the Deployment hops once as its chip turns from purple to blue: the new image (420 ms).
2. `stamp` `frame`: the frame's sticker is stamped again, now "release shop, revision 2" (400 ms), after beat 1 and a 120 ms gap.
3. `show` `row2`: the second row appears, and the status cell of `row1` clears (560 ms). Beats 2 and 3 start together. Total about 1100 ms.

### `upgrade` -> `rollback`

1. `hop` `deploy`: the Deployment hops once as its chip turns from blue back to purple (420 ms).
2. `stamp` `frame`: the sticker is stamped again, now "release shop, revision 3": the number goes up, never down (400 ms), after beat 1 and a 120 ms gap.
3. `show` `row3`: the third row appears with the status `rollbackTo1`, and the status cell of `row2` clears (560 ms). Beats 2 and 3 start together. Total about 1100 ms.

### `rollback` -> `care`

1. `hide` `card-chart`: the opened chart leaves the stage (420 ms).
2. `hide` `card-values`: (420 ms).
3. `hide` `card-templates`: (420 ms).
4. `hide` `values`: (420 ms).
5. `hide` `chart`: (420 ms). Beats 1 to 5 start together.
6. `show` `repo`: the chart repository appears outside the cluster (560 ms), after beats 1 to 5 and a 120 ms gap.
7. `show` `magnifier`: the magnifier appears (560 ms). Beats 6 and 7 start together.
8. `enter` `parcel`: the parcel drops into `repo` (940 ms), after beats 6 and 7 and a 120 ms gap.
9. `move` `parcel`: the parcel travels from the shelf to under the magnifier, where it stops, outside `cluster` (820 ms), after beat 8 and a 120 ms gap.
10. `pulse` `magnifier`: the magnifier pulses as the parcel arrives under it (560 ms). Beat 10 starts 410 ms into beat 9, halfway through the move. Total about 3250 ms.

### `care` -> `recap`

The blueprint gives no motion for this move; this brief adds one beat so the move is not empty.

1. `pulse` `frame`: the frame pulses once, showing the release the lesson followed (560 ms).

## Counts and labels

Counts on the stage (two):

- `revision`, "Revision of the release shop", short "revision", limit 3.
- `objects`, "Objects tracked by the release", short "objects", limit 1.

Scene label keys (texts in `en.yaml`): `staging`, `prod`, `chart`, `chartYaml`, `valuesYaml`, `templates`,
`yourValues`, `release`, `revision1`, `revision2`, `revision3`, `deployed`, `rollbackTo1`, `ledger`,
`chartRepository`, `readFirst`, `blank`, `filled`.

## Must not show

- Helm running inside the cluster as a server.
- A rollback that decreases the revision number.
- Two releases sharing one frame.
- The parcel inside the cluster in step `care`.
- A status word on older ledger rows (this lesson states none).

## Reduced motion and small screens

Each still shows the chart (the folder, or the parcel from step `care`), the frame with its revision and the ledger
rows, wherever the step has them.

- `pile`: the two piles with four highlighted cards each, and the person.
- `chart`: the open folder with its three cards and the values sheet over the template, marks solid.
- `install`: as `chart`, plus the cluster edge and the frame "release shop, revision 1" holding the Deployment.
- `look`: as `install`, plus the ledger with one row.
- `upgrade`: the frame "release shop, revision 2", the Deployment's chip blue, the ledger with two rows.
- `rollback`: the frame "release shop, revision 3", the chip purple again, the ledger with three rows, the third marked "rollback to 1".
- `care`: the chart repository, the parcel under the magnifier outside the cluster, the frame at revision 3 and three ledger rows.
- `recap`: the same picture as `care`.

Where numbered markers replace stickers, the caption list repeats each sticker: staging, prod, chart shop, the three
cards, your values, blank or filled, the frame label, the ledger title and its rows, the chart repository and read
first. The chip's colour is also named in the caption list ("first image", "second image"), so it never rests on hue alone.
