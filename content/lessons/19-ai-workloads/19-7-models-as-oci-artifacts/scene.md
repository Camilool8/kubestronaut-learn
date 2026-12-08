# Scene brief: 19.7 Models as OCI artifacts

## Actors

| id | What it is | Box kind | Icon | Sticker |
|---|---|---|---|---|
| `pod` | Pod model-server, on stage from the first step | `pod` | `pod` | `modelServer` |
| `registry` | The registry: a shelf that holds parcels | `storage` | none | `registry` |
| `bucket` | The bucket the weights come from; it leaves at step `mount` | `storage` | none | `bucket` |
| `init` | The download step: a small cube inside the Pod, on the bucket road; it leaves at step `mount` | `container` | none | `download` |
| `progress` | A long flat bar on the bucket road, mostly filled, to show a long wait (NEW marker `progress-bar`) | none (a marker) | none | none |
| `road-image`, `road-bucket` | The two roads that lead to the Pod: flat dashed lanes on the floor, one from the registry, one from the bucket (NEW marker `road`) | none (a marker) | none | none |
| `parcel-image` | The server image parcel on the shelf: a manifest card with blob tiles | `config` | none | `image` |
| `parcel-artifact` | The artifact parcel on the shelf: a manifest card with blob tiles. It appears at step `any-content` | `config` | none | `artifact` |
| `blobs` | Small flat blob tiles in front of each parcel, one row per parcel; the artifact row shows `weights`, `config` and `docs` from step `package` (NEW marker `blob-tile`) | none (a marker) | none | `blob` (and `manifest` on the cards) |
| `digest-chip` | A small chip on each manifest card that reads `digest` (NEW marker `chip`) | none (a marker) | none | `digest` |
| `model-label` | The label on the artifact parcel from step `package` | none (a sticker) | none | `model` |
| `copy` | The second parcel: a twin of `parcel-artifact` that travels the registry road at step `mount` and, from step `gains`, rests on the node as the cached parcel | `config` | none | `artifact`, then `cached` |
| `folder` | The folder inside the Pod where the files appear | `storage` | `vol` (NEW) | `models` |
| `lock` | A lock on the folder from step `read-only` (NEW marker `lock`) | none (a marker) | none | `readOnly` |
| `node` | The node: a wide low plate under the Pods, from step `gains` | `node` | `node` | `node` |
| `pod2` | A second Pod of the same shape, on the same node, no sticker | `pod` | `pod` | none (Pod on the captions list) |
| `folder2` | The folder inside `pod2`, with its own lock | `storage` | `vol` (NEW) | `models` |
| `tie1`, `tie2` | A line from each folder to `copy` on the node | `mount` link (solid) | none | none |
| `isvc` | The InferenceService card, with a storage line `oci://`. It appears at step `kserve` | `config` | none | `inferenceService`, `oci` |

NEW icon `vol`: asked for in an earlier lesson; reuse the name. A volume is drawn with the `storage` kind and its own icon.

NEW marker `progress-bar`: nothing in the vocabulary shows a long wait. A flat bar is the plainest way to show a slow download.

