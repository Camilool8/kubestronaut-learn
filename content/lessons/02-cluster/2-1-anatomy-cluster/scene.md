# Scene brief: 2.1 Anatomy of a cluster

Chapter 01 stayed on one node. This scene steps back until the whole cluster is in view. The floor starts empty and
gains one group at a time: three nodes with their Pods, the control plane plate, the links that all end at the API
server, the optional cloud controller manager, and two add-on Pods. Every link in the scene ends at the API server
block (the one exception is the dashed cloud link, see Layout). The reader counts two things: control plane
components and components on each node.

## Actors

| id | what it is | box kind | icon | sticker (label key) |
|---|---|---|---|---|
| `floor` | the cluster, the whole stage | the scene's `ground` | none | none |
| `node-1`, `node-2`, `node-3` | the three worker nodes | `node` | `node` | Node (`node`) |
| `band-1`, `band-2`, `band-3` | the band along the front edge of each node, standing for the kubelet and the runtime | a thin strip lying on the node's front edge, no kind of its own | none | kubelet · runtime (`nodeBand`) |
| `kp-1`, `kp-2`, `kp-3` | the small kube-proxy tile on each node | `network` | none | kube-proxy (`kubeProxy`) |
| `pod-1`, `pod-2`, `pod-3`, `pod-4` | four Pods spread over the nodes | `pod` | `pod` | none |
| `cp` | the control plane plate | `control-plane` (NEW) | none | Control plane (`controlPlane`); tags static Pods (`tagStatic`), one process (`tagProcess`), managed (`tagManaged`) |
| `api` | the API server, a block on the plate | `controller` | none | API server (`api`) |
| `etcd` | etcd, a block on the plate | `storage` | none | etcd (`etcd`) |
| `sched` | the scheduler, a block on the plate | `controller` | none | scheduler (`scheduler`) |
| `cm` | the controller manager, a block on the plate | `controller` | none | controller manager (`controllerManager`) |
| `ccm` | the cloud controller manager, the dashed fifth block | `ghost` | none | cloud controller manager (`ccm`) |
| `cloud` | a small tile outside the floor | `network` | none | cloud API (`cloud`) |
| `dns` | the DNS add-on Pod | `pod-alt` | `pod` | DNS (`dns`) |
| `cni` | the network plugin add-on Pod | `pod-alt` | `pod` | network plugin (`cni`) |
| `l-kubelet-1`, `l-kubelet-2`, `l-kubelet-3` | links from each node's band to `api` | link, style `owner` | none | none |
| `l-sched`, `l-cm` | links from `sched` and `cm` to `api` | link, style `owner` | none | none |
| `l-dns`, `l-cni` | links from the two add-on Pods to `api` | link, style `owner` | none | none |
| `l-cloud` | the dashed link from `ccm` to `cloud` | link, style `selector` (dashed) | none | none |

NEW kind `control-plane`: the plate the control plane components stand on. It is the kind that lessons 0.5, 1.6 and
12.3 also ask for. `node` reads as a machine that runs Pods, and the control plane must not look like a worker node
(see Must not show). `controller` (amber) means "keeps Pods running to a spec" and belongs to the blocks on the plate,
not to the plate itself. If one of those lessons is built first, reuse its `control-plane` unchanged.

No new icon is needed.

## Layout

The floor is 10.2 by 8 tiles; the two outside tiles sit to its left and right, so the whole scene spans about 15 by
8 tiles. Units are grid tiles, x to the right, y towards the viewer. The nodes run along the back, the control plane
plate sits in front of them in the middle, so every link from a node falls straight to the API server without
crossing a component.

