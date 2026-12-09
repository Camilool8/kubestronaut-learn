# Scene brief: 6.2 Services and EndpointSlices

## Actors

| id | What it is | Box kind | Icon | Sticker |
|---|---|---|---|---|
| `client` | The client Pod, at the front left. It never changes | `pod-alt` | `pod` | `client` ("client") |
| `svc` | The Service `web`, one fixed block between the client and the Pods. Appears in step `service` | `network` | `svc` | `svc` ("Service web") with a second line `clusterIp` ("cluster IP 10.96.0.20", made up) |
| `slice` | The EndpointSlice, a small table beside the Service with a header and up to three rows `r-1`, `r-2`, `r-3`. Appears in step `slices` | `mini-table` (NEW) | none | `slice` ("EndpointSlice") on the header; `row1`, `row2`, `row3` on the rows, each with the address of its Pod |
| `web-1`, `web-2`, `web-3` | The three Pods of the Deployment, ready, standing on the nodes. `web-1` is already a replacement in step `moving` | `pod` | `pod` | `row1`, `row2`, `row3` (the same text as the row of the same number) |
| `web-4`, `web-5`, `web-6` | The replacements that enter in step `follows`, in the free slot next to `web-1`, `web-2`, `web-3` | `pod` | `pod` | `row1`, `row2`, `row3` |
| `node-1`, `node-2` | Two machines. `node-1` holds `web-1`, `web-2` and their replacements; `node-2` holds `web-3` and its replacement | `node` | `node` | `node1` ("node-1"), `node2` ("node-2") |
| `door-1`, `door-2` | A door mark on the front edge of each node, drawn in step `nodeport` | NEW (a mark on a block) | none | `nodePort` ("port 30080", made up), one on each door |
| `outside` | The outside client, drawn beyond the cluster edge | `identity` chip (NEW) | none | `outside` ("outside client") |
| `lb` | The load balancer, a block outside the cluster edge. Its address line reads `pending` until it shows the address | `network` | none | `lb` ("load balancer") with a second line `pending`, then `externalIp` ("external IP 203.0.113.10", made up) |
| `edge` | The cluster edge: a rounded frame around the client, Service, list and nodes | `boundary` (NEW) | none | none |
| `l-call` | The client's arrow: it points first at an empty place where the old Pod stood, then at `svc` | NEW link style (arrow) | none | none |
| `l-sel-1` .. `l-sel-6` | Selector links from `svc` to `web-1` .. `web-6`, in turn | link style `selector` | none | none |
| `l-out`, `l-lb`, `l-out2` | `l-out`: an arrow from `outside` to `door-1`. `l-lb`: links from `lb` to `door-1` and `door-2`. `l-out2`: an arrow from `outside` to `lb` | NEW link style (arrow), same as `l-call` | none | none |
| `svc-a`, `slice-a` | Sketch A in step `variants`: a Service with a list written by hand and no link to any Pod | `network`; `mini-table` | `svc`; none | none |
| `svc-b`, `pod-b1`, `pod-b2` | Sketch B: a Service drawn hollow, with selector links straight to two Pods | `ghost` (hollow); `pod` | `svc`; `pod` | none |

New elements, each marked NEW above:

- NEW `mini-table`: already asked for in earlier lessons. It is a small table of rows; no existing kind draws one.
- NEW `identity` chip: already asked for in earlier lessons. A small chip for a party that is not a Pod, here the client beyond the edge.
- NEW `boundary`: already asked for in earlier lessons. Nothing in the vocabulary draws "inside the cluster" against "outside it".
- NEW link style `l-call` (arrow): `selector` means "matches", `mount` means a volume, `owner` means ownership. None of them says "sends requests to".
- NEW door mark: a mark on the node's front edge for an open port. No existing kind or icon draws an opening on a node.
- `lb` has no icon: the `svc` icon would say it is a Service, and `ing` says Ingress. If the person who draws the scene wants one, it is a new icon.

## Layout

Grid tiles, x to the right, y towards the viewer. The scene spans about 12.4 by 7.2 tiles, so it fits a phone.

