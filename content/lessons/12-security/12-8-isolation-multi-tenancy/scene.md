# Scene brief: 12.8 Isolation and multi-tenancy

## Actors

| id | What it is | Box kind | Icon | Sticker |
|---|---|---|---|---|
| `red-ns` | The namespace plate of tenant red, back left, holding `pods-red` | `namespace` (NEW) | `ns` | `red` ("tenant red") |
| `blue-ns` | The namespace plate of tenant blue, back right, holding `pods-blue` | `namespace` (NEW) | `ns` | `blue` ("tenant blue") |
| `pods-red` | Two Pods of red; the right one is the Pod `untrusted` | `pod` | `pod` | none |
| `pods-blue` | Two Pods of blue | `pod-alt` | `pod` | none |
| `layer-api` | The API band, under both tenants, full width | `layer` (NEW) | none | `api` ("API") |
| `layer-net` | The network band, under the API band | `layer` (NEW) | none | `network` ("network") |
| `layer-kernel` | The node kernel band, under the network band | `layer` (NEW) | none | `nodeKernel` ("node kernel") |
| `layer-cp` | The control plane band, full width, at the front | `layer` (NEW) | none | `controlPlane` ("control plane") |
| `div-api` | The divider in the API band, thin, tagged | `boundary` (NEW) | none | three tags: `rbac` ("RBAC"), `quota` ("quota"), `psa` ("PSA") |
| `div-net` | The divider in the network band, thicker | `boundary` (NEW) | none | `defaultDeny` ("default deny") |
| `shell` | A shell around the right Pod of `pods-red`, the one that stands for the kernel divider; double wall, thicker still | `boundary` (NEW) | none | `sandbox` ("sandbox") |
| `div-cp` | The widest divider: a gap that runs the full depth of the scene between the two clusters | `boundary` (NEW) | none | `twoClusters` ("two clusters") |
| `node-1`, `node-2` | Two nodes in the node kernel band | `node` | `node` | `node-1` carries `dedicated` ("dedicated nodes") in step `nodes`, as red's group; `node-2` the same, as blue's |
| `kubelet-1`, `kubelet-2` | A small kubelet on each node | `controller`, small | none | `kubelet` ("kubelet") |
| `leash-1`, `leash-2` | A short dashed link from each kubelet to its own node | `selector` link (dashed) | none | `ownNodeOnly` ("own node only") |
| `rc` | The RuntimeClass `sandboxed`, in the node kernel band at the right | `config` | none | `runtimeClass` ("RuntimeClass sandboxed"), sub `handler` ("handler runsc") |
| `link-rc` | A dashed link from `rc` to `shell` | `selector` link (dashed) | none | none |
| `cluster-1` | The control plane of the red cluster, left half of the front | `control-plane` (NEW) | none | none |
| `cluster-2` | A second control plane block, the blue cluster, right half of the front | `control-plane` (NEW) | none | none |
| `arrows` | Arrows from red's Pods to blue's, across the network band (a flow effect, not a block) | effect | none | none |

NEW kind `namespace`: already asked for in earlier lessons. A flat plate that groups a tenant's objects; `node` would read as a machine.

NEW kind `layer`: a horizontal band that lies under both tenants and is shared by everything above it. `boundary` cannot do this: a boundary separates one thing from another or encloses something, while a layer is something the two sides stand on together.

NEW kind `boundary`: already asked for in earlier lessons. Used here three ways: a wall across a band (`div-api`, `div-net`, `div-cp`) and a ring around one Pod (`shell`). Its thickness grows: `div-api` thin, `div-net` thicker, `shell` a double wall, `div-cp` the thickest.

NEW kind `control-plane`: already asked for in earlier lessons. Here it is the control plane of each cluster at step `control-plane`. `layer` stays the shared band and is hidden when the clusters appear.

`cluster-1` is not in the blueprint's actor list: the `layer-cp` band cannot shrink to half width (no engine action does that), so at step `control-plane` the band is hidden and `cluster-1` and `cluster-2` stand in its two halves.

## Layout

Grid tiles, x to the right, y towards the viewer. The scene spans 12 by 8 tiles, so it fits a phone. Positions are absolute.

- `red-ns`: at (0, 0), size 5.4 by 2.4, a flat plate.
  - `pods-red`: two Pods at (0.8, 0.7) and (3.0, 0.7), each 1.2 by 1.2. The right one is `untrusted`.
- `blue-ns`: at (6.6, 0), size 5.4 by 2.4, a flat plate.
  - `pods-blue`: two Pods at (7.4, 0.7) and (9.6, 0.7), each 1.2 by 1.2.
