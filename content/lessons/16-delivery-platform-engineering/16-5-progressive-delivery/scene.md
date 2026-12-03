# Scene brief: 16.5 Progressive delivery

## Actors

| id | What it is | Box kind | Icon | Sticker |
|---|---|---|---|---|
| `rollout` | The Rollout object, with its own controller. Step `rollout` on | `controller` | `rollout` (NEW) | `rollout` ("Rollout web") |
| `stairs` | A staircase of four treads that rise to the right, labelled in order 20, pause, 60, pause. A release stands on a tread. Step `rollout` to `judge` | `staircase` (NEW) | none | one per tread: `weight20`, `pause`, `weight60`, `pause` |
| `pods-old` | Five Pods on the old version, `o1`..`o5` | `pod-alt` x5 | none | `old` ("old version") on the row |
| `pods-new` | Five Pods on the new version, `n1`..`n5` | `pod` x5 | none | `new` ("new version") on the row |
| `svc` | The Service in front of the Pods. At step `variants` it becomes the active Service | `network` | `svc` | none until step `variants`, then `active` ("active") |
| `users` | Request beads that run in from the left to `svc` and on to the Pods. A runtime effect, not a block | none | none | none |
| `chart` | A small chart of the new version's error rate, a line on a flat plate. Steps `all-in` and `judge` | `chart` (NEW, asked for in 15.2) | none | `errorRate` ("error rate, new version"); `aborted` ("aborted") at the end of step `judge` |
| `judge` | The analysis: a block that looks at `chart`. Step `judge` only | `controller` | none | `analysis` ("analysis") |
| `rs-old`, `rs-new` | The two ReplicaSet slabs under the Pod rows. Step `climb` on | `set` | `rs` | `replicaSetOld` ("ReplicaSet, old"), `replicaSetNew` ("ReplicaSet, new") |
| `router` | A router in front of the Pods, with a dial on its top face. Step `variants`, first half only | `network` | none | `trafficRouter` ("traffic router"); the dial carries `onePercent` ("1%") |
| `svc-preview` | The second Service of blue-green. Step `variants` on | `network` | `svc` | `preview` ("preview") |

Parts the motion needs, which the blueprint's actor list does not name:

| id | Part of | What it is |
|---|---|---|
| `deploy` | the stage | The Deployment block of the rolling update. Step `all-in` only. Kind `controller`, icon `deploy`, sticker `web` ("Deployment web"). The blueprint's motion swaps it for `rollout` but its actor list does not name it |
| `canary-tag` | `pods-new` | A sticker `canary` ("canary") on `n1` at step `first-step` |
| `promote-tag` | `stairs` | A ghost chip `promote` ("promote") beside the second pause tread, step `climb` only. It stands for what a pause with no duration waits for. The blueprint lists the label key but gives it no place |
| `restored-tag` | `pods-old` | A sticker `restored` ("restored") on `o1` at the end of step `judge` |
| `blue-green-tag` | the stage | A sticker `blueGreen` ("blue-green") over both full sets, step `variants` second half |
| `link-active` | `svc` | A selector link (dashed) from `svc` to the set it sends traffic to. It points at the old set, then moves to the new one |
| `link-preview` | `svc-preview` | A selector link from `svc-preview` to the new set |

NEW kind `staircase`: a row of treads of rising height on which a release climbs. Nothing existing shows staged
exposure: `node` is one flat plate and `set` is one low slab, and neither says "this far, and no further yet".

NEW kind `chart`: asked for in 15.2. A flat plate that holds a line, the one thing no existing kind draws.

NEW kind `gauge` (the dial on `router`): asked for in 9.1. A single measured value on a dial; no existing kind shows a
number that is set.

NEW icon `rollout`: wanted so a Rollout is not read as a Deployment. It is a custom resource, so `deploy` would say
the wrong thing, and the engine's own icon set has no custom-resource icon. Draw it as the `deploy` icon with a
stair-step mark.

## Layout

Grid tiles, x to the right, y towards the viewer. The scene spans about 13 by 5.5 tiles. The treads rise by 0.3
tile each. A phone shows the whole scene at once.

- `users`: source point at (0, 3.2). Beads run along y = 3.2 to `svc`.
- `svc`: at (1.2, 2.6), size 1.2 by 1.8.
- `deploy` and `rollout`: the same place, (3.4, 0.2), size 2.0 by 1.2.
- `pods-old`: `o1`..`o5` in a row on the floor at y = 3.0, x = 2.8, 3.4, 4.0, 4.6, 5.2, each 0.5 by 0.5 (pitch 0.6).
- `stairs`: four treads, each 1.6 wide and 1.6 deep, at y = 2.6, x = 6.6, 8.2, 9.8, 11.4. Tread n is 0.3 x n tile high.
- `pods-new` on the stairs: a cluster of 0.5 Pods, three to a row, in the tread's top face (pitch 0.5). `n1` on the first
  tread at (6.7, 2.7). The three Pods of weight 60 on the third tread, from (9.9, 2.7). The five Pods of the top on the
  fourth tread, from (11.5, 2.7), three in the first row and two in the second.