- `edge`: from (-0.3, -0.3) to (12.4, 4.6).
- `client`: at (0.2, 1.0), size 1.6 by 1.4. Sticker above.
- `svc`: at (3.0, 1.0), size 2.2 by 1.4. Sticker above, the cluster IP line under the name.
- `slice`: at (2.8, 2.7), size 2.8 by 1.8: a header and three rows of 0.45. Sticker on the header.
- `node-1`: at (6.4, 0.2), size 2.6 by 3.2. `web-1` at (6.7, 0.8), `web-2` at (6.7, 2.0), `web-4` at (8.0, 0.8), `web-5` at (8.0, 2.0), each 1.0 by 1.0.
- `node-2`: at (9.4, 0.2), size 2.8 by 3.2. `web-3` at (9.7, 0.8), `web-6` at (11.0, 0.8), each 1.0 by 1.0.
- `door-1`: at (7.4, 3.4), size 0.6 by 0.4. `door-2`: at (10.4, 3.4), same size.
- `outside`: at (0.4, 5.8), size 2.0 by 0.9, below the edge.
- `lb`: at (4.2, 5.5), size 2.6 by 1.3, below the edge.
- Sketch A (step `variants`): `svc-a` at (0.4, 5.5), size 1.8 by 1.2; `slice-a` at (2.6, 5.4), size 2.2 by 1.4 with two rows. They sit on the ground below the edge, where `outside` and `lb` were.
- Sketch B: `svc-b` at (5.6, 5.5), size 1.8 by 1.2; `pod-b1` at (8.2, 5.4) and `pod-b2` at (9.6, 5.4), each 1.0 by 1.0.
- Links: `l-call` runs from the front of `client` to `svc` (before step `service`: to the empty place at (8.0, 2.0), the free slot beside `web-2`). `l-sel-n` run from the back of `svc` to each Pod. `l-out` runs from `outside` up to `door-1`. `l-lb` runs from the top of `lb` to `door-1` and `door-2`. `l-out2` runs from `outside` to `lb` along the ground.

## Steps

"hidden" means not drawn. Addresses are made up. Each row's address is the address of the Pod of the same number.

| step | `client`, `l-call` | `svc`, `edge` | `slice` rows | Pods | nodes and doors | `outside`, `lb` | counts |
|---|---|---|---|---|---|---|---|
| `moving` | drawn; `l-call` ends at the empty place beside `web-2` (the free slot of `web-5`), with a break mark | `edge` drawn; `svc` hidden | hidden | `web-1` (10.1.0.14, a replacement), `web-2` (10.1.0.12), `web-3` (10.1.0.13) ready | `node-1`, `node-2`; no doors | hidden | endpoints 0 |
| `service` | `l-call` ends at `svc` | `svc` drawn with its cluster IP; no links to Pods | hidden | as `moving` | as `moving` | hidden | endpoints 0 |
| `slices` | as `service` | as `service` | `slice` drawn with rows 10.1.0.14, 10.1.0.12, 10.1.0.13 | as `moving`; `l-sel-1..3` drawn, with the orange outline under the Service and the three Pods | as `moving` | hidden | endpoints 3 |
| `follows` | `l-call` unchanged, at `svc` | as `slices` | rows 10.1.0.21, 10.1.0.22, 10.1.0.23 | `web-1..3` gone; `web-4` (10.1.0.21), `web-5` (10.1.0.22), `web-6` (10.1.0.23) ready; `l-sel-4..6` drawn | as `moving` | hidden | endpoints 3 |
| `nodeport` | as `follows` | as `follows` | as `follows` | as `follows` | `door-1`, `door-2` drawn, each with `nodePort` | `outside` drawn beyond the edge; `l-out` to `door-1`; `lb` hidden | endpoints 3 |
| `loadbalancer` | as `follows` | as `follows` | as `follows` | as `follows` | as `nodeport` | `lb` drawn with `externalIp`; `l-lb` to both doors; `outside` with `l-out2` to `lb`; `l-out` dimmed | endpoints 3 |
| `variants` | everything of `loadbalancer` dimmed to 0.4 | dimmed | dimmed | dimmed | dimmed | dimmed; `outside`, `l-out`, `l-out2` hidden; `lb` and `l-lb` dimmed | endpoints 3 |
| `recap` | as `loadbalancer`, full strength | as `loadbalancer` | as `loadbalancer` | as `loadbalancer` | as `loadbalancer` | as `loadbalancer` | endpoints 3 |

Sketches A and B are visible in step `variants` only. In `recap` they are hidden.

## Motion

Beat times use the engine's values: enter 940, show 560, hide 420, move 820, pulse 560, ready 520, terminate 560, remove 560, stamp 400, shake 480, hop 420, dim 420, plus 120 between beats that run in order. No step comes near 8000 ms.

### `moving` -> `service`

1. `enter` `svc`: the Service drops in between the client and the Pods, with its cluster IP (940 ms).
2. `move` `l-call`: the client's arrow leaves the empty place and ends at `svc` (820 ms), after beat 1 and a 120 ms gap. Total about 1880 ms.

### `service` -> `slices`

1. `enter` `slice`: the table drops in beside the Service (940 ms).
2. `show` `r-1`, `r-2`, `r-3`: the three rows appear in turn, each after the previous one and a 120 ms gap (560 ms each), after beat 1 and a 120 ms gap. `show` `l-sel-1`, `l-sel-2`, `l-sel-3` start together with the first row and run beside the rows: the selector links reach the three Pods. Total about 2860 ms.

