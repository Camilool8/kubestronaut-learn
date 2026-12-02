# Scene brief: 6.3 kube-proxy: iptables, nftables, IPVS, eBPF

One packet, addressed to the Service's cluster IP, waits at the edge of a node plate. A rule table inside the node stays on stage for the whole lesson, except in step `ebpf`. The packet goes through the table and comes out readdressed to a Pod. The table is then redrawn in a different material for each mode while the packet's journey stays the same.

## Actors

| id | What it is | Box kind | Icon | Sticker |
|---|---|---|---|---|
| `node` | The node the client and the table sit on, drawn large. It never changes | `node` | `node` | `node` ("Node") |
| `client` | The client Pod that sends the packet, on the node's left side | `pod-alt` | `pod` | `client` ("client Pod") |
| `web-1`, `web-2`, `web-3` | The three backend Pods, on a second, smaller node plate to the right. All ready. The packet ends at `web-2` | `pod` | `pod` | none; `web-2` is named by the packet's `toPod` line |
| `packet` | An envelope chip with a `to:` line that changes. Drawn first at the node's edge, then moves | NEW `packet` chip | none | `toService` ("to: Service web"), later `toPod` ("to: Pod web-2") |
| `table` | The rule table inside the node. It is redrawn per mode: a long list of rows (`iptables`), a compact table with one lookup arrow (`nftables`). A magnifier row in `see-it` | `mini-table` (NEW) | none | `table` ("rule table"); in `iptables` the sticker reads `modeIptables`, in `nftables` `modeNftables` |
| `kp` | The kube-proxy block, small, on the node beside the table | `controller` | none | `kubeProxy` ("kube-proxy") |
| `api` | A small chip at the top edge of the scene, with a watch line down to `kp` | `control-plane` (NEW) chip with icon `api` (NEW) | `api` (NEW) | `api` ("API server") |
| `dial` | The IPVS drawing: the table redrawn as a round dial with algorithm names around it | NEW `dial` mark | none | `modeIpvs` ("IPVS: rr, wrr, lc, ...") |
| `prog` | A small mark on the client's cable at the point where the packet leaves the Pod. Appears in `ebpf` | NEW `prog` mark | none | `modeEbpf` ("eBPF program") |
| `lens` | A magnifier mark over one row of the table. Appears in `see-it` | NEW `lens` mark | none | `row` ("cluster IP : 80 -> three Pod addresses") |
| `pen` | A pen that writes rows into the table while kube-proxy works | NEW `pen` mark | none | none |
| `l-watch` | The watch line from `api` to `kp` | link style `selector` | none | none |
| `l-cable` | The cable from `client` towards the edge of the node, on which `prog` sits | NEW link style (cable); a plain ink line | none | none |

New elements, each marked NEW above:

- NEW `mini-table`: already asked for in earlier lessons. It is a small table of rows; no existing kind draws one.
- NEW `control-plane` and icon `api`: already asked for in earlier lessons. The API server chip needs both; no existing kind or icon says "API".
- NEW `packet` chip: an envelope with a changing `to:` line. No existing kind draws something that travels and carries an address.
- NEW `dial`: a round drawing with algorithm names. The table kinds draw rows, not a dial.
- NEW `prog`, `lens`, `pen` marks: small marks that sit on or over another block. No existing kind or icon draws a program, a magnifier or a pen.
- NEW link style (cable): `owner`, `selector` and `mount` mean ownership, matching and mounting. None of them draws a plain wire the packet leaves through.

## Layout

Grid tiles, x to the right, y towards the viewer. The scene spans about 12 by 7 tiles, so it fits a phone.

- `api`: at (4.6, -0.6), size 1.6 by 0.8, above the node.
- `node`: at (0.0, 0.6), size 7.4 by 4.8.
- `client`: at (0.5, 3.4), size 1.2 by 1.2, on the node's left side. Sticker above.
- `packet`: at (2.2, 4.0), size 1.4 by 0.7, at the node's front edge, beside the client. Sticker on the chip.
- `table`: at (3.6, 1.6), size 2.6 by 2.8, in the middle of the node. In `iptables` it is drawn as 8 narrow rows; in `nftables` as a 3-row table 2.0 by 1.2. The sticker sits on its header.
- `kp`: at (0.6, 1.0), size 1.4 by 1.0, at the node's back left.
- `pen`: at (2.4, 1.4), size 0.5 by 0.5, between `kp` and `table`.
- `dial`: at (3.8, 1.8), size 2.2 by 2.2, in the place of `table` in `ipvs`.
- `prog`: at (1.8, 4.6), size 0.5 by 0.4, on `l-cable`.
- `lens`: at (4.4, 3.0), size 1.0 by 1.0, over one row of `table`.
- Backend plate: at (8.4, 1.6), size 3.4 by 2.8. `web-1` at (8.7, 2.2), `web-2` at (9.9, 2.2), `web-3` at (11.1, 2.2), each 1.0 by 1.0.
- Links: `l-watch` runs from `api` down to `kp`. `l-cable` runs from `client` along the node's front edge to the node's right edge, towards the backend plate.
- The packet's hops go down the table rows (several hops in `iptables`), then to `web-2`.

## Steps

"hidden" means not drawn. The `looked` count is the number of rules checked for the packet.

