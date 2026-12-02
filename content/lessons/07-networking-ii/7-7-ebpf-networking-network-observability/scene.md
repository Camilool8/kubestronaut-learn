# Scene brief: 7.7 eBPF networking and network observability

One node is drawn cut open, with the kernel as a wide layer under the Pods. One packet path through that layer stays on stage until step `hubble`. In `kernel-path` the packet waits at the network card and its path climbs through a tall stack of rule tables. Small programs are clipped onto the path and the packet takes a shortcut past the tables. From `hubble` the stage turns from the path to a list of flows.

## Actors

| id | What it is | Box kind | Icon | Sticker |
|---|---|---|---|---|
| `node` | The node, drawn cut open, large. A wide `kernel` layer runs under the Pods. It never changes | `node` with a kernel layer (NEW `os`) | `node` | `node` ("Node"), and `kernel` ("kernel") on the layer |
| `nic` | A small block at the node's front edge where the packet enters | `network` | none | `nic` ("network card") |
| `tables` | A tall stack of mini-table tiles inside the kernel layer | NEW `mini-table` | none | `tables` ("rule tables") |
| `pod-a`, `pod-b` | Two Pods on the node. Both ready | `pod` | `pod` | `podA` ("Pod web-1"), `podB` ("Pod web-2") |
| `packet` | An envelope chip. Rests at `nic` in steps 1 to 2, at `pod-a` from step 3 | NEW `packet` chip (already asked for in 6.3) | none | none |
| `prog-1`, `prog-2`, `prog-3` | Small clips on the packet's path, socket-style marks. `prog-1` at the entry, `prog-2` beside `pod-a`, `prog-3` beside `pod-b` | NEW `socket` mark | none | `program` ("eBPF program") on each |
| `map` | A small block beside `prog-1` | `storage`, small | none | `map` ("map") |
| `agent` | The Cilium agent block on the node | `controller` | none | `agent` ("Cilium agent") |
| `api` | A small chip at the top edge of the scene | `control-plane` (NEW) | `api` (NEW) | `api` ("API server") |
| `l-watch` | The watch line from `agent` to `api` | link style `selector` | none | none |
| `badge` | One identity badge, drawn on both Pods | NEW `identity` | none | `identity` ("one identity") |
| `rule` | A rule sheet beside the node, pointing at `badge` with a line | NEW `rule` sheet mark | none | `rule` ("rule: allow from identity") |
| `flows` | A mini-table with a header and three rows (source, destination, verdict) | `mini-table` (NEW) | none | `flowsHead` on the header; `flow1`, `flow2`, `flow3` on the rows; `forwarded` on rows 1 and 2, `dropped` on row 3; `policyName` beside row 3 in `answers` |

New elements, each marked NEW above:

- NEW `os` (kernel layer on a node): no kind draws the software layer under the Pods. The `node` kind draws only the machine.
- NEW `mini-table`: already asked for in earlier lessons. The rule tables and the flow list are small tables of rows; no existing kind draws one.
- NEW `packet` chip: already asked for in 6.3. An envelope that travels along a path.
- NEW `socket` mark: no existing kind or icon draws a clip attached to a path. A small plug-like mark, so a program reads as something fitted onto the path.
- NEW `control-plane` and icon `api`: already asked for in earlier lessons. The API server chip needs both.
- NEW `identity` badge: already asked for in earlier lessons. One badge shared by two Pods; no existing kind says "same group".
- NEW `rule` sheet mark: no existing kind draws a policy sheet that points at something.

## Layout

Grid tiles, x to the right, y towards the viewer. The scene spans about 11 by 8 tiles, so it fits a phone.