### `slices` -> `follows`

The beats below happen once for each of the three Pods (cycle 1 for `web-1`, 2 for `web-2`, 3 for `web-3`). Cycle 2 starts 120 ms after the `ready` beat of cycle 1 starts, and cycle 3 the same after cycle 2. Beats inside one cycle run in order, except where noted.

1. `terminate` `web-n`: the old Pod fades and its row `dim`s together with it (560 ms); `hide` `l-sel-n` starts together with it (420 ms).
2. `remove` `web-n`: the old Pod lifts and goes (560 ms), after beat 1 and a 120 ms gap. `enter` `web-(n+3)` starts together with it, in its own slot (940 ms), with `show` `l-sel-(n+3)` after it lands.
3. `ready` `web-(n+3)`: the new Pod's light turns green (520 ms), after beat 2 and a 120 ms gap. `pulse` of row `n` starts together with it: the row now reads the new address and `undim`s (560 ms).

One cycle is about 2300 ms. The three cycles together run about 6000 ms. `l-call` never moves.

### `follows` -> `nodeport`

1. `show` `door-1`, `door-2` with their `nodePort` stickers: the doors appear on both nodes (560 ms, together).
2. `enter` `outside`: the outside client drops in beyond the edge (940 ms), after beat 1 and a 120 ms gap.
3. `hop` `outside`: it hops towards `door-1` (420 ms), after beat 2 and a 120 ms gap. `show` `l-out` starts together with it: the arrow enters through the door (560 ms). Total about 2300 ms.

### `nodeport` -> `loadbalancer`

1. `enter` `lb`: the load balancer drops in outside the edge, its address line reading `pending` (940 ms).
2. `show` `l-lb`: the links from `lb` to both doors appear (560 ms), after beat 1 and a 120 ms gap.
3. `stamp` `externalIp`: the address replaces `pending` (400 ms), after beat 2 and a 120 ms gap.
4. `hop` `outside`: the outside client hops (420 ms), after beat 3 and a 120 ms gap. `show` `l-out2` starts together with it, and `dim` `l-out` too (560 ms). Total about 3100 ms.

### `loadbalancer` -> `variants`

1. `dim` the whole main scene (client, `svc`, `slice`, Pods, nodes, doors, `lb`, `l-lb`) to 0.4 (420 ms, together). `hide` `outside`, `l-out`, `l-out2` start together with it (420 ms).
2. `show` `svc-a`, `slice-a` with its two hand-written rows: sketch A appears (560 ms), after beat 1 and a 120 ms gap.
3. `show` `svc-b`, `pod-b1`, `pod-b2` and their selector links: sketch B appears (560 ms), after beat 2 and a 120 ms gap. Total about 1780 ms.

### `variants` -> `recap`

1. `hide` `svc-a`, `slice-a`, `svc-b`, `pod-b1`, `pod-b2` (420 ms). `undim` the main scene starts together with it, and `show` `outside`, `l-out2` (420 ms to 560 ms).
2. `pulse` `svc` (560 ms), after beat 1 and a 120 ms gap. `pulse` `slice` starts together with it. Total about 1100 ms.

## Counts and labels

Counts on the stage: `endpoints` (ready endpoints), limit 3. It reads 0 until the list exists and 3 from step `slices` on.

Scene labels: `client` "client", `svc` "Service web", `clusterIp` "cluster IP 10.96.0.20", `slice` "EndpointSlice", `row1`, `row2`, `row3` "{ip}" (the `ip` parameter is the made-up address of that row and of its Pod), `node1` "node-1", `node2` "node-2", `nodePort` "port 30080", `outside` "outside client", `lb` "load balancer", `externalIp` "external IP 203.0.113.10", `pending` "pending" (the address line of `lb` until `externalIp` replaces it).

## Must not show

- kube-proxy, iptables or any rule on a node (lesson 6.3).
- DNS names (lesson 6.5). Sketch B draws its links straight to the Pods and writes no name on them.
- The Service as a process that packets pass through: it is a fixed block the client's arrow points at, and the arrow is not drawn through it to a Pod.
- The client's target changing: `l-call` points at `svc` from step `service` on and never moves again.

## Reduced motion and small screens

- With reduced motion each step shows its final state at once. Step `moving` shows the three Pods with their addresses and the client's arrow ending at an empty place. Steps `slices` and `follows` show the list with its three rows and the arrow at `svc`; in `follows` the rows read the new addresses. Step `loadbalancer` shows the doors, the load balancer with its external address and the outside client's arrow to the load balancer.
- With numbered markers in place of stickers, markers go on `client`, `svc`, `slice`, each row, `node-1`, `node-2`, `door-1`, `outside` and `lb`. The caption list gives each row's address, the Service's cluster IP and the load balancer's address at every step, and says where `l-call` points, so nothing depends on sticker text.
