# Scene brief: 2.5 Scheduler, controller manager, cloud controller manager

## Actors

| id | What it is | Box kind | Icon | Sticker |
|---|---|---|---|---|
| `api` | The API server, the hub in the centre | `control-plane` (NEW) | none | `api` ("API server") |
| `sched` | The scheduler | `controller` | none | `scheduler` ("scheduler") |
| `sched-2` | A second copy of the scheduler, behind `sched`, dimmed to 0.4 | `controller` | none | `scheduler` |
| `cm` | The controller manager, an open-top block that holds the rings | `controller` | none | `controllerManager` ("controller manager") |
| `cm-2` | A second copy of the controller manager, behind `cm`, dimmed to 0.4 | `controller` | none | `controllerManager` |
| `ccm` | The cloud controller manager: `ghost` (dashed outline) in steps `three` to `controller-manager`, then `controller` (solid) from `cloud` | `ghost`, then `controller` | none | `ccm` ("cloud controller manager") |
| `ring-node`, `ring-job`, `ring-eps` | Three small loop rings inside `cm` | `loop-ring` (NEW, from lesson 2.2) | none | `cNode` ("Node"), `cJob` ("Job"), `cEps` ("EndpointSlice") |
| `node-1`, `node-2` | The two nodes | `node` | `node` | `node1` ("node-1"), `node2` ("node-2") |
| `pass-1`, `pass-2` | A check mark stamped on each node | stamp, ink, not a block | none | `pass` ("fits") |
| `fail-1`, `fail-2` | A cross stamped on each node | stamp, ink, not a block | none | `fail` ("does not fit") |
| `score-1`, `score-2` | A score tag on each node: 71 on `node-1`, 84 on `node-2` (made up) | sticker tag | none | `score`, param `s` |
| `best` | A solid ink outline around `node-2`, the higher score | outline, not a block | none | none |
| `card-web` | The Pod card for `web`, drawn between the nodes | `config` | `pod` | `podWeb` ("Pod web"); its node field, `nodeField`, param `node` ("nodeName: {node}") |
| `card-big` | The Pod card for `big`, drawn between the nodes below `card-web` | `config` | `pod` | `podBig` ("Pod big"); the pending marker; a note tag `reason` ("Insufficient cpu") |
| `pod-web` | The Pod `web` standing on `node-2` after binding | `pod` | `pod` | none |
| `cloud` | The cloud, a tile outside the cluster | `network` | none | `cloud` ("cloud API") |
| `lb` | The load balancer, standing on `cloud` | `network` | `svc` | `lb` ("load balancer") |
| `lease` | A small card on the top of `api` | `config` | none | `lease` ("Lease: holder cp-1") |
| `token` | The write token that carries the scheduler's decision | `token` (NEW) | none | `write` ("bind") |
| `watch-sched`, `watch-cm`, `watch-ccm` | Open watch lines from each decider to `api` | `selector` link (dashed), reused | none | none |
| `link-cloud` | A link from `ccm` to `cloud` | `mount` link (solid), reused | none | none |

Details of the marks:

- The check and cross stamps are drawn like the `rev N` stamp: a ring with a glyph inside (tick or cross) and the
  sticker text beside it. The glyph and the sticker text carry the meaning, never hue alone.
- The pending marker on `card-big` is the vocabulary's `pending` status: a hollow light and a dashed ring on the card's
  front face.
- `best` is a solid ink outline (2px mark stroke), not the dashed orange Service traffic outline, which means Service
  traffic.
- `cm` needs the open-top, larger-block option that lesson 4.1's Pod also asks for, so the rings are visible inside.

NEW kind `control-plane`: the box kind of the API server. `controller` (amber) means an object that keeps Pods running to
a spec, and the API server is the hub that stores and serves the objects, not one of those controllers; `node`, `network`
and `config` mean a machine, traffic and settings. It is a new role, so it needs its own face set in `scene.css`, not a
borrowed colour.

NEW element `loop-ring`: a small ring that stands for one control loop. No existing kind or icon draws a loop; lesson 2.2
draws it first, and this scene reuses it inside `cm`.

NEW element `token`: a small marker that travels along a link to carry a write. No existing element moves along a link,
and a Pod or card would read as an object, not as a message.

No new icon is needed: `node`, `pod` and `svc` exist.

## Layout

Grid tiles, x to the right, y towards the viewer. The whole scene spans 12 by 8 tiles, so it fits a phone. Sizes are
width by depth.

- `ccm`: at (4.5, 0.3), size 3 by 1.5, at the back, behind `api`.
- `cloud`: at (9, 0.3), size 3 by 1.6, at the back right. `lb`: at (10.2, 0.55), size 1.2 by 1, standing on `cloud`.
- `sched`: at (0.5, 2.6), size 2.5 by 1.6, left of `api`. `sched-2`: at (0.1, 2.2), same size, behind it.
- `api`: at (4.5, 2.6), size 3 by 2, in the centre. `lease`: at (5.4, 3.2), size 1.2 by 0.8, on its top face.
- `cm`: at (8.5, 2.5), size 3.5 by 2.3, right of `api`, open top. `cm-2`: at (8.1, 2.1), same size, behind it.
  - `ring-node` at (8.85, 3.3), `ring-job` at (9.9, 3.3), `ring-eps` at (10.95, 3.3), each 0.9 by 0.9, inside `cm`.
