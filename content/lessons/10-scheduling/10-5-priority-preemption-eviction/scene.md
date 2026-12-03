# Scene brief: 10.5 Priority, preemption and eviction

## Actors

| id | What it is | Box kind | Icon | Sticker |
|---|---|---|---|---|
| `node` | The node, a wide low plate that holds the gauge and the Pods. Its CPU gauge is full | `node` | `node` | `node` ("Node") |
| `gauge-cpu` | The CPU bar of lesson 9.1, drawn full: the promised fill reaches the end | `gauge` (NEW, from 9.1) | none | `cpu` ("CPU") |
| `pod-b1`, `pod-b2`, `pod-b3`, `pod-b4` | Four batch Pods standing on the node, each with a number badge `0` | `pod-alt` | `pod` | `batch` ("batch") |
| `pod-checkout` | The Pod `checkout`, with the number badge `1000000` | `pod` | `pod` | `checkout` ("Pod checkout"); `pending` ("Pending") while it waits; `nominated` ("nominated node") for a short time at step `preempt` |
| `sched` | The scheduler | `controller` | none | `scheduler` ("kube-scheduler") |
| `queue` | A short row of three slots for waiting Pods, with the first place at the left | `mini-table` (NEW, already asked for) | none | `queue` ("queue") |
| `class` | The PriorityClass `critical` | `config` | none | `critical` ("PriorityClass critical") |
| `shield` | A small shield, standing beside the node | sticker only | none | `pdbBestEffort` ("PDB: best effort") |
| `col-preempt`, `col-pressure`, `col-api` | Three columns, one per way of removing a Pod. Each holds an initiator block and two lamps | `mini-table` (NEW, already asked for) | none | `preemption` ("Preemption"), `nodePressure` ("Node-pressure eviction"), `apiEviction` ("API eviction") |
| `init-sched` | The scheduler's block in `col-preempt` | `controller` | none | `scheduler` ("kube-scheduler") |
| `init-kubelet` | The kubelet's block in `col-pressure` | `controller` | none | `kubelet` ("kubelet") |
| `init-kubectl` | The kubectl block in `col-api` | `app` (NEW, already asked for) | none | `kubectl` ("kubectl") |
| `lamp-*` | Two lamps per column: `respectsPdb` ("respects PDB") and `respectsGrace` ("respects grace period"), six in all | `lamp` (NEW, already asked for) | none | `respectsPdb`, `respectsGrace` |

The badges are part of each Pod, not actors. They carry the label `priority` for screen readers. `preempted` is the
mark on the victim batch Pod at step `preempt`.

NEW kind `gauge` is the one lesson 9.1 asked for. It is reused here without change, drawn full.

NEW elements already asked for in earlier lessons and reused here: `mini-table`, `app`, `lamp`.

No other new kind or icon is needed. The scheduler, the kubelet, the PriorityClass and the shield have no icon in
`ICON_IDS`; their stickers name them.

The lamp needs three looks, because the lamp of an earlier lesson shows only on or off: lit, half lit (used for
`respectsPdb` in `col-preempt`, because the page says best effort) and not drawn (an empty dashed slot). This is a
need of this lesson, not a new element.

## Layout

Grid tiles, x to the right, y towards the viewer. The whole scene spans 12 by 8.2 tiles, so it fits a phone.

- `sched`: at (0.2, 0.1), size 2 by 1.1, beside the back left corner. Visible from step `full`, so the beat that
  pulses it has something to pulse.
- `queue`: at (2.6, 0), size 7.4 by 1.7. Three slots, each 2.2 by 1.3, at x = 2.8, 5.2, 7.6 and y = 0.2.
- `class`: at (10.2, 0.1), size 1.8 by 1.1, beside the back right corner.
- `node`: at (0, 1.6), size 12 by 3.6, low plate.
- `gauge-cpu`: at (1, 2.3), size 10 by 0.7, on the plate. Full.
- `pod-b1`..`pod-b4`: size 2.2 by 1.3, on the plate at y = 3.5, x = 0.7, 3.5, 6.3, 9.1. `pod-b4` is the one on the
  right.
