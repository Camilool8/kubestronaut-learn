# Scene brief: 9.5 Node memory, swap and pressure

One node stays on stage. Its memory is a tall tank filling from the bottom, with two lines near the top: the soft line and, above it, the hard line. Three Pods from lesson 9.1 stand beside the tank, one of each QoS class. The reader watches the fill cross each line and sees a different actor act: the kubelet after a wait (soft), the kubelet at once (hard), the kernel when the fill outruns both. Swap arrives last, as a second, narrower tank. The reader counts the memory available on the node.

## Actors

| id | What it is | Box kind | Icon | Sticker |
|---|---|---|---|---|
| `node` | the machine, a wide low plate | `node` | `node` | `node` "Node" |
| `tank` | node memory as a vertical gauge with two lines, `soft` and `hard` (NEW) | gauge (NEW) | none | `nodeMemory` "node memory"; lines `soft` "soft", `hard` "hard" |
| `tank-swap` | a second, narrower vertical gauge, hidden until `swap` (NEW) | gauge (NEW) | none | `swap` "swap" |
| `pod-g` | the Guaranteed Pod | `pod` | `pod` | `guaranteed` "Guaranteed" |
| `pod-b` | the Burstable Pod | `pod` | `pod` | `burstable` "Burstable" |
| `pod-be` | the BestEffort Pod | `pod` | `pod` | `bestEffort` "BestEffort" |
| `kubelet` | the agent that evicts | `controller` | none (see below) | `kubelet` "kubelet" |
| `kernel` | the kernel's OOM killer (NEW) | `os` (NEW) | none | `kernel` "kernel OOM killer" |
| `cond` | lamp showing the node condition (NEW) | `lamp` (NEW) | none | `memoryPressure` "MemoryPressure" |
| `timer` | a small timer riding on the soft line | sticker on the soft line | none | `gracePeriod` "grace period" |
| `ghost-evicted` | the empty slot of an evicted Pod | `ghost` | none | `evicted` "Failed: Evicted" |
| `use-request` | a small table per Pod: use against request (NEW `mini-table`) | `mini-table` (NEW) | none | none |
| `rank` | the numbers above the row: `first`, `second`, `last` | stickers on the three Pods | none | `first` "1", `second` "2", `last` "3" |

NEW, with the reason an existing element will not do:

- `tank`, `tank-swap`: NEW `gauge` (the vertical gauge first asked for in 9.1). No box kind holds a level that rises and crosses lines; the `lamp` has no level and the `mini-table` has no height.
- `kernel`: NEW `os` (already asked for in earlier lessons). It stands for the operating system's kernel, not a Kubernetes object, so no box kind fits.
- `cond`: NEW `lamp` (already asked for). A condition is a state with no resource shape.
- `use-request`: NEW `mini-table` (already asked for). Use against request is two numbers per Pod; a sticker is too small for three rows.
- `kubelet` has no icon: `ICON_IDS` has no kubelet icon, and the `controller` kind with a sticker says enough. No NEW icon is needed.

## Layout

Grid tiles, x to the right, y towards the back. The scene spans about 12 by 8 tiles, which fits a phone.

- `node`: at (0, 1.5), 9.5 by 6.
- `tank`: at (0.75, 2.25), footprint 1.5 by 1.5, drawn 4 tiles tall. The `soft` line at 85% of its height (300Mi available of 2000), the `hard` line at 95% (100Mi available). The `timer` sits on the soft line, on the tank's front face.
- `tank-swap`: at (2.75, 2.5), footprint 1 by 1, drawn 2.5 tiles tall, narrower and lower than `tank`.
- `pod-be`: at (4.25, 3.5). `pod-b`: at (6, 3.5). `pod-g`: at (7.75, 3.5). Each 1 by 1, in one row.
- `use-request`: three small tables, one in front of each Pod at (x, 5), 1 by 0.8, visible only at `order`.
- `ghost-evicted`: at (6, 4.75), 1 by 1, in front of `pod-b`.
- `kubelet`: at (0.5, 0), 2.5 by 1, behind the node.
- `cond`: at (4, 0), 1 by 1, to the right of `kubelet`.
- `kernel`: at (6.5, 0), 3 by 1, behind the node, at the back right.

Links: none. Who acts on what is shown by the pulse of the actor, not by a line.

## Steps

The fill is the tank's level; its height is what the count `available` reads, so a higher fill means less available. A terminated Pod stays drawn in its muted terminating look, struck through.

