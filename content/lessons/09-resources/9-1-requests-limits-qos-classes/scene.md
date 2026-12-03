# Scene brief: 9.1 Requests, limits and QoS classes

## Actors

| id | What it is | Box kind | Icon | Sticker |
|---|---|---|---|---|
| `node` | The node, a wide low plate that holds the bars and the Pods | `node` | `node` | `node` ("Node") |
| `gauge-cpu` | The CPU bar, with a capacity of 2000m, a promised fill, a real-use needle, and two marks: a solid floor tick at 250m and a dashed ceiling tick at 500m | `gauge` (NEW) | none | `cpu` ("CPU"); the marks carry `request` and `limit`; the fill `promised`; the needle `inUse` |
| `gauge-mem` | The memory bar, same parts: a solid floor tick at 64Mi and a dashed ceiling tick at 128Mi | `gauge` (NEW) | none | `memory` ("Memory"); the marks carry `request` and `limit`; the fill `promised`; the needle `inUse` |
| `pod-web` | The Pod `web`, one small Pod on the plate | `pod` | `pod` | `web` ("Pod web") |
| `c-web` | The container inside `pod-web` | `container` | none | none; `oomKilled` appears on it at step `mem-limit` |
| `pod-big` | An oversized ghost Pod that hovers above the node; it never lands | `ghost` | none | `pending` ("Pending") |
| `sched` | The scheduler, appears in steps `scheduler` and `pending` | `controller` | none | `scheduler` ("scheduler") |
| `kernel` | The kernel, appears in steps `cpu-limit` and `mem-limit` | `os` (NEW) | none | `kernel` ("kernel"); `throttled` at step `cpu-limit` |
| `qos-g` | A small Pod, class Guaranteed; its marks sit together (request equals limit) on both bars of a strip on its front face | `pod` | `pod` | `guaranteed` ("Guaranteed"); `evictedLast` at step `eviction-order` |
| `qos-b` | A small Pod, class Burstable; its floor and ceiling marks sit apart. It stands for `web.yaml` | `pod` | `pod` | `burstable` ("Burstable") |
| `qos-be` | A small Pod, class BestEffort; its strip has no marks | `pod` | `pod` | `bestEffort` ("BestEffort"); `evictedFirst` at step `eviction-order` |

The `marks` are part of each gauge, not actors of their own. The mark strips on the three `qos-*` Pods reuse the same
solid and dashed tick look and are part of those Pods.

NEW kind `gauge`: a horizontal bar with a capacity, a promised fill and a real-use needle. Nothing existing shows a
quantity against a capacity; the `node` plate and the Pod blocks have no way to show "how much of the whole".

NEW element `os` (already asked for in earlier lessons): the kernel. It is drawn as a low wide slab beside the node,
because no kind draws the software layer that enforces a limit. The `node` kind draws only the machine.

No new icon is needed. The scheduler and the kernel have no icon in `ICON_IDS`; their stickers name them.

## Layout

Grid tiles, x to the right, y towards the viewer. The whole scene spans 12 by 8 tiles, so it fits a phone.

- `node`: at (0, 1.5), size 12 by 6.5, low plate. Icon at its top left corner. Sticker label below the plate.
- `gauge-cpu`: at (1.5, 2.3), size 9 by 0.8, on the plate. Capacity is the full bar (2000m). Floor tick at 1.125 tiles
  from the left end (250m), ceiling tick at 2.25 tiles (500m).
- `gauge-mem`: at (1.5, 3.7), size 9 by 0.8, on the plate. The bar is drawn as 1Gi, a made-up capacity with no number
  printed. Floor tick at 0.56 tiles (64Mi), ceiling tick at 1.13 tiles (128Mi).
- `pod-web`: at (0.5, 5.4), size 2.4 by 1.8, on the plate, in front of the bars. `c-web` inside it, at (0.4, 0.4)
  relative to the Pod, size 1.2 by 1.2.
