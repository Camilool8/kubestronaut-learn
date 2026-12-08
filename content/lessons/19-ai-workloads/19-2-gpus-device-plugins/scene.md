# Scene brief: 19.2 GPUs the device-plugin way

## Actors

| id | What it is | Box kind | Icon | Sticker |
|---|---|---|---|---|
| `node` | The node: a wide low plate that holds the GPUs and the Pods, on stage from the first step | `node` | `node` | `node` |
| `gpu1`, `gpu2` | The two GPUs, boxes standing on the node at the back (NEW kind `device`) | `device` (NEW) | none | `gpu` |
| `capacity` | The node's capacity card, a card outside the node, to its right | `config` | none | `nodeCapacity` |
| `cap-cpu`, `cap-mem` | Two text lines on `capacity`: `cpu` and `memory` | none (a line of the card) | none | `cpu`, `memory` |
| `cap-gpu` | A third line on `capacity`: `nvidia.com/gpu: {n}`, n is 2, then 4 | none (a line of the card) | none | `gpuCount` |
| `plugin` | The device plugin Pod, standing on the node at the back, between the GPUs | `pod` | `ds` | `devicePlugin` |
| `infer` | Pod infer. It waits outside the node at step `ask`, then stands on the node | `pod` | none | `infer` |
| `p2`, `p3`, `p4` | Three more Pods of the same shape, same look as `infer`, no sticker | `pod` | none | none (`pod` on the captions list) |
| `card` | A small flat card marked `1` that floats from the manifest to a Pod. Always a whole number | none (a marker) | none | `one` |
| `tie1`, `tie2`, `tie3`, `tie4` | A line from a Pod to the GPU or slice it holds. A Pod has at most one | `mount` link (solid) | none | none |
| `fill1`, `fill2` | A low bar inside each GPU showing how full it is. Low in this lesson (NEW marker) | none (a marker) | none | `idle` |
| `slices` | A seam that splits each GPU into two halves (NEW marker) | none (a marker) | none | `timeSlicing` |
| `clock` | A small dial between the GPUs marking that Pods take turns (NEW marker `turn-clock`) | none (a marker) | none | none |
| `mps`, `mig` | Overlays on `gpu1` and `gpu2`: `mps` is vertical partitions, `mig` is fixed blocks (NEW marker `partition`) | none (a marker) | none | `mps`, `mig` |
| `node-b` | A second node, at the right, at step `which` | `node` | `node` | `node` |
| `gpu-b` | One larger GPU on `node-b`, a different GPU from `gpu1` and `gpu2` | `device` (NEW) | none | `gpu` |
| `tag-a`, `tag-b` | A label tag on each node: the label chip reserved in `docs/visual-vocabulary.md` | none (a marker) | none | `label` |
| `which-mark` | A question mark between the two nodes at step `which` | none (a marker) | none | `whichOne` |
| `pending-tag` | The status words `Pending` beside a Pod that waits | none | none | `pending` |

