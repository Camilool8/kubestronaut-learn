# Scene brief: 18.5 Multi-cluster, edge and VMs

## Actors

| id | What it is | Box kind | Icon | Sticker |
|---|---|---|---|---|
| `map` | A wide outline that is the stage: the map the clusters stand on. Drawn at every step | `region-map` (NEW) | none | none |
| `cluster-a` | Cluster in region A: a node plate holding `pods`, with `control-plane` on it. Drawn at every step | `node` | `node` | `regionA` ("Region A") |
| `control-plane` | A small block on each cluster's plate that stands for its API. Asked for earlier | `control-plane` (NEW, already asked for) | `api` (already asked for) | none |
| `pods` | Two or three ordinary Pods on each cluster's plate | `pod` | `pod` | none |
| `cluster-b` | Cluster in region B, same drawing as `cluster-a`, holding `orders`. From step `regions` | `node` | `node` | `regionB` ("Region B") |
| `orders` | The Service `orders` on `cluster-b` with its Pods. From step `regions` | `network` | `svc` | none (the name is on `req`) |
| `cards` | Three assumption cards in a row: `card-cluster`, `card-network`, `card-containers`. A card is struck when its assumption is dropped: dimmed to 0.4 with a strike line across it | `config` | none | `oneCluster` ("one cluster"), `goodNetwork` ("good network"), `containers` ("containers") |
| `repo` | A Git repository with a line to each cluster. From step `regions` | `storage` | none | `git` ("Git") |
| `req` | A request bead that starts on a Pod of `cluster-a`. Steps `regions` and `mcs` | none (bead) | none | `noSuchName` ("no such name") at step `regions`; `clustersetLocal` ("orders.shop.svc.clusterset.local") at step `mcs` |
| `export` | Card on `cluster-b` | `config` | none | `serviceExport` ("ServiceExport") |
| `import` | Card on `cluster-a` | `config` | none | `serviceImport` ("ServiceImport") |
| `name` | A frame around `cluster-a`, `cluster-b` and the two cards: the group that shares the Service | none (a dashed frame) | none | `clusterSet` ("ClusterSet") |
| `sites` | 14 tiny node blocks round the map (a sample of the 100 in the count): `site-1` to `site-14`, each on a `thin-link` to the map's middle. From step `edge` | `node` | `node` | `edgeSite` ("edge site") on `site-7`; `thinLink` ("thin link") on its line |
| `thin-link` | A dashed line from a site to the middle of the map that can break: it is drawn with a gap, and a break is the line shown cut | `thin-link` (NEW) | none | `thinLink` ("thin link"); `offline` ("offline") while `site-7`'s line is cut |
| `desired` | A card on `site-7`. From step `offline` | `config` | none | `lastKnownState` ("last known desired state") |
| `resync` | A small arrow along `site-7`'s restored line. Step `offline` | none (an arrow) | none | `resync` ("resync") |
| `vm` | A block with its own operating system layer inside: an `os` box drawn inside a `container` box. From step `vms` | `vm` (NEW), with `os` (asked for in 0.1) inside a `container` | none | `vm` ("VM") |
| `vm-pod` | A Pod outline wrapped round `vm`, placed on the node of `cluster-a` | `pod` | `pod` | `virtLauncherPod` ("virt-launcher Pod") |
| `kubectl` | A tool block under the map's middle. From step `common-language` | `app` (NEW, already asked for) | none | `kubectl` ("kubectl") |
| `kubectl-links` | Four solid lines from `kubectl`: to `cluster-a`, `cluster-b`, `site-7` and `vm-pod`, all of the same kind (link style `mount`, solid, so they differ from the dashed `thin-link`) | none (link style `mount`) | none | `oneApi` ("one API") on the group |

NEW kind `region-map`: a wide, flat outline that holds clusters as places on a map. `node` is a plate for Pods, not a
territory, and `ghost` is a dashed slot for something missing; nothing existing frames a whole geography. (Asked for in
17.4.)

NEW kind `thin-link`: a dashed line that can break. The three link styles (`owner`, `selector`, `mount`) all join an
owner to what it owns or selects; none says "a weak connection that may fail", and none can be drawn cut.

NEW kind `vm`: a block with its own operating system layer inside. `container` is a process in a Pod and has no layer of
its own; lesson 0.1 asked for `os`, which is reused inside a `container` box, and `vm` is the wrapper that gives the
two a distinct look from a normal container.

Already asked for in earlier lessons and reused: `control-plane`, `app`, `os` and icon `api`. No NEW icon.

## Layout

Grid tiles, x to the right, y towards the viewer. The map spans 12 by 8 tiles, so it fits a phone.