- `pod-checkout`: size 2.2 by 1.3. At steps `full` and `class` it hovers one tile above the queue's third slot, at
  (7.6, 0.2). From step `queue` it rests in the queue's first slot, at (2.8, 0.2). From step `preempt` it stands on the
  node where `pod-b4` was, at (9.1, 3.5).
- `shield`: sticker with a small shield mark, at (10.6, 1.9), on the right end of the node plate.
- `col-preempt`, `col-pressure`, `col-api`: each 3.6 by 2.5, at y = 5.6 and x = 0.2, 4.2, 8.2. Inside each column: its
  initiator block (1.4 by 1) at the column's top left, offset (0.3, 0.3), and the two lamps (0.5 by 0.5) at offsets
  (0.5, 1.7) and (2.2, 1.7).
- Links: none.

## Steps

"hidden" means not drawn.

| step | `node`, `gauge-cpu` | `pod-b1`..`pod-b3` | `pod-b4` | `pod-checkout` | `sched` | `queue` | `class` | `shield` | columns | counts |
|---|---|---|---|---|---|---|---|---|---|---|
| `full` | drawn; gauge full | on the node, badge 0 | on the node, badge 0 | hovering, `pending`, no badge yet | drawn | hidden | hidden | hidden | hidden | batch 4, waiting 1 |
| `class` | unchanged | badge 0 | badge 0 | hovering, `pending`, badge 1000000 | drawn | hidden | drawn | hidden | hidden | batch 4, waiting 1 |
| `queue` | unchanged | unchanged | unchanged | in the queue's first place, `pending`, badge 1000000 | drawn | drawn, only checkout in it | drawn | hidden | hidden | batch 4, waiting 1 |
| `preempt` | gauge full again once the Pod lands | on the node | gone | on the node where `pod-b4` was, badge 1000000 | drawn | drawn, empty | drawn | hidden | hidden | batch 3, waiting 0 |
| `gentle` | unchanged | on the node | in the queue's second slot, badge 0 | on the node | drawn | drawn | drawn | drawn | hidden | batch 3, waiting 0 |
| `three-ways` | dimmed | dimmed | dimmed, in the queue | dimmed | hidden | dimmed | dimmed | dimmed | drawn: `col-preempt` with `init-sched`, grace lamp lit, PDB lamp half lit; `col-pressure` with `init-kubelet`, no lamp state drawn; `col-api` with `init-kubectl`, both lamps lit | batch 3, waiting 0 |
| `recap` | dimmed | dimmed | dimmed, in the queue | dimmed | hidden | dimmed | dimmed | dimmed | as `three-ways` | batch 3, waiting 0 |

At step `preempt` the evicted Pod is not drawn on the node. At step `three-ways` `sched` is hidden because
`init-sched` stands for it in `col-preempt`.

## Motion

Beat times use the engine's values: enter 940, show 560, hide 420, move 820, pulse 560, ready 520, terminate 560,
remove 560, stamp 400, shake 480, hop 420, dim 420, plus 120 between beats that run in order. No step comes near
8000 ms.

### `full` -> `class`

1. `enter` `class`: the PriorityClass drops in beside the node (940 ms).
2. `show` `pod-b1`: the badge 0 appears on the first batch Pod (560 ms), after beat 1 and a 120 ms gap.
3. `show` `pod-b2`: the badge 0 appears on the second batch Pod.
4. `show` `pod-b3`: the badge 0 appears on the third batch Pod.
5. `show` `pod-b4`: the badge 0 appears on the fourth batch Pod.
6. `show` `pod-checkout`: the badge 1000000 appears on checkout. Beats 2 to 6 overlap and start together. Total about
   1620 ms.

### `class` -> `queue`

1. `show` `queue`: the queue's three slots fade in above the node, and checkout hovers over the last one (560 ms).
2. `move` `pod-checkout`: checkout slides along the queue to its first place, -4.8 tiles in x (820 ms), after beat 1
   and a 120 ms gap. Total about 1500 ms.

### `queue` -> `preempt`

1. `pulse` `sched`: the scheduler pulses once, as it looks for a node (560 ms).
2. `show` `pod-checkout`: the `nominated` sticker appears on checkout, and the `pending` sticker leaves it. Beats 1 and
   2 overlap and start together (560 ms).
