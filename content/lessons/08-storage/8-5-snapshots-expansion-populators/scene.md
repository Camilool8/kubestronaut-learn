# Scene brief: 8.5 Snapshots, expansion and populators

## Actors

| id | What it is | Box kind | Icon | Sticker |
|---|---|---|---|---|
| `vol` | The claim's volume, drawn as a cylinder with a fill level. Half full at every step. 2Gi until step `expand`, then taller (4Gi). Stays at the centre of the stage | `storage` (as a cylinder, see below) | `pvc` | `data` ("PVC data"); size tag `size2`, then `size4` |
| `slice` | A thin frozen disc that lifts off `vol` and rests beside it. From step `snapshot` | `ghost` drawn as a thin solid disc (see below) | none | `snapshot` ("VolumeSnapshot data-monday") |
| `vol-2` | A second cylinder, same size as `vol` at 2Gi, grown from `slice`, half full. From step `restore` | `storage` (cylinder) | `pvc` | `restored` ("PVC data-restored") |
| `lamp-snapshot`, `lamp-restore`, `lamp-expand` | Three small "driver supports this?" lamps in a row. Dark at step `three-wishes`; each turns on at its own step | `lamp` (NEW) | none | `lampSnapshot` ("snapshot"), `lampRestore` ("restore"), `lampExpand` ("expand") |
| `driver` | The CSI driver of lesson 8.4, drawn as in that lesson if it was drawn there | `controller` | none | `driver` ("CSI driver") |
| `snapctl` | The snapshot controller, a smaller controller beside `driver`. From step `not-core` | `controller` (small) | none | `snapshotController` ("snapshot controller") |
| `crd` | A sheet of custom resource definitions beside `driver`. From step `not-core` | `config` | none | `crd` ("snapshot CRDs") |
| `ghost-cluster` | A dimmed frame beside the driver: a cluster that has neither `snapctl` nor `crd`. From step `not-core` | `boundary` (NEW) | none | none |
| `request` | A small ticket inside `ghost-cluster`. It bounces back at step `not-core` | `config` | none | `noSuchKind` ("no such kind") |
| `src-snapshot`, `src-claim`, `src-any` | Three small source tiles. Only at step `populators` | `config` | none | `srcSnapshot` ("snapshot"), `srcClaim` ("claim"), `srcAny` ("any custom resource") |
| `vol-3` | An empty cylinder outline, the volume the tiles would fill. Only at step `populators` | `ghost` (cylinder outline) | none | none |
| `fill-links` | Three links, one from each source tile to `vol-3` | link style `selector` | none | none |

New kinds and icons:

- NEW `lamp`: already asked for in earlier lessons. A small round indicator that is dark or lit. No box kind says "this feature is on".
- NEW `boundary`: already asked for in earlier lessons. A dimmed frame is the only way to draw "another cluster".
- NEW cylinder form for the `storage` kind, with a fill level. The kind and the `pvc` icon stay; but every existing block is a prism with a flat top, and none can show how full a volume is or grow taller without changing its footprint. The fill level is a lower band of the cylinder in a stronger teal, with a line style that does not rely on hue (a dashed level line).
- NEW thin-disc form for `slice`. The `ghost` kind is an outline only, and a snapshot must read as a real frozen thing, not an empty slot. It is drawn as a thin solid disc in the `ghost` colours with a dashed edge, so it stays apart from the live cylinders. If the builder prefers, a new kind is not needed: only the solid fill is new.
- No new icon: `pvc` is used on both cylinders.

## Layout

Grid tiles, x to the right, y towards the viewer. The scene spans about 12 by 8 tiles. Positions are a starting point.

- `driver` at (0.6, 0.6), size 2.4 by 1.4. `snapctl` at (0.6, 2.4), size 1.6 by 1.0. `crd` at (2.4, 2.4), size 1.2 by 0.9.
- `ghost-cluster` at (0.4, 4.2), size 3.6 by 3.0, dimmed. `request` at (1.2, 5.0), size 1.0 by 0.7, inside it.
- `lamp-snapshot`, `lamp-restore`, `lamp-expand` at (4.3, 0.6), (5.4, 0.6), (6.5, 0.6), each 0.8 by 0.8.
- `vol` at (4.5, 2.5), size 2.0 by 2.0. At 4Gi it is drawn 1.0 tile taller on screen and keeps its footprint.
- `slice` at (7.2, 2.6), size 1.6 by 1.6, thin.
- `vol-2` at (7.2, 4.6), size 1.8 by 1.8, below `slice` so it reads as grown from it.
- `src-snapshot`, `src-claim`, `src-any` in a column at (9.8, 0.6), (9.8, 1.8), (9.8, 3.0), each 1.6 by 0.9.
- `vol-3` at (9.8, 4.8), size 1.8 by 1.8. `fill-links` run from each tile straight down to `vol-3`, along x 10.6.

## Steps

"Hidden" means not drawn. "Dark" and "on" describe a lamp.

