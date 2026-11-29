# Scene brief: 1.6 cgroup v2 and the end of v1

## Actors

| id | What it is | Box kind | Icon | Sticker |
|---|---|---|---|---|
| `api` | The cluster's API server, top centre | `control-plane` (NEW) | none given | `api` ("API server") |
| `node-new` | Node A, the node on cgroup v2 | `node` | `node` | `nodeA` ("Node A") |
| `node-old` | Node B, the node on cgroup v1 | `node` | `node` | `nodeB` ("Node B"); later also `not-joined` |
| `kubelet-new`, `kubelet-old` | A band on the front edge of each node plate | band of the node | none | `kubelet` ("kubelet") |
| `runtime-new` | The container runtime, a small block on `node-new` | `controller` | none | `runtime` ("runtime") |
| `tag-kubelet`, `tag-runtime` | Driver tags, on `kubelet-new` and on `runtime-new` | tag | none | `driver` ("systemd") |
| `link-driver` | A solid link between the two driver tags | `mount` link (solid) | none | none |
| `pod` | The Pod on `node-new` | `pod` | `pod` | `pod` ("Pod") |
| `pod-old` | A copy of the Pod on `node-old`, drawn dimmed | `pod` | `pod` | none |
| `tree-v2` | The one small cgroup tree under `pod`: a root and a leaf for the Pod with a limit mark | `tree` (NEW) | none | `tRoot` ("/sys/fs/cgroup"), `tPod` ("this Pod"), `limit` ("limit") |
| `tree-cpu`, `tree-mem`, `tree-pids`, `tree-io`, `tree-more` | Five separate small trees under `node-old`, each with the Pod leaf | `tree` (NEW) | none | `vCpu` ("cpu"), `vMem` ("memory"), `vPids` ("pids"), `vIo` ("blkio"), `vMore` ("more") |
| `out-new` | The command output on `node-new` | label | none | `outV2` ("cgroup2fs") |
| `out-old-v1` | The command output on `node-old` | label | none | `outV1` ("tmpfs") |
| `out-old-v2` | The command output on `node-old` after the fix | label | none | `outV2` ("cgroup2fs") |
| `not-joined` | The "not joined" mark on `node-old` | sticker | none | `notJoined` ("not joined") |
| `join-new`, `join-old` | Lines from each node to `api`; `join-new` is solid, `join-old` is dashed and then cut | `owner` link, as the blueprint says (see the note below) | none | none |

NEW kind `control-plane`: the API server needs a kind of its own. `node` reads as a machine that runs Pods, and
`controller` means something that keeps Pods running to a spec. Lessons 0.5 and 12.3 ask for the same kind.

NEW element `tree`: a root with branches and leaves. Nothing in the vocabulary draws a hierarchy, and a box with an
icon cannot show "one tree" against "five trees".

Link styles: `owner` is dotted in the vocabulary, but this scene needs a solid line, a dashed line and a cut line for
`join-new` and `join-old`. The blueprint says `owner` and also solid and dashed, which cannot all hold. The builder
decides which existing styles to use (`mount` is solid, `selector` is dashed) or whether to add one.

## Layout

Grid tiles, x to the right, y towards the viewer. The whole scene spans 12 by 8 tiles, so it fits a phone. Positions
are absolute.

- `api`: at (4, 0), size 4 by 1.2, back centre. Hidden until step `end-of-v1`.
- `node-new` (Node A): at (0, 2.6), size 5.6 by 5.4, a flat plate, front left.
  - `kubelet-new`: at (0, 7.4), size 5.6 by 0.6, the band on the front edge.
  - `pod`: at (0.6, 3.2), size 1.2 by 1.2.
  - `tree-v2`: at (0.6, 4.8), size 3.2 by 2.4, below the Pod: the root at the back, the Pod leaf at the front with the limit mark.
  - `runtime-new`: at (4, 5.2), size 1.4 by 1. Hidden until step `driver`.
  - `tag-kubelet` on `kubelet-new` at (4.2, 7.4); `tag-runtime` on `runtime-new`; `link-driver` runs from the front of
    `runtime-new` (4.7, 6.2) to the back of `kubelet-new` (4.7, 7.4).
  - `out-new`: a label at (3.6, 3.2), size 1.8 by 0.8. Hidden until step `check`.
- `node-old` (Node B): at (6.4, 2.6), size 5.6 by 5.4, a flat plate, front right. Hidden until step `two-versions`.
  - `kubelet-old`: at (6.4, 7.4), size 5.6 by 0.6.
  - `pod-old`: at (7, 3.2), size 1.2 by 1.2, dimmed.
  - Five trees at y 4.8, each 0.9 wide and 2.4 deep, at x 6.6 (`tree-cpu`), 7.6 (`tree-mem`), 8.6 (`tree-pids`), 9.6
    (`tree-io`) and 10.6 (`tree-more`). Each ends in a Pod leaf at the front.
  - `out-old-v1` and `out-old-v2`: a label at (9.8, 3.2), size 1.8 by 0.8.
  - `not-joined`: a sticker on the plate's front edge, with a short leader.