- `pods-new` on the floor, when the stairs are not drawn (steps `all-in` and `variants`): a row at y = 3.0, x = 6.8,
  7.4, 8.0, 8.6, 9.2.
- `chart`: at (6.8, 0.2), size 2.6 by 1.4. `judge`: at (10.2, 0.2), size 1.8 by 1.2. Step `judge` only, except
  `chart` in step `all-in`, where `judge` is absent.
- `rs-old`: at (2.6, 4.4), size 3.4 by 0.7. `rs-new`: at (6.6, 4.4), size 3.4 by 0.7. Dotted owner links run from
  each slab to the Pods it holds, and from `rollout` to both slabs.
- `router`: at (2.8, 1.6), size 1.6 by 0.8, the dial on its top face. Between `svc` and the Pods.
- `svc-preview`: at (10.2, 2.6), size 1.2 by 1.8, to the right of the new set. `link-preview` runs to the new set.
- `link-active`: from the right side of `svc` to the old set, along y = 3.2; later to the new set, passing over the
  router's place, which is empty by then.

## Steps

"hidden" means not drawn.

| step | deploy / rollout | stairs | pods-old | pods-new | svc / users | chart / judge | rs-old / rs-new | router / svc-preview | counts |
|---|---|---|---|---|---|---|---|---|---|
| `all-in` | `deploy` drawn, `rollout` hidden | hidden | hidden (all five replaced) | five new on the floor row | `svc` drawn, beads flow | `chart` drawn, line climbs high; `judge` hidden | hidden | hidden | weight 100, harmed 100 |
| `rollout` | `rollout` drawn, `deploy` hidden | four treads drawn, labelled 20, pause, 60, pause | five drawn | hidden | as `all-in` | hidden | hidden | hidden | 0, 0 |
| `first-step` | `rollout` | drawn | four (`o2`..`o5`) | `n1` on the first tread, `canary` sticker | beads go to `n1` and to the old Pods | hidden | hidden | hidden | 20, 20 |
| `climb` | `rollout` | drawn; `promote` chip beside the second pause tread | none left | five on the fourth tread (it passed the 60 tread with three) | as `first-step` | hidden | both drawn | hidden | 100, 20 |
| `judge` | `rollout` | drawn | five drawn, `o1` carries `restored` | none | beads go to the old Pods only | `chart` drawn and red, `aborted`; `judge` drawn, looking at it | both drawn, `rs-new` empty | hidden | 0, 20 |
| `variants` | hidden | hidden | five drawn, dimmed at the end | five on the floor row | `svc` as `active`, pointing at the new set; `link-preview` from `svc-preview` | hidden | both drawn | `router` hidden at the end; `svc-preview` drawn, `blueGreen` over both sets | 20, 20 |
| `recap` | as `variants` | hidden | as `variants` | as `variants` | as `variants` | hidden | as `variants` | as `variants` | 20, 20 |

## Motion

Beat times use the engine's values: enter 940, show 560, hide 420, move 820, pulse 560, ready 520, terminate 560,
remove 560, stamp 400, shake 480, hop 420, dim 420, plus 120 between beats that run in order. Beats listed as
"together" start at the same moment. No step comes near 8000 ms. Request beads from `users` keep flowing through
every step as a runtime effect; they are not beats.

### `all-in` -> `rollout`

1. `hide` `pods-new` and `chart`: the five new Pods and the error chart fade (420 ms), together. The rolling update is
   over; the next release starts from five old Pods.
2. `show` `pods-old`: the five old Pods appear (560 ms), after beat 1 and a 120 ms gap.
3. `hide` `deploy`: the Deployment block fades (420 ms), after beat 2 and a 120 ms gap.
4. `enter` `rollout`: the Rollout block drops into the place the Deployment held (940 ms), after beat 3 and a
   120 ms gap.
5. `show` `stairs`: the four treads with their stickers appear beside the Pods (560 ms), after beat 4 and a 120 ms
   gap. Total about 3380 ms. The counts fall to 0.

### `rollout` -> `first-step`

1. `enter` `n1`: one new Pod drops onto the first tread (940 ms).
2. `show` `canary-tag` (560 ms) and `remove` `o1` (560 ms), together, after beat 1 and a 120 ms gap. The new Pod stands
   before the old one goes. The counts rise to 20 and 20. Total about 1620 ms.

### `first-step` -> `climb`

1. `show` `rs-old` and `rs-new`: the two ReplicaSet slabs appear under the Pod rows (560 ms), together.
2. `pulse` the second tread (`pause`): the pause (560 ms), after beat 1 and a 120 ms gap.
3. `move` `n1` from the first tread to the third, over the second (820 ms), together with `enter` `n2` and `n3` on the
   third tread (940 ms), after beat 2 and a 120 ms gap. The release does not skip the pause tread.
4. `remove` `o2` and `o3` (560 ms), together, after beat 3 and a 120 ms gap. The count reaches 60.
5. `pulse` the fourth tread (the second pause, 560 ms) and `show` `promote-tag` (560 ms), together, after beat 4 and a
   120 ms gap.
