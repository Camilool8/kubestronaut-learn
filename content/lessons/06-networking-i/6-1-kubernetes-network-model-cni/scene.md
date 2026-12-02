# Scene brief: 6.1 The Kubernetes network model and CNI

## Actors

| id | What it is | Box kind | Icon | Sticker |
|---|---|---|---|---|
| `node-1` | The first node plate, wide and low. Holds Pods a and b | `node` | `node` | `node1` ("Node 1") |
| `node-2` | The second node plate. Holds Pod c | `node` | `node` | `node2` ("Node 2") |
| `pod-a` | Pod a on node 1. It can open to show two containers | `pod` | `pod` | `podA` ("Pod a") with its address `ipA` |
| `pod-b` | Pod b on node 1 | `pod` | `pod` | `podB` ("Pod b") with `ipB` |
| `pod-c` | Pod c on node 2 | `pod` | `pod` | `podC` ("Pod c") with `ipC` |
| `c-a1`, `c-a2` | The two containers inside Pod a. Visible only in step `same-pod` | `container` | none | none; the caption list names them |
| `loop` | A short loop between `c-a1` and `c-a2`: the localhost path | NEW `loop-ring` (a name already asked for in earlier lessons) | none | `localhost` ("localhost") |
| `cable-a`, `cable-b`, `cable-c` | A short cable from each Pod down into its node plate | link, `mount` style | none | none |
| `wire` | The link between the two node plates | link, `mount` style | none | none |
| `packet` | A small envelope chip that carries the address pair. It rests on a Pod, or at the old address in step `not-included` | NEW (see below) | none | `envelope` ("from a, to b", "from a, to c") |
| `cni-1`, `cni-2` | A plug block on each node plate. The cables come out of it | NEW `socket` | none | `cni` ("CNI plugin"), on `cni-1` only; the caption list names `cni-2` |
| `runtime` | A small block on node 1 beside `cni-1` | `controller` | none | `runtime` ("containerd") |
| `add` | An arrow from `runtime` to `cni-1`, selector style | link, `selector` style | none | `add` ("ADD") |
| `pod-b2` | The replacement for Pod b, at Pod b's place on node 1. Drawn in step `not-included` and `recap` only | `pod` | `pod` | `podB` ("Pod b") with `ipB2` |

New elements:

- NEW kind or element `socket`: a plug block that sits on a node plate and carries the cables. No existing kind is a thing plugged into a machine; `node` is the plate itself and `controller` means "keeps Pods running".
- NEW `loop-ring`: a short ring between two containers for localhost. It is already on the list of names asked for in earlier lessons; no existing link style makes a closed loop.
- NEW `packet`: a small envelope chip. Nothing in the vocabulary draws a thing in transit. It carries text (the address pair), so it is a mark with a sticker, never hue alone. No new icon is needed.

## Layout

Grid tiles, x to the right, y towards the viewer. The scene spans 12 by 7 tiles, so it fits a phone.

- `node-1`: at (0, 1.5), size 6.5 by 5.5. Sticker on the front-left.
- `node-2`: at (8, 1.5), size 4 by 5.5. Sticker on the front-left.
- `pod-a`: at (0.6, 2.2), size 2 by 2. `pod-b`: at (3.4, 2.2), size 2 by 2. `pod-c`: at (9, 2.2), size 2 by 2. `pod-b2` takes `pod-b`'s place.
- `c-a1`: at (0.8, 2.5), size 0.8 by 0.8. `c-a2`: at (1.7, 2.5), size 0.8 by 0.8. `loop`: at (0.9, 3.4), size 1.6 by 0.6, under the two containers, sticker above.
- `cable-a`: from (1.6, 4.2) down to (1.6, 5.5). `cable-b`: from (4.4, 4.2) down to (4.4, 5.5). `cable-c`: from (10, 4.2) down to (10, 5.5). Once `cni-1` and `cni-2` are drawn the cables end on them instead: `cable-a` at the left of `cni-1`, `cable-b` at its right, `cable-c` at the top of `cni-2`.
- `wire`: from (6.5, 5.5) to (8, 5.5), between the plates.
- `cni-1`: at (2.5, 5.2), size 1.2 by 1. `cni-2`: at (9.4, 5.2), size 1.2 by 1. Sticker `cni` above `cni-1`.
- `runtime`: at (4.9, 5.2), size 1.3 by 1, on `node-1`. `add`: from (4.9, 5.7) to (3.7, 5.7), pointing at `cni-1`, sticker above.
- `packet`: size 0.6 by 0.4. It rests on the front of its Pod, at (1.3, 4.3) for Pod a, (4.1, 4.3) for Pod b and (9.7, 4.3) for Pod c. In step `not-included` it rests at Pod b's old place.
- Path a to b: from (1.6, 4.3) down `cable-a` to (1.6, 5.5), along the plate to (4.4, 5.5), up `cable-b` to (4.4, 4.3). Path a to c: from (1.6, 4.3) down to (1.6, 5.5), right along the plate and across `wire` to (10, 5.5), up `cable-c` to (10, 4.3).

