# Scene brief: 2.6 The node

## Actors

| id | What it is | Box kind | Icon | Sticker |
|---|---|---|---|---|
| `api` | The API server, drawn as the hub at the top. Every link of the scene ends here | `control-plane` (NEW) | none | `api` ("API server") |
| `nc` | The node controller, a small block beside `api`. Hidden until step `not-ready` | `controller` | none | `nodeController` ("node controller") |
| `node-1` | The large node. A band along its front edge, a state sticker and a taint tag | `node` | `node` | `node1` ("node-1"); band `band` ("kubelet · runtime"); state sticker `notReady` ("NotReady") at step `not-ready` only; taint tag `taint` ("taint: unreachable") at step `not-ready` only |
| `node-2` | The small node beside it, with a shorter band | `node` | `node` | `node2` ("node-2"); band `band` |
| `p1`, `p2` | The two Pods on `node-1` | `pod` | `pod` | none |
| `p3` | The one Pod on `node-2` | `pod` | `pod` | none |
| `kp-1`, `kp-2` | The kube-proxy tile on each node | `network` | none | `kubeProxy` ("kube-proxy") |
| `rules-1`, `rules-2` | A small tile beside each kube-proxy tile | `config` | none | `rules` ("rules") |
| `lease-1`, `lease-2` | Small cards on the top face of `api`, one per node | `config` | none | `lease1` ("Lease node-1"), `lease2` ("Lease node-2") |
| `pulse-1`, `pulse-2` | The heartbeat: a small marker that travels from a node's kubelet band to `api` | `token` (NEW) | none | `beat` ("heartbeat") |
| `status` | A card beside `node-1` with four rows | `config` | none | rows `stAddresses`, `stCapacity`, `stAllocatable`, `stConditions`; the Ready row is `readyTrue` ("Ready: True") or `readyUnknown` ("Ready: Unknown") |
| `link-1`, `link-2` | The link from each node's kubelet band to `api` | link (solid, as the `mount` style) | none | none |
| `watch-1`, `watch-2` | The line from each kube-proxy tile to `api`. Hidden until step `kube-proxy` | link (dashed, as the `selector` style) | none | none |

NEW kind `control-plane`: the role of the API server, the one place every part of the cluster talks to. `controller`
(amber) is for things that keep Pods running to a spec, `node` is a machine that Pods stand on, and `network` means
traffic; none of them reads as the hub of the cluster.

NEW element `token`, first used by lesson 1.5 (reuse it unchanged if 1.5 is built first): a small marker that
travels. Nothing in the vocabulary moves along a link: a link is a fixed line and a `flow` of beads is a runtime
effect, not an actor that rests at a place. As an actor it works with `show`, `move`, `hide`, and the camera frames
where it rests. Here it travels from a kubelet band to `api`.

No new icon is needed. The blueprint gives `api`, `nc` and the cards no icon. The two link styles reuse the existing
`mount` and `selector` lines for a heartbeat link and a watch line; the builder decides whether either needs its own
style.

## Layout

Grid tiles, x to the right, y towards the viewer. The floor is about 12 by 8 tiles, plus the links that run just
outside it, so it fits a phone.

- `api`: at (3, 0), size 5 by 2. Sticker above it.
  - `lease-1`: on its top face at (3.4, 0.4), size 1.8 by 0.7. `lease-2`: at (5.4, 0.4), size 1.8 by 0.7.
- `nc`: at (9.2, 0.3), size 1.8 by 1.5, to the right of `api`.
- `node-1`: at (0, 3), size 6.5 by 5, a low plate. Its icon sits at its top left corner; the `band` runs along its
  front edge (y 7.4 to 8).
  - `p1`: at (0.7, 3.9), size 1.2. `p2`: at (2.3, 3.9), size 1.2.
  - `kp-1`: at (4.3, 3.7), size 1. `rules-1`: at (4.4, 5.3), size 0.9 by 0.7.
  - Taint tag: at (5, 3.1), size 1.3 by 0.5, on the back right corner of the plate.
- `status`: at (6.8, 2.5), size 2.6 by 2.4, beside `node-1`. Four rows from top to bottom: addresses, capacity,
  allocatable, conditions. The Ready row is drawn inside the conditions row.
- `node-2`: at (9, 5), size 3 by 3. Its `band` runs along its front edge (y 7.4 to 8).
  - `p3`: at (9.3, 5.6), size 1. `kp-2`: at (10.5, 5.5), size 0.9. `rules-2`: at (10.5, 6.6), size 0.8 by 0.6.
- Links:
  - `link-1`: from the left end of `node-1`'s band, up along x = -0.4, then right to `api`'s left face at y 1.
  - `link-2`: from the right end of `node-2`'s band, up along x = 12.4, then left along y = 2.1 and up to `api`'s
    front face at x 7.5. It stays clear of `nc` and `status`.
  - `watch-1`: from `kp-1` straight up to `api`'s front face. `watch-2`: from `kp-2` to `api`; the builder routes
    it so that it does not cross `nc`, `status` or the pulse path.
