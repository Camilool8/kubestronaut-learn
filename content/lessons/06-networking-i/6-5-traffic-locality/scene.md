# Scene brief: 6.5 Traffic locality

## Actors

| id | What it is | Box kind | Icon | Sticker |
|---|---|---|---|---|
| `zone-a`, `zone-b` | Two large flat areas on the floor, each holding two nodes. A titled boundary, not a wall | NEW `boundary` | none | `zoneA`, `zoneB` (as titles) |
| `node-a1`, `node-a2`, `node-b1`, `node-b2` | The four nodes, wide low plates, two in each zone | `node` | `node` | `nodeA1`, `nodeA2`, `nodeB1`, `nodeB2`; a zone tag (`zoneA` or `zoneB`) drawn on each plate from step `zones` |
| `web-1`, `web-2`, `web-3`, `web-4` | One `web` Pod on each node, in that order (`web-1` on `node-a1`). `web-2` is removed in step `local-only` and comes back in step `external` | `pod` | `pod` | none |
| `client` | The caller, a Pod on `node-a1` that moves to `node-a2` in step `local-only`. It is a Pod of a different kind from the web Pods | `pod-alt` | `pod` | `client` |
| `svc` | The Service `web`, a flat block below the zones | `network` | `svc` | `svc` |
| `slice` | The EndpointSlice list: a small table with four rows, one per Pod, each row with a zone tag (`zoneA` or `zoneB`) from step `zones`. From step `same-zone` each row also shows its hint tag (`hintA` or `hintB`) | NEW `mini-table` | none | `slice` |
| `paths` | Dashed links from `client` to each candidate Pod: `p-1`, `p-2`, `p-3`, `p-4`. `p-x` is a fifth link, to the empty place of `web-2`, with a cross on it and the sticker `noEndpoint` | selector-style links | none | `noEndpoint` on `p-x` |
| `outside` | A client outside the cluster, a small chip above the zones | NEW `identity` | none | `outside` |
| `lb` | The load balancer, a low block above the zones, outside the cluster edge | `network` | none | `lb` |
| `envelope` | A small chip that carries a request along a path. It has a `from` line that reads `fromClient` or `fromNode` | NEW `chip` | none | `fromClient`, `fromNode` |
| `z-path`, `s-path` | In step `external`: `z-path` is the zigzag path (`lb`, `node-a1`, then `web-4`); `s-path` is the straight path (`lb`, then `web-1`) | selector-style links | none | none |

New elements:

- NEW `boundary`: it is already on the list of names asked for in earlier lessons. No existing kind draws an area that groups nodes without being a machine.
- NEW `mini-table`: it is already on the list. The EndpointSlice needs four rows with tags, and no existing kind holds rows.
- NEW `identity`: it is already on the list. It draws the outside client as a chip, not as a Pod, because it is not in the cluster.
- NEW `chip`: the envelope. Nothing in the vocabulary draws a small mark that travels along a path and holds a changing line of text.
- `lb` uses `network` as asked. It has no icon: `svc` would make it read as a Service, and `ing` as an Ingress. The orange of the kind carries the role.

## Layout

Grid tiles, x to the right, y towards the viewer. The scene spans 12 by 8 tiles, so it fits a phone.

- `outside`: at (1, 0), size 2.4 by 0.8. `lb`: at (4.5, 0), size 3 by 0.8. Both are above the zones and appear only in step `external`.
- `zone-a`: at (0, 1), size 5.6 by 4. `zone-b`: at (6.4, 1), size 5.6 by 4. Titles on their top edges.
- `node-a1`: at (0.4, 1.8), size 2.4 by 2.4. `node-a2`: at (3, 1.8), same size. `node-b1`: at (6.8, 1.8). `node-b2`: at (9.4, 1.8).
- On each node a Pod stands at the left slot, offset (0.2, 0.8) from the node's corner, size 1 by 1: `web-1` (0.6, 2.6), `web-2` (3.2, 2.6), `web-3` (7, 2.6), `web-4` (9.6, 2.6). The right slot, offset (1.3, 0.8), is for the client: at (1.7, 2.6) on `node-a1`, at (4.3, 2.6) on `node-a2`.
- `slice`: at (0, 5.4), size 4.4 by 2.4. Four rows of 0.5, `web-1` to `web-4`, each with its tags at the right. Sticker above.
- `svc`: at (5, 5.8), size 3 by 1.4. Sticker below.
- Links: `p-1` to `p-4` run from the client's top face to the top face of each Pod; `p-3` and `p-4` cross the border between the zones (x = 6). `p-x` runs from the client on `node-a2` to the empty left slot of `node-a2`. `z-path` runs from `lb` down to `node-a1`, then along to `web-4`, with a corner at `node-a1`. `s-path` runs from `lb` straight down to `web-1`.
- `envelope`: 1.2 by 0.5, rides on `z-path` and `s-path`, starting at `lb`.

## Steps

"hidden" means not drawn.