- `floor`: x 0, y 0, size 10.2 by 8.
- `node-1`: x 0, y 0, size 3.2 by 2.6, height about 0.4. `node-2`: x 3.5, y 0. `node-3`: x 7.0, y 0. Same size.
- `band-N`: on the front edge of `node-N`, x node + 0.2, y 2.0, size 2.8 by 0.45, flat. It shows the sticker `nodeBand`.
- `kp-N`: x node + 2.3, y 0.3, size 0.8 by 0.6, height about 0.3.
- `pod-1`: x 0.3, y 0.5. `dns`: x 1.3, y 0.5 (on `node-1`). `pod-2`: x 3.8, y 0.5. `cni`: x 4.8, y 0.5 (on `node-2`). `pod-3`: x 7.3, y 0.5. `pod-4`: x 8.3, y 0.5 (on `node-3`). All 0.9 by 0.9, height about 0.5.
- `cp`: plate at x 2.8, y 4.0, size 4.8 by 3.6, height about 0.3. It sits in the middle of the floor, below the nodes. The tag (`tagStatic`, `tagProcess`, `tagManaged`) sits on the plate's front edge, x 4.6, y 7.2.
- `api`: x 3.1, y 4.4, size 1.6 by 1.0, height about 0.6. `etcd`: x 5.2, y 4.4, size 1.2 by 1.0.
- `sched`: x 3.1, y 6.2, size 1.6 by 0.9. `cm`: x 5.2, y 6.2, size 1.2 by 0.9.
- `ccm`: x 6.6, y 5.3, size 0.9 by 0.9, flat, dashed outline, on the plate's right edge. Absent until `cloud`.
- `cloud`: x 11.4, y 5.2, size 1.3 by 1.0, outside the floor on its right. Absent until `cloud`.
- Links, all drawn above the plates:
  - Each of `l-kubelet-1..3` runs from the middle of the front edge of `band-N` to the back edge of `api`; `l-sched` runs from the back of `sched` to the front of `api`; `l-cm` from `cm` to the front-right of `api`, passing below `etcd`.
  - `l-dns` and `l-cni` run from their Pods to the back edge of `api`. They cross the band of their node. Spread the five end points along the back edge of `api` (x 3.3 for `dns`, 3.7 for node 1, 4.0 for `cni`, 4.3 for node 2, 4.6 for node 3) so no two lines end on the same spot.
  - `l-cloud` is the only link that does not end at `api`. It runs from `ccm` to `cloud` across the empty front right of the floor, dashed.
- No link joins `sched` or `cm` to a node, and no link touches `etcd`.

## Steps

"absent" means not on stage. "lit" is the highlighted look of 1.5; `api` stays lit from `hub` on.

| step | node-N, band-N, kp-N, pod-N | cp, api, etcd, sched, cm | l-kubelet-N, l-sched, l-cm | ccm, cloud, l-cloud | dns, cni, l-dns, l-cni | tag on cp |
|---|---|---|---|---|---|---|
| `nodes` | on stage: three nodes, each with its band, its kube-proxy tile and its Pod; `pod-1..4` ready | absent | absent | absent | absent | none |
| `control-plane` | as above | `cp` on stage with the four blocks, none lit | absent | absent | absent | none |
| `hub` | as above | as above, `api` lit | all on stage: the five links ending at `api` | absent | absent | none |
| `cloud` | as above | as above, `api` lit | as above | `ccm` dashed on the plate edge, `cloud` outside the floor, `l-cloud` dashed | absent | none |
| `addons` | as above | as above | as above | as above | `dns` and `cni` on their nodes, `pod-alt` look; `l-dns`, `l-cni` on stage | none |
| `how-it-runs` | as above | as above | as above | as above | as above | `tagStatic`, then `tagProcess`, then `tagManaged`; at rest `tagManaged` |
| `recap` | as above | as above, `api` lit | as above | as above | as above | `tagManaged` stays |

## Motion

All durations use the engine values: enter 940, show 560, hide 420, move 820, pulse 560, ready 520, stamp 400, plus
120 between sequential beats. Every step stays under 8000 ms. Beats run in order unless noted. Times are start times
in ms from the start of the step.

### Intro (before `nodes`)

1. `enter` `node-1`: the first node plate lands on the empty floor, 940 ms. Starts at 0.
2. `enter` `node-2`: starts at 1060.
3. `enter` `node-3`: starts at 2120. Ends at 3060.
4. `show` `band-1`, `band-2`, `band-3`, `kp-1`, `kp-2`, `kp-3`: the bands naming kubelet and runtime and the kube-proxy tiles, all together, 560 ms. Starts at 3180. Ends at 3740.
5. `enter` `pod-1`: a Pod lands on its node, 940 ms. Starts at 3860.
6. `enter` `pod-2`: starts at 4340, while `pod-1` settles.
7. `enter` `pod-3`: starts at 4820, while `pod-2` settles.
8. `enter` `pod-4`: starts at 5300. Ends at 6240. Beats 5 to 8 overlap in that way.

### `nodes` -> `control-plane`