- `join-new`: from the back edge of `node-new` (2.8, 2.6) to the front of `api` (4.6, 1.2).
- `join-old`: from the back edge of `node-old` (9.2, 2.6) to the front of `api` (7.4, 1.2). The two lines do not
  cross.
- Stickers: `api` above its block; the node stickers at the plates' back corners; the five tree stickers with short
  leaders, alternating above and below so they do not touch. `kubelet`, `runtime` and `driver` sit on their own
  blocks.
- When the four extra trees merge (step `fix`), `tree-mem`, `tree-pids`, `tree-io` and `tree-more` move towards the
  place of `tree-cpu` (by -1, -2, -3 and -4 tiles in x) and are removed. `tree-cpu` stays as the one tree and hides
  its `vCpu` sticker, because "cpu" would mislead on a unified tree.

## Steps

"hidden" means not drawn. "cut" means the line is not drawn: the node has no line to `api`. The five trees are the
state of `tree-cpu`, `tree-mem`, `tree-pids`, `tree-io` and `tree-more`.

| step | `node-new`, `kubelet-new`, `pod`, `tree-v2` | `runtime-new`, tags, `link-driver` | `out-new` | `node-old`, `kubelet-old`, `pod-old` | old trees | `out-old-v1`, `out-old-v2` | `api` | `join-new` | `join-old` | `not-joined` | counts |
|---|---|---|---|---|---|---|---|---|---|---|---|
| `why` | drawn, one tree with the limit mark | hidden | hidden | hidden | hidden | hidden | hidden | hidden | hidden | hidden | hierarchies 1, nodes joined 1 |
| `two-versions` | drawn | hidden | hidden | drawn, `pod-old` dimmed, `kubelet-old` normal | five trees drawn | hidden | hidden | hidden | hidden | hidden | hierarchies 5 (Node B), nodes joined 1 |
| `check` | drawn | hidden | `outV2` | drawn | five trees | `outV1` on `out-old-v1` | hidden | hidden | hidden | hidden | hierarchies 1, nodes joined 1 |
| `driver` | drawn | drawn, both tags `driver`, link solid | `outV2` | drawn | five trees | `outV1` | hidden | hidden | hidden | hidden | hierarchies 1, nodes joined 1 |
| `end-of-v1` | drawn | drawn | `outV2` | drawn, `kubelet-old` dimmed | five trees | `outV1` | drawn | solid | cut | `notJoined` | hierarchies 1, nodes joined 1 |
| `fix` | drawn | drawn | `outV2` | drawn, `kubelet-old` lit | one tree (`tree-cpu`) | `outV2` on `out-old-v2`; `out-old-v1` hidden | drawn | solid | solid | hidden | hierarchies 1, nodes joined 2 |
| `recap` | drawn | drawn | `outV2` | drawn | one tree | `outV2` | drawn | solid | solid | hidden | hierarchies 1, nodes joined 2 |

The counts line reads the node being looked at: at `two-versions` that is Node B, at the other steps the value is 1.

## Motion

Beat times use the engine's values: enter 940, show 560, hide 420, move 820, pulse 560, ready 520, terminate 560,
remove 560, stamp 400, shake 480, hop 420, dim 420, plus 120 between beats that run in order. No step comes near 8000
ms.

### Opening of `why`

This is how step `why` plays when it is first reached, since no step comes before it.

1. `enter` `node-new`: Node A drops in with its kubelet band, its sticker and its Pod (940 ms).
2. `show` `tree-v2`: the tree under the Pod fades in, with the limit mark (560 ms), after beat 1 and a 120 ms gap.
   Total about 1620 ms.

### `why` -> `two-versions`

1. `enter` `node-old`: Node B drops in on the right with its kubelet band and sticker (940 ms).
2. `show` `pod-old`: the dimmed Pod copy fades in on Node B (560 ms), after beat 1 and a 120 ms gap. It rests at the
   dimmed opacity (0.4).
3. `enter` `tree-cpu`: the first separate tree drops in (940 ms). Beats 2 and 3 overlap and start together.
4. `enter` `tree-mem`: the second tree (940 ms), after beat 3 and a 120 ms gap.
5. `enter` `tree-pids`: the third (940 ms), after beat 4 and a 120 ms gap.
6. `enter` `tree-io`: the fourth (940 ms), after beat 5 and a 120 ms gap.
7. `enter` `tree-more`: the fifth (940 ms), after beat 6 and a 120 ms gap. Total about 6240 ms.

### `two-versions` -> `check`

1. `stamp` `out-new`: `cgroup2fs` lands on Node A (400 ms).
2. `stamp` `out-old-v1`: `tmpfs` lands on Node B (400 ms). Beats 1 and 2 overlap and start together. Total about
   400 ms.

### `check` -> `driver`

