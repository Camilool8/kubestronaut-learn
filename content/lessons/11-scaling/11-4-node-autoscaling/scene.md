# Scene brief: 11.4 Node autoscaling

## Actors

| id | What it is | Box kind | Icon | Sticker |
|---|---|---|---|---|
| `node-1`, `node-2`, `node-3` | The first three nodes of a row; they never move | `node` | `node` | `node` ("node") on each, with the made-up names node-1, node-2, node-3 in the caption list |
| `gauge-1`, `gauge-2`, `gauge-3` | One bar on the front of each node: a promised fill (the requests) and a real-use needle | `gauge` (NEW, from 9.1) | none | `requests` ("requests") on the fill and `notUsage` ("not usage") on the needle, at steps `signal` and `together` only |
| `node-4` | The fourth node: first a dashed outline, then a solid node | `ghost`, becomes `node` | `node` once solid | `node` ("node") once solid |
| `gauge-4` | The bar on node-4, once it is solid | `gauge` (NEW, from 9.1) | none | none |
| `pod-p1`, `pod-p2` | The two Pods that fit nowhere; they hover above the row until node-4 exists | `pod` | `pod` | `pending` ("Pending") until they land on node-4 |
| `pod-a1`..`pod-a6` | The Pods already running: two on each of node-1, node-2 and node-3 (`pod-a1`, `pod-a2` on node-1; `pod-a3`, `pod-a4` on node-2; `pod-a5`, `pod-a6` on node-3); small | `pod-alt` | `pod` | none |
| `ghost-fit` | The outlines of `pod-p1` and `pod-p2` inside the ghost node-4 | `ghost` | none | `wouldFit` ("would it fit?") |
| `outline-test` | The outline of `pod-p1` drawn on node-2 at step `consolidate` | `ghost` | none | `wouldFit` ("would it fit?") |
| `nas` | The node autoscaler, above the row | `controller` | none | `nodeAutoscaler` ("node autoscaler") |
| `cloud` | A block outside the cluster that hands out machines | `cloud` (NEW) | none | `cloudApi` ("cloud API") |
| `link-w1`, `link-w2` | Two lines from `nas` to `pod-p1` and `pod-p2`: the only thing it is wired to | link, style `selector` | none | none |
| `link-nas-cloud` | A line from `nas` to `cloud` | link, style `selector` | none | none |
| `groups` | A table of three rows, one per node group, each with a size knob | `mini-table` (already asked for) | none | `nodeGroup` ("node group") on each row, `clusterAutoscaler` ("Cluster Autoscaler") on the table |
| `catalogue` | A table of machine shapes, one row picked to fit the two Pods | `mini-table` (already asked for) | none | `anyShape` ("any shape that fits") on the picked row, `karpenter` ("Karpenter") on the table |
| `drain-mark` | A mark on node-4 while its Pod is moved off | none (sticker on `node-4`) | none | `drain` ("drain") and `consolidate` ("consolidate") |
| `shield` | A shield on `pod-a5` | none (sticker on `pod-a5`) | none | `pdb` ("PDB") |
| `arrow` | A line from `nas` towards node-3 that stops at `shield` | link, style `selector` | none | none |
| `chain-hpa`, `chain-sched`, `chain-nas` | Three blocks in a row at step `together` | `controller` | none | `hpa` ("HPA"), `scheduler` ("scheduler"), `nodeAutoscaler` ("node autoscaler") |
| `link-c1`, `link-c2` | The signal between each pair of chain blocks | link, style `selector` | none | `link-c2` carries `pending` ("Pending") |
| `stage` | A group, not a block: node-1..4, their gauges and Pods, `nas` and `cloud`; dimmed as one | none | none | none |

NEW kind `gauge` (from 9.1): a horizontal bar with a promised fill and a real-use needle, as 9.1 draws it. Nothing
existing shows a number against a capacity. Here the fill is the requests of the Pods on the node.

NEW kind `cloud`: a block outside the cluster that hands out machines. Nothing existing stands for infrastructure
outside the cluster: `node` is a machine inside it and `controller` keeps Pods running.

NEW element `mini-table` (already asked for): used for `groups` and `catalogue`, rows with a label and a size or a shape.

## Layout

Grid tiles, x to the right, y towards the viewer. The whole scene spans about 12 by 7 tiles, so it fits a phone.