| step | tank fill | tank-swap | pod-g | pod-b | pod-be | kubelet | kernel | cond | timer | ghost-evicted | use-request / rank |
|---|---|---|---|---|---|---|---|---|---|---|---|
| `overcommit` | low (about 40%, 1200 available), under both lines | hidden | ready | ready | ready | visible | hidden | visible, off (False) | hidden | hidden | hidden |
| `soft` | just above the soft line | hidden | ready | ready | terminating | visible | hidden | on (True) | shown on the soft line | hidden | hidden |
| `hard` | just above the hard line | hidden | ready | terminating | terminating | visible | hidden | on | hidden | shown at pod-b's slot | hidden |
| `order` | as before | hidden | ready | terminating | terminating | visible | hidden | on | hidden | shown | tables and rank stickers shown: BestEffort 1, Burstable 2, Guaranteed 3 |
| `oom` | full, past both lines | hidden | ready | terminating | terminating, one container struck | visible | lit | on | hidden | shown | hidden |
| `swap` | drops to about 70% | shown, partly filled | ready | ready (see the open problem below), overflow trickling to tank-swap | terminating | visible | dim | on | hidden | shown | hidden |
| `recap` | as at `swap` | shown | ready | ready | terminating | visible | dim | on | hidden | shown | hidden |

Open problem in the blueprint: `pod-b` is evicted at `hard` (evicted stays 2) but must hold the overflow that flows into swap at `swap`. This brief shows `pod-b` ready again at `swap` so the flow has a source. The fact sheet says nothing about a Pod coming back, so the lesson text does not explain it. The author of the scene needs to decide.

## Motion

Each move is listed by the step ids. Beats run in order, 120 ms apart, except where a beat says it overlaps.

### `overcommit` -> `soft`

1. `move` tank: the fill rises past the soft line. 820 ms.
2. `show` timer: the timer appears on the soft line and runs. 560 ms.
3. `pulse` kubelet: the kubelet acts once the grace period has passed. 560 ms.
4. `terminate` pod-be: the BestEffort Pod is terminated. Starts with the `pulse` and overlaps it. 560 ms.
5. `ready` cond: the lamp turns on, MemoryPressure True. 520 ms.

### `soft` -> `hard`

1. `hide` timer: the timer clears, since the hard line has no wait. 420 ms.
2. `move` tank: the fill rises past the hard line. Starts with the `hide` and overlaps it. 820 ms.
3. `pulse` kubelet: the kubelet acts at once. 560 ms.
4. `terminate` pod-b: the Burstable Pod is terminated with no wait. Starts with the `pulse` and overlaps it. 560 ms.
5. `show` ghost-evicted: the `Failed: Evicted` slot stays where the Pod was. 560 ms.

### `hard` -> `order`

1. `show` use-request: the three small tables appear in front of the Pods. 560 ms.
2. `show` rank: the stickers 1, 2 and 3 appear over BestEffort, Burstable and Guaranteed, one after another. They overlap each other, and the first starts with beat 1. 560 ms.

### `order` -> `oom`

1. `hide` use-request: the tables and the rank stickers clear together. 420 ms.
2. `move` tank: the fill jumps to the top, past both lines, faster than the kubelet's pulse. Starts with the `hide` and overlaps it. 820 ms.
3. `pulse` kernel: the kernel block lights up. 560 ms.
4. `shake` pod-be: one container is struck. Starts with the `pulse` and overlaps it. 480 ms.

### `oom` -> `swap`

1. `dim` kernel: the kernel block goes quiet. 420 ms.
2. `enter` tank-swap: the second, narrower tank drops in beside the first. Starts with the `dim` and overlaps it. 940 ms.
3. `show` pod-b: the Burstable Pod is visible again as the source of the overflow (see the open problem above). 560 ms.
4. `pulse` pod-b: its overflow flows, as a run of beads (the runtime `flow` effect, not an action), from pod-b into tank-swap. 560 ms.
5. `move` tank: the fill in the first tank drops, and the tank-swap fills a little. Starts with the `pulse` and overlaps it. 820 ms.

### `swap` -> `recap`

No beats. The scene holds as it is at `swap`.

The longest step, `oom` -> `swap`, runs under 4000 ms with the camera settle.

## Counts and labels

Counts on the stage:

- `free`: Memory available on the node, in Mi, at most 2000. Short name `available`.
- `evicted`: Pods evicted, at most 2. Short name `evicted`.

Scene labels: `node`, `nodeMemory`, `soft`, `hard`, `available`, `kubelet`, `kernel`, `memoryPressure`, `guaranteed`, `burstable`, `bestEffort`, `evicted`, `gracePeriod`, `swap`, `first`, `second`, `last`.

## Must not show

- The kubelet evicting the Guaranteed Pod while other Pods exceed their requests.
- A Guaranteed or BestEffort Pod using swap.
- An evicted Pod vanishing from the list: the `Failed: Evicted` ghost stays.

## Reduced motion and small screens

Each step, still, shows the tank level against both lines, which Pods remain, and the condition lamp. At `soft` the lamp is on and BestEffort is struck. At `hard` the Burstable Pod is struck too and the ghost is visible. At `order` the numbers 1, 2 and 3 are in the numbered markers. At `oom` the fill is at the top and the kernel block is lit. At `swap` the second tank is open and partly filled.
