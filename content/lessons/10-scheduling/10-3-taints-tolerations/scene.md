# Scene brief: 10.3 Taints and tolerations

Lesson 10.2's picture turned round: there the Pod carried the rule, here the node does.

## Actors

| id | What it is | Box kind | Icon | Sticker |
|---|---|---|---|---|
| `node-1` | The node `worker-1`, a wide low plate with no fence | `node` | `node` | `worker1` ("worker-1") |
| `node-2` | The node `worker-2`, a wide low plate inside the fence | `node` | `node` | `worker2` ("worker-2") |
| `fence` | A low wall around `node-2` on all four sides, with a sign on a post above it. The sign shows `taint` and the effect (`noSchedule` or `noExecute`), plus a small strip of the three effects (`noSchedule`, `preferNoSchedule`, `noExecute`) with the current one outlined | `boundary` (NEW, already asked for) | none | `taint` + effect on the sign; `preferNoSchedule` only in the strip |
| `gate` | An opening in the fence wall facing `node-1`, wide enough for a Pod. Hidden means the wall is solid there | `boundary` part (NEW, already asked for) | none | none |
| `pod-plain` | An ordinary Pod with no pass | `pod-alt` | `pod` | `plain` ("Pod plain") |
| `pod-batch` | The Pod `batch`, with a pass hung on its front: a small card that repeats the sign | `pod` | `pod` | `batch` ("Pod batch"); `toleration` on the pass |
| `pod-old` | A Pod that was already running inside `node-2` before the sign changed | `pod-alt` | `pod` | none |
| `slot-old` | A dashed outline where `pod-old` stood | `ghost` | none | `evicted` ("evicted") |
| `tag` | A label chip on `node-2` | sticker (label) | none | `label` ("workload=batch") |
| `magnet` | A small magnet on the front of `pod-batch`, apart from the pass | `magnet` (NEW, from 10.2) | none | `pull` ("pull") |
| `list` | A small table of the tolerations stored on `pod-batch`: three rows. Row 1 is the manifest's own (`taint`, `noSchedule`). Rows 2 and 3 are the added ones: `notReady` with `seconds300`, `unreachable` with `seconds300` | `mini-table` (NEW, already asked for) | none | row texts from the labels above |

NEW kind `boundary` (already asked for in earlier lessons, reused here): a wall around a node, with an opening that can
be drawn or left solid. Nothing existing marks "this node refuses things".

NEW element `magnet` (from 10.2): a small horseshoe magnet on `pod-batch`. Nothing existing says "this Pod is drawn
toward a node".

NEW element `mini-table` (already asked for): a small grid of rows. Nothing existing lists several short entries.

No new icon is needed. The pass, the sign and the label are stickers and cards, not resources.

## Layout

Grid tiles, x to the right, y towards the viewer. The whole scene spans 12 by 8 tiles.

- `node-1`: at (0, 1.5), size 4.5 by 4.5, low plate. Sticker below the plate.
- `node-2`: at (7.5, 1.5), size 4.5 by 4.5, low plate. Sticker below the plate. `tag` on its back edge.
- `fence`: at (7, 1), size 5.5 by 5.5, wall 0.25 thick and 0.8 high, around `node-2`. Sign on a post at its back
  left corner, 3 by 1 tiles, one tile above the wall. The effect strip is on the sign's lower edge.
- `gate`: in the front-left wall, at (7, 3), size 0.25 by 1.8. It faces `node-1`.
- `pod-plain`: size 1.8 by 1.4. Rests on `node-1` at (1, 3). It enters at (5, 0.2), above the gap between the nodes.
- `pod-batch`: size 1.8 by 1.4. Rests at the gate, outside the fence, at (5.2, 3.2) in step `toleration`; on `node-1` at
  (2.2, 3.8) when it drifts; on `node-2` at (9, 3) when it is pulled in. It enters at (5.2, 0.2).
- `magnet`: 0.6 by 0.6, on the front of `pod-batch`.
- `pod-old`: size 1.8 by 1.4, on `node-2` at (9, 3).
- `slot-old`: dashed outline, size 1.8 by 1.4, at (9, 3) on `node-2`.
- `list`: at (4.2, 6.4), size 4.4 by 1.4, below the gap between the nodes, three rows. In step `automatic`
  `pod-batch` rests on `node-1` at (2.2, 3.8), and the table sits at the right of it.
- Links: none. The pass and the pull are not drawn as lines.

## Steps

"hidden" means not drawn. Rest positions are in Layout.

