# Scene brief: 4.7 DaemonSets and static Pods

## Actors

| id | What it is | Box kind | Icon | Sticker |
|---|---|---|---|---|
| `cp` | The control plane node: a wide plate | `node` | `node` | `cp` ("control plane") |
| `worker-1`, `worker-2` | The two worker nodes | `node` | `node` | `worker1`, `worker2` ("worker-1", "worker-2") |
| `worker-3` | A hypothetical fourth node, drawn as an outline to say it is only an example | `ghost` | `node` | `worker3` ("worker-3"), step 4 only |
| `ds` | The DaemonSet `node-agent`; owner links run from it to each agent Pod | `controller` | `ds` | `ds` ("DaemonSet node-agent") |
| `agent-cp`, `agent-1`, `agent-2`, `agent-3` | The agent Pods, one on each plate (`agent-3` stands on `worker-3`) | `pod` | `pod` | none; status light and ring as in 4.4 |
| `taint` | A small mark on the `cp` plate that says it repels ordinary Pods | none (a mark) | none | `taint` ("taint") |
| `file` | A file lying inside the `cp` plate | `config` | `file` (NEW) | `file` ("manifests/web.yaml") |
| `static` | The static Pod, standing directly on the `file` tile on `cp` | `pod-alt` | `pod` | `staticPod` ("static Pod web") |
| `mirror` | The ghost copy of `static`, outside every node, beside the API marker | `ghost` | `pod` | `mirror` ("mirror Pod") |
| `api` | A flat edge marker along the front of the scene that stands for the API server's side | none (a marker) | `api` (NEW) | `api` ("API") |
| `mirror-link` | A dashed link from `mirror` to `static` | link style `mirror` (NEW) | none | none |

NEW icon `api`: names the API server's side of the scene. None of the existing icons (`pod`, `rs`, `deploy`, `svc`,
`node`, `ds`, `sts`, `job`, `cronjob`, `cm`, `secret`, `pvc`, `pv`, `sc`, `ing`, `ns`) is an API; it is the icon asked
for in earlier lessons.

NEW icon `file`: a manifest file on a node's disk. `cm` would read as a ConfigMap, and a static Pod cannot use one
(step 6), so it would mislead.

NEW marker `taint`: a small badge on a node plate. No existing kind is a mark on a node: `node` is the plate itself and
`ghost` is an empty slot.

NEW link style `mirror`: a dashed line from a reflection to the real Pod. `selector` is dashed too, but it means "this
object picks those Pods by label"; the mirror is a copy of one Pod. Use a shorter dash pattern than `selector` so the
two differ by line, not colour.

## Layout

Grid tiles, x to the right, y towards the viewer. The scene spans 12 by 8 tiles, so it fits a phone.

- `ds`: at (4.5, 0.2), size 3 by 1.2, behind the middle node. Owner links run from its base to each agent Pod.
- `cp`: at (0.4, 2.6), size 3.4 by 2.6. `worker-1` at (4.3, 2.6) and `worker-2` at (8.2, 2.6), same size.
- `agent-cp`: at (2.2, 3.6), size 1 by 1, on `cp`. `agent-1` at (5.5, 3.4) and `agent-2` at (9.4, 3.4), size 1 by 1,
  centred on their plates.
- `taint`: at (3.1, 2.7), size 0.5 by 0.5, on the back right corner of `cp`.
- `worker-3`: a ghost plate at (8.2, 6), size 3.4 by 1.8, in front of `worker-2`. `agent-3` at (9.4, 6.3), size 1 by 1.
- `file`: a flat tile at (0.6, 4.2), size 1 by 0.7, inside `cp`. `static`: at (0.6, 3.0), size 1 by 1, directly above the
  file.
- `api`: a flat strip at (0.4, 7.3), size 3.4 by 0.5, along the front. `mirror`: at (1.2, 5.9), size 1 by 1, just above
  the strip and below `cp`.
- `mirror-link`: from the top of `mirror` up along x = 1.9 to y = 3.5, then left to the right face of `static`. It runs
  clear of the file (x 0.6 to 1.6) and of `agent-cp` (x from 2.2).
- Stickers: `ds`, `cp`, `worker1` and `worker2` above their blocks; `taint` to the right of its mark; `file` under the
  tile; `staticPod` above its Pod; `mirror` and `api` under their blocks; `worker3` under its plate.

## Steps

"hidden" means not drawn.

| step | node plates | `ds` and owner links | agent Pods | `taint` | `worker-3` and `agent-3` | `file` and `static` | `mirror`, `mirror-link`, `api` |
|---|---|---|---|---|---|---|---|
| `per-node` | `cp`, `worker-1`, `worker-2`, all empty | hidden | hidden | hidden | hidden | hidden | hidden |
| `lands` | as above | drawn, owner links to `agent-1` and `agent-2` | `agent-1`, `agent-2` ready; `cp` empty | drawn on `cp` | hidden | hidden | hidden |
| `tolerate` | as above | drawn, owner links to all three | `agent-cp`, `agent-1`, `agent-2` ready | drawn on `cp` | hidden | hidden | hidden |
| `follows` | as above | drawn, owner links to all three | all three ready | drawn | at rest: hidden again; during the step `worker-3` is drawn with `agent-3` ready, then both leave | hidden | hidden |
| `static` | as above | drawn | all three ready | drawn | hidden | `file` drawn inside `cp`, `static` ready on it; no link to anything | hidden |
| `mirror` | as above | drawn | all three ready | drawn | hidden | drawn | `mirror` and `api` drawn, `mirror-link` drawn |
| `remove` | as above | drawn | all three ready | drawn | hidden | hidden at the end of the step: the file and `static` leave | hidden at the end of the step (`mirror` goes out and returns first) |
| `recap` | as above | drawn | all three ready | drawn | hidden | hidden | hidden |

