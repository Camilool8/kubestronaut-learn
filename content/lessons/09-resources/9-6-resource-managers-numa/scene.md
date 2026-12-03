# Scene brief: 9.6 Resource managers and NUMA

One node stays at the centre of the stage for the whole lesson, opened up: eight numbered cores in two groups of four,
each group with its own memory bank. Ordinary Pods are a haze over the cores. One Pod, `trader`, goes through three
states: sharing every core, owning two cores, owning two cores with its memory on the same side. The reader counts the
cores trader has to itself.

## Actors

| id | what it is | box kind | icon | sticker (label key) |
|---|---|---|---|---|
| `node` | the machine, drawn open: a wide low plate that the cores and banks stand on | `node` | `node` | `node` |
| `c0` to `c7` | the eight CPU cores, numbered 0 to 7: `c0` to `c3` form the left group, `c4` to `c7` the right group | NEW `core` | none (the number is drawn on the top face) | none; `c0` carries `reserved` from `static` |
| `mem-l`, `mem-r` | the memory bank of each group | `storage` | none | `memory` with `numa0`, `memory` with `numa1` (the sticker reads "memory, NUMA 0" and "memory, NUMA 1") |
| `mem-trader` | trader's memory block: a small block that stands inside a bank (see the note under the table) | `storage`, small | none | none |
| `haze` | the ordinary Pods: a translucent tint over the shared cores | NEW `haze` | none | `others` (the sticker names the haze); `sharedPool` appears on it from `static` |
| `pod-trader` | the latency-sensitive Pod | `pod` | `pod` | `trader` |
| `fence` | the boundary around trader's exclusive cores `c1` and `c2` | NEW `boundary` (already asked for in an earlier lesson) | none | `exclusive` |
| `pod-late` | a second Pod like trader that arrives and is turned away | `ghost` | none | `rejected` (on the stamp) |
| `kubelet` | the node's agent, standing on the front edge of the plate | `controller` | none (no existing icon names the kubelet) | `kubelet`; from `topology` also `topologyManager` |
| `link-mem` | a line from trader's cores to its memory block | link style `mount` | none | none |

`mem-trader` is not in the blueprint's actor list. It is added because the blueprint says "its memory block" at `numa`
and `topology` and that block has to be something that moves from one bank to the other. It needs no new kind.

NEW kind `core`: a numbered square for one CPU core. Nothing existing shows hardware inside a node: `node` is the whole
machine, and a `pod` or `container` would say a workload.

NEW kind `haze`: a translucent tint over several cores for shared use. A single tint drawn over many cores says "any of
them" better than eight small Pods would. Fallback if the tint is hard to build: small `pod-alt` chips that hop between
cores. The tint carries a dotted outline so that hue is not the only signal.

NEW `boundary` (already asked for earlier): the `fence`, a dashed rectangle around the exclusive cores.

No new icon is needed.

## Layout

Floor about 12 by 7.5 tiles, so it fits a phone (the 4.4 scene spans about 12 by 8). Units are grid tiles, x to the
right, y towards the viewer. Positions are the ones at `shared`; the right group moves at `numa` (see Motion).

- `node`: x 0, y 0, 12 wide, 7.5 deep, a low plate.
- Left group, cores 1 by 1, pitch 1.1, y 1.0: `c0` x 0.8, `c1` x 1.9, `c2` x 3.0, `c3` x 4.1.
- Right group, same y and pitch: `c4` x 5.7, `c5` x 6.8, `c6` x 7.9, `c7` x 9.0. From `numa` the whole right group
  (cores, `mem-r`, and its sticker) sits 1.4 tiles to the right: `c4` x 7.1 to `c7` x 10.4, so the gap between the
  groups is wider and the plate still has 0.6 tiles to spare.
- Banks, y 2.7, 1.3 deep: `mem-l` x 0.8, 4.3 wide; `mem-r` x 5.7 (x 7.1 from `numa`), 4.3 wide. From `numa` each bank has
  a dashed outline.