- `nas`: at (4.4, 0), size 2.8 by 1.2, above the middle of the row. Steps `signal` to `consolidate`, and `blockers`.
- `cloud`: at (8.9, 0), size 3.0 by 1.4, above the slot of node-4, outside the row. Steps `provision` and `two-kinds`.
- `link-nas-cloud`: from `nas` to `cloud`, a short dashed line.
- `node-1`..`node-4`: size 2.7 by 2.4, low plates in one row at y = 3.6; x = 0, 3.1, 6.2, 9.3. Each sticker below its
  plate.
- `gauge-1`..`gauge-4`: on the front of each plate at (node x + 0.3, 5.3), size 2.1 by 0.5.
- `pod-a1`..`pod-a6`: size 0.9 by 0.8, on the plate at (node x + 0.4, 4.2) and (node x + 1.5, 4.2).
- `pod-p1`, `pod-p2`: size 1.4 by 1.2, floating one tile up at (3.9, 2.0) and (5.5, 2.0), above the gap between node-2
  and node-3. Once on node-4 they stand at (9.7, 4.2) and (10.8, 4.2), made smaller to fit.
- `link-w1`, `link-w2`: from `nas` down to `pod-p1` and `pod-p2`.
- `ghost-fit`: two outlines at (9.7, 4.2) and (10.8, 4.2) on node-4.
- `outline-test`: one outline at (4.5, 4.2) on node-2, beside `pod-a3`.
- `groups`: at (0.2, 1.2), size 5.6 by 4.6; three rows of 5.6 by 1.3. Step `two-kinds` only.
- `catalogue`: at (6.2, 1.2), size 5.6 by 4.6; four rows, one picked. Step `two-kinds` only.
- `shield`: on `pod-a5`, size 0.8 by 0.8.
- `arrow`: from `nas` towards node-3, ending at the shield.
- `chain-hpa`, `chain-sched`, `chain-nas`: at (0.2, 0), (4.5, 0) and (8.8, 0), each 3.0 by 1.4, above the dimmed row.
- `link-c1`, `link-c2`: between `chain-hpa` and `chain-sched`, and between `chain-sched` and `chain-nas`.
- Links: `link-w1`, `link-w2`, `link-nas-cloud`, `arrow`, `link-c1`, `link-c2`.

## Steps

"hidden" means not drawn. The row is node-1..3 with their gauges; every step except `together` shows it at full
opacity, and `two-kinds` and `together` dim it.

| step | `stage` | `node-4`, `gauge-4` | `pod-p1`, `pod-p2` | `nas`, links | `cloud` | `groups`, `catalogue` | `ghost-fit`, `outline-test` | `drain-mark`, `shield`, `arrow` | chain | counts |
|---|---|---|---|---|---|---|---|---|---|---|
| `full` | row drawn; both pods on each node; fills near full, needles mid | hidden | floating, `pending` | hidden | hidden | hidden | hidden | hidden | hidden | nodes 3, pending 2 |
| `signal` | as `full`; the needle on node-1 is high | hidden | floating, `pending` | drawn, `link-w1` and `link-w2` to the two Pods | hidden | hidden | hidden | hidden | hidden | nodes 3, pending 2 |
| `provision` | as `signal` | solid, `gauge-4` filled by the two Pods | on node-4, ready, no sticker | drawn, `link-nas-cloud` drawn; `link-w1` and `link-w2` hidden | drawn, `cloudApi` | hidden | hidden | hidden | hidden | nodes 4, pending 0 |
| `two-kinds` | dimmed | solid, dimmed | on node-4, dimmed | drawn, dimmed | drawn, dimmed | both drawn; one catalogue row picked | hidden | hidden | hidden | nodes 4, pending 0 |
| `consolidate` | row at full opacity; `pod-a4` gone from node-2, fills lower | gone; its Pod is now on node-2 | `pod-p1` on node-2; `pod-p2` gone | drawn | hidden | hidden | hidden (the outline is gone once the Pod has moved) | hidden | hidden | nodes 3, pending 0 |
| `blockers` | `pod-a6` gone from node-3, so node-3 holds one Pod | gone | `pod-p1` on node-2 | drawn | hidden | hidden | hidden | `shield` on `pod-a5`; `arrow` drawn up to the shield | hidden | nodes 3, pending 0 |
| `together` | dimmed; `nas` hidden | gone | as `blockers` | hidden | hidden | hidden | hidden | hidden | three blocks and two links | nodes 3, pending 0 |
| `recap` | row at full opacity | gone | as `blockers` | hidden | hidden | hidden | hidden | hidden | hidden | nodes 3, pending 0 |

## Motion