## Motion

Beat times use the engine's values: enter 940, show 560, hide 420, move 820, pulse 560, ready 520, terminate 560,
remove 560, stamp 400, shake 480, hop 420, dim 420, plus 120 between beats that run in order. No step comes near
8000 ms.

### `per-node` -> `lands`

1. `enter` `ds`: the DaemonSet drops in behind the nodes (940 ms).
2. `enter` `agent-1` and `agent-2`: one Pod lands on each worker, with its owner link from `ds` (940 ms), after beat 1
   and a 120 ms gap. The two Pods overlap each other: they are the controller's work at the same moment.
3. `show` `taint`: the mark appears on `cp` (560 ms), starting with beat 2. It overlaps the Pods landing, so the reader
   sees the control plane plate stay empty. Total about 2000 ms.

### `lands` -> `tolerate`

1. `enter` `agent-cp`: a Pod lands on the control plane plate, with its owner link from `ds` (940 ms). Total 940 ms.

### `tolerate` -> `follows`

1. `enter` `worker-3`: the hypothetical plate drops in (940 ms).
2. `enter` `agent-3`: a Pod lands on it at once, with its owner link (940 ms), after beat 1 and a 120 ms gap.
3. `remove` `agent-3` and `worker-3`: the plate leaves with its Pod (560 ms), after beat 2 and a 120 ms gap. The two
   removals overlap each other. Total about 2680 ms.

### `follows` -> `static`

1. `enter` `file`: the file tile drops into the `cp` plate (940 ms).
2. `enter` `static`: the Pod rises out of the file (940 ms), after beat 1 and a 120 ms gap. Total about 2000 ms.

### `static` -> `mirror`

1. `show` `mirror` and `api`: the ghost copy and the API marker fade in together (560 ms).
2. `show` `mirror-link`: the dashed line joins the ghost to the real Pod (560 ms), after beat 1 and a 120 ms gap. Total
   about 1240 ms.

### `mirror` -> `remove`

1. `hide` `mirror` and `mirror-link`: the ghost goes out, as when it is deleted from the API (420 ms). The two hides
   overlap. `static` does not move: the real Pod never stopped.
2. `show` `mirror` and `mirror-link`: the ghost comes back (560 ms), after beat 1 and a 120 ms gap.
3. `remove` `file`: the file leaves the plate (560 ms), after beat 2 and a 120 ms gap.
4. `remove` `static`: the Pod goes (560 ms), starting with beat 3. The two beats overlap.
5. `hide` `mirror`, `mirror-link` and `api`: the ghost, its line and the API marker go (420 ms), starting with beat 3.
   Beats 3, 4 and 5 all overlap. Total about 1780 ms.

### `remove` -> `recap`

No beats. The recap shows the scene as it stands at the end of `remove`; the camera only frames it again.

## Counts and labels

- Counts on the stage: `agents` ("agent Pods", at most 3) and `nodes` ("nodes", at most 3). The agent count is 0, 2, 3,
  3, 3, 3, 3, 3 over the eight steps and the node count is 3 throughout. The hypothetical `worker-3` and `agent-3`
  are not counted: the counts stay at 3.
- Scene labels (`scene.labelKeys`): `cp` "control plane", `worker1` "worker-1", `worker2` "worker-2", `worker3`
  "worker-3", `ds` "DaemonSet node-agent", `taint` "taint", `file` "manifests/web.yaml", `staticPod` "static Pod web",
  `mirror` "mirror Pod", `api` "API".

## Must not show

- A `replicas` number on the DaemonSet.
- The scheduler choosing between nodes for an agent Pod.
- The mirror Pod drawn as a real Pod on the node: it is a ghost outside every plate, beside the API marker.
- The static Pod owned by the DaemonSet: no owner link from `ds` to `static`.
- The fourth plate counted as a node: the node count stays at 3.

## Reduced motion and small screens

- `per-node`: the three plates are empty and no Pod is shown.
- `lands`: the agent Pods stand on `worker-1` and `worker-2`; the `cp` plate has the taint mark and no Pod.
- `tolerate`: all three plates carry an agent Pod.
- `follows`: all three plates carry an agent Pod; the fourth plate has already left, so the still frame shows the same
  three plates. The step text says the fourth plate is hypothetical.
- `static`, `mirror`, `remove`: the file and the static Pod on the `cp` plate are visible in `static` and `mirror`; the
  ghost and its dashed line join them in `mirror`; at the end of `remove` the file, the Pod and the ghost are all gone.
  With numbered markers in place of stickers, the markers name `cp`, `file`, `static Pod web`, `mirror Pod` and `API`.
- `recap`: the three plates each carry an agent Pod; the file, the static Pod and the ghost are gone.
