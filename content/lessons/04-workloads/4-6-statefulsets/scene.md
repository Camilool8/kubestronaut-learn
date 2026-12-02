# Scene brief: 4.6 StatefulSets

## Actors

| id | What it is | Box kind | Icon | Sticker |
|---|---|---|---|---|
| `seat-0`, `seat-1`, `seat-2` | Three floor marks in a row, numbered 0, 1, 2 (the numeral is painted on the mark). Each seat is where one Pod stands, always the same one | `ghost` (dashed outline, no faces) | none | the name plate: `plate0`, `plate1`, `plate2`. Dark and blank until step `dns`, lit and readable from then on |
| `bay-0`, `bay-1`, `bay-2` | Three empty disk bays, one under each seat. Each stays drawn behind its disk | `ghost` | none | none |
| `db-0`, `db-1`, `db-2` | The Pods of the set, one per seat | `pod` | `pod` | none (the plate on the seat names it) |
| `disk-0`, `disk-1`, `disk-2` | The disk of each seat, in its bay under the seat | `storage` | `pvc` | `claim0`, `claim1`, `claim2`, from step `storage`. `disk-2` also carries `orphan` from step `scale-down` |
| `m-0`, `m-1`, `m-2` | Mount link from each disk up to the Pod in its seat | `mount` link (solid) | none | none |
| `sts` | The StatefulSet | `controller` | `sts` | `sts` |
| `o-0`, `o-1`, `o-2` | Owner link from `sts` to each Pod | `owner` link (dotted) | none | none |
| `svc` | The headless Service, behind the seats | `network` | `svc` | `svc` |
| `l-0`, `l-1`, `l-2` | Thin selector link from `svc` to each Pod | `selector` link (dashed) | none | none |
| `sweep` | An arrow that runs from seat 1 to seat 0 | none (a marker) | none | none |

The bays are an addition to the blueprint's actor list: the first step needs empty disk bays, and a disk cannot be both
absent and a drawn bay.

NEW marker, seat numeral: a digit painted on a `ghost` floor mark. A seat is the one idea of the lesson and has to be
numbered even when it is empty; no existing kind or icon carries a number.

NEW sticker state, unlit name plate: a sticker that is drawn dark and blank, then lights and shows its text. Existing
stickers are either shown or hidden.

NEW marker, `sweep`: an arrow laid on the floor that moves along the seats. Links join two actors and do not move;
nothing existing shows a direction of travel.

No new box kind or icon is needed.

## Layout

Grid tiles, x to the right, y towards the viewer. The whole scene spans about 12 by 7 tiles, so it fits a phone.

- Back row, y = 0:
  - `sts`: at (1, 0), 3 by 1.2.
  - `svc`: at (6, 0), 5 by 1.2.
- Seats, a row, each 3 by 2.4, at y = 2:
  - `seat-0`: at (0.5, 2).
  - `seat-1`: at (4.5, 2).
  - `seat-2`: at (8.5, 2).
- Pods, each 1.2 by 1.2, centred in their seat:
  - `db-0`: at (1.4, 2.6). `db-1`: at (5.4, 2.6). `db-2`: at (9.4, 2.6).
- Bays, each 2 by 1.4, in front of their seat at y = 5.2:
  - `bay-0`: at (1, 5.2). `bay-1`: at (5, 5.2). `bay-2`: at (9, 5.2).
- Disks, each 1.6 by 1.2, centred in their bay:
  - `disk-0`: at (1.2, 5.3). `disk-1`: at (5.2, 5.3). `disk-2`: at (9.2, 5.3).
- Links:
  - `m-0`, `m-1`, `m-2`: `mount`, from the top of each disk straight up to the base of the Pod, passing the seat's front
    edge.
  - `o-0`, `o-1`, `o-2`: `owner`, from the base of `sts` to the back of each Pod. `o-0` is short; `o-1` and `o-2` run
    across the back of the seats.
  - `l-0`, `l-1`, `l-2`: `selector`, from the base of `svc` to the back of each Pod, thinner than the owner links.
- `sweep`: a flat arrow 2.5 by 0.6 on the floor between the seats and the disks at y = 4.6, pointing left. At rest it
  lies under `seat-1` and `seat-0`.
- Stickers: each name plate on the front edge of its seat; each claim label under its disk; `orphan` is a second small
  chip beside the claim label of `disk-2`; `sts` and `svc` stickers to the upper side of their blocks.

## Steps

"hidden" means not drawn. "Plates" are the stickers of the seats. The disks stay in their bays from the step in which
they enter.

