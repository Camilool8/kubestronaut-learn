# Scene brief: 9.7 Dynamic Resource Allocation

## Actors

| id | What it is | Box kind | Icon | Sticker |
|---|---|---|---|---|
| `node-1` | Left node, a wide low plate with a rack of two GPUs | `node` | `node` | `node1` ("node-1") |
| `node-2` | Right node, the same, with two GPUs | `node` | `node` | `node2` ("node-2") |
| `gpu-1` | The 8Gi GPU, on `node-1` | `device` (NEW) | none | capacity sticker "8Gi" |
| `gpu-2` | The 16Gi GPU, on `node-1` | `device` (NEW) | none | capacity sticker "16Gi" |
| `gpu-3` | A 24Gi GPU, on `node-2` | `device` (NEW) | none | capacity sticker "24Gi" |
| `gpu-4` | The other 24Gi GPU, on `node-2`; the one the claim gets | `device` (NEW) | none | capacity sticker "24Gi"; tag `allocated` ("allocated") from step `allocate` |
| `api` | The API server: a wide plate along the back that holds the API objects | `control-plane` (NEW) | `api` (NEW) | `api` ("API server") |
| `slice-1`, `slice-2` | A slip listing one node's GPUs with their memory | `config` | none | `resourceSlice` ("ResourceSlice") |
| `class` | The class card | `config` | none | `deviceClass` ("DeviceClass gpu.example.com") |
| `claim` | The claim card with its condition; from step `shared` it is a ResourceClaim created by hand, not one generated from the template | `config` | none | `resourceClaim` ("ResourceClaim"), sub `atLeast16` (">= 16Gi") |
| `count-card` | The small card the Pod holds at step `counting`. Not in the blueprint's actor list; it is the "card that says only '1'" | `config` | none | `count1` ("1") |
| `pod-train` | Pod `train` | `pod` | `pod` | `train` ("Pod train") |
| `pod-2` | The second Pod, from step `shared` | `pod-alt` | `pod` | none |
| `sched` | Kubernetes doing the allocation (no page names the scheduler for this) | `controller` | none | `kubernetes` ("Kubernetes") |
| link `class` to `gpu-1`..`gpu-4` | which devices belong to the class | `selector` | none | none |
| link `claim` to `gpu-4` | the device the claim was given | `owner` | none | none |
| link `pod-train` to `claim`, `pod-2` to `claim` | the Pod points at the claim | `mount` | none | none |

New elements:

- NEW `device` box kind: a card-shaped block for a hardware device, with a capacity sticker. No existing kind shows hardware: `node` is a machine, `storage` is data, `config` is settings.
- NEW `control-plane` box kind: already asked for in earlier lessons. A plate that holds the API objects; nothing existing is the API server.
- NEW `api` icon: already asked for in earlier lessons.
- The GPU capacity stickers ("8Gi", "16Gi", "24Gi") are not in `scene.labelKeys`; they are the devices' sizes, not text to translate. If the build requires every sticker to be a label key, add them and tell the lesson author.

## Layout

Grid tiles, x to the right, y towards the viewer. The scene spans about 12 by 8 tiles. Positions are a starting point.

- `api`: at (0.4, 0.2), size 11.2 by 1.8. The cards stand on it.
- `class` at (0.7, 0.5), size 2.8 by 1.0. `slice-1` at (4.2, 0.5) and `slice-2` at (5.9, 0.5), each 1.4 by 1.0. `claim` at (8.3, 0.5), size 2.8 by 1.0.
- `node-1`: at (0.5, 2.8), size 5 by 2.6. `gpu-1` at (0.9, 3.3) and `gpu-2` at (3.2, 3.3), each 1.4 by 1.0.
- `node-2`: at (6.5, 2.8), size 5 by 2.6. `gpu-3` at (6.9, 3.3) and `gpu-4` at (9.2, 3.3), each 1.4 by 1.0.
- `pod-train` rests first at (0.8, 6.2), size 1.2 by 1.0, in front of `node-1`, with `count-card` on it. From step `allocate` it rests on `node-2` at (8.2, 4.35), size 1.2 by 1.0.
- `pod-2` rests on `node-2` at (9.7, 4.35), size 1.2 by 1.0.
- `sched` at (5.0, 6.2), size 1.6 by 1.2, in front of the nodes.
- At step `slices` each slip first stands on its rack (`slice-1` over `node-1` at (2.0, 2.0), `slice-2` over `node-2` at (8.0, 2.0)), then moves to its place on `api`.
- Links: `class` to each GPU runs along the gap between `api` and the nodes. `claim` to `gpu-4` runs down the right side. The `mount` links run from each Pod up to `claim`.

## Steps

"Hidden" means not drawn. "Always" means drawn at every step, in its resting state.