Beat times use the engine's values: enter 940, show 560, hide 420, move 820, pulse 560, ready 520, terminate 560,
remove 560, stamp 400, shake 480, hop 420, dim 420, plus 120 between beats that run in order. No step comes near
8000 ms.

### `full` -> `signal`

1. `enter` `nas`: the node autoscaler drops in above the row (940 ms).
2. `show` `link-w1`: a line is drawn from `nas` to `pod-p1` (560 ms), after beat 1 and a 120 ms gap.
3. `show` `link-w2`: a line is drawn to `pod-p2`. Beats 2 and 3 overlap and start together.
4. `move` `gauge-1`: the real-use needle rises to high on node-1 (820 ms), after beats 2 and 3 and a 120 ms gap.
5. `pulse` `gauge-1`: the high needle pulses once, and `nas` does not react (560 ms), after beat 4 and a 120 ms gap.
   Total about 3240 ms.

### `signal` -> `provision`

1. `show` `node-4`: the dashed ghost node appears at the end of the row (560 ms).
2. `show` `ghost-fit`: the two Pods' outlines appear inside it, with `wouldFit`. Beats 1 and 2 overlap and start
   together.
3. `enter` `cloud`: the cloud block drops in above the slot (940 ms), after beats 1 and 2 and a 120 ms gap.
4. `show` `link-nas-cloud`: the line from `nas` to `cloud` is drawn. Beats 3 and 4 overlap and start together.
5. `pulse` `cloud`: the cloud pulses once as it hands out the machine (560 ms), after beats 3 and 4 and a 120 ms gap.
6. `pulse` `node-4`: node-4 turns from outline to solid with a pulse (560 ms), after beat 5 and a 120 ms gap.
7. `show` `gauge-4`: its gauge appears. Beats 6 and 7 overlap and start together.
8. `hide` `ghost-fit`: the outlines fade (420 ms). Overlaps beats 6 and 7.
9. `move` `pod-p1`: the Pod travels onto node-4 (820 ms), after beats 6 to 8 and a 120 ms gap.
10. `move` `pod-p2`: the second Pod travels onto node-4. Beats 9 and 10 overlap and start together.
11. `hide` `link-w1` and `link-w2`: the two lines fade (420 ms). They start with beats 9 and 10.
12. `ready` `pod-p1` and `pod-p2`: the Pods' lights turn ready and `pending` goes (520 ms), after beats 9 to 11 and a
    120 ms gap. The counts change from 3 to 4 and from 2 to 0 and are tinted in place. Total about 4540 ms.

### `provision` -> `two-kinds`

1. `dim` `stage`: the whole stage fades to 0.4 (420 ms).
2. `show` `groups`: the table of three node groups appears on the left (560 ms), after beat 1 and a 120 ms gap.
3. `show` `catalogue`: the catalogue of machine shapes appears on the right. Beats 2 and 3 overlap and start together.
4. `pulse` `catalogue`: the picked row pulses once, the shape that fits the two Pods (560 ms), after beats 2 and
   3 and a 120 ms gap. Total about 1780 ms.

### `two-kinds` -> `consolidate`

1. `hide` `groups` and `catalogue`: both tables fade (420 ms).
2. `undim` `stage`: the stage returns to full. Beats 1 and 2 overlap and start together.
3. `remove` `pod-p2`: a replica goes away as the HPA scales down (560 ms), after beats 1 and 2 and a 120 ms gap.
4. `remove` `pod-a4`: a replica leaves node-2. Beats 3 and 4 overlap and start together.
5. `move` `gauge-4` and `gauge-2`: the fills drop (820 ms). They start with beats 3 and 4.
6. `pulse` `nas`: the autoscaler asks its question (560 ms), after beats 3 to 5 and a 120 ms gap.
7. `show` `outline-test`: the outline of `pod-p1` is drawn on node-2 and fits, with `wouldFit` (560 ms), after beat 6
   and a 120 ms gap.
8. `show` `drain-mark`: node-4 is marked `drain` and `consolidate` (560 ms), after beat 7 and a 120 ms gap.
9. `move` `pod-p1`: the Pod travels from node-4 to node-2 (820 ms), after beat 8 and a 120 ms gap.
10. `hide` `outline-test`: the outline fades as the Pod lands. It starts with beat 9 and takes 420 ms.
11. `remove` `node-4`: node-4 and its gauge lift and fade, `drain-mark` with it (560 ms), after beat 9 and a 120 ms
    gap. The node count changes from 4 to 3 and is tinted in place. Total about 5020 ms.

