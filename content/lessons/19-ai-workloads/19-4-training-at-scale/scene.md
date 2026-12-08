# Scene brief: 19.4 Training at scale

One training run, a leader and two workers, stays on screen while layers are added one at a time: a JobSet box, a quota
gate, a second run that has to wait, the scheduler's nodes, and a form held by a person. The reader counts runs admitted
and runs waiting.

## Actors

| id | What it is | Box kind | Icon | Sticker |
|---|---|---|---|---|
| `leader` | The leader Pod of the first run | `pod` | `pod` | `leader` ("leader") |
| `w1`, `w2` | The two worker Pods of the first run | `pod` | `pod` | `worker` ("worker") on each |
| `outline` | Dashed outline round the three Pods at step `shape`. It turns into `jobset` at step `jobset` | none (the dashed ghost line style) | none | none |
| `jobset` | The solid JobSet box that holds the first run's Jobs. Same place as `outline` | `controller` | none | `jobSet` ("JobSet train"); `admitted` from step `admit` |
| `job-l`, `job-w` | The leader Job and the workers Job, inside `jobset`. Each owns its Pods through an owner link | `controller` | `job` | `job` ("Job") on each |
| `second` | The second JobSet box, with no Pods | `controller` | none | `jobSet` ("JobSet train"); from step `wait` also `waiting` and `suspended` |
| `edge` | The cluster edge: a line along the front of the cluster, with the namespace on its left | `boundary` (NEW, already asked for) | none | none |
| `gate` | An entry gate set in `edge` | `gate` (NEW, asked for in 19.3: here an entry gate with a quota plate and a meter) | none | `clusterQueue` ("ClusterQueue") |
| `plate` | A flat plate on the gate's front, with a meter bar beside it. The bar fills to 0.6 | `config` | none | `quota` ("quota") and `oneCpu` ("1 CPU"); `used` ("used") on the meter |
| `door` | A small door in the namespace that leads to the gate | `config` | none | `localQueue` ("LocalQueue team") |
| `wl` | The Workload card Kueue makes for the first run | `config` | none | `workload` ("Workload") |
| `nodes` | Two node plates inside the cluster, `node-a` and `node-b` | `node` | `node` | `node` ("node") on each |
| `tag` | A stage tag with two lines | none (a tag sticker) | none | `gangScheduling` and `allOrNothing` |
| `person` | A person holding a card | `person` (NEW, asked for in 13.5) | none | `person` ("data scientist") |
| `trainjob` | A short card held by the person | `config` | none | `trainJob` ("TrainJob") |
| `runtime` | A larger card behind the TrainJob card | `config` | none | `runtime` ("runtime") |

NEW kind `gate`: asked for in 19.3. Nothing existing stands in a boundary and lets something through or holds it back;
`network` (orange) means traffic to Pods, which a quota gate is not.

NEW kind `person`: asked for in 13.5. Nothing existing stands for a human who submits the form.

NEW kind `boundary`: already asked for earlier. Reuse the same drawing, here as the cluster edge.

Icons: none are NEW. The meter fill on `plate` needs a partly filled bar; no existing box draws one. If the engine
cannot draw a partial fill, show the meter as a row of ten cells and colour six of them.

## Layout

Grid tiles, x to the right, y towards the viewer. The scene spans about 12 by 8 tiles. The namespace is on the left
(x 0 to 5), the cluster on the right (x 5.8 to 11.7).

- `jobset` and `outline`: (0.3, 1.0), size 4.4 by 3.2.
- `job-l`: (0.6, 1.5), size 1.2 by 1.0. `job-w`: (2.1, 1.5), size 2.3 by 1.0, both inside `jobset`.
- `leader`: (0.9, 1.7), size 0.7 by 0.7. `w1`: (2.4, 1.7). `w2`: (3.4, 1.7), same size. At step `shape` they stand at
  the same places, with no Jobs under them.
- `second`: (0.3, 5.3), size 4.4 by 1.4. At step `wait` it moves up to (0.3, 3.6).
- `edge`: (5.2, 0.5), size 0.2 by 6.5.
- `gate`: (5.0, 2.6), size 0.8 by 1.2, set in `edge`. `plate`: (5.0, 3.9), size 0.8 by 0.4, with the meter bar beside it
  up to x 5.0 and no further into the namespace than the door.
- `door`: (3.7, 2.9), size 1.0 by 0.6. A `selector` link (dashed) runs from `door` to `gate`.
- `wl`: (0.4, 0.2), size 1.0 by 0.6, above `jobset`.
- After step `admit`, `jobset` with its Jobs and Pods stands at (6.2, 4.4), same size, on the cluster side.
- `node-a`: (6.2, 1.0), size 2.6 by 2.6. `node-b`: (9.0, 1.0), same size. They appear at step `gang`. `leader` and `w1` land
  on `node-a`, `w2` on `node-b`.
