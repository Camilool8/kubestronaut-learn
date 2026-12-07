# Scene brief: 19.1 Why AI reshaped Kubernetes

## Actors

| id | What it is | Box kind | Icon | Sticker |
|---|---|---|---|---|
| `shop` | The web shop, on the left. Drawn at every step | `controller` | `deploy` | `shop` |
| `plaque-1`, `plaque-2`, `plaque-3` | Three small cards under the shop, one per assumption. Drawn at every step | `config` | none | `aNumber`, `oneAtATime`, `allAlike` |
| `crack-1`, `crack-2`, `crack-3` | A break mark laid over its plaque once that assumption fails: `crack-1` from `device`, `crack-2` from `gang`, `crack-3` from `request` | `crack` (NEW) | none | none |
| `train` | The training Pod. Steps `device` to `dra` | `pod` | `pod` | `train`; a small card on it reads `one` ("1") |
| `gpu-a`, `gpu-b` | Two GPUs behind `train`, `gpu-b` larger. Steps `device` to `dra` | `device` (NEW, asked for in 9.7) | none | `gpu16`, `gpu80` |
| `node-1`, `node-2`, `node-3` | Three nodes the workers stand on. Steps `gang` and `gang-answer` | `node` | `node` | none |
| `worker-1` to `worker-8` | Eight worker Pods of one training run. Steps `gang` and `gang-answer` | `pod` | `pod` | `worker` on the row; `idle` on `worker-1` to `worker-7` at `gang`; `waiting` on `worker-8` at `gang` |
| `tile-1`, `tile-2`, `tile-3` | Three answer tiles, each beside its plaque: `DRA` from `dra`, `queues + PodGroup` from `gang-answer`, `inference-aware routing` from `routing`. Drawn to the end | `config` | none | `dra`, `queuesPodGroup`, `routing`; each with the lesson numbers under `lessons` |
| `svc` | The Service in front of the servers. Steps `request` and `routing` | `network` | `svc` | `service` |
| `server-1`, `server-2`, `server-3` | Three model servers behind `svc`. Steps `request` and `routing` | `pod-alt` | `pod` | `modelServer` |
| `queue-bar-1`, `queue-bar-2`, `queue-bar-3` | A short bar on the front of each server showing waiting requests: long on `server-1`, empty on `server-2`, medium on `server-3` | `queue-bar` (NEW) | none | none |
| `arrow-1`, `arrow-2`, `arrow-3` | Round-robin arrows from `svc` to each server in turn. Step `request` | `request-arrow` (NEW) | none | none |
| `arrow-pick` | One arrow from `svc` to `server-2`. Step `routing` | `request-arrow` (NEW) | none | none |
| `col-1`, `col-2`, `col-3` | Three column headers with their lesson numbers underneath. Steps `three-kinds` and `recap` | `config` | none | `training`, `inference`, `agents`; numbers under `lessons` |

NEW kind `crack`: a break mark over a card whose assumption is no longer true. Nothing existing shows an assumption
failing: a red light and a strike mean a Pod failed, and a plaque is not a Pod.

NEW kind `device`: a box for a GPU, asked for in 9.7. A Pod, a node and a storage box all mean something else, and a
GPU is none of them.

NEW kind `queue-bar`: a short bar on a block showing how many requests wait. No existing marker counts waiting work;
a Pod's status light says only whether the Pod is ready.

NEW kind `request-arrow`: an arrow for where a request goes. The link styles (`owner`, `selector`, `mount`) show
ownership, matching and mounting, not traffic to one chosen target. A `flow` of beads along a `selector` link may
stand in for it.

Icons: none are needed. `deploy`, `pod`, `node` and `svc` exist. No NEW icon.

## Layout

Grid tiles, x to the right, y towards the viewer. The whole scene spans about 12 by 6.5 tiles, so it fits a phone.