6. `move` `n1`, `n2` and `n3` to the fourth tread (820 ms), together with `enter` `n4` and `n5` there (940 ms), after
   beat 5 and a 120 ms gap.
7. `hide` `promote-tag` (420 ms) and `remove` `o4` and `o5` (560 ms), together, after beat 6 and a 120 ms gap.
   Total about 5400 ms. The count reads 100.

### `climb` -> `judge`

1. `hide` `pods-new` (420 ms): the five new Pods fade, to replay the release from the first stair.
2. `show` `o2`, `o3`, `o4` and `o5` (560 ms), together, after beat 1 and a 120 ms gap.
3. `enter` `n1` on the first tread (940 ms), after beat 2 and a 120 ms gap. This is step `first-step`'s state again.
4. `show` `chart` and `judge` (560 ms), together, after beat 3 and a 120 ms gap.
5. `pulse` `judge`: it reads the chart (560 ms), after beat 4 and a 120 ms gap.
6. `stamp` `aborted` on `chart` (400 ms), after beat 5 and a 120 ms gap. The line turns red, and the stamp says why
   in words, so colour does not carry it alone.
7. `remove` `n1`: the new Pod is taken away (560 ms), after beat 6 and a 120 ms gap.
8. `show` `o1` (560 ms) and `stamp` `restored-tag` (400 ms), together, after beat 7 and a 120 ms gap. Total about
   5400 ms. The judge acts at the first stair, never after full rollout.

### `judge` -> `variants`

1. `hide` `stairs`, `chart`, `judge` and `rollout` (420 ms), together.
2. `enter` `router` (940 ms) and `show` the `onePercent` sticker on its dial (560 ms), together, after beat 1 and a
   120 ms gap.
3. `enter` `n1` on the floor row (940 ms), after beat 2 and a 120 ms gap.
4. `pulse` `router`: a bead in a hundred goes to `n1` (560 ms), after beat 3 and a 120 ms gap.
5. `hide` `router` (420 ms), after beat 4 and a 120 ms gap.
6. `show` `n2`..`n5` and `svc-preview` with `link-preview`, and the stickers `blueGreen`, `active` and `preview`
   (560 ms), all together, after beat 5 and a 120 ms gap.
7. `move` `link-active`: the active Service's link slides from the old set to the new set (820 ms), after beat 6 and a
   120 ms gap.
8. `dim` `pods-old` (420 ms), after beat 7 and a 120 ms gap. Total about 5920 ms.

### `variants` -> `recap`

No beats. Nothing moves; the stage holds the last state of `variants`.

## Counts and labels

Two counts, both on the stage line:

- On new version (`weight`): "Share of Pods on the new version", in percent, limit 100.
- Harmed (`harmed`): "Share of users who met a bad release", in percent, limit 100.

The counts per step: 100 and 100, 0 and 0, 20 and 20, 100 and 20, 0 and 20, then 20 and 20 to the end. The
on-new-version count matches the Pods drawn at the end of `climb` (five new, 100) and of `judge` (no new Pod, 0);
harmed stays at 20.

Scene labels, all 20 keys in `lesson.yaml`: `rollout` on `rollout`; `web` on `deploy`; `old` on `pods-old`; `new` on
`pods-new`; `weight20`, `pause`, `weight60` and `pause` on the treads of `stairs`; `promote` on `promote-tag`; `canary`
on `canary-tag`; `analysis` on `judge`; `errorRate` and `aborted` on `chart`; `restored` on `restored-tag`;
`replicaSetOld` on `rs-old`; `replicaSetNew` on `rs-new`; `trafficRouter` on `router`; `onePercent` on its dial;
`active` on `svc`; `preview` on `svc-preview`; `blueGreen` on `blue-green-tag`.

## Must not show

- The release skipping a stair: every move from tread 1 to tread 3 passes over the pause tread.
- The judge acting after full rollout: it appears only in step `judge`, at the first stair.
- Old Pods removed before the step that replaces them: in every step a new Pod is on screen before the old one it
  replaces is removed.
- A percentage as an uptime or a guarantee, in a sticker or a dial: the dial's 1% is a traffic share.

## Reduced motion and small screens

Each step still shows how many Pods are old and how many are new, which stair the release is on and the judge's verdict.
With no animation and with numbered markers in place of stickers:

- `all-in`: five new Pods, no old one, the Deployment block and a high error chart. Harmed reads 100.
- `rollout`: five old Pods, the Rollout block and the four treads, with no release on any of them.
- `first-step`: one new Pod on the first stair, four old Pods. The weight reads 20.
- `climb`: five new Pods on the top stair, no old Pod, the two ReplicaSets, and the pause treads passed on the way.
- `judge`: the release back on the first stair, then removed: five old Pods and no new one, the judge, and the error chart
  marked aborted.
- `variants`: two full sets of five Pods, the active Service pointing at the new set and the preview Service beside it.
- `recap`: the same as `variants`.