- `api`: at (4.2, -0.6), size 1.6 by 0.8, above the node.
- `node`: at (0.0, 0.6), size 8.0 by 6.0. Its kernel layer is the front half: at (0.0, 3.4), size 8.0 by 3.2.
- `pod-a`: at (4.4, 1.0), size 1.2 by 1.2, on the node's top half. `pod-b`: at (6.4, 1.0), size 1.2 by 1.2.
- `badge`: at the top of each Pod, size 0.5 by 0.4 each.
- `tables`: at (3.4, 3.6), size 2.4 by 2.4, a stack of 5 mini-table tiles, between `nic` and `pod-a`.
- `nic`: at (0.6, 4.2), size 1.2 by 0.8, at the node's front left edge.
- `packet`: size 0.8 by 0.5. At `nic` at (0.8, 3.7) in steps 1 and 2; at `pod-a`'s foot at (4.6, 2.4) from step 3.
- The path: a line from `nic` through `tables` up to `pod-a`, drawn in the kernel layer. In `shortcut` and later the line bypasses `tables` along the layer's front edge.
- `prog-1`: at (1.9, 4.4), size 0.5 by 0.4, on the path just after `nic`. `prog-2`: at (3.6, 6.2), size 0.5 by 0.4, on the front edge. `prog-3`: at (4.4, 2.6), size 0.5 by 0.4, at `pod-a`'s foot.
- `map`: at (1.8, 3.4), size 0.8 by 0.6, beside `prog-1`.
- `agent`: at (0.6, 1.0), size 1.6 by 1.2, at the node's back left. `l-watch` runs from `agent` up to `api`.
- `rule`: at (8.4, 1.2), size 2.0 by 1.4, beside the node. A line runs from it to `badge`.
- `flows`: at (1.0, 1.0), size 6.4 by 4.4, drawn over the node's area in the place of the path. A header and three rows 1.0 tall each. `policyName` sits at the right of row 3.

## Steps

"hidden" means not drawn. `hooks` counts the clips on the path.

| step | `node`, `pod-a`, `pod-b` | `nic`, `tables` | `packet`, path | `prog-1` | `prog-2`, `prog-3` | `map`, `agent`, `api`, `l-watch` | `badge`, `rule` | `flows` | hooks |
|---|---|---|---|---|---|---|---|---|---|
| `kernel-path` | drawn, Pods ready | drawn; `tables` full height | packet at `nic`; path climbs through `tables` to `pod-a` | hidden | hidden | hidden | hidden | hidden | 0 |
| `ebpf` | as `kernel-path` | as `kernel-path` | as `kernel-path` | drawn at the entry, sticker `program` | hidden | `map` drawn beside `prog-1`, sticker `map`; rest hidden | hidden | hidden | 1 |
| `shortcut` | as `kernel-path` | `nic` drawn; `tables` dimmed | packet at `pod-a`; path bypasses `tables` | as `ebpf` | drawn, sticker `program` on each | `map` drawn; rest hidden | hidden | hidden | 3 |
| `cilium` | as `kernel-path` | as `shortcut` | as `shortcut` | as `ebpf` | as `shortcut` | `agent` drawn, sticker `agent`; `api` drawn with `l-watch` | hidden | hidden | 3 |
| `identity` | as `kernel-path` | as `shortcut` | as `shortcut` | as `ebpf` | as `shortcut` | as `cilium` | `badge` on both Pods, sticker `identity`; `rule` drawn, sticker `rule`, with a line to `badge` | hidden | 3 |
| `hubble` | drawn; Pods drawn small | hidden | hidden | hidden | hidden | hidden | hidden | header and three rows; rows 1 and 2 `forwarded`, row 3 `dropped` | 3 |
| `answers` | as `hubble` | hidden | hidden | hidden | hidden | hidden | hidden | rows 1 and 2 dimmed; row 3 bright, sticker `policyName` beside it | 3 |
| `recap` | as `hubble` | hidden | hidden | hidden | hidden | hidden | hidden | as `answers` | 3 |

## Motion

Beat times use the engine's values: enter 940, show 560, hide 420, move 820, pulse 560, ready 520, terminate 560, remove 560, stamp 400, shake 480, hop 420, dim 420, plus 120 between beats that run in order. No step comes near 8000 ms.