- Four bands, each 12 by 1.1, flat and low, 0.2 apart: `layer-api` at (0, 2.8), `layer-net` at (0, 4.1), `layer-kernel` at (0, 5.4), `layer-cp` at (0, 6.7).
- `div-api`: at (5.7, 2.8), 0.2 wide by 1.1 deep, across `layer-api` and low.
- `div-net`: at (5.65, 4.1), 0.3 by 1.1, across `layer-net`, a little taller.
- `shell`: at (2.7, 0.4), 1.8 by 1.8, a ring on the red plate around the Pod at (3.0, 0.7).
- `node-1`: at (3.4, 5.5) when it enters (step `kernel`), size 2.2 by 0.9; it moves to (1.2, 5.5) in step `nodes`.
  - `kubelet-1`: on its top face, 0.6 by 0.6, travels with the node.
- `node-2`: at (6.2, 5.5) when it enters, size 2.2 by 0.9; it moves to (7.6, 5.5) in step `nodes`.
  - `kubelet-2`: on its top face, 0.6 by 0.6, travels with the node.
- `rc`: at (10.2, 5.45), size 1.6 by 1, in the kernel band at the right.
- `cluster-1`: at (0, 6.7), size 5.4 by 1.1. `cluster-2`: at (6.6, 6.7), size 5.4 by 1.1.
- `div-cp`: at (5.7, 0), 0.6 wide by 7.8 deep, the thickest wall, from the back of the plates to the front of the control plane.
- Links, all `selector` (dashed): `leash-1` and `leash-2` from a kubelet down to its own node, a short hop; `link-rc` from `rc` to `shell`, a long line up across the network and API bands.
- `arrows` run across `layer-net` from the red side to the blue side, then back.
- Stickers: each band's sticker at its left end; `red` and `blue` at the front edge of their plates; the three tags of `div-api` stacked above it; the others with short leaders. The `rc` sticker has two lines.

## Steps

"hidden" means not drawn. `arrows` is an effect; it plays only where the table says.

| step | `red-ns`, `blue-ns`, Pods | four bands | `div-api` and tags | `div-net` | `shell`, `rc`, `link-rc` | `node-1`, `node-2` | kubelets and leashes | `layer-cp`, `cluster-1`, `cluster-2`, `div-cp` | `arrows` | counts |
|---|---|---|---|---|---|---|---|---|---|---|
| `tenants` | drawn, Pods ready | all four drawn, no divider | hidden | hidden | hidden | hidden | hidden | `layer-cp` drawn; the rest hidden | cross the network band both ways | shared 4, clusters 1 |
| `api` | drawn | drawn | drawn with `rbac`, `quota`, `psa` | hidden | hidden | hidden | hidden | `layer-cp` drawn | cross the network band | shared 3, clusters 1 |
| `network` | drawn | drawn | drawn | drawn with `defaultDeny` | hidden | hidden | hidden | `layer-cp` drawn | hidden: they stopped at `div-net` | shared 2, clusters 1 |
| `kernel` | drawn | drawn | drawn | drawn | all drawn; `shell` around the right red Pod, `rc` linked to it | drawn in the middle of the kernel band | hidden | `layer-cp` drawn | hidden | shared 1, clusters 1 |
| `nodes` | drawn | drawn | drawn | drawn | drawn | `node-1` at the left under red, `node-2` at the right under blue, each with `dedicated` | drawn, each with a leash to its own node and `ownNodeOnly` on one | `layer-cp` drawn | hidden | shared 1, clusters 1 |
| `control-plane` | drawn | the first three drawn; `layer-cp` hidden | drawn | drawn | drawn | drawn | drawn | `cluster-1` and `cluster-2` drawn, `div-cp` between them with `twoClusters` | hidden | shared 0, clusters 2 |
| `recap` | drawn | as `control-plane` | drawn | drawn | drawn | drawn | drawn | as `control-plane` | hidden | shared 0, clusters 2 |

## Motion

Beat times use the engine's values: enter 940, show 560, hide 420, move 820, pulse 560, ready 520, terminate 560, remove 560, stamp 400, shake 480, hop 420, dim 420, plus 120 between beats that run in order. The `arrows` flow is a runtime effect, not an engine action; allow about 1200 ms for one crossing. No step comes near 8000 ms.

### Opening of `tenants`

This is how step `tenants` plays when it is first reached, since no step comes before it.

1. `enter` `red-ns` and `blue-ns`: the two plates drop in together (940 ms).
2. `enter` `pods-red` and `pods-blue`: the four Pods drop onto the plates (940 ms), after beat 1 and a 120 ms gap. The two Pod pairs start together.
3. `show` `layer-api`, `layer-net`, `layer-kernel`, `layer-cp`: the four bands fade in under both tenants, top to bottom, together (560 ms), after beat 2 and a 120 ms gap.
4. `pulse` `layer-api`, `layer-net`, `layer-kernel`, `layer-cp`: the four bands pulse one after the other to count the shared layers (4 times 560 ms with 120 ms gaps), after beat 3 and a 120 ms gap. The `arrows` flow starts with beat 3. Total about 6.3 s.

### `tenants` -> `api`