| step | `node`, `client`, backend Pods | `packet` | `table` | `kp`, `api`, `l-watch`, `pen` | `dial` | `prog`, `l-cable` | `lens` | counts |
|---|---|---|---|---|---|---|---|---|
| `nowhere` | drawn; Pods ready | at the node's edge, `toService`; a question mark above where the address should lead | empty frame, no rows | hidden | hidden | hidden | hidden | looked 0 |
| `kube-proxy` | as `nowhere` | as `nowhere` | rows are written in, ending as a short list | `kp` drawn; `api` drawn with `l-watch`; `pen` writes into the table | hidden | hidden | hidden | looked 0 |
| `iptables` | as `nowhere` | at `web-2`, `toPod`; a faint copy of `toService` stays at the edge | a long list of rows, sticker `modeIptables` | as `kube-proxy` | hidden | hidden | hidden | looked 500 |
| `nftables` | as `nowhere` | at `web-2`, `toPod` | folded to a compact table with one `lookup` arrow, sticker `modeNftables` | as `kube-proxy` | hidden | hidden | hidden | looked 1 |
| `ipvs` | as `nowhere` | at `web-2`, `toPod` | hidden | as `kube-proxy` | drawn in the table's place, sticker `modeIpvs` | hidden | hidden | looked 1 |
| `ebpf` | as `nowhere` | at `web-2`, `toPod` | hidden | `kp`, `api`, `l-watch`, `pen` hidden | hidden | `l-cable` and `prog` drawn, sticker `modeEbpf` | hidden | looked 1 |
| `see-it` | as `nowhere` | at `web-2`, `toPod` | drawn again as the compact table, with one row marked | `kp`, `api`, `l-watch` hidden; the table is shown on its own | hidden | hidden | drawn over the marked row, sticker `row` | looked 1 |
| `recap` | as `nowhere` | as `see-it` | as `see-it` | as `see-it` | hidden | hidden | as `see-it` | looked 1 |

## Motion

Beat times use the engine's values: enter 940, show 560, hide 420, move 820, pulse 560, ready 520, terminate 560, remove 560, stamp 400, shake 480, hop 420, dim 420, plus 120 between beats that run in order. No step comes near 8000 ms.

### `nowhere` -> `kube-proxy`

1. `enter` `kp`: the kube-proxy block drops onto the node (940 ms).
2. `show` `api` and `l-watch`: the API chip and the watch line appear, starting together with beat 1's end plus a 120 ms gap (560 ms).
3. `pulse` `table`: the table pulses as rows are written into it, with `pen` shown at the same time. It starts 120 ms after beat 2 and overlaps `pen` (560 ms). Total about 2300 ms.

### `kube-proxy` -> `iptables`

1. `move` `packet`: the packet moves down the list in several hops, one per group of rows (4 moves of 820 ms, each after the previous one and a 120 ms gap).
2. `stamp` `packet`: the packet is stamped with `toPod` (400 ms), after the last hop and a 120 ms gap.
3. `hop` `packet`: the packet hops to `web-2` (420 ms), after beat 2 and a 120 ms gap. Total about 4800 ms.

### `iptables` -> `nftables`

1. `pulse` `table`: the long list folds into the compact table (560 ms).
2. `hop` `packet`: the packet goes back to the edge and takes one hop to `web-2` (420 ms), after beat 1 and a 120 ms gap. Total about 1100 ms.

### `nftables` -> `ipvs`

1. `hide` `table`: the compact table fades out (420 ms).
2. `show` `dial`: the dial fades in where the table was (560 ms). It starts together with beat 1 and overlaps it. Total about 560 ms.

### `ipvs` -> `ebpf`

1. `hide` `kp`, `api`, `l-watch` and `dial`: all four fade out together (420 ms).
2. `show` `l-cable` and `prog`: the cable and the program mark appear (560 ms), after beat 1 and a 120 ms gap.
3. `hop` `packet`: the packet hops straight to a Pod, `web-2` (420 ms), after beat 2 and a 120 ms gap. Total about 1700 ms.

### `ebpf` -> `see-it`

1. `hide` `prog` and `l-cable`: the program mark and the cable fade out (420 ms).
2. `show` `table`: the table appears again (560 ms), after beat 1 and a 120 ms gap.
3. `show` `lens`: the magnifier appears over one row (560 ms), after beat 2 and a 120 ms gap. Total about 1800 ms.

### `see-it` -> `recap`

1. `pulse` `lens`: the magnifier pulses once to point at the row (560 ms).

## Counts and labels

- `looked` (rules checked for this packet, `rules checked`): 0 in `nowhere` and `kube-proxy`, 500 in `iptables` (a made-up cluster of 1,000 Services, about half checked), 1 from `nftables` on. There is no `max`. This is the only count on the stage.
- Scene labels: `node`, `client`, `toService`, `toPod`, `table`, `kubeProxy`, `api`, `modeIptables`, `modeNftables`, `modeIpvs`, `modeEbpf`, `lookup`, `row`.

## Must not show

- Packets flowing through the kube-proxy block. The packet only passes the table.
- The Service drawn as a machine.
- A claim that one mode is "the fastest" without a source.
- Real rule syntax. Rows in the table are plain bars, not iptables or nftables text.

## Reduced motion and small screens

- Each step shows the envelope's address before and after, and which engine is drawn: in `nowhere` and `kube-proxy` the packet reads `toService` and the table is empty or filling; from `iptables` on the faint `toService` copy and the `toPod` envelope are both drawn.
- `iptables` shows the long list and its sticker `modeIptables`; `nftables` the compact table with `modeNftables`; `ipvs` the dial with `modeIpvs`; `ebpf` the program mark with `modeEbpf` and no table.
- Numbered markers replace stickers on the smallest screens: marker 1 on the packet, 2 on the table or dial or program mark, 3 on the kube-proxy block or the magnifier. The caption list repeats the texts of `toService`, `toPod` and the mode label.
