# Scene brief: 11.2 Scale to zero and event-driven scaling

## Actors

| id | What it is | Box kind | Icon | Sticker |
|---|---|---|---|---|
| `redis` | The Redis server that holds the list; a low block on the left | `storage` | none | `jobs` ("Redis list jobs") |
| `queue` | A tray of small items in a line, standing on `redis`; each item is a small chip, with a count | `queue` (NEW) | none | `queue` ("Queue"); `inQueue` ("in queue") with the count |
| `deploy` | Deployment worker; a block on the right with the Pods in front of it | `controller` | `deploy` | `worker` ("worker"); `noPods` ("no Pods") when it has none |
| `pod-1`..`pod-5` | The five possible worker Pods | `pod` | `pod` | none (the count is on the stage) |
| `keda` | KEDA, between the queue and the Deployment | `controller` | none | `keda` ("KEDA") |
| `so` | The ScaledObject, a card beside `keda`; it stands for `worker-scale.yaml` | `config` | none | `scaledObject` ("ScaledObject") |
| `hpa` | The HPA that KEDA creates, small, under `keda`; linked to `keda` with an owner link | `controller`, small | none | `hpa` ("HPA") |
| `dial` | A round gauge with a needle: first beside `pod-1` (CPU), then at `queue` (length). It has no needle while no Pod stands beside it | `gauge` (NEW, from 9.1) | none | none |
| `line` | A number line 0..5 with two segments: 0 to 1 labelled "KEDA" and 1 to N labelled "HPA"; a segment is lit when its owner is acting | `mini-table` (NEW, already asked for) | none | `activation` ("0 to 1"), `scaling` ("1 to N"), `zero` ("0"), with the owner names `keda` and `hpa` |
| `timer` | A small timer chip near `deploy`, step `sleep` | none (sticker) | none | `timer60` ("60 s") |
| `svc` | A Service standing where the Pods were, step `fit` | `network` | `svc` | `service` ("Service"); `noEndpoints` ("no endpoints") |
| `req` | A request bead that arrives at `svc` and drops, step `fit` | none (bead) | none | none |
| `cold` | A tag on the first Pod, step `wake` | none (sticker on `pod-1`) | none | `coldStart` ("cold start") |
| `link-hpa` | A link from `keda` to `hpa` | link, style `owner` | none | none |

NEW kind `queue`: a tray of small items in a line, with a count. Nothing existing shows waiting work: `storage` holds
data that stays, and a `set` holds Pods.

NEW kind `gauge` (from 9.1): a round dial with a needle, here showing a value against a range. It is the same element
that lesson 9.1 asks for as a bar; the dial is its round form.

NEW element `mini-table` (already asked for): drawn here as a number line of six cells (0 to 5) with two labelled
segments laid over it. No kind draws a row of named slots.

No new link style: `link-hpa` uses `owner` (from the object that creates to the object it created).

## Layout

Grid tiles, x to the right, y towards the viewer. The scene spans about 12 by 8 tiles, so it fits a phone.

- `redis`: at (0, 1.6), size 2.8 by 2.4, low block.
- `queue`: on `redis` at (0.3, 2.0), size 2.2 by 1.4; up to 25 chips in rows of 5.
- `keda`: at (4.0, 0.2), size 2.4 by 1.4, between the queue and the Deployment.
- `so`: at (4.0, 2.2), size 2.4 by 0.9, below `keda`; it appears with `keda`.
- `hpa`: at (4.4, 3.6), size 1.4 by 0.9, below `so`; `link-hpa` runs from `keda` to it.
- `deploy`: at (7.2, 1.2), size 4.6 by 1.4.
- `pod-1`..`pod-5`: size 1.2 by 1.0, in front of `deploy`: `pod-1` (7.4, 3.0), `pod-2` (8.8, 3.0), `pod-3` (10.2, 3.0),
  `pod-4` (8.1, 4.3), `pod-5` (9.5, 4.3).
- `dial`: size 1.2 by 0.9. Beside the Pod at (6.0, 3.2) at first; at the queue at (1.0, 4.4) from step `outside` on.
- `timer`: at (5.2, 4.8), size 1.4 by 0.6.
- `svc`: at (8.0, 3.2), size 2.8 by 1.2, where the Pods stood. `req` starts at (11.4, 1.4) and ends at (9.4, 3.9).
- `line`: at (0.2, 6.6), size 11.6 by 1.2: six cells of 1.8 by 1.2 for 0 to 5, with 0.1 between. The "KEDA" segment
  spans cell 0 to cell 1, the "HPA" segment spans cell 1 to cell 5.