| step | nodes, GPUs | `api` | slices | `class`, class links | `claim` | `pod-train` | `pod-2` | `sched` | cord `claim` to `gpu-4` | counts |
|---|---|---|---|---|---|---|---|---|---|---|
| `counting` | always: four GPUs with sizes 8Gi, 16Gi, 24Gi, 24Gi | drawn, empty | hidden | hidden | hidden | in front of `node-1`, holding `count-card` ("1") | hidden | hidden | hidden | matching 0, allocated 0 |
| `slices` | as before | empty | `slice-1`, `slice-2` rise from the racks and rest on `api` | hidden | hidden | as before, `count-card` gone | hidden | hidden | hidden | 0, 0 |
| `class` | as before | slices on it | as before | `class` on `api`; `selector` links to all four GPUs | hidden | as before | hidden | hidden | hidden | 0, 0 |
| `claim` | `gpu-2`, `gpu-3`, `gpu-4` lit; `gpu-1` dimmed | as before | as before | as before | `claim` on `api` with `atLeast16` | as before | hidden | hidden | hidden | 3, 0 |
| `allocate` | `gpu-4` tagged `allocated`; `gpu-1` still dimmed | as before | as before | as before | as before; `mount` link to it from `pod-train` | rests on `node-2` | hidden | drawn | `owner` link drawn | 3, 1 |
| `shared` | as before | as before | as before | as before | as before | as before | on `node-2`, `mount` link to `claim` | as before | as before | 3, 1 |
| `recap` | as before | as before | as before | as before | as before | as before | as before | as before | as before | 3, 1 |

## Motion

Beat times use the engine's values: enter 940, show 560, hide 420, move 820, pulse 560, ready 520, terminate 560, remove 560, stamp 400, shake 480, hop 420, dim 420, plus 120 between beats that run in order. No step comes near 8000 ms. Beats that overlap are named; the rest run in order.

### `counting` -> `slices`

1. `hide` `count-card`: the "1" card leaves the Pod (420 ms). The blueprint does not say what happens to it; this beat clears the stage.
2. `enter` `slice-1`, `slice-2`: a slip drops in over each rack (940 ms, together), after beat 1 and a 120 ms gap.
3. `move` `slice-1`, `slice-2`: both slips rise from the racks to rest on `api` (820 ms, together), after beat 2 and a 120 ms gap. Total about 2420 ms.

### `slices` -> `class`

1. `enter` `class`: the class card drops onto `api` (940 ms).
2. `show` the `selector` links from `class` to the four GPUs: the links appear together (560 ms), after beat 1 and a 120 ms gap. Total about 1620 ms.

### `class` -> `claim`

1. `enter` `claim`: the claim card drops onto `api` with its condition (940 ms).
2. `pulse` `gpu-2`, `gpu-3`, `gpu-4`: the three matching GPUs pulse (560 ms, together), after beat 1 and a 120 ms gap.
3. `dim` `gpu-1`: the 8Gi GPU dims (420 ms). It starts together with beat 2, so the two overlap. Total about 1620 ms.

### `claim` -> `allocate`

1. `enter` `sched`: the Kubernetes box drops in (940 ms).
2. `show` the `owner` link from `claim` to `gpu-4`: the cord ties the claim to one 24Gi GPU (560 ms), after beat 1 and a 120 ms gap. `stamp` `gpu-4` (the tag `allocated`, 400 ms) starts together with it, so the two overlap.
3. `move` `pod-train`: the Pod travels to `node-2` (820 ms), after beat 2 and a 120 ms gap.
4. `show` the `mount` link from `pod-train` to `claim` (560 ms), after beat 3 and a 120 ms gap. The mount link is not in the blueprint's motion line; the step says the Pod names the claim. Total about 3240 ms.

### `allocate` -> `shared`

1. `enter` `pod-2`: the second Pod drops onto `node-2` (940 ms).
2. `show` the `mount` link from `pod-2` to `claim` (560 ms): the second Pod points at the same claim, after beat 1 and a 120 ms gap. Total about 1620 ms.

### `shared` -> `recap`

No beats. The picture at `recap` is the picture at `shared`. The blueprint gives no motion for this move.

## Counts and labels

Counts on the stage: `matching` ("Devices that satisfy the claim", short "matching"), limit 3; it reads 0 until step `claim` and 3 from then on. `allocated` ("Devices allocated to train", short "allocated"), limit 1; it reads 0 until step `allocate` and 1 from then on. Stage title: "Two nodes, four GPUs".

Scene labels: `node1` "node-1", `node2` "node-2", `api` "API server", `resourceSlice` "ResourceSlice", `deviceClass` "DeviceClass gpu.example.com", `resourceClaim` "ResourceClaim", `atLeast16` ">= 16Gi", `train` "Pod train", `kubernetes` "Kubernetes", `allocated` "allocated", `shared` "shared claim", `perPod` "one claim per Pod", `count1` "1". The keys `shared` and `perPod` have no actor in the blueprint's actor list; `shared` can sit on `claim` at step `shared`. `perPod` has no place until the author decides what the "both forms side by side" view is.

## Must not show

- The Pod choosing a device by itself.
- A ResourceSlice written by a user.
- The 8Gi GPU allocated.

## Reduced motion and small screens

- With reduced motion each step shows its final state at once. Every step still shows the four GPUs with their sizes, which objects exist at the API, and the cord from claim to device when there is one: `counting` four GPUs and a Pod with a "1" card, nothing at the API; `slices` the two slips on the API; `class` the class card linked to all four GPUs; `claim` the claim card with three GPUs lit and the 8Gi one dimmed; `allocate` the cord from the claim to the 24Gi GPU on `node-2` and the Pod on `node-2`; `shared` the same plus a second Pod pointing at the claim; `recap` the same.
- With numbered markers in place of stickers, markers go on the four GPUs (each with its size in the caption), `api`, the slips, `class`, `claim`, `pod-train`, `sched` and the `allocated` tag. The caption list says at each step which objects exist at the API and which GPU the claim is tied to, so nothing depends on sticker text.