1. `enter` `cp`: the control plane plate lands in the middle of the floor, 940 ms. Starts at 0.
2. `enter` `api`: starts at 1060.
3. `enter` `etcd`: starts at 2120.
4. `enter` `sched`: starts at 3180.
5. `enter` `cm`: starts at 4240. Ends at 5180. No beat overlaps another.

### `control-plane` -> `hub`

1. `pulse` `api`: the API server lights up and stays lit, 560 ms. Starts at 0.
2. `show` `l-kubelet-1`: the link from the first node ends at `api`, 560 ms. Starts at 680.
3. `show` `l-kubelet-2`: starts at 1360.
4. `show` `l-kubelet-3`: starts at 2040.
5. `show` `l-sched`: the scheduler's link, starts at 2720.
6. `show` `l-cm`: the controller manager's link, starts at 3400. Ends at 3960.

### `hub` -> `cloud`

1. `show` `ccm`: the dashed fifth block appears at the plate edge, 560 ms. Starts at 0.
2. `show` `cloud`: the tile outside the floor, 560 ms. Starts at 0, overlapping beat 1.
3. `show` `l-cloud`: the dashed link, 560 ms. Starts at 680. Ends at 1240.

### `cloud` -> `addons`

1. `enter` `dns`: the DNS Pod lands on its node, 940 ms. Starts at 0.
2. `enter` `cni`: the network plugin Pod lands on its node, 940 ms. Starts at 1060.
3. `show` `l-dns`: its link to `api`, 560 ms. Starts at 2120.
4. `show` `l-cni`: starts at 2800. Ends at 3360. No beat overlaps another.

### `addons` -> `how-it-runs`

1. `stamp` `cp`: the tag static Pods lands on the plate, 400 ms. Starts at 0.
2. `stamp` `cp`: the tag one process replaces it, 400 ms. Starts at 2520, after a 2000 ms hold so the first tag can be read.
3. `stamp` `cp`: the tag managed replaces it, 400 ms. Starts at 5040. Ends at 5440. Nothing else on the floor moves.

### `how-it-runs` -> `recap`

1. `pulse` `api`: the API server pulses once, 560 ms. Starts at 0. Nothing else moves.

## Counts and labels

Two counts on the stage, in this order:

- control plane (`cp`), no limit or floor: 0, 4, 4, 4, 4, 4, 4. The cloud controller manager is optional and not counted.
- on each node (`nodeparts`), no limit or floor: 3, 3, 3, 3, 3, 3, 3.

Scene labels: `node` = Node, `nodeBand` = kubelet · runtime, `kubeProxy` = kube-proxy, `controlPlane` = Control plane,
`tagStatic` = static Pods, `tagProcess` = one process, `tagManaged` = managed, `api` = API server, `etcd` = etcd,
`scheduler` = scheduler, `controllerManager` = controller manager, `ccm` = cloud controller manager, `cloud` = cloud
API, `dns` = DNS, `cni` = network plugin.

## Must not show

- Any link that bypasses the API server: scheduler to kubelet, controller manager to etcd.
- Docker as the runtime: the band says kubelet and runtime only.
- The control plane drawn on a worker node plate.
- The cloud controller manager as a solid, required block: it stays dashed and flat.

## Reduced motion and small screens

Each still picture must read by which groups are on the floor (nodes; nodes and control plane; plus links; plus
add-ons) and by every link ending at one block. The counts line carries control plane and on each node
at every step, so the numbers do not depend on the stickers.

- `nodes`: three node plates with their bands, kube-proxy tiles and Pods; nothing else. Counts 0 and 3.
- `control-plane`: plus the control plane plate with four blocks in the middle. Counts 4 and 3.
- `hub`: plus the lit API server and the links from the three nodes, the scheduler and the controller manager, all ending at it. Counts 4 and 3.
- `cloud`: as `hub`, plus the dashed block at the plate edge and its dashed link to the cloud tile. Counts 4 and 3.
- `addons`: as `cloud`, plus two differently outlined Pods on the nodes, each linked to the API server. Counts 4 and 3.
- `how-it-runs`: as `addons`, with the tag `managed` on the plate; the earlier tags are not drawn. Counts 4 and 3.
- `recap`: as `how-it-runs`.

The dashed cloud link is the one line that does not end at the API server. Under reduced motion it stays dashed, so it
is not read as one of the links that do.
