# Scene brief: 14.8 Distributions, managed services and conformance

## Actors

A stack of seven job cards on the left, a divider that slides up the stack, and three small clusters on the right.
Each cluster has a bar on top that is the Kubernetes API.

| id | What it is | Box kind | Icon | Sticker |
|---|---|---|---|---|
| `stack` | Seven job cards, top to bottom: `machines`, `operating system`, `etcd backups`, `upgrades`, `control plane`, `runtime`, `add-ons`. The order is chosen so the divider rises past two cards, then three more, then stops | `config`, one block per card | none | the card's name: `machines`, `operatingSystem`, `etcdBackups`, `upgrades`, `controlPlane`, `runtime`, `addOns` |
| `divider` | A horizontal bar across the stack that moves up. Cards above it are yours, cards below it are done for you | `boundary` (NEW) | none | `yours` above the bar, `doneForYou` below it |
| `apibar-1`, `apibar-2`, `apibar-3` | One bar on top of each cluster. Same size, colour and sticker | `control-plane` (NEW), drawn as a flat bar | `api` (NEW) | `kubernetesApi` ("Kubernetes API") on each |
| `c1` | The first cluster: a node plate with a small control plane block and two small node blocks | `node` | `node` | badge `kubeadm` |
| `c2` | The second cluster, same shape | `node` | `node` | badge `distribution` |
| `c3` | The third cluster, same shape | `node` | `node` | badge `managed` |
| `glass` | A frosted pane over the control plane block of `c3`: a translucent slab with a hatch-free pale top | sticker on `c3`'s control plane | none | none |
| `balance` | A two-pan scale: a post, a beam and two pans | `balance` (NEW) | none | `control` on one pan, `time` on the other |
| `gate` | A gate across the three clusters' tops that the clusters pass under | `gate` (NEW, asked for in 9.2) | none | `conformanceTests` ("conformance tests") |
| `stamp-1`, `stamp-2`, `stamp-3` | One stamp on the front of each cluster | sticker | none | `certified` ("Certified Kubernetes") |
| `plugs-1`, `plugs-2`, `plugs-3` | Three chips under each cluster: storage, load balancer, network. A cluster's chips carry a notch pattern (one, two or three notches along the front edge) that differs from the other clusters', so the sets differ by shape, not by colour | `storage` for the storage chip, `network` for the other two | `sc` for storage, `svc` for load balancer, none for network | `storage`, `loadBalancer`, `network` on the chips, and `platformSpecific` once, under each set |

NEW kind `boundary`: asked for earlier. A bar that separates two regions of the scene and can move; no existing kind is a
line across other blocks.

NEW kind `control-plane`: asked for earlier. The vocabulary reserves a look for control plane components but defines no
kind. Here it is a flat bar for the API.

NEW kind `balance`: a two-pan scale for a trade-off, with a beam that tilts. No existing kind shows a trade-off. There is
no gauge in the vocabulary, so a gauge cannot stand in; a needle would not show two things weighed against each other.

NEW kind `gate`: asked for in 9.2. An arch that things pass under; no existing kind is a checkpoint.

NEW icon `api`: asked for earlier. The upstream community icon for the API; no existing icon stands for it.

No new link style. No link is drawn in this scene.

## Layout

Grid tiles, x to the right, y towards the viewer. The scene spans about 12 by 6.5 tiles, so it fits a phone. Positions
are absolute.

- `stack`: seven cards, each 4.4 wide by 0.65 deep, at x = 0.4, y = 0.4 + 0.8 per card from the top: `machines` 0.4,
  `operating system` 1.2, `etcd backups` 2.0, `upgrades` 2.8, `control plane` 3.6, `runtime` 4.4, `add-ons` 5.2.
- `divider`: x = 0.3, size 4.6 by 0.1. Rest positions by step: `upstream` y = 5.95; `distribution` y = 4.3;
  `managed` y = 1.9, held to the end. `yours` sticker above its bar, `doneForYou` below.
- `apibar-1`, `apibar-2`, `apibar-3`: size 2.0 by 0.5 at y = 1.5, x = 5.4, 7.6 and 9.8.
- `c1`, `c2`, `c3`: size 2.0 by 1.6 at y = 2.2, x = 5.4, 7.6 and 9.8. Each holds a control plane block (1.2 by 0.6)
  at its back and two node blocks (0.8 by 0.6) at its front. Badges above each block.
- `glass`: on `c3`'s control plane block, size 1.4 by 0.8.
- `balance`: at x = 6.4, y = 4.3, size 4.0 by 1.8. Hidden until `trade`, hidden again from `conformance`.
- `gate`: at x = 5.2, y = 0.3, size 6.8 by 0.9, across the three bars. Hidden except in `conformance`.
- `stamp-1`, `stamp-2`, `stamp-3`: at the front face of each cluster, size 0.8 by 0.8, at (6.0, 3.6), (8.2, 3.6),
  (10.4, 3.6).
- `plugs-1`, `plugs-2`, `plugs-3`: three chips each 0.6 by 0.6 with 0.1 between them, at y = 4.3, x = 5.9, 8.1 and
  10.3. `platformSpecific` sticker below each set.
- No links. Stickers: stack names on their cards, `kubernetesApi` above each bar, badges above each cluster.

## Steps

"hidden" means not drawn. "dimmed" means drawn at 0.4 opacity.