- `tag`: (6.2, 3.75), size 2.6 by 0.5, between the nodes and `jobset`.
- `person`: (0.4, 1.4), size 0.6 by 0.8. `trainjob`: (1.3, 1.5), size 0.9 by 0.6. `runtime`: (2.4, 1.3), size 1.1 by
  0.8, behind `trainjob`. All three stand in the namespace's free top-left area at step `trainer`.

Links: `owner` (dotted) from `jobset` to each Job, and from each Job to its Pods. One `selector` link from `door` to
`gate`.

## Steps

"hidden" means not drawn. "dimmed" means opacity 0.4. Pod status is pending until step `gang`, then ready.

| step | `outline`, `jobset`, Jobs | Pods `leader`, `w1`, `w2` | `second` | `edge`, `gate`, `plate`, `door` | `wl` | `nodes`, `tag` | `person`, `trainjob`, `runtime` | admitted / waiting |
|---|---|---|---|---|---|---|---|---|
| `shape` | `outline` dashed round the Pods; `jobset` and Jobs hidden | pending, joined by lines | hidden | hidden | hidden | hidden | hidden | 0 / 0 |
| `jobset` | `outline` hidden; `jobset` solid with two Jobs, owner links to the Pods | pending | hidden | hidden | hidden | hidden | hidden | 0 / 0 |
| `scarce` | `jobset` at the namespace side of the edge | pending, dimmed | drawn beside it, no Pods | `edge` drawn; the rest hidden | hidden | hidden | hidden | 0 / 0 |
| `queue` | same | dimmed | same | `gate` with `plate`, meter at 0; `door` with a link to the gate | hidden | hidden | hidden | 0 / 0 |
| `admit` | `jobset` on the cluster side, sticker `admitted` | pending, undimmed, inside `jobset` | at its first place | same, meter at 0.6 | drawn | hidden | hidden | 1 / 0 |
| `wait` | same | same | moved up to the gate, dimmed, stickers `waiting`, `suspended`, no Pods | same, meter at 0.6 | stays | hidden | hidden | 1 / 1 |
| `gang` | stays on the cluster side | ready, on the nodes: `leader` and `w1` on `node-a`, `w2` on `node-b` | stays | same | stays | `nodes` drawn; `tag` drawn | hidden | 1 / 1 |
| `trainer` | stays; pulses when the runtime card reaches it | ready | stays | same | stays | stay | `person`, `trainjob`, `runtime` drawn; `runtime` ends inside `jobset` and is then hidden | 1 / 1 |
| `recap` | stays, sticker `admitted` | ready | stays, waiting | same | stays | stay | hidden | 1 / 1 |

## Motion

Beat times use the engine's values: enter 940, show 560, hide 420, move 820, pulse 560, ready 520, terminate 560,
remove 560, stamp 400, shake 480, hop 420, dim 420, plus 120 between beats that run in order. No step comes near 8000 ms.

### `shape` -> `jobset`

1. `show` `jobset`: the solid box appears under the dashed outline (560 ms).
2. `hide` `outline`: the dashed outline fades out (420 ms), together with beat 1.
3. `show` `job-l` and `job-w`: the two Job boxes appear under their Pods (560 ms), after beat 1 and a 120 ms gap.
4. `show` the owner links: from `jobset` to the Jobs and from the Jobs to the Pods (560 ms), together with beat 3.
5. `pulse` `jobset`: the box pulses once (560 ms), after beat 3 and a 120 ms gap. Total about 1900 ms.

### `jobset` -> `scarce`

1. `enter` `second`: the second JobSet box drops in below the first (940 ms).
2. `dim` `leader`, `w1`, `w2`: the first run's Pods dim (420 ms), together with beat 1.
3. `show` `edge`: the cluster edge appears (560 ms), after beat 1 and a 120 ms gap.
4. `move` `jobset` and `second`: both slide 0.5 tile towards the edge (820 ms), together, after beat 3 and a 120 ms gap.
   Total about 2600 ms.

### `scarce` -> `queue`

1. `show` `gate`: the gate appears in the edge (560 ms).
2. `show` `plate`: the quota plate and its empty meter appear (560 ms), starting 280 ms after beat 1 starts, so beats 1 and
   2 overlap.
3. `show` `door`: the door appears in the namespace (560 ms), after beat 2 and a 120 ms gap.
4. `show` the `selector` link from `door` to `gate` (560 ms), together with beat 3.
5. `pulse` `gate`: the gate pulses once (560 ms), after beat 3 and a 120 ms gap. Total about 2200 ms.