## Steps

"hidden" means not drawn. All addresses are made up: `ipA` 10.1.1.4, `ipB` 10.1.1.5, `ipC` 10.1.2.4, `ipB2` 10.1.1.9.

| step | `node-1`, `node-2` | `pod-a` | `pod-b` | `pod-c` | `c-a1`, `c-a2`, `loop` | cables | `wire` | `packet` | `cni-1`, `cni-2`, `runtime`, `add` | `pod-b2` | reach |
|---|---|---|---|---|---|---|---|---|---|---|---|
| `rule` | drawn, ready | drawn, ready, `ipA` | drawn, ready, `ipB` | drawn, ready, `ipC` | hidden | hidden | hidden | hidden | hidden | hidden | 0 |
| `same-pod` | as `rule` | opened, its containers visible | as `rule` | as `rule` | visible, `localhost` on the loop | hidden | hidden | hidden | hidden | hidden | 1 |
| `same-node` | as `rule` | closed | as `rule` | as `rule` | hidden | `cable-a`, `cable-b` | hidden | rests on Pod b, `from a, to b` | hidden | hidden | 2 |
| `other-node` | as `rule` | closed | as `rule` | as `rule` | hidden | all three | drawn | rests on Pod c, `from a, to c` | hidden | hidden | 3 |
| `cni` | as `rule` | closed | as `rule` | as `rule` | hidden | all three, ending on the plugs | drawn | hidden | all drawn | hidden | 3 |
| `without` | dimmed | dimmed | dimmed | dimmed | hidden | hidden | hidden | hidden | hidden | hidden | 0 |
| `not-included` | restored, ready | restored, ready | gone | restored, ready | hidden | all three, ending on the plugs | drawn | rests at Pod b's old place, `from a, to b`, then gone | all drawn | drawn, ready, `ipB2` | 3 |
| `recap` | as `not-included` | as `not-included` | gone | as `not-included` | hidden | as `not-included` | drawn | rests on Pod c, `from a, to c` | all drawn | drawn, ready, `ipB2` | 3 |

## Motion

Beat times use the engine's values: enter 940, show 560, hide 420, move 820, pulse 560, ready 520, terminate 560, remove 560, stamp 400, shake 480, hop 420, dim 420, plus 120 between beats that run in order. The longest step, `without` -> `not-included`, takes about 5140 ms, well under 8000.

### `rule` -> `same-pod`

1. `pulse` `pod-a`: Pod a pulses and opens (560 ms).
2. `show` `c-a1`, `c-a2`, `loop`: the two containers appear inside it and the localhost loop between them (560 ms), after beat 1 and a 120 ms gap. They run together. Total about 1240 ms.

### `same-pod` -> `same-node`

1. `hide` `c-a1`, `c-a2`, `loop`: the containers and the loop fade and Pod a closes (420 ms). `show` `cable-a`, `cable-b` start together with it: the two cables on node 1 (560 ms).
2. `show` `packet`: the envelope appears on Pod a reading `from a, to b` (560 ms), after beat 1 and a 120 ms gap.
3. `hop` `packet`: it lifts off (420 ms), after beat 2 and a 120 ms gap.
4. `move` `packet`: it travels down `cable-a`, along the plate and up `cable-b` onto Pod b (820 ms), after beat 3 and a 120 ms gap. Total about 2760 ms.

### `same-node` -> `other-node`

1. `show` `wire`, `cable-c`: the link between the plates and Pod c's cable appear (560 ms). `hide` `packet` starts together with it: the envelope leaves Pod b (420 ms).
2. `show` `packet`: the envelope appears on Pod a again, now reading `from a, to c` (560 ms), after beat 1 and a 120 ms gap.
3. `hop` `packet`: it lifts off (420 ms), after beat 2 and a 120 ms gap.
4. `move` `packet`: it leaves node 1, crosses `wire`, and climbs `cable-c` onto Pod c, its envelope unchanged (820 ms), after beat 3 and a 120 ms gap. Total about 2760 ms.