1. `enter` `div-api`: the divider drops into the API band between the two plates (940 ms).
2. `show` the tags `rbac`, `quota` and `psa`: the three stickers fade in on the divider together (560 ms), after beat 1 and a 120 ms gap.
3. `pulse` `div-api`: the divider pulses once (560 ms), after beat 2 and a 120 ms gap. The shared count drops to 3. Total about 2.3 s.

### `api` -> `network`

1. `enter` `div-net`: a thicker divider drops into the network band (940 ms). The `arrows` flow runs with it.
2. `shake` `div-net`: the divider shakes as the arrows hit it (480 ms), after beat 1 and a 120 ms gap.
3. `hide` `arrows`: the arrows fade out (420 ms), after beat 2 and a 120 ms gap. The `defaultDeny` sticker shows with beat 1. Total about 2.1 s.

### `network` -> `kernel`

1. `enter` `rc`: the RuntimeClass block drops into the kernel band at the right, with its sticker and the `handler` line (940 ms).
2. `show` `node-1` and `node-2`: the two nodes fade in, side by side in the middle of the band (560 ms). Beats 1 and 2 start together.
3. `show` `link-rc`: the dashed link from `rc` up to the right red Pod fades in (560 ms), after beat 1 and a 120 ms gap.
4. `enter` `shell`: the double ring drops around the right red Pod, with its sticker (940 ms), after beat 3 and a 120 ms gap.
5. `pulse` `shell`: the shell pulses once (560 ms), after beat 4 and a 120 ms gap. Total about 3.4 s.

### `kernel` -> `nodes`

1. `move` `node-1` and its kubelet's place: the node slides left under red (820 ms).
2. `move` `node-2`: the node slides right under blue (820 ms). Beats 1 and 2 start together.
3. `show` the `dedicated` stickers on both nodes (560 ms), after beats 1 and 2 and a 120 ms gap.
4. `enter` `kubelet-1` and `kubelet-2`: a kubelet drops onto each node (940 ms), after beat 3 and a 120 ms gap. The two start together.
5. `show` `leash-1` and `leash-2`: both short dashed leashes fade in with the `ownNodeOnly` sticker (560 ms), after beat 4 and a 120 ms gap. Total about 3.3 s.

### `nodes` -> `control-plane`

1. `hide` `layer-cp`: the shared control plane band fades out (420 ms).
2. `show` `cluster-1`: the red cluster's control plane fades in on the left half (560 ms), after beat 1 and a 120 ms gap.
3. `enter` `cluster-2`: the blue cluster's control plane drops onto the right half (940 ms). Beats 2 and 3 start together.
4. `enter` `div-cp`: the widest divider drops in between the two clusters and runs the whole depth of the scene (940 ms), after beat 3 and a 120 ms gap. The shared count falls to 0 and clusters rises to 2. Total about 3.0 s.

### `control-plane` -> `recap`

1. `pulse` `div-api`: the first divider pulses (560 ms).
2. `pulse` `div-net`: the second divider pulses (560 ms), after beat 1 and a 120 ms gap.
3. `pulse` `shell`: the shell pulses (560 ms), after beat 2 and a 120 ms gap.
4. `pulse` `div-cp`: the last divider pulses (560 ms), after beat 3 and a 120 ms gap. Total about 2.6 s.

## Counts and labels

Counts on the stage (two):

- `shared`, "Layers the tenants share", short "shared", limit 4.
- `cost`, "Clusters to run", short "clusters", limit 2.

Scene label keys (texts in `en.yaml`): `red`, `blue`, `api`, `network`, `nodeKernel`, `controlPlane`, `rbac`, `quota`, `psa`, `defaultDeny`, `sandbox`, `runtimeClass`, `handler`, `kubelet`, `ownNodeOnly`, `dedicated`, `twoClusters`, `shared`.

## Must not show

- A namespace alone drawn as a wall: the namespace plates stay plates. The wall in the API band is `div-api` with its three tags.
- The sandbox shell around a node: `shell` goes round a Pod only.
- A kubelet reading another node's Secrets: each leash stays on its own node.

## Reduced motion and small screens

Each still state shows the four bands and which of them has a divider; the counts line carries "shared" and "clusters".

- `tenants`: four bands, no divider; shared 4, clusters 1.
- `api`: a divider with RBAC, quota and PSA in the API band only; shared 3, clusters 1.
- `network`: dividers in the API and network bands; shared 2, clusters 1.
- `kernel`: as `network`, plus the shell around one Pod and the RuntimeClass linked to it; shared 1, clusters 1.
- `nodes`: as `kernel`, with the nodes split into a red group and a blue group and a leash on each kubelet; shared 1, clusters 1.
- `control-plane`: the control plane band is replaced by two cluster blocks with the widest divider between them; shared 0, clusters 2.
- `recap`: the same picture as `control-plane`.

Where numbered markers replace stickers, the caption list repeats each sticker: the two tenants, the four bands, the three tags, the default-deny divider, the sandbox, the RuntimeClass with its handler, the dedicated nodes, the kubelets with their leashes and the two clusters.
