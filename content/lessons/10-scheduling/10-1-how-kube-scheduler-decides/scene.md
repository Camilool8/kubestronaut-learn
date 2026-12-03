# Scene brief: 10.1 How kube-scheduler decides

## Actors

| id | What it is | Box kind | Icon | Sticker |
|---|---|---|---|---|
| `api` | The API server, a block at the top left of the control plane | `control-plane` (NEW) | `api` (NEW) | `api` ("API server") |
| `sched` | The scheduler, beside the API server | `controller` | none | `scheduler` ("kube-scheduler") |
| `pod-web` | The Pod `web`; it floats one tile above the nodes until it is bound, then stands on node-3. It stands for `web.yaml` | `pod` | `pod` | `web` ("Pod web"); a field sticker `nodeName` ("nodeName: ") that is blank until step `bind`, then reads `node3` ("node-3") |
| `ghost-big` | The Pod `web-big` of step `unschedulable`, an outline-only Pod that floats above the nodes and never lands | `ghost` | none | `pending` ("Pending"); `zeroOfFour` ("0 of 4 nodes left") |
| `node-1` | First node of four; the four never move | `node` | `node` | `node1` ("node-1") |
| `node-2` | Second node | `node` | `node` | `node2` ("node-2") |
| `node-3` | Third node, the one that wins | `node` | `node` | `node3` ("node-3") |
| `node-4` | Fourth node | `node` | `node` | `node4` ("node-4") |
| `cross-1` | A strike across node-1 and its reason, a sticker on the node | none (sticker on `node-1`) | none | `noRoom` ("no room") |
| `cross-4` | A strike across node-4 and its reason | none (sticker on `node-4`) | none | `tainted` ("tainted") |
| `cross-2`, `cross-3` | Strikes across node-2 and node-3 at step `unschedulable` only, each with its reason (not in the blueprint's actor list; needed because that step shows every node with a reason) | none (stickers on `node-2`, `node-3`) | none | `noRoom` ("no room") |
| `score-2` | A short score bar on node-2, filled to 62 of 100 | `gauge` (NEW, from 9.1), small | none | `score` ("score"), with the made-up number 62 |
| `score-3` | A short score bar on node-3, filled to 87 of 100 | `gauge` (NEW, from 9.1), small | none | `score` ("score"), with the made-up number 87 |
| `kubelet-3` | The kubelet on node-3, a small block standing on the plate | `controller`, small | none | `kubelet` ("kubelet") |
| `link-3` | A line from `pod-web` to node-3 | link, style `selector` | none | none |
| `event` | The event slip beside the API server | `config` | none | `scheduled` ("Scheduled"), with the words "web" and "node-3" in the slip |
| `slots` | A strip of three cells, with plugin chips in the cells, for step `plugins` | `mini-table` (NEW) | none | cells `filter` ("Filter"), `scoreSlot` ("Score"), `bind` ("Bind") |

NEW kind `control-plane` (already asked for in earlier lessons): the API server needs a block that is not a `node` and
not a `controller`; the `node` kind is a machine Pods stand on, and the control plane is not one of those.

NEW icon `api` (already asked for): no icon in `ICON_IDS` stands for the API server.

NEW kind `gauge` (from 9.1): a small horizontal bar with a fill. Nothing existing shows a number against a maximum.
Here it is a score out of 100, small, with no needle and no tick marks.

NEW element `mini-table` (already asked for): a strip of three labelled cells that can hold small chips. No kind draws
a row of named slots.

No existing link style means "is assigned to". `link-3` uses `selector` (a line from the object that chooses to what it
chose), the closest fit. No new style is asked for. The plugin chips in the cells are small rounded markers on the strip,
part of `slots`; the Filter cell holds chips named `NodeResourcesFit`, `TaintToleration` and `NodeAffinity`, and the
Score and Bind cells hold chips with no name.

## Layout

Grid tiles, x to the right, y towards the viewer. The whole scene spans about 12 by 8 tiles, so it fits a phone.

- `api`: at (0, 0), size 3 by 1.4.
- `sched`: at (3.6, 0), size 2.6 by 1.2, to the right of `api`.
- `event`: at (0.2, 1.6), size 2.4 by 0.8, just below `api`; it appears only at step `see-it`.
- `slots`: at (0.2, 2.4), size 11.6 by 1.8, above the nodes; three cells of 3.7 by 1.8 with 0.25 between. Step
  `plugins` only.
- `node-1`..`node-4`: size 2.7 by 2.4, low plates in one row at y = 5; x = 0, 3.1, 6.2, 9.3. Each node's sticker sits
  below its plate.
- `pod-web`: size 1.4 by 1.2. Before it is bound it floats at (5.3, 2.8), one tile up, above the gap between node-2
  and node-3. After step `bind` it stands on node-3 at (6.35, 5.9).
- `ghost-big`: size 1.4 by 1.2, at (5.3, 2.8), one tile up, the place `pod-web` floated from. Step `unschedulable`
  only.
- `cross-N`: a strike over the top of the node, with its sticker; no extra tiles.
- `score-2`: on node-2 at (3.4, 5.3), size 2.1 by 0.4. `score-3`: on node-3 at (6.5, 5.3), size 2.1 by 0.4.
- `kubelet-3`: on node-3 at (7.9, 6.1), size 0.9 by 0.8, to the right of the Pod.
- `link-3`: from `pod-web` to the back edge of node-3, a short dashed line.
- Links: only `link-3`.

## Steps

State of each actor at each step. "hidden" means not drawn.

| step | `api`, `sched` | `pod-web` | `node-1`..`node-4` | crosses | scores | `kubelet-3`, `link-3` | `event` | `ghost-big` | `slots` | counts |
|---|---|---|---|---|---|---|---|---|---|---|
| `queue` | drawn | floating, `nodeName` blank | all four plain, in a row | hidden | hidden | hidden | hidden | hidden | hidden | nodes left 4, bound 0 |
| `filter` | drawn, `sched` pulsed | floating, `nodeName` blank | node-1 and node-4 dimmed; node-2 and node-3 plain | `cross-1` "no room", `cross-4` "tainted" | hidden | hidden | hidden | hidden | hidden | nodes left 2, bound 0 |
| `score` | drawn | floating, `nodeName` blank | as `filter` | as `filter` | `score-2` 62, `score-3` 87 | hidden | hidden | hidden | hidden | nodes left 2, bound 0 |
| `bind` | drawn | standing on node-3, `nodeName` reads "node-3", ready | as `filter` | as `filter` | as `score` | drawn, `kubelet-3` just pulsed | hidden | hidden | hidden | nodes left 2, bound 1 |
| `see-it` | drawn | as `bind` | as `filter` | as `filter` | as `score` | as `bind` | drawn beside `api`, "Scheduled", names web and node-3 | hidden | hidden | nodes left 2, bound 1 |
| `unschedulable` | drawn | as `bind` | all four dimmed | all four, each with its reason: `cross-1` "no room", `cross-2` "no room", `cross-3` "no room", `cross-4` "tainted" | hidden | as `bind` | hidden | floating, "Pending", "0 of 4 nodes left" | hidden | nodes left 0, bound 0 |
| `plugins` | drawn | as `bind` | node-1 and node-4 dimmed; node-2 and node-3 plain | `cross-1`, `cross-4` | `score-2` 62, `score-3` 87 | as `bind` | hidden | hidden | drawn, three cells with chips | nodes left 2, bound 1 |
| `recap` | drawn | as `bind`, pulsed once | as `plugins` | as `plugins` | as `plugins` | as `bind` | hidden | hidden | hidden | nodes left 2, bound 1 |

## Motion

Beat times use the engine's values: enter 940, show 560, hide 420, move 820, pulse 560, ready 520, terminate 560,
remove 560, stamp 400, shake 480, hop 420, dim 420, plus 120 between beats that run in order. No step comes near
8000 ms.

### `queue` -> `filter`

1. `pulse` `sched`: the scheduler pulses once as it looks at the nodes (560 ms).
2. `dim` `node-1`: node-1 fades to 0.4 (420 ms), after beat 1 and a 120 ms gap.
3. `dim` `node-4`: node-4 fades to 0.4. Beats 2 and 3 overlap and start together.
4. `show` `cross-1`: the strike and "no room" appear on node-1 (560 ms).
5. `show` `cross-4`: the strike and "tainted" appear on node-4. Beats 4 and 5 overlap and start together with beats 2 and
   3. The count of nodes left changes from 4 to 2 and is tinted in place. Total about 1240 ms.

### `filter` -> `score`

1. `show` `score-2`: the score bar fills to 62 on node-2 (560 ms).
2. `show` `score-3`: the score bar fills to 87 on node-3. Beats 1 and 2 overlap and start together. Total about
   560 ms.

### `score` -> `bind`

1. `show` `link-3`: a line is drawn from `pod-web` down to node-3 (560 ms).
2. `show` `kubelet-3`: the kubelet appears on node-3 (560 ms). Beats 1 and 2 overlap and start together.
3. `show` `pod-web`: the `nodeName` field sticker fills in with "node-3" (560 ms), after beats 1 and 2 and a 120 ms gap.
4. `move` `pod-web`: the Pod travels down the line and lands on node-3 (820 ms), after beat 3 and a 120 ms gap.
5. `pulse` `kubelet-3`: the kubelet pulses once, because it is now responsible for the Pod (560 ms), after beat
   4 and a 120 ms gap.
6. `ready` `pod-web`: the Pod's light turns ready (520 ms), after beat 5 and a 120 ms gap. The bound count changes from
   0 to 1 and is tinted in place. Total about 3500 ms.

### `bind` -> `see-it`

1. `enter` `event`: the event slip drops in beside the API server, naming the Pod and node-3 (940 ms). Total about
   940 ms.

### `see-it` -> `unschedulable`

1. `hide` `event`: the slip fades out (420 ms).
2. `hide` `score-2`: the score bar fades out (420 ms).
3. `hide` `score-3`: the score bar fades out. Beats 1, 2 and 3 overlap and start together.
4. `enter` `ghost-big`: the outline Pod `web-big` drops in above the nodes (940 ms), after beats 1 to 3 and a 120 ms gap.
5. `dim` `node-2`: node-2 fades to 0.4 (420 ms), after beat 4 and a 120 ms gap.
6. `dim` `node-3`: node-3 fades to 0.4. Beats 5 and 6 overlap and start together. `node-1` and `node-4` are already dim.
7. `show` `cross-2`: the strike and "no room" appear on node-2 (560 ms), after beats 5 and 6 and a 120 ms gap.
8. `show` `cross-3`: the strike and "no room" appear on node-3.
9. `show` `ghost-big`: the "Pending" and "0 of 4 nodes left" stickers appear on the ghost. Beats 7, 8 and 9 overlap
   and start together. The count of nodes left changes from 2 to 0 and is tinted in place. Total about 2700 ms.

### `unschedulable` -> `plugins`

1. `hide` `ghost-big`: the ghost Pod fades out (420 ms).
2. `hide` `cross-2`: the strike on node-2 fades out.
3. `hide` `cross-3`: the strike on node-3 fades out.
4. `undim` `node-2`: node-2 returns to full (420 ms).
5. `undim` `node-3`: node-3 returns to full. Beats 1 to 5 overlap and start together; `node-1` and `node-4` stay
   dimmed with their strikes.
6. `show` `score-2`: the score bar returns (560 ms), after beats 1 to 5 and a 120 ms gap.
7. `show` `score-3`: the score bar returns. Beats 6 and 7 overlap and start together.
8. `show` `slots`: the strip with its three cells and chips appears above the nodes (560 ms), after beats 6 and 7 and
   a 120 ms gap. The count of nodes left changes from 0 to 2 and is tinted in place. Total about 1780 ms.

### `plugins` -> `recap`

1. `hide` `slots`: the strip fades out (420 ms).
2. `pulse` `pod-web`: the Pod on node-3 pulses once (560 ms), after beat 1 and a 120 ms gap. Total about 1100 ms.

## Counts and labels

Counts on the stage (two, three at most):

- `feasible`, "Nodes still in the race" (short "nodes left"), limit 4.
- `bound`, "Pods bound to a node" (short "bound"), limit 1.

Scene label keys (texts in `en.yaml`, kept short): `api`, `scheduler`, `web`, `nodeName`, `node1`, `node2`, `node3`,
`node4`, `noRoom`, `tainted`, `score`, `kubelet`, `scheduled`, `pending`, `filter`, `scoreSlot`, `bind`, `zeroOfFour`.

## Must not show

- The scheduler starting a container. `sched` never touches `pod-web`, and no line or pulse runs from `sched` to a
  container; only `kubelet-3` pulses at step `bind`.
- A node being scored before it has passed the filter. `score-2` and `score-3` appear only after node-1 and node-4 are
  crossed out, and no score bar ever appears on node-1 or node-4.
- The Pod running before bind. `pod-web` floats with no light until step `bind`, and its ready light appears only after
  the kubelet pulse.
- Score bars for `web-big`. At step `unschedulable` the bars are hidden, because that Pod was filtered out before any
  scoring.

## Reduced motion and small screens

Each step's still state shows the four nodes with their state (out, scored, chosen) and the Pod's `nodeName` field.

- `queue`: four plain nodes in a row; `pod-web` above them with `nodeName` blank; nodes left 4.
- `filter`: node-1 "no room" and node-4 "tainted" crossed out; node-2 and node-3 plain; `nodeName` still blank; nodes
  left 2.
- `score`: as `filter`, plus score bars 62 on node-2 and 87 on node-3; `nodeName` still blank.
- `bind`: node-3 chosen, with the Pod standing on it and `nodeName` reading "node-3"; the kubelet on node-3; bound 1.
- `see-it`: as `bind`, plus the "Scheduled" slip naming web and node-3.
- `unschedulable`: all four nodes crossed out, each with its reason; the `web-big` ghost with "Pending" and "0 of 4
  nodes left"; `nodeName` of `web` still reads "node-3".
- `plugins`: the four nodes as in `bind` (two out, two scored, node-3 chosen), plus the strip with Filter, Score and
  Bind and their plugin chips.
- `recap`: the same four nodes and the Pod on node-3 as in `plugins`, without the strip.

Where numbered markers replace stickers, the caption list repeats each sticker, including the two crossed-out reasons,
the two scores, the `nodeName` field, the "Scheduled" slip and the "Pending" sticker.