### `other-node` -> `cni`

1. `hide` `packet`: the envelope fades (420 ms). `enter` `cni-1`, `cni-2` start together with it: a plug drops onto each node plate (940 ms). The cables are redrawn to end on the plugs.
2. `enter` `runtime`: containerd drops onto node 1 beside `cni-1` (940 ms), after beat 1 and a 120 ms gap.
3. `show` `add`: the arrow labelled ADD from `runtime` to `cni-1` (560 ms), after beat 2 and a 120 ms gap. `pulse` `cable-a`, `cable-b`, `cable-c` start together with it: the cables pulse (560 ms). Total about 2680 ms.

### `cni` -> `without`

1. `hide` `cni-1`, `cni-2`, `runtime`, `add`, and the three cables: they lift away and disappear (420 ms). `hide` `wire` starts together with it. `dim` `node-1`, `node-2`, `pod-a`, `pod-b`, `pod-c` start together with it (420 ms).
The step rests in this dimmed state, about 420 ms in all; the next step restores it.

### `without` -> `not-included`

1. `undim` `node-1`, `node-2`, `pod-a`, `pod-b`, `pod-c`: they return to full strength (420 ms). `show` `cni-1`, `cni-2`, `runtime`, `add`, the three cables and `wire` start together with it (560 ms).
2. `terminate` `pod-b`: Pod b fades (560 ms), after beat 1 and a 120 ms gap.
3. `remove` `pod-b`: it lifts and disappears (560 ms), after beat 2 and a 120 ms gap.
4. `enter` `pod-b2`: the replacement drops in at the same place with `ipB2` (940 ms), after beat 3 and a 120 ms gap. `show` `packet` starts together with it: the envelope appears on Pod a reading `from a, to b` (560 ms).
5. `hop` `packet`: it lifts off (420 ms), after beat 4 and a 120 ms gap.
6. `move` `packet`: it goes towards the old address, to Pod b's old place (820 ms), after beat 5 and a 120 ms gap.
7. `remove` `packet`: it lifts and disappears, closest engine action to dropping on the floor (560 ms), after beat 6 and a 120 ms gap. Total about 5140 ms.

### `not-included` -> `recap`

1. `pulse` `pod-a`, `pod-b2`, `pod-c`: the three Pods pulse together (560 ms).
2. `show` `packet`: the envelope appears on Pod c reading `from a, to c` (560 ms), after beat 1 and a 120 ms gap. Total about 1240 ms.

## Counts and labels

Counts on the stage: `reach` (Pods reachable from Pod a), limit 3. It reads 0 in `rule`, 1 in `same-pod`, 2 in `same-node`, 3 in `other-node` and `cni`, 0 in `without`, and 3 from `not-included` on.

Scene labels: `node1` "Node 1", `node2` "Node 2", `podA` "Pod a", `podB` "Pod b", `podC` "Pod c", `ipA` "10.1.1.4", `ipB` "10.1.1.5", `ipC` "10.1.2.4", `ipB2` "10.1.1.9", `localhost` "localhost", `envelope` "from {from}, to {to}" (`from` and `to` are Pod names: `a` and `b`, or `a` and `c`), `cni` "CNI plugin", `runtime` "containerd", `add` "ADD". The `from` and `to` parameters are not in the original label list; they are the only way one label can show two different paths.

## Must not show

- A Service, kube-proxy or DNS.
- Address translation on the path between Pods: the envelope never changes on the way.
- A specific product's internals, such as bridge names or VXLAN, as if Kubernetes required them.

## Reduced motion and small screens

- With reduced motion each step shows its final state at once. Every step still shows the three addresses (`ipA`, `ipB`, `ipC`, and `ipB2` after Pod b is replaced) and which path the packet took: step `same-pod` the loop inside Pod a, `same-node` the envelope `from a, to b` resting on Pod b, `other-node` the envelope `from a, to c` resting on Pod c with the link between the nodes drawn.
- With numbered markers in place of stickers, markers go on `pod-a`, `pod-b`, `pod-c`, `pod-b2`, `packet`, `cni-1` and `runtime`. The caption list gives each Pod's address and the envelope's text at every step, and names `cni-2`, and the node plates, so nothing depends on sticker text.
