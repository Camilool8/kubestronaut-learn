# Scene brief: 8.1 Volumes

One container stays on stage for the whole lesson, drawn open so its small file tree is visible. Three drawers are
pushed into it one after another, each a different kind of volume. Every drawer carries three small lamps that answer
the same questions: who filled it, can the container write to it, and what happens to it when the Pod is deleted. The
first two answers differ from drawer to drawer. The third is the same on all three: deleted. The counts on the stage
are the volumes mounted (at most 3) and the volumes that outlive the Pod (always 0).

## Actors

| id | What it is | Box kind | Icon | Sticker |
|---|---|---|---|---|
| `node` | The node, a wide low plate the Pod stands on | `node` | `node` | `node` ("Node") |
| `pod` | The Pod, an open block with room for the container and its lamps | `pod` | `pod` | `pod` ("Pod app") |
| `c-app` | The container, drawn open at the front so the drawers can be pushed into it | `container` | none | `app` ("container app") |
| `tree` | A small file tree on the back wall of `c-app`: three folder marks. In `layer` a dashed empty slot sits in one folder where a written file was | small marks on `c-app` (NEW) | none | none |
| `drawer-1` | The first drawer, an `emptyDir`, empty | `storage` | `vol` (NEW) | `scratch` ("emptyDir scratch") |
| `drawer-2` | The second drawer, a `configMap` volume, a few small file marks on its top face | `storage` | `vol` (NEW) | `settings` ("configMap settings") |
| `drawer-3` | The third drawer, an image volume, full: file marks across its whole top face | `storage` | `vol` (NEW) | `assets` ("image assets") |
| `lamps-1`, `lamps-2`, `lamps-3` | Three lamps in a row beside each drawer: filled by, container can write, after the Pod is deleted. Each lamp has a sticker with the question and its answer. `lamps-1`: `lampFilledBy` with `byContainers`, `lampWritable` with `yes`, `lampAfter` with `deleted`. `lamps-2`: `byKubelet`, `no`, `deleted`. `lamps-3`: `byRuntime`, `no`, `deleted` | lamp (NEW) | none | `lampFilledBy`, `lampWritable`, `lampAfter`, with answers `byContainers`, `byKubelet`, `byRuntime`, `yes`, `no`, `deleted` |
| `cm` | The ConfigMap, a low sheet outside the node. Source of `drawer-2` | `config` | `cm` | `cm` ("ConfigMap app-config") |
| `registry` | A storage block outside the node. Source of `drawer-3` | `storage` | none | `registry` ("registry") |
| `link-cm` | From `cm` to `drawer-2`. The files come from the ConfigMap | link, `mount` style | none | none |
| `link-reg` | From `registry` to `drawer-3`. The files come from the registry | link, `mount` style | none | none |
| `drawer-host` | A fourth drawer, dashed, reaching from the Pod's front edge down into `node` | `ghost` | none | `hostPath` ("hostPath") |
| `warn` | A small warning mark on `drawer-host` | small mark (NEW) | none | `warning` ("warning") |
| `ghost-1`, `ghost-2`, `ghost-3` | Dashed empty slots where the three drawers were, shown after the Pod is deleted | `ghost` | none | `scratch`, `settings`, `assets` (the same stickers as the drawers) |

NEW icon `vol`: a volume mounted into a Pod. `pvc`, `pv` and `sc` name persistent storage resources, and none of these
drawers is one. It was already asked for in an earlier lesson; reuse it unchanged.

NEW element `lamp`: a small round light with a text sticker. It was already asked for in an earlier lesson; reuse it.
It carries its answer in text, never by colour alone.

NEW element `tree`: a few small folder marks on the container's back wall, so that "a file system" is visible. It was
already asked for in an earlier lesson; reuse it. No existing box kind or icon draws a file tree.

NEW element `warn`: a small warning mark (a triangle with an exclamation point) on the dashed drawer. No existing icon
says "warning": the icons name Kubernetes resources, and the ghost kind is only an outline. It is a plain mark with a
sticker.

The blueprint asks for no links, but "source of" needs one for each drawer. `link-cm` and `link-reg` use the existing
`mount` style, so no new link style is needed. The slots `ghost-1` to `ghost-3` and the single lamp kept after the Pod
is deleted are an addition of this brief: without them the last two steps would show an empty node and no answers.