### `queue` -> `admit`

1. `show` `wl`: the Workload card appears above the JobSet (560 ms).
2. `undim` `leader`, `w1`, `w2`: the Pods return to full opacity (420 ms), together with beat 1.
3. `move` `jobset` with its Jobs and Pods: the box goes through the gate along a path, and rests on the cluster side
   (820 ms), after beat 1 and a 120 ms gap.
4. `pulse` `plate`: the meter fills to 0.6 as the plate pulses (560 ms), after beat 3 and a 120 ms gap.
5. `hop` `leader`, `w1`, `w2`: the three Pods hop once together, which is the start (420 ms), after beat 4 and a 120 ms
   gap. Total about 2700 ms.

### `admit` -> `wait`

1. `move` `second`: the second box slides up to the gate (820 ms).
2. `shake` `second`: it shakes once against the gate (480 ms), after beat 1 and a 120 ms gap.
3. `dim` `second`: it greys out (420 ms), after beat 2 and a 120 ms gap. Its `waiting` and `suspended` stickers show.
4. `pulse` `plate`: the meter pulses at 0.6 of 1 (560 ms), after beat 3 and a 120 ms gap. Total about 2600 ms.

### `wait` -> `gang`

1. `show` `nodes`: the two node plates appear on the cluster side (560 ms).
2. `show` `tag`: the stage tag appears (560 ms), after beat 1 and a 120 ms gap.
3. `move` `leader`, `w1`, `w2`: the three Pods rise along an arc and come down onto `node-a` and `node-b` together
   (820 ms), after beat 2 and a 120 ms gap. They land in the same instant.
4. `ready` `leader`, `w1`, `w2`: the three status lights pop together (520 ms), after beat 3 and a 120 ms gap. Total
   about 2800 ms.

### `gang` -> `trainer`

1. `show` `person`: the person appears (560 ms).
2. `show` `trainjob`: the short card appears in the person's hand (560 ms), starting 280 ms after beat 1 starts, so beats
   1 and 2 overlap.
3. `show` `runtime`: the runtime card appears behind it (560 ms), after beat 2 and a 120 ms gap.
4. `move` `runtime`: the card travels to the JobSet box (820 ms), after beat 3 and a 120 ms gap.
5. `hide` `runtime`: it fades out as it reaches the box (420 ms), after beat 4 and a 120 ms gap.
6. `pulse` `jobset`: the box pulses once (560 ms), together with beat 5. Total about 3100 ms.

### `trainer` -> `recap`

1. `hide` `person`, `trainjob`: the person and the card fade out (420 ms), together.
2. `pulse` `jobset` and `second`: both boxes pulse once (560 ms), after beat 1 and a 120 ms gap. Total about 1100 ms.

## Counts and labels

Two counts on the stage:

- `running` ("admitted"): training runs admitted, limit 1. Reads 0, 0, 0, 0, 1, 1, 1, 1, 1 over the nine steps.
- `waiting` ("waiting"): training runs waiting, limit 1. Reads 0, 0, 0, 0, 0, 1, 1, 1, 1.

Scene labels: `leader`, `worker`, `jobSet`, `job`, `localQueue`, `clusterQueue`, `quota`, `oneCpu`, `used`, `workload`,
`admitted`, `suspended`, `waiting`, `node`, `gangScheduling`, `allOrNothing`, `trainJob`, `runtime`, `person`.

## Must not show

- The second run with some Pods running. It has no Pods at all.
- Kueue placing Pods on nodes. Placement belongs to the scheduler at step `gang`.
- The gate inside a node. It stands in the cluster edge.
- A product logo, or a number other than the meter's 0.6 of 1.

## Reduced motion and small screens

Each step still shows which run is admitted, which one waits, and the meter.

- `shape`: the leader and two workers joined by lines, inside a dashed outline.
- `jobset`: the JobSet box with its two Jobs and the Pods.
- `scarce`: two JobSet boxes at the edge, the first run's Pods dimmed.
- `queue`: the gate with its 1 CPU plate and empty meter, and the door. With numbered markers in place of stickers,
  marker 1 is the plate and marker 2 the door.
- `admit`: the first JobSet admitted on the cluster side, the meter at 0.6.
- `wait`: the second box greyed at the gate with no Pods, the meter still at 0.6 of 1.
- `gang`: the three Pods on two nodes, with the stage tag.
- `trainer`: the person with the TrainJob card, and the first run admitted, the second waiting, the meter at 0.6.
- `recap`: both runs, the admitted one on the nodes, the waiting one at the gate, and the meter.
