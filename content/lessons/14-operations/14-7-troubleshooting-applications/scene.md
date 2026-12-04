# Scene brief: 14.7 Troubleshooting applications

## Actors

| id | What it is | Box kind | Icon | Sticker |
|---|---|---|---|---|
| `line` | The conveyor: a flat belt with six stations along its back edge and a lane along its front, Pods travel in the lane left to right | `conveyor` (NEW) | none | none |
| `st-scheduled` | Station 1, a block on the belt | `controller` | none | `scheduled` |
| `st-image` | Station 2 | `controller` | none | `imagePulled` |
| `st-started` | Station 3 | `controller` | none | `started` |
| `st-stays-up` | Station 4 | `controller` | none | `staysUp` |
| `st-ready` | Station 5 | `controller` | none | `ready` |
| `st-reachable` | Station 6 | `controller` | none | `reachable` |
| `pod-big` | The Pod that never gets a node | `pod` | `pod` | `big`, status `pending` |
| `pod-typo` | The Pod whose image is not found | `pod` | `pod` | `typo`, status `imagePullBackOff` |
| `pod-crash` | The Pod that starts and exits | `pod` | `pod` | `crash`, status `crashLoopBackOff` |
| `pod-slow` | The Pod that runs but is not ready | `pod` | `pod` | `slow`, status `notReady` |
| `slip-sched` | Event slip hanging on `pod-big` | `config` (flat slip) | none | `failedScheduling` |
| `slip-pull` | Event slip from the registry, hanging on `pod-typo` | `config` (flat slip) | none | `notFound` |
| `slip-log` | Log slip beside `pod-crash`, two lines | `config` (flat slip) | none | `exitCode`, `previousLogs` |
| `timer` | Two bars in a row, the second twice as long as the first; each is stamped as the Pod falls back | sticker (bars) | none | none (the numbers are in the step text) |
| `probe` | An arrow from the station to the Pod's right side that stops short of it | sticker (arrow) | none | `probeFailed` |
| `svc` | The Service, in front of the last station, with an endpoints list on its top | `network` | `svc` | `noEndpoints` |
| `endpoints` | The list on `svc`: a header row and no rows | `mini-table` (NEW, already asked for) | none | none |
| `label-chips` | A small chip on `pod-slow` and a small chip on `svc`, joined by a `selector` link that ends short of the Pod | `config` (two chips) | none | none (see "Counts and labels") |
| `signs` | Six small stickers, one above each station, naming the command to use there | sticker | none | `describe` at stations 1, 2 and 5; `logs` at stations 3 and 4; none at station 6 (see "Counts and labels") |
| `node` | A wide low plate under stations 2 to 6: the machine the Pod has been given | `node` | `node` | none |
| `registry` | A block at the back above station 2 | `storage` | none | `registry` |

NEW kind `conveyor`: a line with stations along which objects travel. It was asked for in 12.9. Nothing existing shows a
line of stations: `node` is a machine that holds Pods and `network` sends traffic to Pods.

NEW element `mini-table`: the Service's endpoints list, a small table on a block's top face. It was asked for in an
earlier lesson. No existing kind or sticker shows rows of addresses that can be empty.

No new icon is needed.

## Layout

Grid tiles, x to the right, y towards the viewer. The scene spans 12 by 8 tiles, so it fits a phone. Positions are
absolute; a position is the block's back-left corner.

- `line`: at (2.0, 3.0), size 9.9 by 2.2. The back half holds the stations, the front half is the lane.
- Stations, each 1.1 by 1.1, at y 3.2: `st-scheduled` x 2.2, `st-image` x 3.9, `st-started` x 5.6, `st-stays-up` x 7.3,
  `st-ready` x 9.0, `st-reachable` x 10.7. Their stickers sit above them.
- Waiting Pods (all four at step `line`), each 0.8 by 0.8, in a 2 by 2 block at the left, above the start of the lane:
  `pod-big` (0.1, 0.6), `pod-typo` (0.9, 0.6), `pod-crash` (0.1, 1.5), `pod-slow` (0.9, 1.5).