- Links: `link-hpa` only.

## Steps

State of each actor at each step. "hidden" means not drawn. "lit" means the highlighted state of a segment.

| step | `redis`, `queue` | `deploy` | `pod-1`..`pod-5` | `dial` | `keda`, `so`, `hpa`, `link-hpa` | `line` | `timer` | `svc`, `req` | counts |
|---|---|---|---|---|---|---|---|---|---|
| `idle-cost` | drawn, queue empty | drawn | `pod-1` ready and idle; others hidden | beside `pod-1`, needle near zero | hidden | hidden | hidden | hidden | workers 1, in queue 0 |
| `outside` | drawn, queue empty | drawn, "no Pods" | all hidden | at `queue`, needle at the minimum | hidden | hidden | hidden | hidden | workers 0, in queue 0 |
| `keda` | as `outside` | as `outside` | all hidden | as `outside` | drawn, `keda` just entered, `hpa` small with its owner link | drawn, no segment lit | hidden | hidden | workers 0, in queue 0 |
| `wake` | 3 items in the queue | drawn | `pod-1` ready, `cold` tag | at `queue`, needle low | drawn, `keda` just pulsed | 0 to 1 lit | hidden | hidden | workers 1, in queue 3 |
| `many` | 25 items in the queue | drawn | `pod-1`..`pod-5` ready | at `queue`, needle high | drawn, `hpa` just pulsed | 1 to N lit, 0 to 1 not | hidden | hidden | workers 5, in queue 25 |
| `sleep` | queue empty | drawn, "no Pods" | all hidden | at `queue`, needle at the minimum | drawn | no segment lit | drawn, "60 s" | hidden | workers 0, in queue 0 |
| `fit` | as `sleep` | drawn, "no Pods" | all hidden | hidden | as `sleep` | as `sleep` | hidden | `svc` "no endpoints"; `req` dimmed at its foot | workers 0, in queue 0 |
| `recap` | as `sleep` | drawn, "no Pods" | all hidden | at `queue`, needle at the minimum | drawn | no segment lit | hidden | hidden | workers 0, in queue 0 |

## Motion

Beat times use the engine's values: enter 940, show 560, hide 420, move 820, pulse 560, ready 520, terminate 560,
remove 560, stamp 400, shake 480, hop 420, dim 420, plus 120 between beats that run in order. No step comes near
8000 ms. Lighting a segment is a state change of `line` played as a `pulse`.

### `idle-cost` -> `outside`

1. `remove` `pod-1`: the idle Pod lifts away (560 ms). The dial loses its needle.
2. `move` `dial`: the dial travels from the Pods to the queue (820 ms), after beat 1 and a 120 ms gap.
3. `show` `dial`: the needle returns, reading the queue length (560 ms), after beat 2 and a 120 ms gap. Total about
   2200 ms.

### `outside` -> `keda`

1. `enter` `keda`: KEDA drops in between the queue and the Deployment (940 ms).
2. `enter` `so`: the ScaledObject card drops in beside it. Beats 1 and 2 overlap and start together.
3. `enter` `hpa`: the small HPA block drops in under it, with `link-hpa` drawn (940 ms), after beats 1 and 2 and a
   120 ms gap.
4. `show` `line`: the number line appears with no segment lit (560 ms), after beat 3 and a 120 ms gap. Total about
   2700 ms.

### `keda` -> `wake`

1. `enter` `queue`: three items drop into the queue (940 ms), the three starting together.
2. `pulse` `keda`: KEDA pulses once as it sees the work (560 ms), after beat 1 and a 120 ms gap.
3. `enter` `pod-1`: the first Pod drops in (940 ms), after beat 2 and a 120 ms gap.
4. `show` `cold`: the "cold start" tag appears on it (560 ms). Beats 3 and 4 overlap and start together.
5. `pulse` `line`: the 0 to 1 segment lights up under "KEDA" (560 ms), after beats 3 and 4 and a 120 ms gap. Total
   about 3400 ms.

### `wake` -> `many`

