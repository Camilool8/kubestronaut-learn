# Scene brief: 3.7 Finalizers, owner references, garbage collection

## Actors

| id | What it is | Box kind | Icon | Sticker |
|---|---|---|---|---|
| `deploy` | Deployment `web`, top of the family tree | `controller` | `deploy` | `deploy` ("Deployment web"); at step `foreground` also the line `terminating` while it is marked |
| `rs` | The ReplicaSet, a long low slab under the Deployment | `set` | `rs` | `rs` ("ReplicaSet"); at step `orphan` and after, also the line `orphaned` ("orphan, no owner") |
| `pod-1`, `pod-2`, `pod-3` | The three Pods of the tree | `pod` | `pod` | none |
| `own-1`, `own-2`, `own-3` | Owner links from each Pod up to `rs` | `owner` link (dotted) | none | none |
| `own-rs` | Owner link from `rs` up to `deploy` | `owner` link (dotted) | none | none |
| `writer` | The Pod `writer` that uses the claim, beside the tree | `pod-alt` | `pod` | `writer` ("Pod writer") |
| `pvc` | The claim `data` | `storage` | `pvc` | `pvc` ("PVC data"); the finalizer tag line `finalizerTag` ("kubernetes.io/pvc-protection"); at step `waiting` also the line `terminating` |
| `mount-writer` | Mount link from `pvc` to `writer` | `mount` link (solid) | none | none |
| `gc` | A small controller block at the edge of the scene. It pulses only when it deletes | `controller` | none | `gc` ("garbage collector") |

No NEW box kind, icon or element is needed. `gc` has no icon on purpose: none of the existing icons is a garbage
collector, and the sticker names it. The blueprint draws the owner links from the dependent up to its owner; the
vocabulary says owner links run from owner to owned. Here they point up, as the blueprint says.

## Layout

Grid tiles, x to the right, y towards the viewer. The whole scene spans 12 by 7 tiles, so it fits a phone.

- `deploy`: at (3.5, 0), size 3 by 1.5. Centre x is 5.
- `rs`: at (2, 2.5), size 6 by 1.5, a long low slab. Centre x is 5.
- `pod-1`, `pod-2`, `pod-3`: at (2.9, 4.8), (4.4, 4.8) and (5.9, 4.8), each 1.2 by 1.2, in front of the slab.
- `own-1`, `own-2`, `own-3`: dotted links from the top of each Pod to the front of `rs`. `own-rs`: dotted link from the
  top of `rs` to the front of `deploy`.
- `gc`: at (9.8, 0.2), size 1.8 by 1, top right, at the edge. Its sticker sits to its left.
- `pvc`: at (9.6, 2.6), size 2 by 1.2, to the right of the tree. The `finalizerTag` line is a small tag at the front of
  its sticker.
- `writer`: at (9.9, 4.8), size 1.2 by 1.2, in front of `pvc`.
- `mount-writer`: a solid link from the front of `pvc` to the top of `writer`.
- Stickers: `deploy` to the upper left, `rs` to the left, `gc` to the left of its block, `pvc` and `writer` to the right
  or above, so they do not cross the tree.

## Steps

"hidden" means not drawn. The counts are the two on the stage: objects left (limit 6) and deletes waiting.