- `pulse-1` rests hidden at the left end of `node-1`'s band and travels along `link-1` to `lease-1`. `pulse-2` rests
  hidden at the right end of `node-2`'s band and travels along `link-2` to `lease-2`.
- Stickers: `api` above, `node-1` and `node-2` below their plates, the others by short leaders. The state sticker
  `notReady` sits beside the `node-1` sticker.

## Steps

State of each actor at each step. "hidden" means not drawn.

| step | `api`, `link-1`, `link-2` | `nc` | `node-1` | `node-2` | `p1`, `p2`, `p3` | `kp-1`, `kp-2`, `watch-1`, `watch-2`, `rules-1`, `rules-2` | `lease-1` | `lease-2` | `pulse-1`, `pulse-2` | `status` | counts |
|---|---|---|---|---|---|---|---|---|---|---|---|
| `kubelet` | drawn | hidden | drawn, large, band `band`, sticker `node1` | drawn, small, band, sticker `node2` | lit | hidden | hidden | hidden | hidden | hidden | since heartbeat 0, nodes Ready 2, still running 2 |
| `kube-proxy` | drawn | hidden | as above | as above | lit | drawn, with stickers `kubeProxy` and `rules` | hidden | hidden | hidden | hidden | 0, 2, 2 |
| `heartbeat` | drawn | hidden | as above | as above | lit | drawn | drawn, lit, flashed by `pulse-1` | drawn, lit, flashed by `pulse-2` | both hidden again at rest, after travelling | hidden | 10, 2, 2 |
| `status` | drawn | hidden | as above | as above | lit | drawn | lit | lit | hidden | drawn beside `node-1`, four rows, Ready row `readyTrue` | 0, 2, 2 |
| `silence` | drawn | hidden | as above, no sticker change | as above | lit | drawn | dimmed (greyed) | lit, flashed by `pulse-2` | `pulse-2` travelled; `pulse-1` never moves | drawn, Ready row still `readyTrue` | 40, 2, 2 |
| `not-ready` | drawn | drawn, with sticker `nodeController` | state sticker `notReady`, taint tag `taint` | as above | all three lit | drawn | dimmed | lit | hidden | Ready row `readyUnknown` | 60, 1, 2 |
| `recap` | drawn | drawn | `notReady` and `taint` gone | as above | lit | drawn | lit | lit | both travel together and rest hidden | Ready row `readyTrue` | 0, 2, 2 |

## Motion

Beat times use the engine's values: enter 940, show 560, hide 420, move 820, pulse 560, ready 520, terminate 560,
remove 560, stamp 400, shake 480, hop 420, dim 420, undim 420, plus 120 between beats that run in order. The
longest step is `heartbeat` -> ... below, about 4900 ms, under 8000.

### `kubelet` -> `kube-proxy`

1. `enter` `kp-1` and `kp-2`: the two kube-proxy tiles drop onto their nodes together (940 ms).
2. `show` `watch-1` and `watch-2`: the dashed lines from each tile to `api` fade in (560 ms), after beat 1 and a 120
   ms gap.
3. `show` `rules-1` and `rules-2`: the small `rules` tiles fade in beside each kube-proxy tile (560 ms). Beats 2 and 3
   overlap and start together. Total about 1620 ms.

### `kube-proxy` -> `heartbeat`

1. `enter` `lease-1` and `lease-2`: the two Lease cards drop onto `api` together (940 ms).
2. `show` `pulse-1`: the heartbeat marker appears at `node-1`'s kubelet band (560 ms), after beat 1 and a 120 ms gap.
3. `move` `pulse-1`: it travels along `link-1` to `api` (820 ms), after beat 2 and a 120 ms gap.
4. `pulse` `lease-1`: the card flashes (560 ms), after beat 3 and a 120 ms gap. `hide` `pulse-1` (420 ms) starts
   with it, as the marker is used up.
5. `show` `pulse-2`: the marker appears at `node-2`'s band (560 ms). Beats 4 and 5 overlap and start together.
6. `move` `pulse-2`: it travels along `link-2` to `api` (820 ms), after beats 4 and 5 and a 120 ms gap.
7. `pulse` `lease-2`: the card flashes (560 ms), after beat 6 and a 120 ms gap. `hide` `pulse-2` starts with it.
   The count since heartbeat reads 10 when the step rests. Total about 4860 ms.

### `heartbeat` -> `status`

1. `enter` `status`: the status card drops in beside `node-1` (940 ms), with its four row labels hidden. The count
   since heartbeat goes back to 0, tinted in place.
2. `show` `stAddresses`, then `stCapacity`, then `stAllocatable`, then `stConditions`: each row fades in (560 ms
   each), one after another, each after the previous one and a 120 ms gap.
3. `stamp` `readyTrue`: the Ready row inside the conditions row is stamped (400 ms), after the last row and a 120 ms
   gap. Total about 4200 ms.

### `status` -> `silence`