- `map`: at (0, 0), size 12 by 8.
- `cards`: a row at y = 0.2, each 3.4 by 1.0: `card-cluster` at x = 0.4, `card-network` at x = 4.3, `card-containers` at x = 8.2.
- `cluster-a`: at (4.0, 3.2) at step `one-cluster`, in the middle of the map. It moves to (1.5, 3.2) at step `regions`. Size 4.0 by 2.4, with `control-plane` at (+0.2, +0.2), 1.0 by 1.0, and `pods` at (+1.6, +0.8) and (+2.6, +0.8), each 0.8 by 0.8.
- `cluster-b`: at (6.5, 3.2), size 4.0 by 2.4, with `control-plane` at (+0.2, +0.2) and `orders` at (+1.6, +0.8), 1.8 by 1.0.
- `repo`: at (5.0, 1.5), size 2.0 by 1.0, lines down to both clusters.
- `req`: starts at (2.6, 4.2) on a Pod of `cluster-a`, 0.4 by 0.4. At step `regions` it travels to (5.6, 4.4), the gap between the clusters, and stops. At step `mcs` it continues to (7.9, 4.4) at `orders`.
- `import`: at (2.0, 5.1), size 1.4 by 0.7, inside `cluster-a`. `export`: at (7.0, 5.1), size 1.4 by 0.7, inside `cluster-b`.
- `name`: a dashed frame at (1.2, 2.9), size 9.6 by 3.4, round both clusters.
- `sites`: each 0.8 by 0.6. Bottom row at y = 7.0, x = 0.8, 2.8, 4.8, 6.8, 8.8, 10.4 (`site-1` to `site-6`). Left column at x = 0.2, y = 1.8, 3.0, 4.2, 5.4 (`site-7` to `site-10`). Right column at x = 11.0, y = 1.8, 3.0, 4.2, 5.4 (`site-11` to `site-14`). `site-7` is the one whose line breaks.
- `thin-link`: from each site to the middle of the map at (6.0, 4.0), dashed.
- `desired`: at (0.2, 2.4) above `site-7`, size 1.6 by 0.6. `resync`: an arrow along `site-7`'s line, 1.0 long.
- `vm`: size 1.2 by 1.0. Enters at (3.2, 1.4) above `cluster-a`; rests at (+1.6, +0.5) on `cluster-a`'s plate, left of the two `pods`. `vm-pod` is the outline round it, 1.6 by 1.4.
- `kubectl`: at (5.0, 6.0), size 2.0 by 0.8. `kubectl-links`: to `cluster-a`, `cluster-b`, `site-7` and `vm-pod`.

## Steps

"hidden" means not drawn. "struck" is the card dimmed to 0.4 with a strike line.

| step | `cards` | `cluster-a` | `cluster-b` and `orders` | `repo` | `req` | `export`, `import`, `name` | `sites` and `thin-link` | `desired`, `resync` | `vm`, `vm-pod` | `kubectl`, `kubectl-links` | counts |
|---|---|---|---|---|---|---|---|---|---|---|---|
| `one-cluster` | three cards, none struck | drawn at (4.0, 3.2), in the middle | hidden | hidden | hidden | hidden | hidden | hidden | hidden | hidden | dropped 0, clusters 1 |
| `regions` | `card-cluster` struck | drawn at (1.5, 3.2) | drawn, `orders` inside | drawn, lines to both | at the gap, `noSuchName` | hidden | hidden | hidden | hidden | hidden | 1, 2 |
| `mcs` | `card-cluster` struck | drawn | drawn | drawn | at `orders`, `clustersetLocal` | all drawn with their stickers | hidden | hidden | hidden | hidden | 1, 2 |
| `edge` | `card-cluster` and `card-network` struck | drawn | drawn | drawn | hidden | drawn | 14 sites on dashed lines, `site-7`'s line cut and `thinLink`, `offline` stickers | hidden | hidden | hidden | 2, 100 |
| `offline` | two struck | drawn | drawn | drawn | hidden | drawn | all lines up, `site-7` reconnected | `desired` drawn on `site-7`, `resync` arrow on its line | hidden | hidden | 2, 100 |
| `vms` | all three struck | drawn | drawn | drawn | hidden | drawn | drawn | drawn | `vm` inside `vm-pod` on `cluster-a`'s plate | hidden | 3, 100 |
| `common-language` | all three struck | drawn | drawn | drawn | hidden | drawn | drawn | drawn | drawn | `kubectl` drawn, four lines, `oneApi` | 3, 100 |
| `recap` | all three struck | drawn | drawn | drawn | hidden | drawn | drawn | drawn | drawn | drawn, four lines, `oneApi` | 3, 100 |

## Motion

Each move starts from the end state of the earlier step. Beats run one after the other, 120 ms apart, except where a
beat says it overlaps.

### `one-cluster` -> `regions`

