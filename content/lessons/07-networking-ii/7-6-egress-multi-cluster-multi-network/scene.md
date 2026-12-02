# Scene brief: 7.6 Egress, multi-cluster and multi-network

For the first time in the course the camera pulls back: the cluster is one island with its edge all round, an outside service sits to the right, and later a second island comes in. One Pod, `api`, sends three kinds of traffic outward: to the internet, to a Service in another cluster, and onto a second network. Each time the scene shows what address the far side sees and who decided the path. The count is the number of ways out opened on purpose.

## Actors

All addresses are made up and come from documentation ranges, except the Pod address `10.1.0.11`, which is private and exists only inside the example cluster.

| id | What it is | Box kind | Icon | Sticker |
|---|---|---|---|---|
| `island` | The cluster edge all round: a low rim around the node and everything inside it | NEW `boundary` (a name already asked for in earlier lessons) | none | `cluster` ("Cluster") |
| `node` | The node plate inside the island. Holds `api` | `node` | `node` | `node` ("Node") with `nodeIp` |
| `api` | Pod api, on the node | `pod` | `pod` | `api` ("Pod api") with `podIp` |
| `outside` | The outside service, to the right of the island | `network` | none | `outside` ("outside service") |
| `packet` | A small envelope chip with a "from" line. It carries the source address the far side sees | NEW (see below) | none | `fromPod` or `fromNode` ("from {ip}") |
| `ring` | An outbound isolation ring round `api` | NEW `egress-ring` (see below) | none | `ring` ("egress limit") |
| `arrows` | Three outward links from `api` to `outside`: `arrow-dns`, `arrow-allowed`, `arrow-other` | NEW `egress-arrow` link (see below) | none | `dns` ("DNS"), `allowedNet` ("203.0.113.0/24"), `other` ("anywhere else") |
| `gw` | A small node plate on the island's edge that carries one fixed address | `node` | `node` | `gateway` ("egress gateway") with `fixedIp` |
| `ext-svc` | A hollow Service block inside the island. Its link to `outside` is a name alias | `ghost` | `svc` | `externalName` ("db (ExternalName)") |
| `alias` | A dotted line from `ext-svc` to `outside` | NEW `alias` link (see below) | none | none |
| `island-2` | The second cluster's edge | NEW `boundary` | none | `cluster2` ("Cluster 2") |
| `svc-db` | Service db inside `island-2` | `network` | `svc` | `db`; stamp `export` ("ServiceExport") |
| `svc-db-twin` | The twin of `svc-db` on the first island | `network` | `svc` | stamp `import` ("ServiceImport") |
| `arrow-twin` | An arrow from `api` to `svc-db-twin`, which the request follows across | NEW `egress-arrow` link | none | none |
| `link-sets` | A thin line joining the two islands, the set of clusters | link, `selector` style | none | `clusterset` ("ClusterSet") |
| `net-2` | A separate network strip below the island, in another colour | NEW `net-strip` kind (see below) | none | `secondNet` ("second network") |
| `cable-2` | A cable from `api` to `net-2` | link, `mount` style | none | `net1` ("net1") |

New elements, none of which any existing kind or icon draws:

- NEW `boundary`: the cluster edge. Nothing in the vocabulary encloses a whole cluster; `node` is a plate that holds Pods, not a region around them.
- NEW `packet`: an envelope chip with a "from" line. Nothing in the vocabulary draws a thing in transit. It carries text, so it is a mark with a sticker, never hue alone. It is the same element as the `packet` of 6.1.
- NEW `egress-ring`: a ring round a Pod that shows outbound isolation. `core-ring` was asked for a different job; this one marks a limit on what leaves a Pod.
- NEW `egress-arrow` link: a directed arrow with two states, open (solid, with an arrowhead) and cut (dashed, dimmed, with a cross mark). The existing link styles are undirected and have no blocked state.
- NEW `alias` link: a dotted line that means "this name points to that name". `owner` is also dotted but means ownership, which would mislead here.
- NEW `net-strip` kind: a flat strip of a network drawn in a colour of its own (not orange, which is Service traffic). `network` is the Service colour, and this strip is a separate Pod network.