- `shop`: at (0.3, 0.4), 2.8 by 1.6.
- `plaque-1`, `plaque-2`, `plaque-3`: at (0.3, 2.5), (0.3, 3.6) and (0.3, 4.7), each 2.8 by 0.9. `crack-n` covers its plaque.
- `tile-1`, `tile-2`, `tile-3`: at (3.4, 2.5), (3.4, 3.6) and (3.4, 4.7), each 2.6 by 0.9, in the row of their plaque.
- `gpu-a`: at (6.6, 0.3), 1.0 by 0.7. `gpu-b`: at (8.2, 0.3), 1.6 by 1.0. `train`: at (6.6, 1.7), 1.6 by 1.0. The card `one` sits on its front.
- `node-1`, `node-2`, `node-3`: at (6.4, 3.4), (8.4, 3.4) and (10.4, 3.4), each 1.8 by 1.6.
- `worker-1` to `worker-8`: each 0.5 by 0.5. At `gang`: three on `node-1`, two on `node-2`, two on `node-3`, and `worker-8` outside at (11.0, 5.4). At `gang-answer` `worker-8` stands on `node-2`, so the nodes hold 3, 3 and 2.
- `svc`: at (6.6, 1.6), 5.0 by 0.9.
- `server-1`, `server-2`, `server-3`: at (6.6, 3.4), (8.4, 3.4) and (10.2, 3.4), each 1.4 by 1.2. `queue-bar-n` on the front of each.
- `arrow-1`, `arrow-2`, `arrow-3`: from the front of `svc` to the back of each server. `arrow-pick` runs the same way, to `server-2` only.
- `col-1`, `col-2`, `col-3`: at (6.4, 0.4), (8.4, 0.4) and (10.4, 0.4), each 1.8 by 1.0. Lesson numbers under them: `col-1` 19.4, `col-2` 19.5 and 19.6, `col-3` chapter 20. A shared row under `col-1` and `col-2`: 19.2, 19.3 and 19.7. 19.8 spans all three.
- Links: none.

## Steps

"hidden" means not drawn. `shop` and the three plaques are drawn at every step. Cells for `crack` and `tile` say how many are drawn.

| step | `crack-n` | `tile-n` | `train`, `gpu-a`, `gpu-b` | `node-n`, `worker-n` | `svc`, `server-n`, `queue-bar-n`, arrows | `col-n` | counts |
|---|---|---|---|---|---|---|---|
| `web` | none | none | hidden | hidden | hidden | hidden | broken 0, answers 0 |
| `device` | `crack-1` | none | drawn: `train` holds the card `one`, two GPUs behind | hidden | hidden | hidden | 1, 0 |
| `dra` | `crack-1` | `tile-1` with lessons 19.2, 19.3 | stay | hidden | hidden | hidden | 1, 1 |
| `gang` | `crack-1`, `crack-2` | `tile-1` | hidden | three nodes; seven workers on them with `idle`; `worker-8` outside, pending, `waiting` | hidden | hidden | 2, 1 |
| `gang-answer` | `crack-1`, `crack-2` | `tile-1`, `tile-2` with lesson 19.4 | hidden | eight workers on the nodes (3, 3, 2), all ready, no `idle` | hidden | hidden | 2, 2 |
| `request` | all three | `tile-1`, `tile-2` | hidden | hidden | `svc`, three servers, bars long, empty and medium, three round-robin arrows | hidden | 3, 2 |
| `routing` | all three | all three; `tile-3` with lessons 19.5, 19.6 | hidden | hidden | `svc`, servers and bars stay; the three arrows replaced by `arrow-pick` to `server-2` | hidden | 3, 3 |
| `three-kinds` | all three | all three | hidden | hidden | hidden | three columns with lesson numbers | 3, 3 |
| `recap` | all three | all three | hidden | hidden | hidden | stay | 3, 3 |

## Motion