| step | `node-1`, `node-2` | `fence` sign | `gate` | `pod-plain` | `pod-batch` | `magnet`, `tag` | `pod-old`, `slot-old` | `list` | counts |
|---|---|---|---|---|---|---|---|---|---|
| `taint` | drawn | `workload=batch`, NoSchedule outlined in the strip | hidden (solid wall) | hidden | hidden | hidden | hidden | hidden | on the node 0, kept off 0 |
| `repelled` | drawn | unchanged | hidden | on `node-1` | hidden | hidden | hidden | hidden | on the node 0, kept off 1 |
| `toleration` | drawn | unchanged | drawn (open), the Pod is at it | on `node-1` | at the gate, outside the fence, pass shown | hidden | hidden | hidden | on the node 0, kept off 1 |
| `not-a-magnet` | drawn | unchanged | drawn (open) | on `node-1` | on `node-2`, pass shown | both drawn | hidden | hidden | on the node 1, kept off 1 |
| `noexecute` | drawn | NoExecute outlined in the strip | hidden (closed) | on `node-1` | hidden | `magnet` hidden, `tag` drawn | `pod-old` hidden; `slot-old` drawn with `evicted` | hidden | on the node 0, kept off 2 |
| `automatic` | drawn | unchanged | hidden | on `node-1` | on `node-1`, pass shown | `magnet` hidden, `tag` drawn | `slot-old` drawn | drawn, three rows | on the node 0, kept off 2 |
| `recap` | drawn | NoSchedule outlined in the strip | drawn (open) | on `node-1` | on `node-2`, pass shown | both drawn | hidden | hidden | on the node 1, kept off 2 |

## Motion

Each move runs well under 8000 ms. Beats run in order, 120 ms apart, except where marked as overlapping.

### `taint` -> `repelled`

1. `enter` `pod-plain` above the gap, heading toward `node-2`.
2. `move` `pod-plain` to the fence wall at (6.2, 3.8).
3. `shake` `pod-plain` against the wall: it is refused.
4. `move` `pod-plain` to its rest on `node-1`. The path bends away from the fence.

About 3400 ms.

### `repelled` -> `toleration`

1. `enter` `pod-batch` above the gap, at (5.2, 0.2) falling to (5.2, 3.2), in front of the gate position.
2. `show` the pass on `pod-batch` (`toleration`).
3. `show` `gate`: the wall opens. Overlaps beat 4.
4. `pulse` the sign on `fence`: the pass matches it. Overlaps beat 3.

About 2300 ms.

### `toleration` -> `not-a-magnet`

1. `move` `pod-batch` through the open gate to the edge of `node-2`, then it turns and drifts to `node-1` (rest at
   (2.2, 3.8)). Using a `path` through (6.5, 3.8). The Pod is allowed in and is not drawn to it.
2. `show` `tag` on `node-2`. Overlaps beat 3.
3. `show` `magnet` on `pod-batch`: the pull toward `tag`. Overlaps beat 2.
4. `move` `pod-batch` through the gate onto `node-2`, at (9, 3).

About 2450 ms.

### `not-a-magnet` -> `noexecute`

1. `hide` `pod-batch` and `hide` `magnet`. They overlap; this is a different example.
2. `show` `pod-old` on `node-2`. A Pod that was already running inside.
3. `hide` `gate`: the wall closes. Overlaps beat 4.
4. `pulse` `fence`: the sign changes to NoExecute and the strip outline moves. Overlaps beat 3.
5. `terminate` `pod-old`: it fades and is struck through.
6. `remove` `pod-old`: it lifts out over the fence.
7. `show` `slot-old` where it stood, with `evicted`. Overlaps beat 6.

About 3700 ms.

### `noexecute` -> `automatic`

1. `show` `pod-batch` on `node-1`, with its pass.
2. `show` `list`: row 1, the manifest's own toleration.
3. `show` rows 2 and 3 of `list`, the two added ones, together.
4. `pulse` `list`: the table is longer than the manifest.

About 2600 ms.

### `automatic` -> `recap`

1. `hide` `list`.
2. `hide` `slot-old`. Overlaps beat 3.
3. `pulse` `fence`: the sign goes back to NoSchedule. Overlaps beat 2.
4. `show` `gate`: the wall opens.
5. `show` `magnet` on `pod-batch`. Overlaps beat 6.
6. `move` `pod-batch` through the gate onto `node-2`, at (9, 3).

About 2700 ms.

## Counts and labels

Counts on the stage (two, both with a limit):

- `onnode`, "on the node", limit 2: Pods on the tainted node.
- `repelled`, "kept off", limit 2: Pods kept off it.

Scene labels (`labelKeys`): `worker1`, `worker2`, `taint`, `noSchedule`, `noExecute`, `preferNoSchedule`, `plain`,
`batch`, `toleration`, `label`, `pull`, `evicted`, `notReady`, `unreachable`, `seconds300`.

## Must not show

- A toleration pulling a Pod: no arrow or line from the pass to a node. The pull is the separate magnet and `tag`.
- `NoSchedule` evicting a running Pod: `pod-old` is thrown out only when the sign says NoExecute, and `slot-old` is
  hidden again once the sign is back to NoSchedule.
- The fence around a Pod: the fence stands around `node-2`, never around a Pod.

## Reduced motion and small screens

Each step still shows the sign's text, whether the gate is open, and where each Pod is.

- `taint`: the sign text, the wall with no gate, no Pods.
- `repelled`: the wall with no gate, and `pod-plain` on `node-1`.
- `toleration`: the gate open, `pod-batch` with its pass at the gate, `pod-plain` on `node-1`.
- `not-a-magnet`: `tag` and the pull on `pod-batch`, and `pod-batch` inside the fence on `node-2`.
- `noexecute`: the NoExecute sign, the wall closed, and the dashed outline marked `evicted`.
- `automatic`: `pod-batch` on `node-1` with the three-row table.
- `recap`: the NoSchedule sign, the gate open, `pod-batch` on `node-2` and `pod-plain` on `node-1`.