NEW box kind `device`: a GPU is hardware inside a node. It is not a Pod (nothing runs "as" it), not `storage` (it
holds no data beyond a Pod's life) and not `node` (it is counted, not scheduled onto). A new role needs a new kind,
so it needs its own face set in `scene.css`. It was asked for in 9.7: reuse that one if it exists by now.

NEW marker `fill1`, `fill2` (fill level): no existing mark shows how much of a device is used.

NEW marker `slices`: no existing mark splits one box into halves that each hold a Pod.

NEW marker `clock` (`turn-clock`): a small dial showing turns being taken. The `lamp` of earlier lessons is one
light that is on or off, so it cannot show several Pods taking turns. If `lamp` already has a cycling state, the
builder may reuse it; this brief could not check that.

NEW marker `mps`, `mig` (`partition`): no existing mark draws a box divided by vertical bars or fixed blocks. The
two shapes differ so the two options read without colour.

NEW marker `which-mark`: nothing else says "the scene cannot answer this".

No new icon is needed. `gpu1`, `gpu2` and `gpu-b` have no icon: no existing icon names a GPU. `ds` is reused for the
plugin because NVIDIA's plugin is a DaemonSet.

## Layout

Grid tiles, x to the right, y towards the viewer. The whole scene spans about 12 by 8.4 tiles, so it fits a phone.

- `node`: at (1, 1), size 8 by 5.4. Everything below that stands on it is placed in the same coordinates.
- `gpu1`: at (2, 2.4), size 2 by 1.6. `gpu2`: at (5.4, 2.4), size 2 by 1.6. `fill1`, `fill2`: inside each, a bar about
  0.3 tiles high.
- `slices`: a seam down the middle of each GPU, front to back.
- `plugin`: at (4.2, 1.2), size 1.2 by 1, at the back between the GPUs.
- `clock`: at (4.5, 2.7), 0.8 tiles across, in the gap between `gpu1` and `gpu2`.
- `mps`: over `gpu1`, four thin vertical bars. `mig`: over `gpu2`, a 2 by 2 grid of fixed blocks.
- Pods, each 1.2 by 1.2, in a front row on the node at y = 4.6: `infer` at x = 2.2, `p3` at x = 3.6, `p2` at x = 5.6,
  `p4` at x = 7.0.
- Waiting place, outside the node at the front: `infer` at (2.2, 7), `p3` at (3.6, 7). `pending-tag` beside the Pod that
  waits.
- `tie1` to `tie4`: a solid line from the top of each Pod to the base of its GPU (or its slice at step `slices`). `tie1`
  and `tie3` go to `gpu1`, `tie2` and `tie4` to `gpu2`. They never cross.
- `capacity`: at (9.6, 1.6), size 2.4 by 2. `cap-cpu`, `cap-mem`, `cap-gpu` are three lines, top to bottom.
- `card`: 0.6 tiles. It starts at the left edge of the scene at (0, 7), moves onto `infer` at the waiting place.
- `node-b`: at (9.6, 4.6), size 2.4 by 2.4. `gpu-b`: at (10, 5.1), size 1.8 by 1.4, taller than `gpu1`. `tag-a`: on the
  front edge of `node`, at (1.4, 6). `tag-b`: on the front edge of `node-b`. `which-mark`: at (9.1, 3.9).
- Stickers: each block's sticker has a short leader. `devicePlugin` goes above the plugin, `nodeCapacity` above the
  card, `gpuCount` is the third line's own text. Slices and partitions carry their stickers on the floor in front of
  them.

## Steps

"hidden" means not drawn. Pod states are the Pod status lights of `docs/visual-vocabulary.md`.

| step | `node`, `gpu1`, `gpu2` | `capacity` | `plugin` | `infer` | `p2`, `p3`, `p4` | `card`, ties | fill, slices, clock | partitions | second node, tags |
|---|---|---|---|---|---|---|---|---|---|
| `invisible` | drawn, GPUs empty | lines `cpu` and `memory` only | hidden | hidden | hidden | hidden | hidden | hidden | hidden |
| `plugin` | as before | `cpu`, `memory`, and `gpuCount` reading 2 | drawn, ready | hidden | hidden | hidden | hidden | hidden | hidden |
| `ask` | as before | as before, reading 2 | as before | outside the node at the waiting place, `Pending` | hidden | `card` `1` resting on `infer`; no ties | hidden | hidden | hidden |
| `place` | as before | reading 2 | as before | on the node at x = 2.2, ready | hidden | `card` gone; `tie1` from `infer` to `gpu1` | hidden | hidden | hidden |
| `whole` | as before | reading 2 | as before | ready | `p2` on the node, ready; `p3` outside at the waiting place, `Pending` | `tie1`, `tie2` (`p2` to `gpu2`) | `fill1`, `fill2` low, sticker `idle` | hidden | hidden |
| `slices` | as before | reading 4 | as before | ready | `p2`, `p3`, `p4` on the node, ready | `tie1` to the first half of `gpu1`, `tie2` to the first half of `gpu2`, `tie3` (`p3`) to the second half of `gpu1`, `tie4` (`p4`) to the second half of `gpu2` | `fill1`, `fill2` hidden; `slices` on both GPUs with sticker `timeSlicing`; `clock` drawn | hidden | hidden |
| `partition` | as before | reading 4 | as before | ready | as before | all four ties, each to its own GPU as a whole | hidden | `mps` over `gpu1`, `mig` over `gpu2` | hidden |
| `which` | as before | reading 4 | as before | ready | as before | `card` `1` resting on `infer`; all four ties | hidden | hidden | `node-b` and `gpu-b` drawn; `tag-a`, `tag-b` and `which-mark` drawn |
| `recap` | as before | reading 4 | as before | ready | as before | all four ties; `card` gone | hidden | hidden | as `which` |

## Motion

Beat times use the engine's values: enter 940, show 560, hide 420, move 820, pulse 560, ready 520, terminate 560,
remove 560, stamp 400, shake 480, hop 420, dim 420, plus 120 between beats that run in order. No step comes near
8000 ms.

### `invisible` -> `plugin`

1. `enter` `plugin`: the plugin Pod drops onto the node (940 ms).
2. `show` `cap-gpu`: the third line `nvidia.com/gpu: 2` appears on the capacity card (560 ms), after beat 1 and a 120 ms gap.
3. `ready` `plugin`: its light turns green and pops (520 ms). It overlaps beat 2 and starts with it.
4. `pulse` `cap-gpu`: the new line draws the eye (560 ms), after beat 2 and a 120 ms gap.
   Total about 2300 ms.

### `plugin` -> `ask`

1. `enter` `infer`: the Pod drops at the waiting place, outside the node, `Pending` (940 ms).
2. `show` `card`: the card `1` appears at the left edge of the scene (560 ms). It overlaps beat 1 and starts with it.
3. `move` `card`: the card travels from the left edge to `infer` (820 ms), after beat 1 and a 120 ms gap.
4. `pulse` `infer`: the Pod takes the card (560 ms), after beat 3 and a 120 ms gap.
   Total about 2500 ms.

### `ask` -> `place`

1. `move` `infer`: the Pod travels from the waiting place onto the node, in front of `gpu1` (820 ms).
2. `hide` `card`: the card is used up (420 ms). It overlaps beat 1 and starts with it.
3. `show` `tie1`: the line from `infer` to `gpu1` appears (560 ms), after beat 1 and a 120 ms gap.
4. `ready` `infer`: its light turns green and pops (520 ms). It overlaps beat 3 and starts with it.
   Total about 1500 ms.

### `place` -> `whole`

1. `enter` `p2`: a second Pod drops onto the node in front of `gpu2` (940 ms).
2. `show` `tie2`: the line from `p2` to `gpu2` appears (560 ms), after beat 1 and a 120 ms gap.
3. `ready` `p2`: its light turns green and pops (520 ms). It overlaps beat 2 and starts with it.
4. `show` `fill1` and `fill2`: a low bar appears inside each GPU, with the sticker `idle` (560 ms), after beat 2 and a
   120 ms gap.
5. `enter` `p3`: a third Pod drops at the waiting place, `Pending` (940 ms). It overlaps beat 4 and starts with it.
6. `shake` `p3`: it has nowhere to go (480 ms), after beat 5 and a 120 ms gap.
   Total about 3300 ms.

### `whole` -> `slices`

1. `hide` `fill1` and `fill2`: the bars leave (420 ms).
2. `show` `slices`: each GPU splits into two halves (560 ms), after beat 1 and a 120 ms gap. `show` `clock` overlaps it
   and starts with it.
3. `pulse` `cap-gpu`: its text changes to 4 and pops (560 ms), after beat 2 and a 120 ms gap.
4. `move` `p3`: the waiting Pod travels onto the node in front of `gpu1` (820 ms), after beat 3 and a 120 ms gap.
   `enter` `p4` overlaps it and starts with it: a fourth Pod drops in front of `gpu2` (940 ms).
5. `show` `tie3`: the line from `p3` to the second half of `gpu1` appears (560 ms), after beat 4's `move` and a 120 ms
   gap. `ready` `p3` overlaps it and starts with it.
6. `show` `tie4`: the line from `p4` to the second half of `gpu2` appears (560 ms), after beat 4's `enter` and a
   120 ms gap. `ready` `p4` overlaps it and starts with it. Beats 5 and 6 run side by side.
   Total about 3500 ms.

### `slices` -> `partition`

1. `hide` `slices` and `clock`: both leave (420 ms).
2. `show` `mps`: vertical partitions appear over `gpu1` (560 ms), after beat 1 and a 120 ms gap. `show` `mig` overlaps it
   and starts with it: fixed blocks appear over `gpu2`.
3. `pulse` `mps` and `mig`: both overlays pop together (560 ms), after beat 2 and a 120 ms gap.
   Total about 1800 ms.

### `partition` -> `which`

1. `hide` `mps` and `mig`: both leave (420 ms).
2. `enter` `node-b`: a second node drops in at the right (940 ms), after beat 1 and a 120 ms gap.
3. `show` `gpu-b`: its larger GPU appears (560 ms), after beat 2 and a 120 ms gap. `show` `tag-a`, `tag-b` and
   `which-mark` overlap it and start with it.
4. `show` `card`: the card `1` appears on `infer` (560 ms), after beat 3 and a 120 ms gap.
5. `move` `card`: it travels to `gpu-b` (820 ms), after beat 4 and a 120 ms gap. It is a card, not a Pod, and it does
   not tie anything.
6. `pulse` `gpu-b`: the larger GPU pops, the card fits it (560 ms), after beat 5 and a 120 ms gap.
7. `move` `card`: it travels back to `infer` (820 ms), after beat 6 and a 120 ms gap.
   Total about 5400 ms.

### `which` -> `recap`

1. `hide` `card`: the card leaves (420 ms).
2. `pulse` `capacity`: the card reading 4 pops (560 ms), after beat 1 and a 120 ms gap.
   Total about 1100 ms.

## Counts and labels

Counts on the stage (two):

- `advertised`, "GPUs the node advertises", limit 4.
- `holding`, "Pods holding a GPU", limit 4.

Scene label keys (texts in `en.yaml`, kept short): `node`, `gpu`, `nodeCapacity`, `cpu`, `memory`, `gpuCount` (with
the parameter `{n}`), `devicePlugin`, `infer`, `pod`, `one`, `pending`, `idle`, `timeSlicing`, `mps`, `mig`, `label`,
`whichOne`.

## Must not show

- A fractional count on the card: it is always `1`.
- A Pod attached to two GPUs, or to two slices.
- The manifest changing when sharing is turned on: `infer.yaml` stays as it is in every step.

## Reduced motion and small screens

Each still shows the capacity card's number and which Pods are tied to which GPU, without any animation. The counts
line carries advertised and holding.

- `invisible`: node with two empty GPUs, capacity card with `cpu` and `memory`; advertised 0, holding 0.
- `plugin`: plugin Pod on the node, card line `nvidia.com/gpu: 2`; advertised 2, holding 0.
- `ask`: `infer` outside the node, `Pending`, card `1` on it; advertised 2, holding 0.
- `place`: `infer` on the node tied to `gpu1`; advertised 2, holding 1.
- `whole`: `infer` tied to `gpu1`, `p2` tied to `gpu2`, each GPU low and `idle`, `p3` outside `Pending`; advertised 2,
  holding 2.
- `slices`: each GPU in two halves, card line reading 4, `infer` and `p3` tied to the two halves of `gpu1`, `p2` and `p4`
  to the two halves of `gpu2`; advertised 4, holding 4.
- `partition`: `gpu1` with vertical partitions `MPS`, `gpu2` with blocks `MIG`, four ties; advertised 4, holding 4.
- `which`: two nodes, a larger GPU on the second, a label tag on each, card `1` on `infer`; advertised 4, holding 4.
- `recap`: as `which` without the card; advertised 4, holding 4.

Where numbered markers replace stickers, the caption list repeats each sticker: node, GPU, node capacity with its
lines, device plugin, Pod infer, Pod, `idle`, `time-slicing`, `MPS`, `MIG`, `label`, `which one?`.