Beat times use the engine's values: enter 940, show 560, hide 420, move 820, pulse 560, ready 520, terminate 560,
remove 560, stamp 400, shake 480, hop 420, dim 420, plus 120 between beats that run in order. Beats listed as
"together" start at the same moment. Where a beat names several actors, they start 200 ms apart (150 ms for the
workers). No step comes near 8000 ms. Step `web` is a resting state: nothing plays into it.

### `web` -> `device`

1. `enter` `gpu-a`, `gpu-b`: the two GPUs drop in (940 ms each, last ends at 1140 ms).
2. `enter` `train`: the training Pod drops in front of them, holding the card `one` (940 ms), after beat 1 and a 120 ms gap.
3. `stamp` `crack-1`: the break mark lands on the first plaque (400 ms), after beat 2 and a 120 ms gap.
4. `shake` `plaque-1`: the plaque shakes (480 ms), together with beat 3. Total about 2800 ms.

### `device` -> `dra`

1. `enter` `tile-1`: the tile `DRA` drops in beside the cracked plaque (940 ms).
2. `show` `tile-1`'s `lessons` sticker with 19.2 and 19.3 (560 ms), after beat 1 and a 120 ms gap.
3. `pulse` `tile-1`: the tile pulses once (560 ms), after beat 2 and a 120 ms gap. Total about 2300 ms.

### `dra` -> `gang`

1. `hide` `train`, `gpu-a`, `gpu-b`: the first picture leaves (420 ms, together).
2. `enter` `node-1`, `node-2`, `node-3`: three nodes drop in (940 ms each), after beat 1 and a 120 ms gap.
3. `enter` `worker-1` to `worker-7`: seven workers drop onto the nodes, 150 ms apart (940 ms each), after beat 2 and a 120 ms gap. Their `idle` stickers show.
4. `show` `worker-8`: the eighth worker appears outside the nodes, pending, with `waiting` (560 ms), after beat 3 and a 120 ms gap.
5. `stamp` `crack-2`: the break mark lands on the second plaque (400 ms), after beat 4 and a 120 ms gap.
6. `shake` `plaque-2`: the plaque shakes (480 ms), together with beat 5. Total about 5500 ms.

### `gang` -> `gang-answer`

1. `enter` `tile-2`: the tile `queues + PodGroup` drops in beside the second plaque (940 ms).
2. `show` `tile-2`'s `lessons` sticker with 19.4 (560 ms), after beat 1 and a 120 ms gap.
3. `move` `worker-8`: it travels onto `node-2` (820 ms), after beat 2 and a 120 ms gap.
4. `ready` `worker-8`: its light turns ready (520 ms), after beat 3 and a 120 ms gap.
5. `hide` the `idle` stickers of `worker-1` to `worker-7` and the `waiting` sticker (420 ms), together with beat 4.
6. `pulse` `worker-1` to `worker-8`: the eight pulse together as one group (560 ms), after beat 4 and a 120 ms gap. Total about 4100 ms.

### `gang-answer` -> `request`

1. `hide` `worker-1` to `worker-8`, `node-1`, `node-2`, `node-3`: the training picture leaves (420 ms, together).
2. `enter` `svc`: the Service drops in (940 ms), after beat 1 and a 120 ms gap.
3. `enter` `server-1`, `server-2`, `server-3`: three model servers drop in behind it (940 ms each), after beat 2 and a 120 ms gap.
4. `show` `queue-bar-1`, `queue-bar-2`, `queue-bar-3`: the bars appear, long, empty and medium (560 ms each), after beat 3 and a 120 ms gap.
5. `show` `arrow-1`, `arrow-2`, `arrow-3`: the arrows appear one after another, each server in turn (560 ms each), after beat 4 and a 120 ms gap.
6. `stamp` `crack-3`: the break mark lands on the third plaque (400 ms), after beat 5 and a 120 ms gap.
7. `shake` `plaque-3`: the plaque shakes (480 ms), together with beat 6. Total about 6000 ms.