- Resting places in the lane, at y 4.4, as the x of the Pod's left edge. A Pod rests just before the station where it
  stops, so the stations it passed are behind it: `pod-big` 1.25 (before station 1), `pod-typo` 2.95 (before station 2),
  `pod-crash` 6.35 (before station 4), `pod-slow` 8.05 (before station 5), and in step `service` and after, `pod-slow`
  9.75 (before station 6).
- `node`: at (3.6, 2.9), size 8.3 by 3.2, a plate under stations 2 to 6 and their lane. Station 1 and `pod-big`'s place
  are off the plate.
- `registry`: 1.6 by 1.0 at (3.6, 0.6), at the back above `st-image`. Its sticker is above it.
- Slips, each 1.6 by 0.6 at y 5.5, in front of the lane: `slip-sched` at (0.6, 5.5), `slip-pull` at (2.3, 5.5),
  `slip-log` at (5.5, 5.5) and 1.8 by 0.9 for its two lines. A short leader joins each slip to its Pod.
- `timer`: at (6.4, 6.6), two bars 0.3 deep, the first 0.5 long and the second 1.0 long, side by side.
- `probe`: an arrow 0.9 long at (9.0, 4.7), pointing at `pod-slow`'s right side at its step 5 place, ending 0.15 short
  of it. Its sticker is below it.
- `svc`: 1.4 by 1.0 at (10.4, 6.0), in front of `pod-slow`'s step `service` place. `endpoints` sits on its top face,
  1.0 by 0.5. Its sticker is below it.
- `label-chips`: each 0.6 by 0.35. One sits on `pod-slow`'s front at step `service`, one on `svc`'s back edge, with a
  dashed `selector` link between them that does not reach the Pod's chip.
- `signs`: each above its station's own sticker, 1.4 wide, at y 2.0.
- Links: `selector` (dashed) from `svc` to `pod-slow` only. No owner or mount links.

## Steps

"hidden" means not drawn. "faded" is `dim` (opacity 0.4).

| step | `line`, stations, `node` | `pod-big` | `pod-typo` | `pod-crash` | `pod-slow` | slips | `timer` | `probe` | `registry` | `svc`, `endpoints`, `label-chips` | `signs` | counts |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| `line` | drawn | waiting | waiting | waiting | waiting | hidden | hidden | hidden | hidden | hidden | hidden | passed 0, found 0 |
| `pending` | drawn | at 1.25, status `pending`, hollow dashed light | waiting | waiting | waiting | `slip-sched` drawn | hidden | hidden | hidden | hidden | hidden | passed 0, found 1 |
| `image` | drawn | stays at 1.25, no slip | at 2.95, `imagePullBackOff`, hollow dashed light | waiting | waiting | `slip-pull` drawn | hidden | hidden | drawn | hidden | hidden | passed 1, found 2 |
| `crash` | drawn | stays | stays | at 6.35, `crashLoopBackOff`, amber dashed light | waiting | `slip-log` drawn | two bars drawn | hidden | hidden | hidden | hidden | passed 3, found 3 |
| `not-ready` | drawn | stays | stays | stays | at 8.05, `notReady`, amber dashed light | none | hidden | drawn | hidden | hidden | hidden | passed 4, found 4 |
| `service` | drawn | faded | faded | faded | at 9.75, green solid light, `ready` | none | hidden | hidden | hidden | drawn, `endpoints` empty, chips drawn | hidden | passed 5, found 4 |
| `method` | drawn | full colour | full colour | full colour | stays | none | hidden | hidden | hidden | drawn | drawn | passed 6, found 4 |
| `recap` | drawn | stays | stays | stays | stays | none | hidden | hidden | hidden | drawn | drawn | passed 6, found 4 |

Every Pod keeps its name sticker and its status sticker once it has left the waiting block. In `service`, `pod-slow`
loses the `notReady` sticker and keeps `slow`.

## Motion