| step | seats and plates | bays | `db-0`, `db-1`, `db-2` | disks and claim labels | mount links | `sts`, owner links | `svc`, selector links | `sweep` | counts |
|---|---|---|---|---|---|---|---|---|---|
| `identity` | three numbered seats, plates dark and blank | three empty bays | hidden | hidden | none | `sts` drawn with its sticker, no links | hidden | hidden | pods 0, claims 0 |
| `in-order` | as before | filled by the disks | all three in their seats, green | all three, no labels | none | `sts` with `o-0`, `o-1`, `o-2` | hidden | hidden | pods 3, claims 3 |
| `dns` | plates lit: `db-0.db`, `db-1.db`, `db-2.db` | as before | green | no labels | none | as before | `svc` drawn with its sticker, `l-0`, `l-1`, `l-2` | hidden | pods 3, claims 3 |
| `storage` | as before | as before | green | labels `data-db-0`, `data-db-1`, `data-db-2` | `m-0`, `m-1`, `m-2` | as before | as before | hidden | pods 3, claims 3 |
| `comes-back` | as before; plate 1 stays lit throughout | as before | `db-0` and `db-2` unchanged; `db-1` is a new Pod in seat 1, green | unchanged, `disk-1` untouched | all three, `m-1` back | as before | as before | hidden | pods 3, claims 3 |
| `scale-down` | seat 2 empty, plate 2 dimmed | as before | `db-0` and `db-1` green; `db-2` gone | `disk-2` stays with `claim2` and the `orphan` chip | `m-0` and `m-1` only | `o-0` and `o-1` only | `l-0` and `l-1` only | hidden | pods 2, claims 3 |
| `updates` | as `scale-down` | as before | `db-0` and `db-1` green | as `scale-down` | `m-0` and `m-1` | `o-0` and `o-1` | `l-0` and `l-1` | at rest under seats 1 and 0, pointing left | pods 2, claims 3 |
| `recap` | as `scale-down` | as before | `db-0` and `db-1` green | as `scale-down` | `m-0` and `m-1` | `o-0` and `o-1` | `l-0` and `l-1` | hidden | pods 2, claims 3 |

## Motion

Beat times use the engine's values: enter 940, show 560, hide 420, move 820, pulse 560, ready 520, terminate 560,
remove 560, stamp 400, shake 480, hop 420, dim 420, plus 120 between beats that run in order. The longest step is the
first, at about 4980 ms.

### `identity` -> `in-order`

The three Pods start strictly in sequence: no beat of the next Pod starts before the previous Pod is ready.

1. `enter` `db-0`: the Pod drops into seat 0 (940 ms).
2. `enter` `disk-0`: the disk drops into `bay-0` (940 ms). It overlaps beat 1 and starts with it.
3. `show` `o-0`: the owner link from `sts` appears (560 ms). It overlaps beat 1 and starts with it.
4. `ready` `db-0`: the Pod turns green and pops (520 ms), after beat 1 and a 120 ms gap.
5. `enter` `db-1`: the Pod drops into seat 1 (940 ms), after beat 4 and a 120 ms gap.
6. `enter` `disk-1`: the disk drops into `bay-1` (940 ms). It overlaps beat 5 and starts with it.
7. `show` `o-1`: the owner link appears (560 ms). It overlaps beat 5 and starts with it.
8. `ready` `db-1`: green and pops (520 ms), after beat 5 and a 120 ms gap.
9. `enter` `db-2`: the Pod drops into seat 2 (940 ms), after beat 8 and a 120 ms gap.
10. `enter` `disk-2`: the disk drops into `bay-2` (940 ms). It overlaps beat 9 and starts with it.
11. `show` `o-2`: the owner link appears (560 ms). It overlaps beat 9 and starts with it.
12. `ready` `db-2`: green and pops (520 ms), after beat 9 and a 120 ms gap. Total about 4980 ms.

### `in-order` -> `dns`

1. `enter` `svc`: the Service drops in behind the seats (940 ms).
2. `show` `l-0`: the selector link to `db-0` appears (560 ms), after beat 1 and a 120 ms gap.
3. `show` `l-1`: the link to `db-1` (560 ms). It overlaps beat 2 and starts with it.
4. `show` `l-2`: the link to `db-2` (560 ms). It overlaps beat 2 and starts with it.
5. `show` `seat-0`: the plate lights and reads `db-0.db` (560 ms). It overlaps beat 2 and starts with it.
6. `show` `seat-1`: the plate reads `db-1.db` (560 ms). It overlaps beat 2 and starts with it.
7. `show` `seat-2`: the plate reads `db-2.db` (560 ms). It overlaps beat 2 and starts with it. Total about 1620 ms.

### `dns` -> `storage`

1. `pulse` `disk-0`: the disk pulses once (560 ms).
2. `pulse` `disk-1`: (560 ms). It overlaps beat 1 and starts with it.
3. `pulse` `disk-2`: (560 ms). It overlaps beat 1 and starts with it.
4. `show` `disk-0`: its label `data-db-0` appears (560 ms). It overlaps beat 1 and starts with it.
5. `show` `disk-1`: its label `data-db-1` appears (560 ms). It overlaps beat 1 and starts with it.
6. `show` `disk-2`: its label `data-db-2` appears (560 ms). It overlaps beat 1 and starts with it.
7. `show` `m-0`: the mount link up to `db-0` appears (560 ms), after beat 1 and a 120 ms gap.
8. `show` `m-1`: the link up to `db-1` (560 ms). It overlaps beat 7 and starts with it.
9. `show` `m-2`: the link up to `db-2` (560 ms). It overlaps beat 7 and starts with it. Total about 1240 ms.