1. `move` `cluster-a`: slides from the middle to the left to make room.
2. `enter` `cluster-b`: the second cluster, in region B, drops in with `orders` inside. `dim` of beat 3 overlaps it.
3. `dim` `card-cluster`: the "one cluster" assumption is struck. Starts with beat 2.
4. `enter` `repo`: the Git repository drops in between and above the two clusters.
5. `show` `repo`: its two lines to the clusters fade in.
6. `enter` `req`: the request bead appears on a Pod of `cluster-a`.
7. `move` `req`: it travels toward region B and stops in the gap.
8. `shake` `req`: it cannot go on.
9. `show` `req`: its `noSuchName` sticker fades in.

### `regions` -> `mcs`

1. `enter` `export`: the card drops into `cluster-b`.
2. `enter` `import`: the card drops into `cluster-a`. Starts together with beat 1.
3. `hide` `req`: the `noSuchName` sticker fades. Overlaps beat 4.
4. `show` `name`: the ClusterSet frame and the `clustersetLocal` sticker fade in.
5. `move` `req`: it resolves and crosses to `orders`.
6. `pulse` `orders`: the Service answers.

### `mcs` -> `edge`

1. `hide` `req`: the request bead fades. Overlaps beat 2.
2. `dim` `card-network`: the "good network" assumption is struck. Starts with beat 1.
3. `enter` `sites` (bottom row, `site-1` to `site-6`): the sites drop in.
4. `enter` `sites` (left column, `site-7` to `site-10`): starts 300 ms after beat 3 begins.
5. `enter` `sites` (right column, `site-11` to `site-14`): starts 300 ms after beat 4 begins.
6. `show` `thin-link`: the dashed lines fade in, from each site to the middle.
7. `shake` `thin-link` (`site-7`'s): the line wavers.
8. `hide` `thin-link` (`site-7`'s): the line is cut.
9. `pulse` `site-7`: its site stays drawn.

### `edge` -> `offline`

1. `show` `desired`: the last known desired state card appears on `site-7`.
2. `pulse` `site-7`: the site stays drawn, as it was.
3. `show` `thin-link` (`site-7`'s): the line returns.
4. `show` `resync`: the sync arrow appears on the line.
5. `pulse` `resync`: it runs along the line.
6. `remove` `resync`: the arrow lifts and fades when the site has caught up. Its sticker goes with it.

### `offline` -> `vms`

1. `enter` `vm`: the VM block, with its OS layer, drops in above `cluster-a`.
2. `show` `vm-pod`: the Pod outline wraps round it.
3. `move` `vm-pod`: the wrapped VM travels onto `cluster-a`'s plate beside the ordinary Pods.
4. `dim` `card-containers`: the "containers" assumption is struck. Starts with beat 3.
5. `pulse` `vm-pod`: the VM is placed.

### `vms` -> `common-language`

1. `enter` `kubectl`: the kubectl block drops in under the middle of the map.
2. `show` `kubectl-links`: the lines to `cluster-a` and `cluster-b`.
3. `show` `kubectl-links`: the line to `site-7`.
4. `show` `kubectl-links`: the line to `vm-pod`.
5. `show` `kubectl-links`: the `oneApi` sticker fades in.
6. `pulse` `kubectl`: one tool, four targets.

### `common-language` -> `recap`

1. `pulse` `map`: the whole map answers at once. Nothing else changes.

## Counts and labels

- `dropped` ("Assumptions dropped"): 0 to 3, limit 3.
- `clusters` ("Clusters on the map"): 1 to 100, limit 100. The map draws 14 sites as a sample of the hundred.
- Labels: `oneCluster`, `goodNetwork`, `containers`, `regionA`, `regionB`, `noSuchName`, `serviceExport`, `serviceImport`, `clusterSet`, `clustersetLocal`, `edgeSite`, `thinLink`, `offline`, `lastKnownState`, `resync`, `vm`, `virtLauncherPod`, `kubectl`, `git`, `oneApi`.

## Must not show

- Pods of a disconnected site rescheduled to the data centre: when `site-7`'s line is cut, its Pods stay on `site-7`.
- A VM running outside any Pod: `vm` is always inside `vm-pod`.
- A vendor logo.

## Reduced motion and small screens

Each step still shows the map with its clusters, which links are up and which assumption cards are struck. `one-cluster`
shows one cluster and three open cards; `regions` two clusters, the request stopped at the gap with `noSuchName` and
`card-cluster` struck; `mcs` the export and import cards, the ClusterSet frame and the resolved name; `edge` the ring of
sites with `site-7`'s line cut and two cards struck; `offline` the same site back on its line with the desired-state
card and the sync arrow; `vms` the VM in its Pod beside ordinary Pods and all three cards struck; `common-language` and
`recap` the four kubectl lines. Where the stickers become numbered markers, the caption list repeats each sticker's
text, and the card strikes are shown by the strike line, not by the dimming alone.