## Layout

Grid tiles, x to the right, y towards the viewer. The scene spans 12 by 8 tiles, so it fits a phone.

- `island`: at (0, 0.5), size 6.5 by 5.5. Sticker on the front-left.
- `node`: at (0.5, 1.5), size 4.5 by 3.5.
- `api`: at (1.2, 2.2), size 1.6 by 1.6, on `node`. `ring`: at (0.9, 1.9), size 2.2 by 2.2, round `api`.
- `ext-svc`: at (3.3, 1.7), size 1.3 by 1.3, on `node`. `svc-db-twin`: at (3.3, 3.6), size 1.3 by 1.3, on `node`.
- `gw`: at (5.4, 4.5), size 1.5 by 1, on the island's right edge, straddling the rim.
- `outside`: at (8, 0.5), size 4 by 3.2.
- `arrows`: all three leave `api` to the right and cross the island's right edge at x = 6.5 at y = 2.0 (`arrow-dns`), y = 3.0 (`arrow-allowed`) and y = 4.0 (`arrow-other`). They end on the left side of `outside` at x = 8. In step `fixed-address` `arrow-allowed` is redrawn to bend down through `gw`, then up to `outside`.
- `alias`: from `ext-svc` (4.6, 2.35) to `outside` (8, 2.35), dotted.
- `island-2`: at (7, 4.3), size 5 by 3.5. `svc-db`: at (9, 5.2), size 1.4 by 1.4. `link-sets`: from the right edge of `island` (6.5, 5.5) to the left edge of `island-2` (7, 5.5).
- `arrow-twin`: from `api` (2.8, 3.4) to `svc-db-twin` (3.3, 4.3).
- `net-2`: at (0, 6.3), size 6.5 by 1.2, below the island. `cable-2`: from the front of `api` (2, 3.8) straight down to the top of `net-2` (2, 6.3).
- `packet`: size 0.6 by 0.4. It rests on `api` at (2, 3.5), at the ring's edge on `arrow-other` at (3.2, 4.0), or on `outside` at (8.6, 2.5).

## Steps

"hidden" means not drawn. Counts, labels and addresses are in the next section.

| step | `island`, `node`, `api` | `outside` | `packet` | `ring` | `arrow-dns` | `arrow-allowed` | `arrow-other` | `gw` | `ext-svc`, `alias` | `island-2`, `svc-db`, `link-sets` | `svc-db-twin`, `arrow-twin` | `net-2`, `cable-2` | ways |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| `leaving` | drawn, `api` ready with `podIp`, `node` with `nodeIp` | drawn | rests on `outside`, `fromNode` with `ip` = `nodeIp` | hidden | hidden | hidden | hidden | hidden | hidden | hidden | hidden | hidden | 0 |
| `limit` | as `leaving` | as `leaving` | hidden | drawn round `api` | open, `dns` | open, `allowedNet` | cut and dimmed, `other` | hidden | hidden | hidden | hidden | hidden | 1 |
| `test` | as `leaving` | as `leaving` | hidden | drawn | open | open | cut and dimmed | hidden | hidden | hidden | hidden | hidden | 1 |
| `fixed-address` | as `leaving` | as `leaving` | rests on `outside`, `fromNode` with `ip` = `fixedIp` | drawn | open | open, bent through `gw` | cut and dimmed | drawn, ready, `gateway` and `fixedIp` | hidden | hidden | hidden | hidden | 1 |
| `naming-outside` | as `leaving` | as `leaving` | hidden | drawn | open | open, through `gw` | cut and dimmed | drawn | drawn, `externalName`, dotted `alias` | hidden | hidden | hidden | 1 |
| `multi-cluster` | as `leaving` | as `leaving` | rests on `svc-db-twin`, no "from" line | drawn | open | open, through `gw` | cut and dimmed | drawn | drawn | drawn, `cluster2`, `export` stamp, `clusterset` | drawn, `import` stamp; `arrow-twin` open | hidden | 2 |
| `multi-network` | as `leaving` | as `leaving` | hidden | drawn | open | open, through `gw` | cut and dimmed | drawn | drawn | drawn | drawn | drawn, `secondNet`, `net1` | 3 |
| `recap` | as `leaving` | as `leaving` | hidden | drawn | open | open, through `gw` | cut and dimmed | drawn | drawn | drawn | drawn | drawn | 3 |

