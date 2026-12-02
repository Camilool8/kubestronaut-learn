# Scene brief: 3.6 Deprecation policy and API migrations

A timeline of releases runs across the stage and never changes. One API version, `batch/v1beta1`, is a bar on it with
three marks: introduced, deprecated, removed. A manifest written years ago sits at the left end. The cluster marker moves
right as the cluster is upgraded, passes the removed mark, and the manifest stops working. The reader counts the ticks
left before removal. Then the fix, one line. The lesson ends where lesson 3.7 starts, with deleting objects on purpose.

Ticks are numbered only where a source gives a release: the removed mark (1.25) and the start of the `batch/v1` bar
(1.21). The other marks and ticks carry no release number and no date.

## Actors

| id | what it is | box kind | icon | sticker (label key) |
|---|---|---|---|---|
| `timeline` | a long low platform with 12 release ticks, `t0` to `t11` (the numbers below count from `t0` = 1.21) | `boundary` (NEW) | none | none |
| `bar-old` | the bar for the old version, from the left end to `t4`; its three marks are small flags on the bar: introduced at the far left, deprecated at `t1`, removed at `t4`. It reads as served (solid) until step 2 and as no longer served (dashed outline, `ghost` look) from step 2 on | `config` until `removed`, then `ghost` | none | batch/v1beta1 (`old`); flags introduced (`introduced`), deprecated (`deprecated`), removed in {release} (`removed`, release = 1.25) |
| `bar-new` | the bar for the new version, from `t0` to the right end of the timeline | `config` | none | batch/v1 (`new`) |
| `ptr` | a short pointer from the front edge of `bar-old` to the back edge of `bar-new` | link, style `selector` (dashed) | none | none |
| `marker` | the cluster, standing on the timeline | `controller` | none | your cluster {release} (`cluster`; 1.22 at `t1`, 1.26 at `t5`) |
| `file` | the manifest sheet. Red (failed colour plus a cross, never colour alone) from step 2 until it is stored | `config` | none | legacy.yaml (`file`) |
| `nomatch` | a state marker on the file: a disc with a cross, the strike look of a failed Pod | none (state marker) | none | no match (`noMatch`) |
| `store` | three small sheets inside the cluster area | `config` | none | stored (`stored`) on the group |
| `inside` | a dashed outline round the store, marking what is inside the cluster | `ghost` | none | none |
| `stamp` | the stamp that lands on the file when it is stored | the rotated stamp of 4.4 | none | stored (`stored`) |
| `warn` | three small warning marks above ticks `t1`, `t2`, `t3` | state marker: a triangle outline in the starting-amber | none | warning (`warn`) on the group |
| `checklist` | a sticker on the cluster marker | sticker only | none | read the guide (`checklist`) |

NEW kind `boundary`: a long, flat strip a scene stands things on without it being a machine. `node` (stone) reads as a
machine that runs Pods, and a timeline must not look like one. The lessons that asked for `boundary` earlier want the
same flat strip; reuse theirs unchanged if it exists.

NEW state marker (not a box kind): the warning triangle for `warn`. No existing marker is a shape for "a warning":
Pod lights are circles and the strike means failed. Pair the amber with the triangle shape, so the hue is not alone.