## Layout

Grid tiles, x to the right, y towards the viewer. The scene spans about 12.2 by 8.2 tiles.

- `node`: at (0, 0), size 9.8 by 8.2, a low plate. Its sticker sits at the back left.
- `pod`: at (0.4, 0.6), size 9 by 7, an open block on `node`. Its sticker sits at the back left, above the lamps.
- `c-app`: at (4.7, 1.2), size 4.2 by 6, open at the front. Its sticker sits at the back right.
- `tree`: at (5.1, 1.6), size 3.4 by 1.4, on the back wall of `c-app`.
- `drawer-1`: at (5, 3.5), size 3.6 by 1, inside `c-app`. `drawer-2`: at (5, 4.7), same size. `drawer-3`: at (5, 5.9), same
  size. Stickers sit at the right end of each drawer.
- `lamps-1`: three lamps, each 1 by 0.8, at (0.8, 3.6), (2, 3.6) and (3.2, 3.6), on the row of `drawer-1`. `lamps-2`
  at y 4.8 and `lamps-3` at y 6.0, same x positions. Each lamp's sticker sits below it.
- `cm`: at (10.2, 4.3), size 2 by 1.4, outside `node`, on the row of `drawer-2`. `registry`: at (10.2, 5.8), size 2 by
  1.4, on the row of `drawer-3`.
- `drawer-host`: at (5, 7.2), size 3.6 by 0.9, straddling the front edge of `pod` and reaching into `node`. `warn`:
  0.6 by 0.6 at (8, 7.35), on its right end.
- `ghost-1`, `ghost-2`, `ghost-3`: at the positions of `drawer-1`, `drawer-2` and `drawer-3`.
- Links:
  - `link-cm`: a solid line from the left edge of `cm` (10.2, 5) to the right end of `drawer-2` (8.6, 5.2).
  - `link-reg`: a solid line from the left edge of `registry` (10.2, 6.5) to the right end of `drawer-3` (8.6, 6.4).

## Steps

"hidden" means not on stage. The counts are the volumes mounted and the volumes that outlive the Pod.

| step | `node`, `pod` | `c-app`, `tree` | `drawer-1`, `lamps-1` | `drawer-2`, `lamps-2`, `cm`, `link-cm` | `drawer-3`, `lamps-3`, `registry`, `link-reg` | `drawer-host`, `warn` | `ghost-1` to `ghost-3` | counts |
|---|---|---|---|---|---|---|---|---|
| `layer` | both drawn | `c-app` open, `tree` with a dashed empty slot where a written file was | hidden | hidden | hidden | hidden | hidden | 0 / 0 |
| `declare-mount` | as above | `c-app` highlighted, the empty slot gone | hidden | hidden | hidden | hidden | hidden | 0 / 0 |
| `emptydir` | as above | as above | drawer in, empty; three lamps shown | hidden | hidden | hidden | hidden | 1 / 0 |
| `config` | as above | as above | as above | drawer in with its files; `cm` and `link-cm` shown; three lamps shown | hidden | hidden | hidden | 2 / 0 |
| `image` | as above | as above | as above | as above | drawer in, full; `registry` and `link-reg` shown; three lamps shown | hidden | hidden | 3 / 0 |
| `hostpath` | as above | as above | as above | as above | as above | shown, dashed, with the warning mark | hidden | 3 / 0 |
| `all-ephemeral` | `node` only; `pod` gone | gone with the Pod | drawer and its first two lamps gone | drawer, its first two lamps and `link-cm` gone; `cm` stays | drawer, its first two lamps and `link-reg` gone; `registry` stays | hidden | shown, each with the `deleted` lamp of its drawer | 0 / 0 |
| `recap` | as above | as above | as above | as above | as above | hidden | as above | 0 / 0 |

The `deleted` lamp of each drawer (the third lamp of each `lamps-N`) stays on stage from the step the drawer enters to
the end. In `all-ephemeral` and `recap` it stands alone, left of its slot.

## Motion