## Motion

Beat times use the engine's values: enter 940, show 560, hide 420, move 820, pulse 560, ready 520, terminate 560, remove 560, stamp 400, shake 480, hop 420, dim 420, plus 120 between beats that run in order. The longest step, `limit` -> `test`, takes about 6000 ms, under 8000. The first step, `leaving`, has no motion into it: the scene opens at its resting state.

### `leaving` -> `limit`

1. `hide` `packet`: the chip on `outside` fades (420 ms).
2. `show` `ring`: the outbound ring appears round `api` (560 ms), after beat 1 and a 120 ms gap.
3. `show` `arrow-dns`, `arrow-allowed`, `arrow-other`: the three outward arrows appear (560 ms), after beat 2 and a 120 ms gap. They run together.
4. `dim` `arrow-other`: the arrow to anywhere else is dimmed and takes its cut look (420 ms), after beat 3 and a 120 ms gap. Total about 2800 ms.

### `limit` -> `test`

1. `show` `packet`: a request chip appears on `api`, "from 10.1.0.11" (560 ms).
2. `hop` `packet`: it lifts off (420 ms), after beat 1 and a 120 ms gap.
3. `move` `packet`: it travels along `arrow-other` to the ring (820 ms), after beat 2 and a 120 ms gap.
4. `shake` `packet`: it shakes at the ring and stops (480 ms), after beat 3 and a 120 ms gap.
5. `hide` `packet`: it fades (420 ms), after beat 4 and a 120 ms gap.
6. `show` `packet`: a second request appears on `api` (560 ms), after beat 5 and a 120 ms gap.
7. `hop` `packet`: it lifts off (420 ms), after beat 6 and a 120 ms gap.
8. `move` `packet`: it travels along `arrow-dns` to the island's edge (820 ms), after beat 7 and a 120 ms gap.
9. `move` `packet`: it comes back to `api` (820 ms), after beat 8 and a 120 ms gap.
10. `hide` `packet`: it fades (420 ms), after beat 9 and a 120 ms gap. Total about 6000 ms.

### `test` -> `fixed-address`

1. `enter` `gw`: the egress gateway drops onto the island's edge, its fixed address on the sticker (940 ms).
2. `hide` `arrow-allowed`: the straight allowed arrow fades (420 ms), after beat 1 and a 120 ms gap.
3. `show` `arrow-allowed`: it is drawn again bending through `gw` (560 ms), after beat 2 and a 120 ms gap.
4. `show` `packet`: the chip appears on `api`, "from 10.1.0.11" (560 ms), after beat 3 and a 120 ms gap.
5. `move` `packet`: it travels along the bent arrow to `gw` (820 ms), after beat 4 and a 120 ms gap.
6. `move` `packet`: it travels on to `outside`, where its "from" line now reads the fixed address (820 ms), after beat 5 and a 120 ms gap. Total about 5560 ms.

### `fixed-address` -> `naming-outside`

1. `hide` `packet`: the chip leaves `outside` (420 ms).
2. `enter` `ext-svc`: the hollow Service block drops onto the node (940 ms), after beat 1 and a 120 ms gap.
3. `show` `alias`: the dotted line from `ext-svc` to `outside` (560 ms), after beat 2 and a 120 ms gap. Total about 2160 ms.