1. `show` `pulse-2`: the heartbeat marker appears at `node-2`'s band (560 ms).
2. `move` `pulse-2`: it travels along `link-2` to `api` (820 ms), after beat 1 and a 120 ms gap. `dim` `lease-1`
   (420 ms) starts with it: nothing travels from `node-1`, and its card greys.
3. `pulse` `lease-2`: the card flashes (560 ms), after beat 2 and a 120 ms gap. `hide` `pulse-2` starts with it.
   The count since heartbeat climbs from 0 to 40 and is tinted in place. `p1`, `p2` and the status card do not
   change. Total about 2180 ms.

### `silence` -> `not-ready`

1. `enter` `nc`: the node controller drops in beside `api` (940 ms).
2. `pulse` `nc`: it pulses once (560 ms), after beat 1 and a 120 ms gap: it has reached its conclusion.
3. `hide` `readyTrue` (420 ms) and `stamp` `readyUnknown` (400 ms): the Ready row on the status card changes to
   Unknown, after beat 2 and a 120 ms gap. They overlap and start together.
4. `stamp` `notReady` on `node-1`: the state sticker is stamped (400 ms), after beat 3 and a 120 ms gap.
5. `stamp` `taint`: the taint tag is stamped on `node-1` (400 ms), after beat 4 and a 120 ms gap.
6. `pulse` `p1` and `p2`: both Pods pulse once, still lit (560 ms), after beat 5 and a 120 ms gap. They overlap and
   start together. The count nodes Ready drops from 2 to 1 and since heartbeat reads 60, both tinted in place.
   Total about 3860 ms.

### `not-ready` -> `recap`

1. `hide` `taint`, `notReady` and `readyUnknown`: the tag, the state sticker and the Unknown row fade out together
   (420 ms).
2. `stamp` `readyTrue`: the Ready row returns to True (400 ms), after beat 1 and a 120 ms gap.
3. `undim` `lease-1`: the Lease card for `node-1` lights again (420 ms). Beats 2 and 3 overlap and start together.
4. `show` `pulse-1` and `pulse-2`: both markers appear at their bands (560 ms), after beats 2 and 3 and a 120 ms gap.
5. `move` `pulse-1` and `pulse-2`: both travel to `api` together (820 ms), after beat 4 and a 120 ms gap.
6. `pulse` `lease-1` and `lease-2`: both cards flash (560 ms), after beat 5 and a 120 ms gap. `hide` `pulse-1` and
   `pulse-2` start with it. The counts return to 0, 2 and 2 and are tinted in place. Total about 3300 ms.

## Counts and labels

Counts on the stage (three):

- `beats`, "Seconds since the last heartbeat", shown as "since heartbeat". No limit.
- `ready`, "Nodes reporting Ready", shown as "nodes Ready". Limit 2.
- `pods`, "Containers still running on node-1", shown as "still running". No limit.

Scene label keys (texts in `en.yaml`, kept short): `api`, `nodeController`, `node1`, `node2`, `notReady`, `band`,
`taint`, `kubeProxy`, `rules`, `lease1`, `lease2`, `beat`, `stAddresses`, `stCapacity`, `stAllocatable`,
`stConditions`, `readyTrue`, `readyUnknown`.

## Must not show

- The band labelled Docker. It says "kubelet · runtime".
- The Pods on `node-1` going dark when the node becomes NotReady: they stay lit at every step.
- The API server reaching into a node to check it. Links carry heartbeats toward `api` only; nothing travels from
  `api` to a node.
- Eviction happening at the same moment as NotReady: no Pod leaves, moves or is replaced anywhere in this lesson.
- kube-proxy carrying traffic itself: no traffic or packet marker passes through `kp-1` or `kp-2`. They sit beside
  `rules-1` and `rules-2`, which they maintain.

## Reduced motion and small screens

Each still picture reads by three things: whether the Lease card of `node-1` is lit, the Ready row on the status card,
and the sticker on `node-1`, with its Pods lit throughout. The counts line carries since heartbeat, nodes Ready and
still running.

- `kubelet`: two nodes, `node-1` large with two lit Pods and its band; no Lease cards, no status card; 0, 2, 2.
- `kube-proxy`: as `kubelet`, with a kube-proxy tile and a `rules` tile on each node; 0, 2, 2.
- `heartbeat`: both Lease cards on `api` and lit; no status card; since heartbeat 10.
- `status`: both Lease cards lit; the status card shows Ready: True; no state sticker on `node-1`.
- `silence`: the Lease card for `node-1` greyed, the one for `node-2` lit; Ready: True still; Pods lit; since
  heartbeat 40.
- `not-ready`: Lease card for `node-1` greyed; Ready: Unknown; sticker NotReady and the taint tag on `node-1`; Pods
  lit; nodes Ready 1, since heartbeat 60.
- `recap`: both Lease cards lit; Ready: True; no sticker or tag on `node-1`; 0, 2, 2.

Where numbered markers replace stickers, the caption list repeats each sticker: the API server, node controller, node
names, bands, state sticker, taint, kube-proxy and rules tiles, Lease cards and the status rows.