All durations use the engine values: enter 940, show 560, hide 420, move 820, pulse 560, ready 520, terminate 560,
remove 560, stamp 400, shake 480, hop 420, dim 420, plus 120 between sequential beats. Every step stays under 8000 ms.
Beats run in order unless noted. Times are start times in ms from the start of the step.

### `layer` -> `declare-mount`

1. `pulse` `c-app` (0 ms): the container flashes as the manifest's two blocks light up. The empty slot in `tree` goes
   with it.

Total about 560 ms.

### `declare-mount` -> `emptydir`

1. `enter` `drawer-1` (0 ms): the first drawer slides into the container, empty.
2. `show` `lamps-1` (1060 ms): its three lamps appear with their answers.

Total about 1620 ms.

### `emptydir` -> `config`

1. `enter` `cm` (0 ms): the ConfigMap drops in outside the node.
2. `enter` `drawer-2` (1060 ms): the second drawer slides into the container with its files already inside.
3. `show` `link-cm` (2120 ms): the link from the ConfigMap to the drawer appears.
4. `show` `lamps-2` (2120 ms): its three lamps appear. Beats 3 and 4 overlap.

Total about 2680 ms.

### `config` -> `image`

1. `enter` `registry` (0 ms): the registry drops in outside the node.
2. `enter` `drawer-3` (1060 ms): the third drawer slides into the container, full.
3. `show` `link-reg` (2120 ms): the link from the registry to the drawer appears.
4. `show` `lamps-3` (2120 ms): its three lamps appear. Beats 3 and 4 overlap.

Total about 2680 ms.

### `image` -> `hostpath`

1. `show` `drawer-host` (0 ms): the dashed fourth drawer appears, reaching into the node plate.
2. `show` `warn` (0 ms): the warning mark appears on it. Beats 1 and 2 overlap.

Total about 560 ms.

### `hostpath` -> `all-ephemeral`

1. `hide` `drawer-host` (0 ms): the dashed drawer goes.
2. `hide` `warn` (0 ms): the warning mark goes. Beats 1 and 2 overlap.
3. `terminate` `pod` (540 ms): the Pod starts to go.
4. `remove` `pod` (1220 ms): the Pod leaves with its container, its tree, its three drawers, the first two lamps of each
   row and `link-cm` and `link-reg`. The `deleted` lamps stay. `cm` and `registry` stay: they are not part of the Pod.
5. `show` `ghost-1`, `ghost-2`, `ghost-3` (1900 ms): the three dashed slots appear where the drawers were, each beside
   its `deleted` lamp. Beats 4 and 5 overlap.

Total about 2460 ms.

### `all-ephemeral` -> `recap`

No beats. The scene stays as it is at `all-ephemeral`.

## Counts and labels

Counts on the stage (two):

- `mounted`, "Volumes mounted", short "volumes", limit 3.
- `survive`, "Volumes that outlive the Pod", short "outlive the Pod", limit 0.

Scene label keys (texts in `en.yaml`): `node`, `pod`, `app`, `scratch`, `settings`, `assets`, `lampFilledBy`,
`lampWritable`, `lampAfter`, `byContainers`, `byKubelet`, `byRuntime`, `yes`, `no`, `deleted`, `cm`, `registry`,
`hostPath`, `warning`. No label has a parameter.

## Must not show

- A PersistentVolume or a claim.
- Data surviving the Pod in any of the three drawers: no drawer, file or lamp stays lit after the Pod is removed. Only
  the `deleted` lamps and empty dashed slots stay.
- The image volume's content running as a container.
- The dashed `hostPath` drawer counted in `mounted`, or holding any data.

## Reduced motion and small screens

Each step still has to show which drawers are in and the three lamp answers of each.

- With no animation each step shows its resting state from the Steps table. In `emptydir`, `config` and `image`, the
  drawers that have entered are on stage with their three lamps and answers, so the reader can compare the first two
  answers across the drawers and see that the third is the same.
- In `hostpath` the dashed drawer and its warning mark are on stage beside the three real drawers.
- In `all-ephemeral` and `recap` the three slots and their `deleted` lamps stay on stage, so the end of every drawer is
  visible without a beat.
- With numbered markers in place of stickers, the caption list gives each marker: the node, the Pod, the container,
  each drawer with its name, each lamp with its question and answer, the ConfigMap, the registry, `hostPath` and
  `warning`.