| step | `deploy` | `rs` | `pod-1`..`pod-3` | owner links | `gc` | `writer` | `pvc` | `mount-writer` | `finalizerTag` | counts |
|---|---|---|---|---|---|---|---|---|---|---|
| `owners` | drawn | drawn | drawn, `ready` | all four drawn | drawn, still | hidden | hidden | hidden | hidden | left 5, waiting 0 |
| `background` | gone | gone | gone | gone | drawn, still | hidden | hidden | hidden | hidden | left 0, waiting 0 |
| `foreground` | gone (it was drawn, marked terminating, and went last) | gone | gone | gone | drawn, still | hidden | hidden | hidden | hidden | left 0, waiting 1 |
| `orphan` | gone | drawn, sticker adds `orphaned` | drawn, `ready` | `own-1`..`own-3` drawn, `own-rs` hidden | drawn, still | hidden | hidden | hidden | hidden | left 4, waiting 0 |
| `finalizer` | gone | drawn, `orphaned` | drawn | `own-1`..`own-3` | drawn, still | drawn, `ready` | drawn, no `terminating` line | drawn | drawn on the `pvc` sticker | left 6, waiting 0 |
| `waiting` | gone | drawn | drawn | `own-1`..`own-3` | drawn, still | drawn, `ready` | drawn, faded, `terminating` line | drawn | drawn, at full strength with a solid frame ("lit") | left 6, waiting 1 |
| `released` | gone | drawn | drawn | `own-1`..`own-3` | drawn, still | gone | gone | gone | gone | left 4, waiting 0 |
| `recap` | gone | drawn, `orphaned` | drawn | `own-1`..`own-3` | drawn, still | gone | gone | gone | gone | left 4, waiting 0 |

Counts I used for steps `finalizer`, `waiting`, `released` and `recap`: objects left 6, 6, 4, 4. The blueprint gave
4, 4, 3, 3, which do not match what is drawn: the ReplicaSet, three Pods, `writer` and `pvc` make 6, and the ReplicaSet
and three Pods make 4 once `writer` and `pvc` are gone. The limit is therefore 6, not 5.

At step `foreground` the blueprint gives left 0 and waiting 1. The resting picture at that step is empty, so waiting
1 describes the moment the Deployment stood marked, not the picture at rest. Draw the counts as given.

## Motion

Beat times use the engine's values: enter 940, show 560, hide 420, move 820, pulse 560, ready 520, terminate 560,
remove 560, stamp 400, shake 480, hop 420, dim 420, plus 120 between beats that run in order. The longest step is
about 4000 ms, well under 8000.

Step `owners` has no move into it: it opens with the whole tree drawn.

### `owners` -> `background`

1. `terminate` `deploy`: the Deployment fades and is struck through, the owner being deleted (560 ms).
2. `remove` `deploy`: the Deployment lifts and fades out, and `own-rs` with it (560 ms), after beat 1 and a 120 ms gap.
   The owner is gone at once while its dependents are still drawn.
3. `pulse` `gc`: the garbage collector pulses (560 ms), after beat 2 and a 120 ms gap.
4. `terminate` `rs`, `pod-1`, `pod-2`, `pod-3`: the ReplicaSet and the three Pods fade and are struck through together
   (560 ms). Beats 3 and 4 start together.
5. `remove` `rs`, `pod-1`, `pod-2`, `pod-3`: the ReplicaSet and the Pods lift and fade out together, `own-1`..`own-3` with
   them (560 ms), after beat 4 and a 120 ms gap. Objects left changes from 5 to 0 and is tinted in place. Total about
   2840 ms.

### `background` -> `foreground`

1. `enter` `deploy`, `rs`, `pod-1`, `pod-2`, `pod-3`: the whole tree drops in again as one beat, owner links shown with
   it (940 ms).
2. `terminate` `deploy`: the Deployment fades, gets the `terminating` line and stays on screen (560 ms), after beat 1
   and a 120 ms gap. Waiting shows 1 from here.
3. `pulse` `gc`: the garbage collector pulses (560 ms), after beat 2 and a 120 ms gap.
4. `remove` `rs`, `pod-1`, `pod-2`, `pod-3`: the ReplicaSet and the Pods lift and fade out together, `own-1`..`own-3`
   with them (560 ms). Beats 3 and 4 start together: the garbage collector is what deletes them.
5. `remove` `deploy`: the Deployment, last, lifts and fades out, and `own-rs` with it (560 ms), after beat 4 and a
   120 ms gap. The `terminating` line goes with it. Total about 3100 ms.

### `foreground` -> `orphan`

1. `enter` `deploy`, `rs`, `pod-1`, `pod-2`, `pod-3`: the whole tree drops in again as one beat, owner links shown with
   it (940 ms).