3. `pulse` `pod-b4`: the victim batch Pod is marked with `preempted` (560 ms), after beats 1 and 2 and a 120 ms gap.
   Only this Pod is marked.
4. `terminate` `pod-b4`: the victim fades and is struck through, as it goes through its graceful termination (560 ms),
   after beat 3 and a 120 ms gap. The batch count changes from 4 to 3 and is tinted in place.
5. `remove` `pod-b4`: the victim leaves the node (560 ms), after beat 4 and a 120 ms gap.
6. `move` `pod-checkout`: checkout slides from the queue onto the freed place, +6.3 tiles in x and +3.3 in y (820 ms),
   after beat 5 and a 120 ms gap. The waiting count changes from 1 to 0 and is tinted in place. The `nominated`
   sticker fades as it lands. Total about 3300 ms.

### `preempt` -> `gentle`

1. `enter` `pod-b4`: a batch Pod with badge 0 drops into the queue's second slot (940 ms).
2. `show` `shield`: the shield sticker `PDB: best effort` appears beside the node (560 ms), after beat 1 and a 120 ms
   gap. Total about 1620 ms.

### `gentle` -> `three-ways`

1. `dim` `node`: the node, its gauge, the Pods on it, the queue, `class` and `shield` dim together (420 ms).
2. `show` `col-preempt`: the first column appears with `init-sched` (560 ms), after beat 1 and a 120 ms gap.
3. `show` `col-pressure`: the second column appears with `init-kubelet`.
4. `show` `col-api`: the third column appears with `init-kubectl`. Beats 2 to 4 overlap and start together.
5. `show` `lamp-api-pdb`, `lamp-api-grace`, `lamp-preempt-grace`, `lamp-preempt-pdb`: the lamps light in each column:
   both in the API column, the grace lamp in the preemption column, and the PDB lamp of the preemption column half
   lit (560 ms), after beats 2 to 4 and a 120 ms gap. The pressure column gets no lamp state. `sched` is hidden at
   the start of beat 1. Total about 1700 ms.

### `three-ways` -> `recap`

1. `pulse` `node`: the dimmed node pulses once, with the gauge and the Pods on it (560 ms). The columns stay.
   Total about 560 ms.

## Counts and labels

Counts on the stage, two:

- batch Pods running: limit 4. It is 4 until the victim fades at `preempt`, then 3.
- Pods waiting for a node: limit 1. It is 1 until checkout lands, then 0.

Scene labels, from `scene.labelKeys`: `node`, `cpu`, `batch`, `checkout`, `priority`, `scheduler`, `queue`,
`critical`, `pending`, `nominated`, `preempted`, `pdbBestEffort`, `preemption`, `nodePressure`, `apiEviction`,
`respectsPdb`, `respectsGrace`, `kubelet`, `kubectl`.

## Must not show

- A higher-priority Pod evicted for a lower one. Only a batch Pod, badge 0, ever leaves.
- The kubelet doing the preemption. The scheduler starts it; the kubelet appears only in `col-pressure`.
- More victims than needed. One batch Pod is marked, and `pod-b1` to `pod-b3` are never marked.
- A lit or unlit lamp in `col-pressure`: the course does not yet state what node-pressure eviction respects, so a
  lamp there would say more than the text does.
- Checkout on the node before the victim has gone: the move comes after `remove`.

## Reduced motion and small screens

Each step still shows the gauge, each Pod's badge and where checkout is.

- `full`: full gauge, four badges 0, checkout above the node, Pending.
- `class`: the same, with badge 1000000 on checkout and the class beside the node.
- `queue`: checkout is in the queue's first place, still outside the node.
- `preempt`: three batch Pods and checkout on the node, no Pod waiting; the node is full again.
- `gentle`: a batch Pod with badge 0 is back in the queue, and the shield names the PDB limit.
- `three-ways`: the dimmed node still shows the gauge, the badges and checkout on the node, and the three columns
  show their initiators and lamps.
- `recap`: as `three-ways`.

With numbered markers in place of stickers: 1 the node, 2 checkout, 3 a batch Pod, 4 the queue, 5 the class, 6 the
shield; at `three-ways` markers 7, 8 and 9 on the three columns. The caption list names each.