| step | `stack` | `divider` | `apibar-1..3` | `c1` | `c2` | `c3` and `glass` | `balance` | `gate` and stamps | plugs | counts |
|---|---|---|---|---|---|---|---|---|---|---|
| `upstream` | seven cards, all full | y = 5.95, below the stack | `apibar-1` drawn; `apibar-2..3` hidden | drawn | hidden | hidden | hidden | hidden | hidden | yours 7, certified 1 |
| `distribution` | `runtime` and `add-ons` dimmed; five full | y = 4.3 | `apibar-1`, `apibar-2` drawn | drawn | drawn | hidden | hidden | hidden | hidden | yours 5, certified 2 |
| `managed` | `control plane`, `upgrades`, `etcd backups`, `runtime`, `add-ons` dimmed; `machines` and `operating system` full | y = 1.9 | all three drawn | drawn | drawn | drawn, `glass` over its control plane | hidden | hidden | hidden | yours 2, certified 3 |
| `trade` | as `managed` | y = 1.9 | all three | drawn | drawn | drawn with `glass` | drawn, beam level | hidden | hidden | yours 2, certified 3 |
| `conformance` | as `managed` | y = 1.9 | all three, the same | drawn | drawn | drawn with `glass` | hidden | `gate` drawn; three stamps drawn | hidden | yours 2, certified 3 |
| `not-covered` | as `managed` | y = 1.9 | all three, the same | drawn | drawn | drawn with `glass` | hidden | `gate` hidden; stamps stay | drawn, one set per cluster | yours 2, certified 3 |
| `recap` | as `managed` | y = 1.9 | all three, the same | drawn | drawn | drawn with `glass` | hidden | stamps stay | drawn | yours 2, certified 3 |

## Motion

All moves keep the divider and the three clusters in place after the step. Beats run in order, 120 ms apart, except
where a line says it overlaps.

### `upstream` -> `distribution`

1. `move` `divider` up 1.65 tiles to y = 4.3 (820 ms): the line between yours and done for you rises.
2. `dim` `stack` cards `runtime` and `add-ons` (420 ms): they are done for you now. Overlaps beat 1, starting with it.
3. `enter` `c2` with its badge and `apibar-2` (940 ms): the second cluster appears beside the first.

### `distribution` -> `managed`

1. `move` `divider` up 2.4 tiles to y = 1.9 (820 ms): it passes control plane, upgrades and etcd backups.
2. `dim` `stack` cards `control plane`, `upgrades` and `etcd backups` (420 ms): overlaps beat 1, starting with it.
3. `enter` `c3` with its badge and `apibar-3` (940 ms).
4. `show` `glass` over `c3`'s control plane (560 ms): you cannot see inside it.

### `managed` -> `trade`

1. `show` `balance` (560 ms): beam level.
2. `move` the beam of `balance` to tilt towards `time` (820 ms): the more the divider is raised, the more the time pan
   goes down; the control pan goes up.
3. `pulse` `balance` (560 ms): the trade, once.

### `trade` -> `conformance`

1. `hide` `balance` (420 ms).
2. `show` `gate` (560 ms): the test gate stands over the three clusters.
3. `pulse` `gate` (560 ms): the tests run. Overlaps beat 4 at its start.
4. `stamp` `stamp-1`, `stamp-2`, `stamp-3` (400 ms each, 120 ms apart): each cluster takes the same stamp.
5. `pulse` `apibar-1`, `apibar-2`, `apibar-3` together (560 ms): the bars are the same.

### `conformance` -> `not-covered`

1. `hide` `gate` (420 ms). The stamps stay.
2. `show` `plugs-1` (560 ms): the first cluster's three chips.
3. `show` `plugs-2` (560 ms) and `show` `plugs-3` (560 ms): each set has a different notch pattern. Beats 2 and 3 overlap by half.
4. `pulse` `apibar-1`, `apibar-2`, `apibar-3` together (560 ms): the bars have not changed.

### `not-covered` -> `recap`

1. `pulse` `divider` (560 ms): the final position.
2. `pulse` `apibar-1`, `apibar-2`, `apibar-3` together (560 ms): the certified on top. Beats 1 and 2 overlap.

## Counts and labels

- Counts on the stage: `yours` "Jobs you still do yourself", max 7; `same` "Clusters certified for the required APIs", max 3. Facts card title
  "Seven jobs".
- Scene labels: `machines`, `operatingSystem`, `runtime`, `controlPlane`, `upgrades`, `etcdBackups`, `addOns`,
  `yours`, `doneForYou`, `kubernetesApi`, `kubeadm`, `distribution`, `managed`, `control`, `time`,
  `conformanceTests`, `certified`, `storage`, `loadBalancer`, `network`, `platformSpecific`.

## Must not show

- A real vendor's logo or name on a cluster.
- A certified cluster whose API bar differs from the others.
- The managed control plane's etcd in the user's hands: nothing inside `glass` is readable, and no etcd snapshot icon
  appears near `c3`.
- Hue alone as a difference between the plug sets: they differ by shape.

## Reduced motion and small screens

Each step still shows the stack with the divider's position and the three clusters' API bars (or the one or two that
exist at that step). Under reduced motion every action is a short fade: the divider fades out and in at its new
position. With numbered markers in place of stickers, the markers number the stack cards, the divider, the API bars and
the cluster badges, and the caption list repeats them.