- `pod-big`: ghost at (4, 0), size 3 by 1.8, hovering one tile above the plate. It never reaches the bars.
- `sched`: at (0.2, 0), size 2 by 1.2, beside the back left corner of the node.
- `kernel`: at (8.5, 0), size 3 by 1.2, beside the back right corner of the node.
- `qos-g`, `qos-b`, `qos-be`: size 2 by 1.8, on the plate in the front row at y = 5.4. At step `qos`: `qos-g` at x = 3.6,
  `qos-b` at x = 6.4, `qos-be` at x = 9.2. At step `eviction-order`: `qos-be` at x = 3.6, `qos-b` at x = 6.4, `qos-g` at
  x = 9.2. The order numbers 1, 2, 3 are small markers above the Pods.
- Links: none.

## Steps

State of each actor at each step. "hidden" means not drawn.

| step | `node`, `gauge-cpu`, `gauge-mem` | `pod-web`, `c-web` | `pod-big` | `sched` | `kernel` | `qos-g`, `qos-b`, `qos-be` | counts |
|---|---|---|---|---|---|---|---|
| `two-numbers` | drawn; floor and ceiling ticks on both bars; no fill; needle near zero | on the plate, `c-web` inside | hidden | hidden | hidden | hidden | reserved 0, killed 0 |
| `scheduler` | fill of 250m (CPU) and 64Mi (memory) marked `promised`; needle near zero | unchanged | hidden | drawn | hidden | hidden | reserved 250, killed 0 |
| `pending` | unchanged | unchanged | hovering above the node, `pending` sticker; the CPU bar shows no fill for it | drawn | hidden | hidden | reserved 250, killed 0 |
| `cpu-limit` | CPU needle at the dashed ceiling (500m), flat; `throttled` sticker; memory needle low | unchanged | hidden | hidden | drawn, `throttled` | hidden | reserved 250, killed 0 |
| `mem-limit` | memory needle at and past the dashed ceiling (128Mi); CPU needle unchanged | `c-web` back at rest after its restart, `oomKilled` on it | hidden | hidden | drawn | hidden | reserved 250, killed 1 |
| `qos` | unchanged | unchanged, `oomKilled` gone | hidden | hidden | hidden | drawn in the order Guaranteed, Burstable, BestEffort; `qos-b` lit | reserved 250, killed 1 |
| `eviction-order` | unchanged | unchanged | hidden | hidden | hidden | in the order BestEffort, Burstable, Guaranteed, numbered 1, 2, 3, `evictedFirst` and `evictedLast` | reserved 250, killed 1 |
| `recap` | unchanged | unchanged | hidden | hidden | hidden | as `eviction-order` | reserved 250, killed 1 |

## Motion

Beat times use the engine's values: enter 940, show 560, hide 420, move 820, pulse 560, ready 520, terminate 560,
remove 560, stamp 400, shake 480, hop 420, dim 420, plus 120 between beats that run in order. No step comes near
8000 ms.

### `two-numbers` -> `scheduler`

1. `enter` `sched`: the scheduler drops in beside the node (940 ms).
2. `show` `gauge-cpu`: the promised fill grows to 250m on the CPU bar (560 ms), after beat 1 and a 120 ms gap.
3. `show` `gauge-mem`: the promised fill appears at 64Mi on the memory bar (560 ms). Beats 2 and 3 overlap and start
   together. The reserved count changes from 0 to 250 and is tinted in place. Total about 1620 ms.

### `scheduler` -> `pending`

1. `enter` `pod-big`: the oversized ghost Pod drops in above the node and stays hovering (940 ms).
2. `shake` `pod-big`: it shakes once, as a request that does not fit (480 ms), after beat 1 and a 120 ms gap.
3. `show` `pod-big`: the `pending` sticker fades in on it (560 ms). Beats 2 and 3 overlap and start together. The
   CPU bar takes no fill for it. Total about 1540 ms.

### `pending` -> `cpu-limit`

1. `hide` `pod-big`: the ghost Pod fades out (420 ms).
2. `hide` `sched`: the scheduler fades out (420 ms). Beats 1 and 2 overlap and start together.
3. `enter` `kernel`: the kernel drops in beside the node (940 ms), after beats 1 and 2 and a 120 ms gap.
4. `move` `gauge-cpu`: the real-use needle rises along the CPU bar and stops flat against the dashed ceiling at 500m
   (820 ms), after beat 3 and a 120 ms gap. The `throttled` sticker shows. Total about 2420 ms.

### `cpu-limit` -> `mem-limit`