### `kernel-path` -> `ebpf`

1. `enter` `prog-1`: the first clip drops onto the path at the entry (940 ms).
2. `enter` `map`: the map drops in beside it (940 ms). It starts together with beat 1 and overlaps it. Total about 940 ms.

### `ebpf` -> `shortcut`

1. `enter` `prog-2`: the second clip drops onto the path (940 ms).
2. `enter` `prog-3`: the third clip drops onto the path (940 ms). It starts 300 ms after beat 1 starts and overlaps it.
3. `dim` `tables`: the stack of tables fades back (420 ms), after beat 2 and a 120 ms gap.
4. `move` `packet`: the packet travels from `nic` past the tables to `pod-a`, lifted in an arc (820 ms), after beat 3 and a 120 ms gap. Total about 2800 ms.

### `shortcut` -> `cilium`

1. `enter` `agent`: the agent block drops onto the node (940 ms).
2. `show` `api` and `l-watch`: the API chip and the watch line appear (560 ms), after beat 1 and a 120 ms gap.
Total about 1620 ms.

### `cilium` -> `identity`

1. `show` `badge`: the identity badge appears on `pod-a` and on `pod-b` together (560 ms).
2. `show` `rule`: the rule sheet and its line to the badge appear (560 ms), after beat 1 and a 120 ms gap. Total about 1250 ms.

### `identity` -> `hubble`

1. `hide` `packet`, `prog-1`, `prog-2`, `prog-3`, `tables`, `nic`, `map`, `agent`, `api`, `l-watch`, `badge` and `rule`: the whole path and everything on it fade out together (420 ms).
2. `show` `flows`: the flow list frame and header appear (560 ms), after beat 1 and a 120 ms gap.
3. `show` row 1 of `flows`: the first row appears (560 ms), after beat 2 and a 120 ms gap.
4. `show` row 2 of `flows`: the second row appears (560 ms), after beat 3 and a 120 ms gap.
5. `show` row 3 of `flows`: the third row, with its `dropped` mark, appears (560 ms), after beat 4 and a 120 ms gap. Total about 3200 ms.

### `hubble` -> `answers`

1. `dim` rows 1 and 2 of `flows`: the forwarded rows fade back together (420 ms).
2. `show` `policyName`: the policy name appears beside row 3 (560 ms), after beat 1 and a 120 ms gap. Total about 1100 ms.

### `answers` -> `recap`

1. `pulse` row 3 of `flows`: the dropped row pulses once (560 ms).

## Counts and labels

- `hooks` (kernel hooks with a program attached, `hooks`): 0 in `kernel-path`, 1 in `ebpf`, 3 from `shortcut` on. Limit (`max`): 3. This is the only count on the stage. The example is made up.
- Scene labels: `node`, `kernel`, `nic`, `tables`, `podA`, `podB`, `program`, `map`, `agent`, `api`, `identity`, `rule`, `flowsHead`, `flow1`, `flow2`, `flow3`, `forwarded`, `dropped`, `policyName`.

## Must not show

- eBPF programs written by the cluster user in this lesson. No program source, no `bpftool` output.
- A claim that eBPF is always faster, with numbers. The tables are dimmed, not shown as slow.
- Other vendors' logos.
- Packet contents in the flow list. Rows show source, destination and verdict only.

## Reduced motion and small screens

- Each of `kernel-path`, `ebpf`, `shortcut`, `cilium` and `identity` still shows how many clips are on the path: none, one at the entry, three. In `shortcut` the packet is already at `pod-a` and the tables are dimmed.
- `hubble`, `answers` and `recap` show the three rows and their verdicts. In `answers` and `recap` the two forwarded rows are dimmed, and row 3 reads `dropped` with its policy name.
- Numbered markers replace stickers on the smallest screens: marker 1 on the packet or the first clip, 2 on the agent or the badge, 3 on the flow list. The caption list repeats the texts of `program`, `agent`, `identity` and `dropped`.
