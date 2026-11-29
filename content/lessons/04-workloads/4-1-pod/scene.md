# Scene brief: 4.1 The Pod

## Actors

| id | What it is | Box kind | Icon | Sticker |
|---|---|---|---|---|
| `pod` | The Pod `web`, drawn as a large open box (about 4 by 3 tiles) that holds blocks, not the small POD_SIZE cube | `pod` | `pod`, at a corner of its top face | List sticker, title `pod` ("Pod web"), sub lines: phase (`phasePending` or `phaseRunning`), address (`ip`), conditions (`conditions`, `cond1` to `cond5`) |
| `c-nginx` | The container `nginx`, a cube inside the Pod | `container` | none | `cNginx` ("nginx") |
| `c-writer` | The container `writer`, a cube inside the Pod | `container` | none | `cWriter` ("writer") |
| `vol` | The `emptyDir` volume `pages`, a low slab inside the Pod | `storage` | `vol` (NEW) | `vol` ("emptyDir pages") |
| `mount-nginx` | Mount link from `vol` to `c-nginx` | `mount` link (solid) | none | none |
| `mount-writer` | Mount link from `vol` to `c-writer` | `mount` link (solid) | none | none |
| `node` | The node plate the Pod stands on | `node` | `node` | `node` ("Node worker-1"); a band along its front edge, label key `nodeBand` ("kubelet") |
| `status` | The Pod's status light and ring (`pending`, `starting`, `ready`, `terminating`), drawn by `podStatus` on the front face of `pod` | none (a marker, not a block) | none | none |

Needs a builder option: a Pod large enough to hold containers. The vocabulary reserves "a cube of the `container` kind
inside its Pod", but the Pod builder only draws the small POD_SIZE cube, which has no room for a cube, a volume and
links. `pod` needs a size option (4 by 3 tiles here) and an open top so the blocks inside can be seen; it keeps the
`pod` kind, its icon and its `podStatus` light and ring.

NEW icon `vol`: a volume icon, from the upstream community icon set. The existing storage icons do not fit: `pv` is a
PersistentVolume, `pvc` a PersistentVolumeClaim and `sc` a StorageClass, all objects that outlive a Pod, and the
`emptyDir` here is a volume declared inside the Pod itself.

No new box kind is needed: `pod`, `container`, `storage` and `node` all exist.

## Layout

Grid tiles, x to the right, y towards the viewer. The whole scene spans 12 by 8 tiles, so it fits a phone.

- `node`: at (5, 1), size 7 by 5, low plate. Its `nodeBand` runs along the front edge. Its icon sits at its top left
  corner. It is hidden until step `pending`.
- `pod`: size 4 by 3.
  - Resting place before step `running` (steps `one-container` and `pending`): at (0.5, 2), to the left of the node,
    off the plate.
  - Resting place from step `running` on: at (6.5, 2.5), on the plate. The move is +6 tiles in x and +0.5 in y.
- Inside the Pod, positions are relative to the Pod's corner, so they travel with it:
  - `c-nginx`: at (0.4, 0.4), size 1.2 by 1.2.
  - `c-writer`: at (2.4, 0.4), size 1.2 by 1.2.
  - `vol`: at (0.9, 1.9), size 2.2 by 0.8, a low slab in front of the two cubes.
  - `mount-nginx`: a solid link from the top of `vol` to the base of `c-nginx`.
  - `mount-writer`: a solid link from the top of `vol` to the base of `c-writer`.
- `pod` icon: at the back right corner of its top face. The `status` light and ring lie on the front face.
- `pod` sticker: leader to the Pod's top, label to the upper left. `node` sticker: label below the plate. Container and
  volume stickers: short leaders to each block.
- Links: only the two `mount` links. No owner or selector links.

## Steps

State of each actor at each step. "hidden" means not drawn.

| step | `node` | `pod` and `status` | `pod` sticker | `c-nginx` | `vol` | `mount-nginx` | `c-writer` | `mount-writer` | counts |
|---|---|---|---|---|---|---|---|---|---|
| `one-container` | hidden | drawn at its first place, open, no status light or ring | title only (`pod`) | inside, drawn | hidden | hidden | hidden | hidden | containers 0, restarts 0 |
| `pending` | drawn, empty, with `nodeBand` and its sticker | still beside the node, `pending` (hollow light, dashed ring) | `pod`, `phasePending` | inside | hidden | hidden | hidden | hidden | containers 0, restarts 0 |
| `running` | drawn | on the node plate, `ready` (green light, solid ring) | `pod`, `phaseRunning`, `ip` | inside | hidden | hidden | hidden | hidden | containers 1, restarts 0 |
| `conditions` | drawn | on the node, `ready` | `pod`, `phaseRunning`, `ip`, `conditions`, `cond1` to `cond5`, all True | inside | hidden | hidden | hidden | hidden | containers 1, restarts 0 |
| `volume` | drawn | on the node, `ready` | as `conditions` | inside | drawn inside the Pod | drawn | hidden | hidden | containers 1, restarts 0 |
| `second-container` | drawn | on the node, `ready` | as `conditions`, one address | inside | drawn | drawn | inside, drawn | drawn | containers 2, restarts 0 |
| `restart` | drawn | on the node, `ready`, unchanged | as `conditions` | inside, back at rest after the restart | drawn, unchanged | drawn | inside, unchanged | drawn | containers 2, restarts 1 |
| `gone` | drawn, empty | hidden, with `c-nginx`, `c-writer`, `vol` and both mount links | hidden | hidden | hidden | hidden | hidden | hidden | containers 0, restarts 1 |
| `recap` | drawn, empty | hidden | hidden | hidden | hidden | hidden | hidden | hidden | containers 0, restarts 1 |