1. `move` `gauge-mem`: the real-use needle rises along the memory bar and crosses the dashed ceiling at 128Mi
   (820 ms).
2. `terminate` `c-web`: the container fades, as the kernel ends it (560 ms), after beat 1 and a 120 ms gap. The
   `oomKilled` sticker shows.
3. `ready` `c-web`: the container pops back, restarted (520 ms), after beat 2 and a 120 ms gap. The killed count
   changes from 0 to 1 and is tinted in place. Total about 2140 ms.

### `mem-limit` -> `qos`

1. `hide` `kernel`: the kernel fades out (420 ms). The `oomKilled` sticker on `c-web` fades with it.
2. `enter` `qos-g`: the Guaranteed Pod drops in (940 ms), after beat 1 and a 120 ms gap.
3. `enter` `qos-b`: the Burstable Pod drops in. Beats 2, 3 and 4 overlap and start together.
4. `enter` `qos-be`: the BestEffort Pod drops in.
5. `pulse` `qos-b`: the Burstable Pod pulses once and lights up, because web is Burstable (560 ms), after beats 2 to 4
   and a 120 ms gap. Total about 2160 ms.

### `qos` -> `eviction-order`

1. `move` `qos-g`: the Guaranteed Pod slides to the right end of the row, +5.6 tiles in x (820 ms).
2. `move` `qos-be`: the BestEffort Pod slides to the left end of the row, -5.6 tiles in x (820 ms). Beats 1 and 2
   overlap and start together. `qos-b` stays in the middle.
3. `show` `qos-be`: marker 1 and `evictedFirst` appear (560 ms), after beats 1 and 2 and a 120 ms gap.
4. `show` `qos-b`: marker 2 appears (560 ms).
5. `show` `qos-g`: marker 3 and `evictedLast` appear (560 ms). Beats 3, 4 and 5 overlap and start together. Total about
   1500 ms.

### `eviction-order` -> `recap`

1. `pulse` `node`: the node plate pulses once, with the bars and the three Pods on it (560 ms). Nothing else moves.
   Total about 560 ms.

## Counts and labels

Counts on the stage (two, three at most):

- `reserved`, "CPU the node has promised" (short "CPU promised"), limit 2000m.
- `killed`, "Containers killed for memory" (short "OOM kills"), limit 1.

Scene label keys (texts in `en.yaml`, kept short): `node`, `cpu`, `memory`, `request`, `limit`, `promised`, `inUse`,
`web`, `scheduler`, `kernel`, `pending`, `throttled`, `oomKilled`, `guaranteed`, `burstable`, `bestEffort`,
`evictedFirst`, `evictedLast`.

## Must not show

- The scheduler looking at the in-use needle. At steps `scheduler` and `pending` the needle stays near zero and no
  line or highlight runs from `sched` to it.
- A CPU limit killing a container. At step `cpu-limit` `c-web` does not flash, dim or restart, and the `oomKilled`
  sticker never appears next to the CPU bar.
- A limit reserving room on the node. The promised fill follows the floor ticks only; the ceiling ticks never fill
  or move it.
- A number printed for the memory bar's capacity: 1Gi is a drawing scale only.

## Reduced motion and small screens

Each step's still state shows the two bars with floor and ceiling marks, the promised fill and the real-use needle, plus
the step's sticker.

- `two-numbers`: both bars with solid floor and dashed ceiling marks; no fill; needle near zero; reserved 0.
- `scheduler`: fill at 250m and 64Mi, `promised`; needle near zero; `scheduler` sticker; reserved 250.
- `pending`: as `scheduler`, plus the ghost Pod with the `Pending` sticker; the bar has no fill for it.
- `cpu-limit`: CPU needle flat at the 500m ceiling; `kernel` and `throttled` stickers.
- `mem-limit`: memory needle at the 128Mi ceiling; `kernel` and `oomKilled` stickers; killed 1.
- `qos`: the bars as before, the three Pods labelled Guaranteed, Burstable, BestEffort, each with its marks; Burstable
  lit.
- `eviction-order`: the three Pods in the order BestEffort, Burstable, Guaranteed with the numbers 1, 2, 3.
- `recap`: the same picture as `eviction-order`.

Where numbered markers replace stickers, the caption list repeats each sticker, including the scheduler, kernel and
class names and the two order labels.