- `node-1`: at (0.5, 5.6), size 4.5 by 2, a low plate. `node-2`: at (7, 5.6), size 4.5 by 2. Their icons sit at the
  top left corner of each plate.
  - `pod-web`: at (8.2, 6.2), size 1 by 1, on `node-2`.
  - `pass-*`, `fail-*`, `score-*`: on each node's front edge. `best` is drawn around `node-2`.
- `card-web`: at (5.4, 5.5), size 1.2 by 1.2, in the gap between the nodes. `card-big`: at (5.4, 6.8), size 1.2 by 1.2,
  below it. The tag `reason` sits to its right.
- `token`: travels from the front edge of `sched` (1.75, 3.4) to the left edge of `api` (4.5, 3.5).
- Links: `watch-sched` from `sched` to `api`, `watch-cm` from `cm` to `api`, `watch-ccm` from `ccm` to `api`, and
  `link-cloud` from `ccm` to `cloud`. Nothing links a decider to a node.
- Stickers: `api`, `scheduler`, `controllerManager` and `ccm` labels above their blocks; node labels below the plates;
  the Pod card stickers beside the cards.

## Steps

State of each actor at each step. "hidden" means not drawn; "lit" means full opacity.

| step | `api` and watch lines | `sched`, `cm` | `ccm` and cloud | `rings` | nodes and marks | `card-web`, `pod-web` | `card-big` | copies and `lease` | counts |
|---|---|---|---|---|---|---|---|---|---|
| `three` | drawn, three watch lines | lit | `ccm` as ghost, dashed, with its watch line; no cloud | hidden | `node-1`, `node-2` drawn empty, no marks | hidden | hidden | hidden | feasible 0, active 1 |
| `filter-score` | drawn | lit | ghost | hidden | `pass-1`, `pass-2`; `score-1` 71, `score-2` 84; `best` around `node-2` | `card-web` between the nodes, node field empty; `pod-web` hidden | hidden | hidden | feasible 2, active 1 |
| `bind` | drawn | lit | ghost | hidden | as `filter-score` | `card-web` reads `nodeName: node-2`; `pod-web` on `node-2`, `ready` | hidden | hidden | feasible 2, active 1 |
| `unschedulable` | drawn | lit | ghost | hidden | `pass-*`, `score-*` and `best` hidden; `fail-1`, `fail-2` | unchanged | drawn, pending marker, `reason` tag | hidden | feasible 0, active 1 |
| `controller-manager` | drawn | lit | ghost | `ring-node`, `ring-job`, `ring-eps` drawn inside `cm` | `fail-1`, `fail-2` | unchanged | dimmed to 0.4 | hidden | feasible 0, active 1 |
| `cloud` | drawn | lit | `ccm` solid (`controller`); `link-cloud`; `cloud` and `lb` drawn | drawn | `fail-1`, `fail-2` | unchanged | dimmed | hidden | feasible 0, active 1 |
| `one-leader` | drawn | lit; `sched-2`, `cm-2` dimmed behind | `ccm` solid, `cloud`, `lb` | drawn | `fail-1`, `fail-2` | unchanged | dimmed | `sched-2`, `cm-2` drawn dimmed; `lease` drawn on `api`, "Lease: holder cp-1" | feasible 0, active 1 |
| `recap` | drawn | lit | solid | drawn | `fail-1`, `fail-2` | unchanged | dimmed | as `one-leader` | feasible 0, active 1 |

## Motion

Beat times use the engine's values: enter 940, show 560, hide 420, move 820, pulse 560, ready 520, terminate 560,
remove 560, stamp 400, shake 480, hop 420, dim 420, plus 120 between beats that run in order. Beats that say "together"
start at the same time; all other beats run in order. No step comes near 8000 ms.

### `three` -> `filter-score`

1. `enter` `card-web`: the Pod card drops into the gap between the nodes, its node field empty (940 ms).
2. `stamp` `pass-1` and `pass-2`: the check marks land on both nodes, together (400 ms), after beat 1 and a 120 ms gap.
3. `stamp` `score-1` and `score-2`: the score tags 71 and 84 land, together (400 ms), after beat 2 and a 120 ms gap.
4. `pulse` `node-2`: the higher-scoring node pulses once and `best` shows around it (560 ms), after beat 3 and a 120 ms
   gap. Total about 2660 ms.

### `filter-score` -> `bind`

1. `move` `token`: the token `bind` travels from `sched` to `api` along the line between them (820 ms). It is hidden
   when it lands.
2. `stamp` `card-web`: the node field fills in, "nodeName: node-2" (400 ms), after beat 1 and a 120 ms gap.
3. `enter` `pod-web`: the Pod drops onto `node-2` (940 ms), after beat 2 and a 120 ms gap.
4. `ready` `pod-web`: its light turns green and pops (520 ms), after beat 3 and a 120 ms gap. Total about 3040 ms.

