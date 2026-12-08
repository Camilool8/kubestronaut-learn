# Scene brief: 19.3 GPUs the DRA way

## Actors

The same two nodes with GPUs as in 19.2, now with a DRA driver in place of the device plugin. Memory sizes and
names are made up. Each GPU sticker shows its size.

| id | What it is | Box kind | Icon | Sticker |
|---|---|---|---|---|
| `node1`, `node2` | The two machines | `node` | `node` | `node` |
| `gpus` | Four devices: `gpu1` 80Gi, `gpu2` 24Gi on node1; `gpu3` 40Gi, `gpu4` 80Gi on node2 | `device` (NEW) | none | `gpu` (mem = 80Gi, 24Gi, 40Gi, 80Gi) |
| `driver` | One driver Pod per node (`driver-1`, `driver-2`) | `pod` | `ds` | `draDriver` |
| `api` | The API server, above the nodes | `control-plane` (NEW, already asked for) | `api` (NEW, already asked for) | `api` |
| `slice` | One slip per driver (`slice-1`, `slice-2`) listing that node's GPUs | `config`, drawn as a slip | none | `resourceSlice` |
| `class` | The DeviceClass card | `config` | none | `deviceClass` |
| `template` | The template card | `config` | none | `template` |
| `claim-a` | Claim made for Pod train | `config` | none | `resourceClaim` |
| `claim-b` | Claim made for Pod legacy | `config` | none | `resourceClaim` |
| `sketch` | A dashed outline of a claim card, step 1 only | `ghost` | none | `resourceClaim` |
| `count` | A small card showing 1, the old way of asking | `config` | none | face text `one`; from `bridge` also `extendedResource` |
| `train`, `legacy` | The two Pods | `pod` | `pod` | `train`; `legacy` |
| `gate` | A small arch the count card passes through | `gate` (NEW) | none | `gate` |
| `bar` | A capacity strip on the top face of `gpu4`, with a movable divider | part of the `gpu4` block | none | `shared` |
| `share-1`, `share-2` | Two illustration claims for the sharing step; not the lesson's claims, not counted | `config` | none | `resourceClaim` |
| `alt-first`, `alt-else` | Two lines under `claim-a`: `first` (ticked) and `orElse` | text lines on a `config` card | none | `first`; `orElse` |
| `waiting` | The high-priority Pod | `pod-alt` | `pod` | `waiting` |
| `slot` | An empty driver slot on node2 | `ghost` | `ds` | `onePerVendor` |
| `cord-a`, `cord-b` | Solid links, claim to GPU | link style `mount` | none | `allocated` on `cord-a` |

NEW kind `device`: a small block for one hardware device with its own memory size. A `node` is too large and a `pod`
is a workload, not hardware. Asked for in 9.7.

NEW kind `control-plane`, icon `api`: already asked for in earlier lessons; reused as named.

NEW kind `gate`: a small arch that turns a count into a claim. Nothing existing shows a translation between two
request styles.

No icon fits the DRA objects (DeviceClass, claim, template, slice): `cm` and `pvc` mean other resources, so they are
drawn without an icon and told apart by stickers.

## Layout

Grid tiles, x to the right, y towards the viewer. The scene spans about 12 by 7.5 tiles.

- `class`: x 0.5, y 0.3, 2.2 by 0.8. `api`: x 4.4, y 0.2, 3.2 by 1.0. `template`: x 9.3, y 0.3, 2.2 by 0.8.
- `slice-1`: rests at x 4.9, y 1.3, 1.0 by 0.6. `slice-2`: x 6.1, y 1.3. Each starts beside its driver Pod.
- `claim-a`: x 3.0, y 2.0, 1.6 by 0.8. `claim-b`: x 7.4, y 2.0. `sketch`: same place as `claim-a`.
- `alt-first`, `alt-else`: two lines under `claim-a`, y 2.9 and 3.15. Their stickers sit left of the card.
- `node1`: x 0.5, y 3.4, 5.0 by 3.8. `node2`: x 6.5, y 3.4, 5.0 by 3.8.
- `gpu1` x 1.0, `gpu2` x 3.9, `gpu3` x 7.0, `gpu4` x 9.9; all at y 4.0, 1.3 by 1.3. `bar`: on `gpu4`, its full width.
- Pods, 1.0 by 1.0, at y 5.9. Node1: `driver-1` x 0.9, `train` x 2.7, `waiting` x 4.3. Node2: `driver-2` x 7.0,
  `legacy` x 8.5, `slot` x 10.2.