1. `show` `runtime-new`: the runtime block fades in on Node A (560 ms).
2. `stamp` `tag-kubelet`: the `systemd` tag lands on the kubelet band (400 ms), after beat 1 and a 120 ms gap.
3. `stamp` `tag-runtime`: the `systemd` tag lands on the runtime block (400 ms). Beats 2 and 3 overlap and start
   together.
4. `show` `link-driver`: the solid link between the tags fades in (560 ms), after beat 3 and a 120 ms gap. Total about
   1760 ms.

### `driver` -> `end-of-v1`

1. `enter` `api`: the API server drops in at the top (940 ms).
2. `show` `join-new`: the solid line from Node A to the API server fades in (560 ms), after beat 1 and a 120 ms gap.
3. `show` `join-old`: the dashed line from Node B fades in (560 ms). Beats 2 and 3 overlap and start together.
4. `shake` `kubelet-old`: Node B's kubelet band shakes (480 ms), after beat 2 and a 120 ms gap.
5. `dim` `kubelet-old`: the band fades to 0.4 (420 ms). Beats 4 and 5 overlap and start together.
6. `hide` `join-old`: the dashed line is cut, that is, fades out (420 ms), after beat 4 and a 120 ms gap.
7. `stamp` `not-joined`: the sticker `not joined` lands on Node B (400 ms), after beat 6 and a 120 ms gap. Total about
   3280 ms.

### `end-of-v1` -> `fix`

1. `move` `tree-mem`: the second tree travels to the place of `tree-cpu` (820 ms).
2. `move` `tree-pids`: the third tree travels there (820 ms).
3. `move` `tree-io`: the fourth tree travels there (820 ms).
4. `move` `tree-more`: the fifth tree travels there (820 ms). Beats 1 to 4 overlap and start together.
5. `remove` `tree-mem`, `tree-pids`, `tree-io`, `tree-more`: the four trees are absorbed into one (560 ms), after beat
   4 and a 120 ms gap. `tree-cpu` stays and hides its `vCpu` sticker.
6. `hide` `out-old-v1`: `tmpfs` fades out (420 ms), after beat 5 and a 120 ms gap.
7. `stamp` `out-old-v2`: `cgroup2fs` lands on Node B (400 ms). Beats 6 and 7 overlap and start together.
8. `undim` `kubelet-old`: the kubelet band lights up (420 ms), after beat 6 and a 120 ms gap.
9. `show` `join-old`: the line to the API server fades in, solid (560 ms), after beat 8 and a 120 ms gap.
10. `hide` `not-joined`: the `not joined` sticker fades out (420 ms). Beats 9 and 10 overlap and start together. Total
    about 3260 ms.

### `fix` -> `recap`

1. `pulse` `tree-v2`: the tree on Node A pulses (560 ms).
2. `pulse` `join-new`: Node A's line pulses (560 ms), after beat 1 and a 120 ms gap.
3. `pulse` `join-old`: Node B's line pulses (560 ms). Beats 2 and 3 overlap and start together. Total about 1240 ms.

## Counts and labels

Counts on the stage (two):

- `trees`, "cgroup hierarchies on the node being looked at", short "hierarchies", no limit. Node B draws five; a real
  number varies, so the scene presents it as "several", never as exact.
- `ready`, "Nodes that joined the cluster", short "nodes joined", limit 2.

Scene label keys (texts in `en.yaml`): `api`, `nodeA`, `nodeB`, `outV2`, `outV1`, `notJoined`, `kubelet`, `runtime`,
`driver`, `pod`, `tRoot`, `tPod`, `limit`, `vCpu`, `vMem`, `vPids`, `vIo`, `vMore`.

## Must not show

- The cluster refusing the node: the node's own kubelet exits, and nothing in the control plane rejects it.
- A version number in the diagram that the fact sheet did not give.
- Docker.
- The count of v1 hierarchies presented as exact.

## Reduced motion and small screens

Each still picture has to read from how many trees sit under each node, the output label on each node, and whether
each node's line to the API server is solid, dashed or cut. The counts line carries hierarchies and nodes joined.

- `why`: Node A only, one tree with the limit mark; hierarchies 1, nodes joined 1.
- `two-versions`: Node A with one tree and Node B with five separate trees and a dimmed Pod; hierarchies 5, nodes
  joined 1.
- `check`: as `two-versions`, with `cgroup2fs` on Node A and `tmpfs` on Node B; hierarchies 1, nodes joined 1.
- `driver`: as `check`, with the runtime block and the `systemd` tags linked on Node A.
- `end-of-v1`: the API server is there; Node A has a solid line, Node B has no line, a dimmed kubelet and the
  `not joined` sticker; nodes joined 1.
- `fix`: Node B has one tree, `cgroup2fs`, a lit kubelet and a solid line, and no `not joined` sticker; nodes joined
  2.
- `recap`: the same picture as `fix`.

Where numbered markers replace stickers, the caption list repeats each sticker: the API server, both nodes, the
kubelet, the runtime, the `systemd` tags, the Pod, the tree's root, branch, leaf and limit, and the five tree names.