### `storage` -> `comes-back`

1. `terminate` `db-1`: the Pod fades and is struck through (560 ms). Seat 1, its plate and `disk-1` do not change.
2. `remove` `db-1`: the Pod lifts and fades out (560 ms), after beat 1 and a 120 ms gap.
3. `hide` `m-1`: the mount link goes with the Pod (420 ms). It overlaps beat 2 and starts with it.
4. `hide` `o-1`: the owner link goes with it (420 ms). It overlaps beat 2 and starts with it.
5. `hide` `l-1`: the selector link goes with it (420 ms). It overlaps beat 2 and starts with it.
6. `enter` `db-1`: a new Pod drops into the same seat (940 ms), after beat 2 and a 120 ms gap.
7. `ready` `db-1`: it turns green and pops (520 ms), after beat 6 and a 120 ms gap.
8. `show` `m-1`: the mount link returns to the same disk (560 ms). It overlaps beat 7 and starts with it.
9. `show` `o-1`: the owner link returns (560 ms). It overlaps beat 7 and starts with it.
10. `show` `l-1`: the selector link returns (560 ms). It overlaps beat 7 and starts with it. Total about 2980 ms.

### `comes-back` -> `scale-down`

1. `terminate` `db-2`: the Pod fades and is struck through (560 ms).
2. `remove` `db-2`: the Pod lifts and fades out (560 ms), after beat 1 and a 120 ms gap.
3. `hide` `m-2`: the mount link goes with it (420 ms). It overlaps beat 2 and starts with it.
4. `hide` `o-2`: the owner link goes (420 ms). It overlaps beat 2 and starts with it.
5. `hide` `l-2`: the selector link goes (420 ms). It overlaps beat 2 and starts with it.
6. `dim` `seat-2`: the plate dims, no Pod stands there (420 ms). It overlaps beat 2 and starts with it.
7. `show` `disk-2`: the `orphan` chip appears next to the claim label. The disk itself does not move or fade (560 ms),
   after beat 2 and a 120 ms gap. Total about 1920 ms.

### `scale-down` -> `updates`

1. `show` `sweep`: the arrow appears under seat 1 (560 ms).
2. `pulse` `db-1`: the Pod pulses once (560 ms). It overlaps beat 1 and starts with it.
3. `move` `sweep`: the arrow travels from seat 1 to seat 0 (820 ms), after beat 1 and a 120 ms gap.
4. `pulse` `db-0`: the Pod pulses (560 ms). It overlaps beat 3 and starts with it.
5. `pulse` `disk-2`: the disk under the empty seat pulses (560 ms), after beat 3 and a 120 ms gap. Total about
   2180 ms.

### `updates` -> `recap`

1. `hide` `sweep`: the arrow leaves (420 ms).
2. `pulse` `sts`: the StatefulSet pulses once (560 ms), after beat 1 and a 120 ms gap. Total about 1100 ms.

## Counts and labels

Counts on the stage (two):

- `pods`, "Pods", limit 3.
- `claims`, "Claims", limit 3.

The two counts agree until `scale-down` and deliberately stop agreeing there: 2 Pods, 3 claims.

Scene label keys (texts in `en.yaml`, kept short): `sts`, `svc`, `plate0`, `plate1`, `plate2`, `claim0`, `claim1`,
`claim2`, `orphan`.

## Must not show

- Pods with random suffixes.
- Two Pods starting at once.
- A disk moving to another seat.
- A PersistentVolume or a StorageClass (chapter 8).
- The claim deleted on scale-down.

## Reduced motion and small screens

Each step's still state has to say which seats are occupied and which disks exist, without any animation. The counts
line carries pods and claims.

- `identity`: three numbered seats, all empty, three empty bays; pods 0, claims 0.
- `in-order`: seats 0, 1 and 2 occupied by green Pods, three disks in their bays; pods 3, claims 3.
- `dns`: the same, plates lit with `db-0.db`, `db-1.db` and `db-2.db`, the Service behind the seats; pods 3, claims 3.
- `storage`: the same, the disks labelled `data-db-0` to `data-db-2`, a mount link from each disk to its Pod; pods 3,
  claims 3.
- `comes-back`: the same picture as `storage`: all three seats occupied, all three disks in place. The text carries the
  replacement.
- `scale-down`: seats 0 and 1 occupied, seat 2 empty, all three disks present, `data-db-2` marked `left behind`; pods
  2, claims 3.
- `updates`: as `scale-down`, with the sweep arrow lying under seats 1 and 0.
- `recap`: as `scale-down`, no arrow.

Where numbered markers replace stickers, the caption list repeats each sticker: the StatefulSet, the Service, the three
plates, the three claim labels and `left behind` for the disk of seat 2.