## Motion

Beat times use the engine's values: enter 940, show 560, hide 420, move 820, pulse 560, ready 520, terminate 560,
remove 560, stamp 400, shake 480, hop 420, dim 420, plus 120 between beats that run in order. No step comes near
8000 ms.

### `one-container` -> `pending`

1. `show` `node`: the empty node plate, with its sticker and `nodeBand`, fades in beside the Pod (560 ms).
2. `show` `status`: the pending marker (hollow light, dashed ring) appears on the Pod, with the `phasePending` line on
   its sticker (560 ms). Beats 1 and 2 overlap and start together. Total about 560 ms.

### `pending` -> `running`

1. `move` `pod`: the Pod, with everything inside it, travels onto the node plate along an arc (820 ms). Its light
   changes from pending to starting (amber) as it lands.
2. `ready` `status`: the light turns green and pops (520 ms), after beat 1 and a 120 ms gap. The sticker changes to
   `phaseRunning` and gains `ip`. The container cube is already inside, so nothing enters. Total about 1460 ms.

### `running` -> `conditions`

1. `pulse` `pod`: the Pod pulses once (560 ms) while its sticker's conditions list fills in line by line.
2. `show` `pod`: the `conditions` heading and `cond1` to `cond5` appear on the sticker (560 ms). Beats 1 and 2
   overlap and start together. Total about 560 ms.

### `conditions` -> `volume`

1. `enter` `vol`: the volume slab drops into the Pod, in front of `c-nginx` (940 ms).
2. `show` `mount-nginx`: the solid mount link from the volume to `c-nginx` fades in (560 ms), after beat 1 and a
   120 ms gap. Total about 1620 ms.

### `volume` -> `second-container`

1. `enter` `c-writer`: the `writer` cube drops into the Pod, beside `c-nginx` (940 ms).
2. `show` `mount-writer`: the second mount link, from the volume to `c-writer`, fades in (560 ms), after beat 1 and a
   120 ms gap. The Pod's sticker does not change: it still shows one address. Total about 1620 ms.

### `second-container` -> `restart`

1. `shake` `c-nginx`: the `nginx` cube shakes (480 ms), the process stopping.
2. `dim` `c-nginx`: the cube dims to 0.4 (420 ms), after beat 1 and a 120 ms gap.
3. `undim` `c-nginx`: the cube returns to full opacity (420 ms), after beat 2 and a 120 ms gap.
4. `ready` `c-nginx`: the cube pops back into place (520 ms). Beats 3 and 4 overlap and start together. The restarts
   count changes from 0 to 1 and is tinted in place. `c-writer`, `vol`, both links and the Pod do not move or change.
   Total about 1660 ms.

### `restart` -> `gone`

1. `terminate` `pod`: the whole Pod, with its containers, volume and links, fades and is struck through, in the
   `terminating` state (560 ms).
2. `remove` `pod`: the Pod and everything inside it lift and fade out together (560 ms), after beat 1 and a 120 ms
   gap. The node plate stays and stays empty. Total about 1240 ms.

### `gone` -> `recap`

1. `pulse` `node`: the empty node plate pulses once (560 ms). Nothing else moves. Total about 560 ms.

## Counts and labels

Counts on the stage (two, three at most):

- `containers`, "Containers running", limit 2.
- `restarts`, "Container restarts", no limit.

Scene label keys (texts in `en.yaml`, kept short): `pod`, `phasePending`, `phaseRunning`, `ip`, `conditions`,
`cond1` to `cond5` (one per condition line on the sticker: PodScheduled, PodReadyToStartContainers, ContainersReady,
Initialized, Ready, each "True"), `cNginx`, `cWriter`, `vol`, `node`, `nodeBand`.

## Must not show

- A Deployment, ReplicaSet or Service.
- The Pod moving between nodes: it moves once, from beside the node onto it, and never again.
- A second node.
- The Pod being recreated after deletion.
- A container runtime name on the node band: it says only "kubelet".
- Real-looking addresses presented as real: `10.1.0.7` is made up, and the lesson text says so.

## Reduced motion and small screens

Each step's still state has to answer five questions without any animation: where the Pod is (beside or on the
node), its status marker, how many container cubes are inside it, whether the volume is there, and whether the mount
links are there. The counts line carries containers and restarts.

- `one-container`: Pod open, no node, one cube, no volume, no links; containers 0.
- `pending`: Pod beside the empty node, pending marker, one cube, no volume; containers 0.
- `running`: Pod on the node, green light, one cube, `phaseRunning` and `ip` on the sticker; containers 1.
- `conditions`: as `running`, with the five True conditions listed on the sticker.
- `volume`: as `conditions`, with the volume inside the Pod and one mount link to `nginx`.
- `second-container`: two cubes, two mount links, one address on the sticker; containers 2.
- `restart`: the same picture as `second-container`; only the restarts count differs (1), so the count line and the
  step text carry the change.
- `gone`: node plate empty, no Pod; containers 0, restarts 1.
- `recap`: the same as `gone`.

Where numbered markers replace stickers, the caption list repeats each sticker: the Pod's phase, address and
conditions, the container names, the volume name and the node name.