NEW marker `road`: nothing in the vocabulary shows where content travels. A link style joins two objects; a road needs a start, an end and beads that move along it (the engine's `flow` effect).

NEW marker `blob-tile`: a blob is a part of a parcel, smaller than any box kind. A flat tile with a short label fits.

NEW marker `chip`: a digest is a short tag on a card, not an object. Reuse the label chip of `docs/visual-vocabulary.md` if it is built by then.

NEW marker `lock`: no existing marker says "read-only". A closed lock on the folder does, and is told apart by shape, not hue.

## Layout

Grid tiles, x to the right, y towards the viewer. The scene spans about 12 by 8 tiles.

- `registry`: at (0, 0), 3 by 2. `parcel-image` at (0.3, 0.3), 1 by 1.4. `parcel-artifact` at (1.7, 0.3), 1 by 1.4. Blob rows in front of each parcel, at y 1.6.
- `bucket`: at (0, 5), 3 by 2.
- `pod`: at (5.5, 1), 2 by 3. `init` inside it at (5.8, 1.3), 0.8 by 0.8. `folder` inside it at (5.8, 2.4), 1.4 by 1.2.
- `road-image`: from the registry's right edge (3, 1) to the Pod's left edge (5.5, 2). `road-bucket`: from the bucket's right edge (3, 6) to the Pod's left edge (5.5, 3.5). `progress`: on `road-bucket`, at (3.6, 5.9), 1.6 by 0.3.
- `copy`: starts on the shelf at (1.7, 0.3) and travels along `road-image`. At step `gains` it rests at (3.6, 3.8), 1 by 1.2, in front of both Pods.
- `node`: at (5, 0) to (12, 5): 7 by 5. It holds `pod` and `pod2`.
- `pod2`: at (8.5, 1), 2 by 3, with `folder2` inside it at (8.8, 2.4). `tie1` runs from `folder` to `copy` and `tie2` from `folder2` to `copy`.
- `isvc`: at (5.5, 5.5), 4 by 1.5, in front of the node.

Links: `tie1` and `tie2` are `mount` links.

## Steps

| step | `pod` | `registry` and parcels | bucket road (`bucket`, `init`, `progress`, `road-bucket`) | `model-label` and layers | `copy` | `folder` | `lock` | `node` and `pod2` | `isvc` | stores / pinned |
|---|---|---|---|---|---|---|---|---|---|---|
| `two-roads` | shown, plain | shelf with `parcel-image` only; `road-image` with beads to the Pod | all shown; the bar mostly filled | hidden | hidden | hidden | hidden | hidden | hidden | 2 / 1 |
| `any-content` | shown | shelf holds `parcel-image` and `parcel-artifact`, each with a manifest card, a digest chip and blobs | shown | hidden | hidden | hidden | hidden | hidden | hidden | 2 / 1 |
| `package` | shown | as before | shown | shown; the artifact blobs read `weights`, `config`, `docs` | hidden | hidden | hidden | hidden | hidden | 2 / 1 |
| `mount` | shown | as before; `road-image` has beads | hidden | shown | arrived and opened: hidden, replaced by `folder` | shown, no lock yet | hidden | hidden | hidden | 1 / 2 |
| `read-only` | shown | as before | hidden | shown | hidden | shown | shown | hidden | hidden | 1 / 2 |
| `gains` | shown | as before | hidden | shown | resting on the node, sticker `cached` | shown | shown | both shown; `pod2` with `folder2` and its lock; `tie1`, `tie2` | hidden | 1 / 2 |
| `kserve` | shown | as before | hidden | shown | on the node, `cached` | shown | shown | shown | shown, storage line `oci://` | 1 / 2 |
| `recap` | shown | as before | hidden | shown | on the node, `cached` | shown | shown | shown | shown | 1 / 2 |

## Motion

Each step is one calm sequence. Beats run in order, 120 ms apart, except where a line says they overlap.

### `two-roads` -> `any-content`

1. `show` `parcel-artifact` on the shelf next to `parcel-image` (560 ms).
2. `show` its manifest card and blob tiles, and the digest chip on both cards. Overlaps beat 1 (560 ms).
3. `pulse` `registry` once: the shelf holds two kinds of parcel (560 ms).

Total about 1240 ms.

### `any-content` -> `package`

1. `show` `model-label` above `parcel-artifact` (560 ms).
2. `show` the three layer tiles `weights`, `config`, `docs`, in place of the artifact's plain blob tiles. Overlaps beat 1 (560 ms).
3. `pulse` `parcel-artifact` once: this parcel is now a model (560 ms).

Total about 1240 ms.

### `package` -> `mount`

1. `hide` `progress` (420 ms) and `hide` `init` (420 ms). The two overlap.
2. `hide` `road-bucket` and `hide` `bucket`. They overlap each other and run after beat 1 (420 ms). The stores counter goes from 2 to 1.
3. `show` `copy` on the shelf, a twin of `parcel-artifact` (560 ms).
4. `move` `copy` along `road-image` to the Pod (820 ms).
5. `hide` `copy` (420 ms). It overlaps the start of beat 6.
6. `enter` `folder` inside the Pod (940 ms): the parcel opens as a folder. The pinned counter goes from 1 to 2 here.

Total about 3680 ms.

### `mount` -> `read-only`

1. `show` `lock` on `folder` (560 ms).
2. `shake` `lock` (480 ms): a write attempt bounces off the folder.
3. `pulse` `folder` once: it is unchanged (560 ms).

Total about 1840 ms.

### `read-only` -> `gains`

1. `show` `node` under the Pod (560 ms).
2. `show` `copy` on the node with the sticker `cached`, and `show` `tie1` from `folder` to it. Overlaps beat 1 (560 ms).
3. `enter` `pod2` on the node (940 ms).
4. `show` `folder2`, its lock and `tie2` to `copy` (560 ms). No download step appears: the second Pod attaches at once.

Total about 2900 ms.

### `gains` -> `kserve`

1. `show` `isvc` beside the node (560 ms).
2. `show` its storage line `oci://`. Overlaps beat 1 (560 ms).
3. `pulse` `isvc` once (560 ms).

Total about 1240 ms.

### `kserve` -> `recap`

1. `pulse` `registry` once: every road to the Pods ends here, so all the weights and the server travel one road (560 ms).

Total 560 ms. The camera frames the whole scene.

## Counts and labels

Counts on the stage, two:

- `stores`, label "Stores the Pod depends on at start", limit 2. It reads 2 until step `mount`, then 1.
- `pinned`, label "Parts pinned by digest", limit 2. It reads 1 until step `mount`, then 2.

Scene labels: `modelServer` Pod model-server, `registry`, `bucket`, `download`, `image`, `artifact`, `manifest`, `blob`, `digest`, `model`, `weights`, `config`, `docs`, `models` /models, `readOnly` read-only, `node` Node, `cached`, `inferenceService` InferenceService, `oci` oci://.

## Must not show

- The weights baked into the server image: the `image` parcel carries only blobs of the server, never a weights tile.
- The folder writable: from step `read-only` the `lock` is always on every folder. Before it, the folder carries no write arrow.
- Two downloads of the same model on one node: the node holds one `copy`. `pod2` has no `init`, no bucket road and no progress bar.

## Reduced motion and small screens

Each still shows which roads lead to the Pod and the two counters.

- `two-roads`: two roads reach the Pod, one from the registry and one from the bucket. Counters 2 and 1.
- `any-content`: the shelf holds two parcels. The same two roads. Counters 2 and 1.
- `package`: the artifact parcel carries the model label and three layers. The same two roads. Counters 2 and 1.
- `mount`: one road, from the registry. The folder is in the Pod. Counters 1 and 2.
- `read-only`: one road, a lock on the folder. Counters 1 and 2.
- `gains`: one road. Two Pods on a node mount one cached parcel. Counters 1 and 2.
- `kserve`, `recap`: the same, with the InferenceService card. Counters 1 and 2.

Under reduced motion every beat is a 150 ms fade, and the `move` of `copy` becomes a fade that jumps while transparent. With numbered markers in place of stickers, the caption list names the roads: registry, bucket, download, and, once they appear, the cached parcel and the two folders.