Beat times use the engine's values: enter 940, show 560, hide 420, move 820, pulse 560, ready 520, terminate 560,
remove 560, stamp 400, shake 480, hop 420, dim 420, plus 120 between beats that run in order. No step comes near
8000 ms.

### Opening of `line`

This is how step `line` plays when it is first reached, since no step comes before it.

1. `enter` `line`: the belt and its six stations drop in together (940 ms). `enter` `node` starts with it and overlaps
   it.
2. `enter` `pod-big`: the waiting Pods drop in at the left (940 ms), after beat 1 and a 120 ms gap. `enter`
   `pod-typo`, `enter` `pod-crash` and `enter` `pod-slow` start with it and overlap it. Total about 2.0 s.

### `line` -> `pending`

1. `move` `pod-big`: the Pod runs along the lane and halts before the first station, about 1.2 tiles right and 4 tiles
   forward by a path (820 ms).
2. `shake` `pod-big`: it cannot go on (480 ms), after beat 1 and a 120 ms gap.
3. `show` `slip-sched`: the event slip appears on it (560 ms), after beat 2 and a 120 ms gap. Total about 2.1 s.

### `pending` -> `image`

1. `hide` `slip-sched`: the old slip fades (420 ms).
2. `move` `pod-typo`: the Pod runs from the waiting block to before station 2, 2.05 tiles right, 3.8 tiles forward by a
   path (820 ms). It starts with beat 1 and overlaps it.
3. `pulse` `st-scheduled`: the first station pulses as the Pod passes it (560 ms). It starts halfway through beat 2 and
   overlaps it.
4. `show` `registry`: the registry appears at the back (560 ms), after beats 2 and 3 and a 120 ms gap.
5. `show` `slip-pull`: the registry's answer appears, `notFound` (560 ms), after beat 4 and a 120 ms gap.
6. `shake` `pod-typo`: the Pod cannot go on (480 ms). It starts with beat 5 and overlaps it. Total about 2.3 s.

### `image` -> `crash`

1. `hide` `slip-pull`: the old slip fades (420 ms). `hide` `registry` starts with it and overlaps it.
2. `move` `pod-crash`: the Pod runs from the waiting block to before station 4, passing stations 1 to 3, by a path
   (820 ms), after beat 1 and a 120 ms gap.
3. `move` `pod-crash`: it falls back to before station 3, 1.7 tiles left (820 ms), after beat 2 and a 120 ms gap.
4. `stamp` `timer`: the first bar is stamped (400 ms). It starts with beat 3 and overlaps it.
5. `move` `pod-crash`: it runs forward again to before station 4, 1.7 tiles right (820 ms), after beat 3 and a 120 ms
   gap.
6. `move` `pod-crash`: it falls back a second time, 1.7 tiles left (820 ms), after beat 5 and a 120 ms gap.
7. `stamp` `timer`: the second bar, twice as long, is stamped (400 ms). It starts with beat 6 and overlaps it.
8. `move` `pod-crash`: it runs forward to before station 4 and rests (820 ms), after beat 6 and a 120 ms gap.
9. `show` `slip-log`: the log slip with its exit code and last words appears (560 ms), after beat 8 and a 120 ms gap.
   Total about 5.8 s.

### `crash` -> `not-ready`

1. `hide` `slip-log`: the log slip fades (420 ms). `hide` `timer` starts with it and overlaps it.
2. `move` `pod-slow`: the Pod runs from the waiting block to before station 5, passing stations 1 to 4, by a path
   (820 ms), after beat 1 and a 120 ms gap.
3. `pulse` `st-stays-up`: station 4 pulses as the Pod passes it (560 ms). It starts halfway through beat 2 and
   overlaps it.
4. `show` `probe`: the probe arrow appears pointing at the Pod (560 ms), after beats 2 and 3 and a 120 ms gap.
5. `shake` `probe`: the arrow bounces off the wrong port (480 ms), after beat 4 and a 120 ms gap. Total about 3.0 s.