| step | zones and nodes | web Pods | `client` | `slice` | `paths` | `svc` | `outside`, `lb`, `envelope`, `z-path`, `s-path` | counts |
|---|---|---|---|---|---|---|---|---|
| `anywhere` | drawn; no zone tags | all four | on `node-a1` | hidden | `p-1`, `p-2`, `p-3`, `p-4` | drawn | hidden | candidates 4 |
| `zones` | zone tags on the four nodes | all four | on `node-a1` | drawn; each row has its zone tag | `p-1` to `p-4` | drawn | hidden | candidates 4 |
| `same-zone` | as `zones` | all four | on `node-a1` | rows also show hint tags | `p-1`, `p-2`; `p-3` and `p-4` gone | drawn | hidden | candidates 2 |
| `same-node` | as `zones` | all four | on `node-a1` | as `same-zone` | `p-1` only | drawn | hidden | candidates 1 |
| `local-only` | as `zones` | `web-1`, `web-3`, `web-4`; `web-2` gone | on `node-a2` | as `same-zone` | `p-x` only, ending in a cross | drawn | hidden | candidates 1 |
| `external` | as `zones` | all four | on `node-a2`, no paths | as `same-zone` | none | drawn | `outside` and `lb` drawn; first `z-path` with `envelope` reading `fromClient`, then `fromNode` after `node-a1`; then `s-path` with `envelope` reading `fromClient` all the way | candidates 2 |
| `recap` | as `zones` | all four | on `node-a2` | as `same-zone` | none | drawn | `outside`, `lb`, `s-path` and `envelope` at `web-1` reading `fromClient` | candidates 2 |

## Motion

Beat times use the engine's values: enter 940, show 560, hide 420, move 820, pulse 560, ready 520, terminate 560, remove 560, stamp 400, shake 480, hop 420, dim 420, plus 120 between beats that run in order. No step comes near 8000 ms.

### `anywhere` -> `zones`

1. `pulse` `node-a1`, `node-a2`, `node-b1`, `node-b2`: the zone tags on the node plates light up (560 ms). They run together.
2. `show` `slice`: the EndpointSlice list appears with a zone tag on every row (560 ms), after beat 1 and a 120 ms gap. Total about 1240 ms.

### `zones` -> `same-zone`

1. `hide` `p-3`, `p-4`: the two cross-zone paths fade (420 ms). They run together.
2. `show` `slice`: the hint tags appear on the rows (560 ms), after beat 1 and a 120 ms gap. Total about 1100 ms.

### `same-zone` -> `same-node`

1. `hide` `p-2`: the path to the Pod on `node-a2` fades (420 ms). Total 420 ms.

### `same-node` -> `local-only`

1. `move` `client`: it travels from `node-a1` to `node-a2`, 2.6 tiles right (820 ms). `hide` `p-1` starts together with it (420 ms).
2. `remove` `web-2`: the Pod on `node-a2` lifts and disappears (560 ms), after beat 1 and a 120 ms gap.
3. `show` `p-x`: the single path to the empty place appears, with its cross and the `noEndpoint` sticker (560 ms), after beat 2 and a 120 ms gap. Total about 2180 ms.

### `local-only` -> `external`

1. `enter` `web-2`: the Pod returns on `node-a2` (940 ms). `hide` `p-x` starts together with it (420 ms).
2. `enter` `outside`, `lb`: the outside client and the load balancer drop in above the zones (940 ms), after beat 1 and a 120 ms gap. They run together.
3. `show` `z-path`: the zigzag path appears (560 ms), after beat 2 and a 120 ms gap. `show` `envelope` starts together with it, at `lb`, reading `fromClient`.
4. `move` `envelope`: it travels from `lb` to `node-a1` along `z-path` (820 ms), after beat 3 and a 120 ms gap.
5. `pulse` `envelope`: its `from` line changes to `fromNode` (560 ms), after beat 4 and a 120 ms gap. The address was rewritten at the node.
6. `move` `envelope`: it travels on from `node-a1` to `web-4` (820 ms), after beat 5 and a 120 ms gap.
7. `hide` `z-path`, `envelope`: the zigzag and its envelope fade (420 ms), after beat 6 and a 120 ms gap. They run together.
8. `show` `s-path`: the straight path appears (560 ms), after beat 7 and a 120 ms gap. `show` `envelope` starts together with it, at `lb`, reading `fromClient`.
9. `move` `envelope`: it travels straight down from `lb` to `web-1` (820 ms), after beat 8 and a 120 ms gap. Its `from` line does not change. Total about 7400 ms.

### `external` -> `recap`

1. `pulse` `web-1`: the Pod the envelope reached pulses once (560 ms). Nothing else moves. Total 560 ms.

## Counts and labels

Counts on the stage: `candidates` (Pods this client may reach), limit 4. It reads 4 in steps `anywhere` and `zones`, 2 in `same-zone`, 1 in `same-node` and `local-only`, and 2 in `external` and `recap`.

Scene labels: `zoneA` "zone a", `zoneB` "zone b", `nodeA1` "node a1", `nodeA2` "node a2", `nodeB1` "node b1", `nodeB2` "node b2", `client` "client", `svc` "Service web", `slice` "EndpointSlice web", `hintA` "hint: zone a", `hintB` "hint: zone b", `outside` "client outside", `lb` "load balancer", `fromClient` "from: client", `fromNode` "from: node", `noEndpoint` "no endpoint".

## Must not show

- The client choosing its backend.
- A zone drawn as a network boundary that blocks traffic.
- Cloud prices.
- Hints as something a user writes.

## Reduced motion and small screens

- With reduced motion each step shows its final state at once. Every step still shows which path lines exist and the count: four paths and 4 in `anywhere` and `zones`, two paths and 2 in `same-zone`, one path and 1 in `same-node`, one path ending in a cross and 1 in `local-only`.
- Step `external` shows the straight path with `from: client` and the zigzag shown as its end state: the envelope at the Pod in zone b reading `from: node`. The caption list says which of the two is Cluster and which is Local.
- With numbered markers in place of stickers, markers go on `zone-a`, `zone-b`, `client`, `svc`, `slice`, `outside`, `lb` and `envelope`. The caption list names the paths that exist and the count at every step, so nothing depends on sticker text.