| step | `vol` | `slice` | `vol-2` | lamps (snapshot, restore, expand) | `driver`, `snapctl`, `crd` | `ghost-cluster`, `request` | tiles, `vol-3`, links | counts |
|---|---|---|---|---|---|---|---|---|
| `three-wishes` | 2Gi, half full | hidden | hidden | dark, dark, dark | `driver` only | hidden | hidden | volumes 1, Gi 2 |
| `not-core` | as before | hidden | hidden | dark, dark, dark | `driver` with `snapctl` and `crd` beside it | drawn, dimmed; `request` bounced back and resting | hidden | 1, 2 |
| `snapshot` | as before | drawn beside `vol` | hidden | on, dark, dark | as before | as before | hidden | 1, 2 |
| `restore` | as before | as before | drawn, half full | on, on, dark | as before | as before | hidden | 2, 2 |
| `expand` | taller, tag 4Gi, fill level unchanged | as before | as before, still 2Gi | on, on, on | as before | as before | hidden | 2, 4 |
| `populators` | as before | as before | as before | on, on, on | as before | as before | three tiles, `vol-3` empty outline, three links | 2, 4 |
| `recap` | as before | as before | as before | on, on, on | as before | as before | hidden | 2, 4 |

## Motion

Beat times use the engine's values: enter 940, show 560, hide 420, move 820, pulse 560, ready 520, terminate 560, remove 560, stamp 400, shake 480, hop 420, dim 420, plus 120 between beats that run in order. No step comes near 8000 ms. Beats that overlap are named; the rest run in order.

### `three-wishes` -> `not-core`

1. `enter` `snapctl`: the snapshot controller drops in beside the driver (940 ms).
2. `enter` `crd`: the CRD sheet drops in (940 ms). It starts 300 ms after beat 1 starts, so the two overlap.
3. `show` `ghost-cluster`: the dimmed cluster appears (560 ms), after beat 2 ends and a 120 ms gap. `show` `request` runs with it (560 ms).
4. `shake` `request`: the request bounces against the ghost cluster and does not go in (480 ms), after beat 3 and a 120 ms gap. Total about 2520 ms.

### `not-core` -> `snapshot`

1. `enter` `slice`: the thin slice drops in at the cylinder's top, as if lifted off `vol`, and comes to rest beside it (940 ms).
2. `show` `lamp-snapshot`: the snapshot lamp turns on (560 ms), after beat 1 and a 120 ms gap. Total about 1620 ms.

### `snapshot` -> `restore`

1. `enter` `vol-2`: the second cylinder grows out of the slice, already half full (940 ms).
2. `show` `lamp-restore`: the restore lamp turns on (560 ms), after beat 1 and a 120 ms gap. Total about 1620 ms.

### `restore` -> `expand`

1. `pulse` `vol`: the original cylinder pulses and is redrawn taller, 2Gi to 4Gi, with its fill level unchanged (560 ms). The height change is the resting geometry of `vol` at this step; the engine has no stretch action.
2. `show` `lamp-expand`: the expand lamp turns on (560 ms), after beat 1 and a 120 ms gap. Total about 1240 ms.

### `expand` -> `populators`

1. `show` `src-snapshot`, `src-claim`, `src-any`: the three source tiles appear (560 ms, together).
2. `show` `vol-3`: the empty cylinder outline appears (560 ms), after beat 1 and a 120 ms gap.
3. `show` `fill-links`: the three links appear, each from a tile to the outline (560 ms), after beat 2 and a 120 ms gap. Total about 2040 ms.

### `populators` -> `recap`

1. `hide` `src-snapshot`, `src-claim`, `src-any`, `vol-3`, `fill-links`: the tiles, outline and links leave (420 ms, together).
2. `pulse` `vol`: the original pulses (560 ms), after beat 1 and a 120 ms gap. `pulse` `vol-2` runs with it. Total about 1100 ms.

## Counts and labels

Counts on the stage: `copies` ("Volumes holding the data", short "volumes"), limit 3; it reads 1 at `three-wishes`, `not-core` and `snapshot` (the slice is a snapshot, not a volume), 2 from `restore`. `size` ("Size of the original, in Gi", short "Gi"), limit 4; it reads 2 until `expand`, 4 from then on. Stage title: "The claim data".

Scene labels: `data` "PVC data", `snapshot` "VolumeSnapshot data-monday", `restored` "PVC data-restored", `lampSnapshot` "snapshot", `lampRestore` "restore", `lampExpand` "expand", `driver` "CSI driver", `snapshotController` "snapshot controller", `crd` "snapshot CRDs", `noSuchKind` "no such kind", `size2` "2Gi", `size4` "4Gi", `srcSnapshot` "snapshot", `srcClaim` "claim", `srcAny` "any custom resource".

## Must not show

- The original volume rolled back in place.
- A volume shrinking.
- The snapshot stored outside the storage system.
- Real class names presented as universal: the class names in the manifest are examples.

## Reduced motion and small screens

- With reduced motion each step shows its final state at once. Each still shows how many cylinders exist, the original's size and which lamps are on: `three-wishes` one cylinder, 2Gi, no lamp on; `not-core` the same, plus the controller, the CRD sheet and the bounced request; `snapshot` one cylinder, 2Gi, the slice beside it, snapshot lamp on; `restore` two cylinders, original 2Gi, snapshot and restore lamps on; `expand` two cylinders, original 4Gi, all three lamps on; `populators` the same plus the three tiles pointing at an empty outline (still two cylinders that hold data); `recap` two cylinders, original 4Gi, all lamps on.
- With numbered markers in place of stickers, markers go on `vol`, `slice`, `vol-2`, the three lamps, `driver`, `snapctl`, `crd`, the three tiles. The caption list says at each step how many cylinders hold the data, the original's size and which lamps are on, so nothing depends on sticker text.