- `mem-trader`: 0.9 by 0.9, standing in `mem-r` at x 8.2 (right group moved), y 2.9 at `numa`; at `topology` it stands in
  `mem-l` at x 2.6, y 2.9.
- `fence`: x 1.75, y 0.85, 2.35 wide, 1.3 deep, around `c1` and `c2`.
- `pod-trader`: 1 by 1, x 2.4, y 4.6, in front of `mem-l`.
- `kubelet`: 1.4 by 1, x 5.3, y 5.6, on the front edge.
- `haze`: lies over the cores it covers, 0.1 above their top faces. At `shared` it covers `c0` to `c7`. From `static` it
  covers `c0` and `c3` to `c7` (six cores).
- `pod-late`: 1 by 1, x 8.2, y 4.6; it is on stage only during `rejected`.
- Links:
  - `link-mem`, style `mount`: from the fence (trader's cores) to `mem-trader`. At `numa` it runs 5 tiles across the
    gap to `mem-r`; at `topology` it is about 0.8 tiles long.
  - No other links.

## Steps

"absent" means not on stage. `c1` and `c2` are trader's cores; `c3` and `c7` are the free cores of `rejected`.

| step | cores | haze | fence | pod-trader | mem-l, mem-r | mem-trader, link-mem | kubelet | pod-late |
|---|---|---|---|---|---|---|---|---|
| `shared` | `c0` to `c7` all shared: each has a number, no fence; a dotted outline in trader's colour flickers over all eight | over all eight, sticker `others` | absent | on stage, sticker `trader` | banks not outlined, `mem-r` sticker `memory` + `numa1`, `mem-l` `memory` + `numa0` | absent | on stage, `kubelet` | absent |
| `static` | `c1`, `c2` in trader's colour, fenced; `c0` has the `reserved` sticker; the flicker is gone | over six cores (`c0`, `c3` to `c7`), sticker `others` and `sharedPool` | on stage, sticker `exclusive` | as above | as above | absent | as above | absent |
| `numa` | as `static`; the right group is 1.4 tiles further right | as `static`, the right part follows the group | as above | as above | both banks outlined (dashed) | `mem-trader` in `mem-r`; `link-mem` long, from the fence to it | as above | absent |
| `topology` | as `numa` | as `numa` | as above | as above | as `numa` | `mem-trader` in `mem-l`; `link-mem` short | `kubelet` + `topologyManager` | absent |
| `rejected` | as `topology`; `c3` and `c7` show a dashed ring: free | as `topology` | as above | as above | as `numa` | as `topology` | as `topology` | on stage, ghost, stamped `rejected` mid-step, gone at the end |
| `when` | `c1`, `c2` dimmed and grey (idle); `c3` and `c7` have no ring | over six cores, drawn denser | on stage, dimmed with its cores | as above | as `numa` | as `topology` | as `topology` | absent |
| `recap` | `c1`, `c2` back to full colour, fenced | over six cores, normal density | on stage | as above | as `numa` | as `topology` | as `topology` | absent |

## Motion

All durations use the engine values: enter 940, show 560, hide 420, move 820, pulse 560, stamp 400, shake 480, remove
560, dim 420, undim 420, plus 120 between sequential beats. Every step stays under 8000 ms. Beats run in order unless a
beat says it overlaps.

### `shared` -> `static`

1. `hide` `haze`: the part over `c1` and `c2` fades out, so the haze withdraws to the other six cores, 420 ms. Starts at 0.
2. `show` `fence`: the boundary appears around `c1` and `c2`, 560 ms. Starts at 540 ms.
3. `pulse` `c1`, `c2`: the two cores turn trader's colour, 560 ms. Both pulse together. Starts at 1220 ms.
4. `show` `c0` `reserved` sticker: CPU 0 is kept for the system, 560 ms. Starts at 1900 ms. Ends at 2460 ms.

### `static` -> `numa`

1. `move` the right group (`c4` to `c7`, `mem-r`, the right part of `haze`): +1.4 tiles to the right, so the gap
   widens, 820 ms. All of them move together. Starts at 0.
2. `show` the dashed outlines of `mem-l` and `mem-r`, 560 ms. Starts at 940 ms.
3. `show` `mem-trader` in `mem-r`: trader's memory is on the other side, 560 ms. Starts at 1620 ms.
4. `show` `link-mem`: the long line from trader's cores to `mem-r`, 560 ms. Starts at 2300 ms. Ends at 2860 ms.

### `numa` -> `topology`

1. `pulse` `kubelet`: the Topology Manager acts, 560 ms. Starts at 0. The `topologyManager` sticker line appears with it.
2. `move` `mem-trader` from `mem-r` to `mem-l`, lifted by a small arc, 820 ms. Starts at 680 ms.
3. `move` `link-mem`: its far end follows `mem-trader`, so the line becomes short, 820 ms. Overlaps beat 2: starts at
   680 ms. Ends at 1500 ms. The count `numa` goes to 1 and is tinted in place.

### `topology` -> `rejected`

1. `enter` `pod-late`: a second trader-like Pod arrives, 940 ms. Starts at 0. `c3` and `c7` show their dashed free ring
   with it.
2. `shake` `pod-late`: no side can give it two cores, 480 ms. Starts at 1060 ms.
3. `stamp` `pod-late`: the `rejected` stamp, 400 ms. Starts at 1660 ms.
4. `remove` `pod-late`: it leaves, 560 ms. Starts at 2180 ms. Ends at 2740 ms.

### `rejected` -> `when`

1. `dim` `c1`, `c2` and `fence`: trader is idle, so its cores go grey, 420 ms. Starts at 0. They dim together.
2. `pulse` `haze`: the haze over the six other cores grows denser, 560 ms. Starts at 540 ms. The rings on `c3` and
   `c7` fade with it. Ends at 1100 ms.

### `when` -> `recap`

1. `undim` `c1`, `c2` and `fence`, 420 ms. Starts at 0. They undim together.
2. `pulse` `fence`: the two exclusive cores, 560 ms. Starts at 540 ms.
3. `pulse` `mem-trader`: its memory on the same side, 560 ms. Starts at 1220 ms.
4. `pulse` `kubelet`: the per-node setting, 560 ms. Starts at 1900 ms. Ends at 2460 ms.

## Counts and labels

Two counts on the stage:

- cores only trader may use (`exclusive`), limit 2: 0, 2, 2, 2, 2, 2, 2.
- NUMA nodes trader is spread over (`numa`), limit 2: 2, 2, 2, 1, 1, 1, 1.

Scene labels: `node` = Node, `numa0` = NUMA 0, `numa1` = NUMA 1, `memory` = memory, `trader` = trader, `others` = other
Pods, `sharedPool` = shared pool, `exclusive` = exclusive, `kubelet` = kubelet, `topologyManager` = Topology Manager,
`rejected` = rejected, `reserved` = reserved. A bank's sticker joins `memory` and its NUMA label, "memory, NUMA 0".

## Must not show

- The scheduler choosing cores.
- A Burstable Pod getting exclusive cores.
- Trader's exclusive cores used by another Pod.
- Product logos or real hardware model names.

## Reduced motion and small screens

Each step's state alone must show the eight cores in two groups, which cores are fenced, and where trader's memory
sits. With no animation, or with numbered markers in place of stickers:

- `shared`: eight numbered cores in two groups of four, each group beside its bank; the haze over all eight; no fence.
  The dotted outline over all eight stands for trader sharing every core.
- `static`: `c1` and `c2` fenced and in trader's colour; the haze over the other six; `c0` marked reserved.
- `numa`: the right group further away; both banks outlined; trader's memory block in the right bank, joined to the
  fenced cores by a long line.
- `topology`: trader's memory block in the left bank, the line short; the kubelet marked with the Topology Manager.
- `rejected`: as `topology`, with a ghost Pod stamped `rejected` and one free core ringed on each side.
- `when`: the fenced cores grey, the haze on the other six dense.
- `recap`: as `topology`, the fenced cores back to full colour.

The counts line carries the two numbers at every step, so they do not depend on the stickers.