- `train` first rests unscheduled at x 5.5, y 2.2, between the nodes, and moves to x 2.7, y 5.9 at `allocate`.
- `gate`: x 8.4, y 2.7, 1.0 by 0.6. `count`: x 8.5, y 5.0 above `legacy`, 0.7 by 0.5.
- `share-1`: x 7.4, y 2.0; `share-2`: x 9.6, y 2.0 (the same row as `claim-b`; never drawn together).
- Links: `cord-a` from `claim-a` to `gpu1`; `cord-b` from `claim-b` to `gpu3`; two short cords from `share-1` and
  `share-2` to `gpu4`.

## Steps

"hidden" means not drawn.

| step | nodes, `gpus` | `driver`, `slice`, `api`, `class` | `template`, `sketch`, `claim-a`, `train` | `claim-b`, `legacy`, `count`, `gate` | `alt-*`, `bar`, `share-*` | `waiting`, `slot` | counts on the stage |
|---|---|---|---|---|---|---|---|
| `describe` | drawn, no outlines | hidden | `sketch` drawn; others hidden; `count` faded out | hidden | hidden | hidden | allocated 0, holding 0 |
| `driver` | as before | drivers drawn; slices at the API server; `api` and `class` drawn | `sketch` still drawn | hidden | hidden | hidden | allocated 0, holding 0 |
| `claim` | `gpu1`, `gpu3`, `gpu4` outlined (at least 40Gi); `gpu2` plain | as before | `template` drawn; `sketch` hidden; `claim-a` drawn; `train` pending, unscheduled | hidden | hidden | hidden | allocated 1, holding 0 |
| `allocate` | only `gpu1` outlined | as before | `cord-a` to `gpu1`, tagged `allocated`; `train` ready on node1 | hidden | hidden | hidden | allocated 1, holding 1 |
| `alternatives` | as before | as before | as before | hidden | `alt-first` ticked, `alt-else` drawn | hidden | allocated 1, holding 1 |
| `share` | as before | as before | `claim-a`, `cord-a`, `train` dimmed | hidden | `alt-*` hidden; `bar` on `gpu4` split in two; `share-1`, `share-2` tied to its parts | hidden | allocated 1, holding 1 |
| `bridge` | `gpu1` and `gpu3` outlined | as before | undimmed, as at `allocate` | `legacy` ready on node2; `count` passed through `gate`; `claim-b` drawn with `cord-b` to `gpu3`; `gate` drawn | `bar`, `share-*` hidden | hidden | allocated 2, holding 2 |
| `limits` | as before | as before | as before | as before | hidden | `waiting` pending on node1; `slot` drawn on node2 | allocated 2, holding 2 |
| `recap` | as before | as before | as before | as before | hidden | as before | allocated 2, holding 2 |

## Motion

Beats run in order, 120 ms apart, except where a line says it overlaps. Every step stays well under 8000 ms.

### Opening of `describe`

1. `enter` `node1`, `node2` and `gpus` (940 ms, together): the two nodes with their GPUs.
2. `show` `count` (560 ms): the card showing 1.
3. `hide` `count` (420 ms): the count fades.
4. `show` `sketch` (560 ms): a claim card takes its place.

### `describe` -> `driver`

1. `enter` `driver-1` and `driver-2` (940 ms, together): a driver Pod lands on each node.
2. `show` `api` (560 ms). Overlaps beat 1, starting with it.
3. `show` `slice-1` and `slice-2` (560 ms, together): each slip lists its node's GPUs.
4. `move` `slice-1` and `slice-2` (820 ms, together, lifted): the slips rise to the API server.
5. `show` `class` (560 ms). Overlaps beat 4, starting with it.

### `driver` -> `claim`