### `naming-outside` -> `multi-cluster`

1. `enter` `island-2`, `svc-db`: the second island slides in with Service db on it (940 ms). `show` `link-sets` starts together with it (560 ms).
2. `stamp` `svc-db`: the ServiceExport stamp lands on db (400 ms), after beat 1 and a 120 ms gap.
3. `enter` `svc-db-twin`: the twin drops onto the first island (940 ms), after beat 2 and a 120 ms gap. `stamp` `svc-db-twin` follows it: the ServiceImport stamp (400 ms), after the twin lands.
4. `show` `arrow-twin`: the arrow from `api` to the twin (560 ms), after the stamp and a 120 ms gap.
5. `show` `packet`: a request chip appears on `api`, with no "from" line (560 ms), after beat 4 and a 120 ms gap.
6. `hop` `packet`: it lifts off (420 ms), after beat 5 and a 120 ms gap.
7. `move` `packet`: it follows `arrow-twin` across onto the twin (820 ms), after beat 6 and a 120 ms gap. Total about 6600 ms.

### `multi-cluster` -> `multi-network`

1. `hide` `packet`: the chip leaves the twin (420 ms).
2. `enter` `net-2`: the strip drops in below the island (940 ms), after beat 1 and a 120 ms gap.
3. `show` `cable-2`: the second cable from `api` to the strip, `net1` on its sticker (560 ms), after beat 2 and a 120 ms gap. Total about 2160 ms.

### `multi-network` -> `recap`

1. `pulse` `arrow-allowed`, `arrow-twin`, `cable-2`: the three ways out pulse together (560 ms). `pulse` `ring` starts with them.

## Counts and labels

Counts on the stage: `ways` (Ways out opened on purpose), limit 3. It counts the three ways out that the recap names: the allowed arrow (through the gateway once it is drawn), the twin of Cluster 2's `db`, and the `net1` cable. It reads 0 in `leaving`, 1 from `limit` to `naming-outside` (the gateway and the name alias add no new way), 2 in `multi-cluster`, and 3 from `multi-network` on.

Scene labels: `cluster` "Cluster", `node` "Node", `api` "Pod api", `podIp` "10.1.0.11", `nodeIp` "198.51.100.21", `outside` "outside service", `fromPod` "from 10.1.0.11", `fromNode` "from {ip}" (`ip` is `nodeIp` in `leaving` and `fixedIp` in `fixed-address`), `ring` "egress limit", `dns` "DNS", `allowedNet` "203.0.113.0/24", `other` "anywhere else", `gateway` "egress gateway", `fixedIp` "198.51.100.50", `externalName` "db (ExternalName)", `cluster2` "Cluster 2", `export` "ServiceExport", `import` "ServiceImport", `clusterset` "ClusterSet", `secondNet` "second network", `net1` "net1". The `ip` parameter of `fromNode` is not in the original label list; it is the only way one label can show two different addresses.

## Must not show

- Real public addresses: only documentation ranges (`198.51.100.0/24`, `203.0.113.0/24`).
- A vendor logo, including Cilium's or Multus's.
- The second cluster sharing the first cluster's Pod network by default: no Pod address on the packet in `multi-cluster`, and no Pod drawn in `island-2`.
- Services on the second interface: `cable-2` ends on `net-2` with nothing drawn on it.

## Reduced motion and small screens

- With reduced motion each step shows its final state at once. Every step still shows which outward arrows exist (none in `leaving`, then DNS and the allowed network open and anywhere else cut) and what address the outside sees: `leaving` the node's address on the packet at `outside`, `fixed-address` the gateway's fixed address.
- With numbered markers in place of stickers, markers go on `api`, `outside`, `packet`, `ring`, `gw`, `ext-svc`, `svc-db`, `svc-db-twin` and `net-2`. The caption list gives the Pod and node addresses, the "from" line at every step, the three arrows with their open or cut state, the two stamps and the second network, so nothing depends on sticker text.