Not asked for in the blueprint, added so the picture can be read: `ptr` (the blueprint says "a pointer"), `inside`
(without it "into the cluster" has no edge to cross) and `stamp` (the engine's `stamp` acts on a stamp actor).

No new icon is needed.

## Layout

The scene spans about 12 by 7.6 tiles, a little smaller than 4.4's. Units are grid tiles, x to the right, y towards the
viewer. Tick `tN` has its centre at x = 0.5 + N.

- `timeline`: x 0, y 0, size 12 by 1.6, height about 0.2. Ticks `t0..t11` are small marks along its front edge, y 1.3.
- `bar-old`: x 0, y 2.0, size 4.5 by 0.7, height about 0.3. Flags: introduced at x 0.1, deprecated at x 1.5 (`t1`), removed at x 4.5 (`t4`), standing on the bar's top.
- `bar-new`: x 0.5, y 3.0, size 11.5 by 0.7, height about 0.3.
- `ptr`: from x 4.0, y 2.7 (front of `bar-old`) to x 4.0, y 3.0 (back of `bar-new`).
- `marker`: size 0.9 by 0.9, height about 0.5, on the timeline at y 0.2. At step 1 its x is 1.0 (centred on `t1`); from step 2 on x is 5.0 (centred on `t5`). The move is 4 tiles to the right.
- `file`: size 1.4 by 1.0, height about 0.15, at x 0.4, y 5.4, on the floor at the left end, outside `inside`. After step 5 it rests at x 9.8, y 5.4 (a move of 9.4 tiles to the right). `nomatch` is on its top face, centred.
- `inside`: x 5.0, y 4.6, size 6.8 by 2.8, flat, dashed outline.
- `store`: three sheets, each 1.0 by 0.8, height about 0.15, at x 5.6, 7.0 and 8.4, y 5.5. The slot at x 9.8 is where `file` lands.
- `stamp`: on the top face of `file` at its resting place, rotated about 12 degrees.
- `warn`: three marks, 0.4 by 0.4, above the timeline's front edge at `t1`, `t2` and `t3` (x 1.5, 2.5, 3.5; y 1.0).
- `checklist`: the sticker's leader ends on the top of `marker`.
- Highlight, step 7 on: the tick `t11` (the release the guide names as next) is lit, with a ring.

No link joins the file to the bars. `ptr` is the only link.

## Steps

"absent" means not on stage. "lit" is the highlighted look of 2.1, "dim" is the 0.4 opacity of `dim`.

| step | timeline | bar-old, ptr | bar-new | marker | file, nomatch, stamp | store, inside | warn | checklist |
|---|---|---|---|---|---|---|---|---|
| `promise` | on stage, ticks `t0..t11`; nothing lit | solid, three flags; no `ptr` | absent | at `t1`, sticker "your cluster 1.22", three ticks before removed | `file` neutral at the left end; no `nomatch`, no `stamp` | absent | absent | absent |
| `removed` | as above | dashed outline (no longer served) | absent | at `t5`, past removed, sticker "your cluster 1.26" | `file` red; `nomatch` on it | absent | absent | absent |
| `find` | as above | as above; `ptr` on stage | on stage, solid, still running to the right end | as above | as above | absent | absent | absent |
| `round-trip` | as above | as above | as above | as above | as above; the only red thing | `inside` and the three sheets of `store` on stage, lit | absent | absent |
| `migrate` | as above | as above | as above | as above | `nomatch` absent; `file` at x 9.8 inside `inside`, not red, `stamp` stored | as above, three lit sheets | absent | absent |
| `warned` | as above | the stretch between the deprecated flag and the removed flag is lit | as above | as above | as above | as above | three marks on `t1`, `t2`, `t3` | absent |
| `before-upgrade` | `t11` lit with a ring | as above, no stretch lit | as above | as above | as above | as above | absent | on `marker` |
| `recap` | as above | as above | as above | as above | as above | as above | absent | stays |

## Motion

All durations use the engine values: enter 940, show 560, hide 420, move 820, pulse 560, stamp 400, shake 480, plus 120
between sequential beats. Every step stays under 8000 ms. Beats run in order unless noted. Times are start times in ms
from the start of the step.

### Intro (before `promise`)

1. `enter` `timeline`: the platform lands on the empty floor, 940 ms. Starts at 0.
2. `show` `bar-old`: the bar with its three flags, 560 ms. Starts at 1060.
3. `enter` `marker`: the cluster lands on the timeline at `t1`, 940 ms. Starts at 1740.
4. `show` `file`: the old sheet at the left end, 560 ms. Starts at 2800. Ends at 3360. No beat overlaps another.

### `promise` -> `removed`

1. `move` `marker`: the cluster is upgraded, four tiles right, from `t1` past the removed flag to `t5`, 820 ms. Starts at 0. Its sticker changes to 1.26 where it lands, and `bar-old` takes its dashed look at rest.
2. `shake` `file`: the sheet that no longer works shakes, 480 ms. Starts at 940, after the move.
3. `show` `nomatch`: the marker lands on the sheet and the sheet turns red, 560 ms. Starts at 940, overlapping beat 2. Ends at 1500.

### `removed` -> `find`

1. `show` `bar-new`: the second bar, already there and still running, 560 ms. Starts at 0.
2. `show` `ptr`: the pointer from the old bar to the new one, 560 ms. Starts at 0, overlapping beat 1.
3. `pulse` `bar-new`: 560 ms. Starts at 680. Ends at 1240.

### `find` -> `round-trip`

1. `show` `inside`, `store`: the dashed outline and the three sheets together, 560 ms. Starts at 0.
2. `pulse` `store`: the three sheets pulse once and stay lit, 560 ms. Starts at 680. Ends at 1240.

### `round-trip` -> `migrate`

The code panel's line 1 flips to `apiVersion: batch/v1` at the start of the step, before beat 1.

1. `hide` `nomatch`: the marker leaves the sheet, 420 ms. Starts at 0.
2. `move` `file`: the sheet travels 9.4 tiles right into `inside`, 820 ms. Starts at 540. It is no longer red where it lands.
3. `stamp` `stamp`: the stored stamp lands on the sheet, 400 ms. Starts at 1480. Ends at 1880.

### `migrate` -> `warned`

1. `show` `warn`: the three warning marks on `t1`, `t2` and `t3`, together, 560 ms. Starts at 0.
2. `pulse` `bar-old`: the stretch between deprecated and removed pulses and stays lit, 560 ms. Starts at 680. Ends at 1240.

### `warned` -> `before-upgrade`

1. `hide` `warn`: the three marks and the lit stretch go, 420 ms. Starts at 0.
2. `show` `checklist`: the sticker on the cluster marker, 560 ms. Starts at 540. The `t11` ring is part of the resting picture and comes up with it. Ends at 1100.

### `before-upgrade` -> `recap`

No beats. The recap keeps the picture of `before-upgrade`.

## Counts and labels

One count on the stage:

- releases left (`left`), floor 0: 3, 0, 0, 0, 0, 0, 0, 0. It counts the ticks from the cluster marker to the removed mark and stops at 0 once the marker has passed it.

Scene labels: `old` = batch/v1beta1, `new` = batch/v1, `introduced` = introduced, `deprecated` = deprecated, `removed` =
removed in {release} (release = 1.25), `cluster` = your cluster {release} (1.22 at steps 1, 1.26 from step 2), `file` =
legacy.yaml, `noMatch` = no match, `stored` = stored, `warn` = warning, `checklist` = read the guide.

## Must not show

- Stored objects being deleted or changed by the upgrade: the three sheets stay lit from the moment they appear.
- A stable (GA) version on the removal track: `batch/v1` has no removed flag and no deprecated stretch.
- Real dates on the ticks, or release numbers beyond the ones the sources give (1.21, 1.25, and the cluster's own 1.22 and 1.26).
- The file as red after it has been stored.
- A numbered tick or label for the introduced or deprecated flags: their position carries no release claim.

## Reduced motion and small screens

Each still must show where the cluster marker is relative to the removed mark, and whether the file is red. The counts
line carries `releases left` at every step, so the number does not depend on the sticker.

- `promise`: the marker sits three ticks before the removed flag; the file is neutral. Count 3.
- `removed`: the marker is past the removed flag; the file is red with the no match marker. Count 0.
- `find`: as `removed`, plus the `batch/v1` bar and the pointer to it. The file is still red.
- `round-trip`: as `find`, plus the three lit sheets in the dashed outline. The file outside it is the only red thing.
- `migrate`: the file is inside the outline with a stored stamp and is not red; the marker stays past removed.
- `warned`: as `migrate`, plus warning marks on three ticks and the lit stretch before the removed flag. The marker is past removed, the file is not red.
- `before-upgrade`: no warning marks; the checklist is on the marker, which is past removed, and the last tick is ringed. The file is not red.
- `recap`: as `before-upgrade`.

With numbered markers instead of stickers, number the marker, the file and the two bars; the caption list names them.
Under reduced motion the red state is told by the cross marker and the red outline together, not by hue alone.