1. `show` `template` (560 ms).
2. `hide` `sketch` (420 ms): the outline gives way to the real claim.
3. `stamp` `claim-a` (400 ms): the template makes a claim for Pod train.
4. `enter` `train` (940 ms): the Pod appears pending, on no node yet.
5. `pulse` `gpu1`, `gpu3` and `gpu4` (560 ms, together): they light up as the ones that pass the condition.

### `claim` -> `allocate`

1. `show` `cord-a` (560 ms): the cord from the claim to `gpu1`, tagged `allocated`.
2. `pulse` `gpu1` (560 ms). The outlines on `gpu3` and `gpu4` end when this beat starts.
3. `move` `train` (820 ms, along a path): it travels to node1.
4. `ready` `train` (520 ms): the Pod holds the device.

### `allocate` -> `alternatives`

1. `show` `alt-first` and `alt-else` (560 ms, together): the claim card unfolds into two lines.
2. `pulse` `alt-first` (560 ms): the first line is ticked.

### `alternatives` -> `share`

1. `hide` `alt-first` and `alt-else` (420 ms, together).
2. `dim` `claim-a`, `cord-a` and `train` (420 ms, together). Overlaps beat 1, starting with it.
3. `show` `bar` (560 ms): the full capacity of `gpu4`.
4. `show` `share-1` and `share-2` (560 ms, together), each with its cord.
5. `move` the divider of `bar` (820 ms): it splits the bar between the two claims; the `shared` sticker appears.
6. `pulse` `bar` (560 ms).

### `share` -> `bridge`

1. `hide` `share-1`, `share-2` and `bar` (420 ms, together).
2. `undim` `claim-a`, `cord-a` and `train` (420 ms, together). Overlaps beat 1, starting with it.
3. `enter` `legacy` (940 ms): a Pod written the old way, on node2.
4. `show` `count` (560 ms): the card showing 1 over the Pod.
5. `show` `gate` (560 ms). Overlaps beat 4, starting with it.
6. `move` `count` (820 ms, along a path through `gate`).
7. `hide` `count` (420 ms): the number is consumed by the gate.
8. `stamp` `claim-b` (400 ms): a claim comes out, made for the Pod.
9. `show` `cord-b` (560 ms): the claim is tied to `gpu3`.
10. `ready` `legacy` (520 ms): the Pod holds a device.

### `bridge` -> `limits`

1. `enter` `waiting` (940 ms): a high-priority Pod on node1, pending.
2. `shake` `waiting` (480 ms): it cannot take the GPU `train` holds.
3. `show` `slot` (560 ms). Overlaps beat 2, starting with it.
4. `pulse` `slot` (560 ms): the empty slot marked `onePerVendor`.

### `limits` -> `recap`

1. `pulse` `claim-a` and `claim-b` (560 ms, together).
2. `pulse` `gpu1` and `gpu3` (560 ms, together). Overlaps beat 1, starting with it: each claim and its GPU.

## Counts and labels

Counts on the stage, two: ResourceClaims allocated (limit 2) and Pods holding a device (limit 2). Heading: "Devices
by description". The counts at `claim` follow the blueprint: allocated 1 while the cord is not drawn yet. The
illustration claims `share-1` and `share-2` are not counted.

Scene labels: `node`, `gpu` (parameter `mem`), `draDriver`, `api`, `resourceSlice`, `deviceClass`, `template`,
`resourceClaim`, `atLeast40`, `train`, `legacy`, `allocated`, `first`, `orElse`, `shared`, `one`, `gate`,
`extendedResource`, `waiting`, `onePerVendor`. `atLeast40` is the sticker on the condition and on each lit GPU.

## Must not show

- A claim tied to two nodes at once.
- The legacy Pod's manifest edited: its card still says 1.
- A device plugin and a DRA driver serving the same device.
- The illustration claims counted, or drawn at the same time as `claim-b`.

## Reduced motion and small screens

Each step still shows which claims exist and which GPU each is tied to: `claim` shows `claim-a` with the lit GPUs;
`allocate` and `alternatives` show `claim-a` tied to `gpu1`; `share` shows the two illustration claims tied to parts
of `gpu4`; `bridge` onward shows `claim-a` to `gpu1` and `claim-b` to `gpu3`. With numbered markers in place of
stickers, the caption list gives each claim and its GPU in the same order.