### `bind` -> `unschedulable`

1. `hide` `pass-1`, `pass-2`, `score-1`, `score-2` and `best`: the marks, the scores and the outline fade out,
   together (420 ms).
2. `enter` `card-big`: the Pod card `big` drops into the gap below `card-web` with its pending marker (940 ms), after
   beat 1 and a 120 ms gap.
3. `stamp` `fail-1` and `fail-2`: the crosses land on both nodes, together (400 ms), after beat 2 and a 120 ms gap.
4. `shake` `card-big`: the card shakes, the Pod cannot be placed (480 ms), after beat 3 and a 120 ms gap.
5. `stamp` `reason`: the tag "Insufficient cpu" lands beside the card (400 ms), after beat 4 and a 120 ms gap.
   Total about 3120 ms.

### `unschedulable` -> `controller-manager`

1. `dim` `card-big`: the Pod card fades to 0.4 (420 ms).
2. `show` `ring-node`: the Node ring appears inside `cm` (560 ms). It starts together with beat 1.
3. `show` `ring-job`: the Job ring appears (560 ms), after beat 2 and a 120 ms gap.
4. `show` `ring-eps`: the EndpointSlice ring appears (560 ms), after beat 3 and a 120 ms gap. Total about 1920 ms.

### `controller-manager` -> `cloud`

1. `show` `ccm`: the dashed ghost becomes a solid controller block (560 ms).
2. `enter` `cloud`: the cloud tile drops in at the back right (940 ms), after beat 1 and a 120 ms gap.
3. `show` `link-cloud`: the link from `ccm` to `cloud` appears (560 ms), after beat 2 and a 120 ms gap.
4. `enter` `lb`: the load balancer drops onto the cloud tile (940 ms), after beat 3 and a 120 ms gap. Total about
   3360 ms.

### `cloud` -> `one-leader`

1. `enter` `sched-2` and `cm-2`: the two second copies drop in behind the first ones, dimmed to 0.4, together
   (940 ms).
2. `enter` `lease`: the Lease card drops onto the top of `api` (940 ms), after beat 1 and a 120 ms gap.
3. `pulse` `sched`: the first scheduler pulses once, the active one (560 ms), after beat 2 and a 120 ms gap. Total
   about 2680 ms.

### `one-leader` -> `recap`

1. `pulse` `sched`: the scheduler pulses once (560 ms).
2. `pulse` `cm`: the controller manager pulses once (560 ms), after beat 1 and a 120 ms gap.
3. `pulse` `ccm`: the cloud controller manager pulses once (560 ms), after beat 2 and a 120 ms gap. Total about
   1920 ms.

## Counts and labels

Counts on the stage (two, three at most):

- `feasible`, "feasible nodes", no limit.
- `leaders`, "active at a time", limit 1.

Scene label keys (texts in `en.yaml`, kept short): `api`, `scheduler`, `controllerManager`, `ccm`, `cNode`, `cJob`,
`cEps`, `node1`, `node2`, `pass`, `fail`, `score` (param `s`: 71 and 84), `podWeb`, `podBig`, `nodeField` (param `node`),
`reason`, `cloud`, `lb`, `lease`, `write`.

## Must not show

- The scheduler linked to a node or a kubelet.
- The scheduler or a controller starting a container.
- Taints, affinity or priority classes.
- Two scheduler copies lit at once: `sched-2` and `cm-2` are always dimmed.
- The cloud controller manager as required on every cluster: it is a ghost until step `cloud`, and the step text says a
  cluster on your own premises has none.
- Real-looking figures: the scores 71 and 84 and the holder name `cp-1` are made up.

## Reduced motion and small screens

Each still picture has to answer three questions without any animation: what the marks on the two nodes say, what the
Pod card's node field holds, and which deciders are lit. The counts line carries feasible nodes and active at a time.

- `three`: the API server with the scheduler and the controller manager lit and the dashed cloud controller manager;
  two empty nodes, no marks; feasible 0, active 1.
- `filter-score`: the Pod web card with an empty node field; a check on each node; scores 71 and 84, node-2 outlined;
  feasible 2.
- `bind`: the same marks; the card reads `nodeName: node-2`; the Pod stands on node-2.
- `unschedulable`: a cross on each node; the Pod big card with a Pending marker and the tag "Insufficient cpu"; the
  other card and Pod unchanged; feasible 0.
- `controller-manager`: three rings inside the controller manager; the Pod big card dimmed.
- `cloud`: the cloud controller manager solid, linked to the cloud, with the load balancer in it.
- `one-leader`: dimmed second copies behind the scheduler and the controller manager; the Lease card reads holder
  cp-1; active 1.
- `recap`: the same picture as `one-leader`; only the pulses are lost.

Where numbered markers replace stickers, the caption list repeats each sticker: the deciders, the node names, the marks
("fits", "does not fit"), the scores, the Pod cards and their node field, the tag "Insufficient cpu", the cloud, the load
balancer and the Lease.