2. `remove` `deploy`: only the Deployment lifts and fades out (560 ms), after beat 1 and a 120 ms gap.
3. `hide` `own-rs`: the top owner link fades out (420 ms). Beats 2 and 3 start together. The `orphaned` line appears on
   the `rs` sticker as the link goes. `rs`, the Pods and `own-1`..`own-3` do not move. `gc` does not pulse. Total about
   1620 ms.

### `orphan` -> `finalizer`

1. `enter` `writer`, `pvc`: the Pod `writer` and the claim drop in beside the tree (940 ms).
2. `show` `mount-writer`: the solid mount link from `pvc` to `writer` fades in (560 ms), after beat 1 and a 120 ms gap.
3. `show` `finalizerTag`: the tag `kubernetes.io/pvc-protection` appears on the `pvc` sticker (560 ms). Beats 2 and 3
   start together. The tree does not move. Total about 1620 ms.

### `finalizer` -> `waiting`

1. `terminate` `pvc`: the claim fades, gets the `terminating` line and stays on screen (560 ms). It is not struck
   through: it has not gone. The tag stays at full strength and `mount-writer` stays drawn. Waiting changes from 0 to 1
   and is tinted in place. Total about 560 ms.

### `waiting` -> `released`

1. `terminate` `writer`: the Pod fades and is struck through (560 ms).
2. `remove` `writer`: the Pod lifts and fades out (560 ms), after beat 1 and a 120 ms gap.
3. `hide` `mount-writer`: the mount link fades out (420 ms). Beats 2 and 3 start together.
4. `hide` `finalizerTag`: the tag drops off the `pvc` sticker (420 ms), after beat 2 and a 120 ms gap. The finalizer is
   removed by its controller, not edited by hand.
5. `remove` `pvc`: the claim lifts and fades out, with its `terminating` line (560 ms), after beat 4 and a 120 ms gap.
   Objects left changes from 6 to 4 and waiting from 1 to 0, both tinted in place. Total about 2460 ms.

### `released` -> `recap`

1. `pulse` `rs`: the ReplicaSet, the one owner that is left, pulses once (560 ms). Nothing else moves. Total about
   560 ms.

## Counts and labels

Two counts on the stage:

- Objects left: `left`, limit 6 (the lesson system allows a limit or a floor, not both; the count never goes below 0).
- Deletes waiting: `waiting`, no limit.

Scene labels (`sceneLabels`): `deploy` ("Deployment web"), `rs` ("ReplicaSet"), `writer` ("Pod writer"), `pvc` ("PVC
data"), `finalizerTag` ("kubernetes.io/pvc-protection"), `terminating` ("terminating"), `gc` ("garbage collector"),
`orphaned` ("orphan, no owner").

## Must not show

- A PersistentVolume or a StorageClass: they belong to chapter 8.
- A finalizer being edited away as the normal fix. The tag leaves because the Pod went.
- The garbage collector deleting the Pods of the orphaned ReplicaSet. `gc` does not pulse after step `foreground`.

## Reduced motion and small screens

Each step still shows which objects exist, which are terminating, and the two counts.

- `owners`: the tree with its four owner links. Left 5, waiting 0.
- `background`: an empty stage. Left 0, waiting 0.
- `foreground`: an empty stage; the sticker line `terminating` was on the Deployment while it stood. Left 0, waiting 1.
- `orphan`: the ReplicaSet with `orphaned` and three Pods, no Deployment. Left 4, waiting 0.
- `finalizer`: the orphaned tree plus `writer` and `pvc` with the tag. Nothing terminating. Left 6, waiting 0.
- `waiting`: `pvc` faded with `terminating`, tag lit, `writer` still joined to it. Left 6, waiting 1.
- `released`: `writer` and `pvc` gone; the orphaned tree remains. Left 4, waiting 0.
- `recap`: the same as `released`.

With numbered markers in place of stickers, the marker for `pvc` lists its tag and, at step `waiting`, `terminating`.
Under reduced motion the `terminating` lines and the faded look carry the state, not the movement.