### `consolidate` -> `blockers`

1. `remove` `pod-a6`: a replica leaves node-3 (560 ms).
2. `move` `gauge-3`: the fill drops (820 ms). It starts with beat 1.
3. `show` `shield`: the shield appears on `pod-a5` (560 ms), after beats 1 and 2 and a 120 ms gap.
4. `pulse` `nas`: the autoscaler asks again (560 ms), after beat 3 and a 120 ms gap.
5. `show` `arrow`: a line is drawn from `nas` towards node-3 (560 ms), after beat 4 and a 120 ms gap.
6. `shake` `shield`: the line stops at the shield (480 ms), after beat 5 and a 120 ms gap.
7. `hide` `arrow`: the line fades and the node stays (420 ms), after beat 6 and a 120 ms gap. Total about 3980 ms.

### `blockers` -> `together`

1. `hide` `shield`: the shield fades (420 ms).
2. `hide` `arrow`: the line fades.
3. `hide` `nas`: the autoscaler block fades.
4. `dim` `stage`: the row fades to 0.4. Beats 1 to 4 overlap and start together.
5. `show` `chain-hpa`: the first chain block appears (560 ms), after beats 1 to 4 and a 120 ms gap.
6. `show` `chain-sched`: the second block appears.
7. `show` `chain-nas`: the third block appears.
8. `show` `link-c1` and `link-c2`: the two lines appear. Beats 5 to 8 overlap and start together.
9. `pulse` `chain-hpa`: the first block pulses (560 ms), after beats 5 to 8 and a 120 ms gap.
10. `pulse` `link-c1`: the signal passes to the scheduler (560 ms), after beat 9 and a 120 ms gap.
11. `pulse` `chain-sched`: the scheduler block pulses, after beat 10 and a 120 ms gap.
12. `pulse` `link-c2`: the `pending` signal passes to the node autoscaler, after beat 11 and a 120 ms gap.
13. `pulse` `chain-nas`: the last block pulses, after beat 12 and a 120 ms gap. Total about 5180 ms.

### `together` -> `recap`

This move is not in the blueprint; the test needs one per pair. The recap returns to the row of nodes.

1. `hide` `chain-hpa`, `chain-sched`, `chain-nas`, `link-c1` and `link-c2`: the chain fades (420 ms).
2. `undim` `stage`: the row returns to full. Beats 1 and 2 overlap and start together. Total about 420 ms.

## Counts and labels

Counts on the stage (two, three at most):

- `nodes`, "Nodes in the cluster" (short "nodes"), limit 4.
- `pending`, "Pods that fit nowhere" (short "pending"), limit 2.

Scene label keys (texts in `en.yaml`, kept short): `node`, `pending`, `nodeAutoscaler`, `cloudApi`, `wouldFit`,
`nodeGroup`, `anyShape`, `clusterAutoscaler`, `karpenter`, `consolidate`, `drain`, `pdb`, `hpa`, `scheduler`,
`requests`, `notUsage`.

## Must not show

- A node added because a gauge needle is high. At step `signal` the needle on node-1 is high and `nas` is wired only to
  the two Pending Pods.
- The autoscaler placing Pods itself. `nas` never touches `pod-p1` or `pod-p2` except by the wire; they land on
  node-4 on their own.
- A node removed while it holds a Pod that cannot move. At step `blockers` the arrow stops at the shield, and node-3
  stays.

## Reduced motion and small screens

Each step's still state shows the row of nodes with their fill, any ghost node and the Pending Pods.

- `full`: three nodes with nearly full gauges and two Pods each; two Pending Pods above; nodes 3, pending 2.
- `signal`: as `full`, plus the node autoscaler wired to the two Pending Pods, and a high needle on node-1.
- `provision`: four nodes, node-4 solid with the two Pods on it; the cloud API block; nodes 4, pending 0.
- `two-kinds`: the dimmed row, plus the three node groups on the left and the catalogue of shapes on the right with
  one picked.
- `consolidate`: three nodes; the Pod from node-4 now on node-2; node-4 gone; nodes 3.
- `blockers`: three nodes; node-3 with one Pod wearing the PDB shield; the removal arrow stopped at the shield.
- `together`: the dimmed row, plus the chain HPA, scheduler, node autoscaler with its two signals.
- `recap`: the row of three nodes with their fill and Pods; nothing Pending.

Where numbered markers replace stickers, the caption list repeats each sticker, including "would it fit?", "PDB",
"Pending" and the node group and shape labels.