### `not-ready` -> `service`

1. `hide` `probe`: the arrow fades (420 ms). `dim` `pod-big`, `dim` `pod-typo` and `dim` `pod-crash` start with it and
   overlap it.
2. `ready` `pod-slow`: its light turns green (520 ms), after beat 1 and a 120 ms gap.
3. `move` `pod-slow`: it moves 1.7 tiles right, before station 6 (820 ms), after beat 2 and a 120 ms gap.
4. `show` `svc`: the Service appears in front of the last station with its empty `endpoints` list and the two
   `label-chips` (560 ms), after beat 3 and a 120 ms gap.
5. `pulse` `svc`: the Service pulses once: nothing is listed (560 ms), after beat 4 and a 120 ms gap. Total about
   3.8 s.

The brief adds beats 1 (the `dim`), 2 and 3 to the blueprint's single "show svc": step `service` says every Pod is ready,
so `pod-slow` has to become ready and take its place before the last station for the count to be 5.

### `service` -> `method`

1. `undim` `pod-big`: the Pod returns to full colour (420 ms). `undim` `pod-typo` and `undim` `pod-crash` start with
   it and overlap it.
2. `show` `signs`: the six signs appear, one above each station, all together (560 ms), after beat 1 and a 120 ms gap.
   Total about 1.1 s.

### `method` -> `recap`

1. `pulse` `line`: the line pulses once (560 ms). Total about 560 ms.

## Counts and labels

Counts on the stage (two):

- `passed`, "Stations this Pod has passed", short "stations passed", limit 6.
- `found`, "Causes found", short "found", limit 4.

Scene label keys (texts in `en.yaml`): `scheduled`, `imagePulled`, `started`, `staysUp`, `ready`, `reachable`, `big`,
`typo`, `crash`, `slow`, `pending`, `imagePullBackOff`, `crashLoopBackOff`, `notReady`, `failedScheduling`, `notFound`,
`exitCode`, `previousLogs`, `probeFailed`, `noEndpoints`, `describe`, `logs`, `registry`.

Gaps in the key list, which the blueprint fixes: there is no key for the sign at station 6 (`kubectl get endpointslices`)
and none for the two label chips ("one letter apart"). The brief draws the sixth sign and the chips without text; the
person who builds the scene decides whether to add keys.

The `passed` count is the number of stations behind the Pod being talked about in the step; `found` is how many of the
four Pods the lesson has explained.

## Must not show

- Logs for a Pod that never started: no log slip on `pod-big` or `pod-typo`.
- A restart counted for the Pending or the image Pod: no timer, no fall-back and no restart count on `pod-big` or
  `pod-typo`.
- The Service fault drawn inside a Pod: the empty endpoints list and the mismatched label chips belong to `svc`, and the
  Pod's own light is green.

## Reduced motion and small screens

Each still state shows the line, where each Pod stopped and its status word. The counts line carries "stations passed"
and "found".

- `line`: the line with six stations and four Pods waiting at its start; passed 0, found 0.
- `pending`: `pod-big` before the first station, marked `Pending`, with its slip; the other three wait; passed 0, found 1.
- `image`: `pod-typo` before `image pulled`, marked `ImagePullBackOff`, with the registry's `not found`; `pod-big` stays
  where it stopped; passed 1, found 2.
- `crash`: `pod-crash` before `stays up`, marked `CrashLoopBackOff`, with two timer bars and the log slip; passed 3,
  found 3.
- `not-ready`: `pod-slow` before `ready`, marked `Running, not ready`, with the probe arrow stopped short; passed 4,
  found 4.
- `service`: `pod-slow` ready before `reachable`, the Service with an empty endpoints list, the other three faded;
  passed 5, found 4.
- `method`: the same, with the three Pods back in colour and a command sign at each station; passed 6, found 4.
- `recap`: the same picture as `method`.

Where numbered markers replace stickers, the caption list repeats each sticker: the six stations, the four Pod names
and their status words, the slips, the probe, the Service and the signs.