### `request` -> `routing`

1. `enter` `tile-3`: the tile `inference-aware routing` drops in beside the third plaque (940 ms).
2. `show` `tile-3`'s `lessons` sticker with 19.5 and 19.6 (560 ms), after beat 1 and a 120 ms gap.
3. `hide` `arrow-1`, `arrow-2`, `arrow-3`: the round-robin arrows fade (420 ms, together), after beat 2 and a 120 ms gap.
4. `show` `arrow-pick`: one arrow appears from the Service to the idle server (560 ms), after beat 3 and a 120 ms gap.
5. `pulse` `server-2`: the idle server pulses once (560 ms), after beat 4 and a 120 ms gap. Total about 4100 ms.

### `routing` -> `three-kinds`

1. `hide` `svc`, `server-1`, `server-2`, `server-3`, `queue-bar-1`, `queue-bar-2`, `queue-bar-3`, `arrow-pick`: the serving picture leaves (420 ms, together).
2. `show` `col-1`, `col-2`, `col-3`: the three column headers appear one after another (560 ms each), after beat 1 and a 120 ms gap.
3. `show` the `lessons` stickers under each column (560 ms each, 200 ms apart), after beat 2 and a 120 ms gap. Total about 2600 ms.

### `three-kinds` -> `recap`

1. `pulse` `plaque-1` and `tile-1`: the first assumption and its answer pulse together (560 ms).
2. `pulse` `plaque-2` and `tile-2`: the second pair (560 ms), after beat 1 and a 120 ms gap.
3. `pulse` `plaque-3` and `tile-3`: the third pair (560 ms), after beat 2 and a 120 ms gap. Total about 1900 ms.

## Counts and labels

Two counts on the stage:

- `broken` ("broken"): assumptions that no longer hold, limit 3. 0 at `web`, 1 at `device`, 2 at `gang`, 3 at `request`.
- `answers` ("answers"): additions made in reply, limit 3. 0 until `dra`, 1 at `dra`, 2 at `gang-answer`, 3 at `routing`.

Scene labels: `shop`, `aNumber`, `oneAtATime`, `allAlike`, `train`, `gpu16`, `gpu80`, `one`, `worker`, `idle`,
`waiting`, `modelServer`, `service`, `dra`, `queuesPodGroup`, `routing`, `training`, `inference`, `agents`, `lessons`.
The lesson numbers (19.2, 19.3, 19.4, 19.5, 19.6, 19.7, 19.8, chapter 20) are drawn as plain numerals next to the
`lessons` label; they are not in `labelKeys`, so the builder passes them as parameters if the engine needs them.

## Must not show

- A GPU drawn as a number of cores. `gpu-a` and `gpu-b` differ in size and in their `16Gi` and `80Gi` stickers.
- A worker Pod marked failed. `worker-8` is waiting: a pending light, no red light, no cross.
- A vendor logo on a GPU, a server or a tile.

## Reduced motion and small screens

Each step still shows the three plaques with their state and the tiles given so far.

- `web`: the shop and three plaques, none cracked. Broken 0, answers 0.
- `device`: the first plaque cracked, the training Pod with its card `1` and two GPUs of different size. Broken 1.
- `dra`: the first plaque cracked and the `DRA` tile beside it with 19.2 and 19.3. Broken 1, answers 1.
- `gang`: two plaques cracked, the `DRA` tile, seven idle workers on the nodes and the eighth waiting outside. With numbered markers in place of stickers, marker 1 is the idle workers and marker 2 the waiting one.
- `gang-answer`: two plaques cracked, two tiles, all eight workers on the nodes.
- `request`: three plaques cracked, two tiles, the Service with three servers, their queue bars and the round-robin arrows.
- `routing`: three plaques cracked, three tiles, and one arrow to the idle server.
- `three-kinds`: the plaques and tiles, and the three columns with their lesson numbers.
- `recap`: the same as `three-kinds`.