1. `enter` `queue`: the queue grows to 25 items (940 ms), the 22 new items starting together.
2. `pulse` `hpa`: the HPA block pulses (560 ms), after beat 1 and a 120 ms gap.
3. `hide` `cold`: the cold start tag fades out (420 ms). Beats 2 and 3 overlap and start together.
4. `enter` `pod-2`: the second Pod drops in (940 ms), after beats 2 and 3 and a 120 ms gap.
5. `enter` `pod-3`: starts together with beat 4.
6. `enter` `pod-4`: starts together with beat 4.
7. `enter` `pod-5`: starts together with beat 4.
8. `pulse` `line`: the highlight moves from the 0 to 1 segment to the 1 to N segment under "HPA" (560 ms), after beats
   4 to 7 and a 120 ms gap. Total about 3500 ms.

### `many` -> `sleep`

1. `remove` `queue`: the 25 items leave the queue, the source gone silent (560 ms).
2. `show` `timer`: the "60 s" timer appears (560 ms), after beat 1 and a 120 ms gap. The 1 to N segment goes out.
3. `terminate` `pod-1`: the five Pods fade together once the timer has run (560 ms), after beat 2 and a 120 ms gap.
4. `terminate` `pod-2`, `pod-3`, `pod-4`, `pod-5`: together with beat 3.
5. `remove` `pod-1`..`pod-5`: the five faded Pods lift away together (560 ms), after beat 3 and a 120 ms gap. Total
   about 2400 ms.

### `sleep` -> `fit`

1. `hide` `timer`: the timer fades out (420 ms).
2. `hide` `dial`: the dial fades out. Beats 1 and 2 overlap and start together.
3. `enter` `svc`: the Service drops in where the Pods stood (940 ms), after beats 1 and 2 and a 120 ms gap.
4. `enter` `req`: the request bead drops in at the right (940 ms), after beat 3 and a 120 ms gap.
5. `move` `req`: the bead travels to the Service (820 ms), after beat 4 and a 120 ms gap.
6. `shake` `req`: it stops at the Service, which has nothing behind it (480 ms), after beat 5.
7. `dim` `req`: it fades to 0.4 at the Service's foot (420 ms), after beat 6. Total about 4100 ms.

### `fit` -> `recap`

1. `hide` `req`: the bead fades out (420 ms).
2. `hide` `svc`: the Service fades out. Beats 1 and 2 overlap and start together.
3. `show` `dial`: the dial returns to the queue (560 ms), after beats 1 and 2 and a 120 ms gap. Total about 1100 ms.

## Counts and labels

Counts on the stage (two, three at most):

- `workers`, "Worker Pods" (short "workers"), limit 5.
- `waiting`, "Items waiting in the queue" (short "in queue"), limit 25.

Scene label keys (texts in `en.yaml`, kept short): `queue`, `jobs`, `worker`, `keda`, `scaledObject`, `hpa`,
`activation`, `scaling`, `zero`, `coldStart`, `timer60`, `inQueue`, `noPods`, `service`, `noEndpoints`.

## Must not show

- The HPA taking the step from 0 to 1. Only the "KEDA" segment lights for that step, and `hpa` does not pulse at step
  `wake`.
- KEDA creating Pods directly. No link or pulse runs from `keda` to a Pod or to `deploy`; the Pods appear in
  `deploy`'s place with no arrow.
- Pods leaving one by one, or the HPA lowering the count to one before zero. All five Pods leave together, only after
  the timer is shown.
- A needle on the dial while no Pod stands beside it and it is not at the queue.

## Reduced motion and small screens

Each step's still state shows the queue count, the worker count and which segment of the number line is active.

- `idle-cost`: the queue empty; one idle worker; CPU dial beside it; no segment (the line is not drawn yet).
- `outside`: queue empty; no Pods; the dial at the queue.
- `keda`: as `outside`, plus KEDA, the ScaledObject and the HPA, and the number line with no segment lit.
- `wake`: 3 items; one worker with the "cold start" tag; the 0 to 1 segment lit under "KEDA".
- `many`: 25 items; five workers; the 1 to N segment lit under "HPA".
- `sleep`: queue empty; no workers; the "60 s" timer; no segment lit.
- `fit`: queue empty; no workers; a Service marked "no endpoints" with the request stopped at its foot.
- `recap`: queue empty; no workers; KEDA, ScaledObject and HPA in place; no segment lit.

Where numbered markers replace stickers, the caption list repeats each sticker, including the segment names, the
timer and the "no endpoints" mark.
