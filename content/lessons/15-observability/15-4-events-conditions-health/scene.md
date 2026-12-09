# Scene brief: 15.4 Events, conditions and health

## Actors

| id | What it is | Box kind | Icon | Sticker |
|---|---|---|---|---|
| `pod-web` | The Pod web, in the middle | `pod` | `pod` | `web` |
| `lamp-scheduled`, `lamp-initialized`, `lamp-containers`, `lamp-ready` | The four lamps of the Pod's panel, in a column touching the Pod's right edge; each is lit (green, with a tick) or off (red, with a cross) | `lamp` (NEW) | none | `podScheduled`, `initialized`, `containersReady`, `ready` |
| `tape` | A ticker tape beside the Pod: a strip of paper with five line slots, the oldest at the back | `ticker` (NEW) | none | `events` |
| `ln-scheduled`, `ln-pulled`, `ln-created`, `ln-started` | The four Normal lines the Pod's tape prints | `ticker` (NEW), as a thin line on the strip | none | `normal` and `scheduled` / `pulled` / `created` / `started` |
| `tape-b` | A second, short strip that carries another object's line | `ticker` (NEW) | none | none |
| `ln-other` | A Warning line from another object, on `tape-b`, later on `tape` | `ticker` (NEW), as a line | none | `warning` |
| `ln-unhealthy` | The one Warning line the failing probe prints; the repeat count is not drawn | `ticker` (NEW), as a line | none | `warning` and `unhealthy` |
| `cutter` | A dashed cut line across the tape's old end, with a sticker; it has no block of its own | `ghost` | none | `oneHour` |
| `deploy` | The Deployment, above the Pod | `controller` | `deploy` | none (the icon names it; no label key exists for it) |
| `lamp-available`, `lamp-progressing` | The Deployment's two lamps | `lamp` (NEW) | none | `available`, `progressing` |
| `script` | A script block that waits | `config` | none | `kubectlWait` |
| `api` | The API server, at the lower right | `control-plane` (NEW) | `api` (NEW) | `apiServer` |
| `lamp-livez`, `lamp-readyz` | The API server's two lamps | `lamp` (NEW) | none | `livez`, `readyz` |
| `checks` | A short list of three checks, each a bar with a tick; no text, because no label names a check | `mini-table` (NEW) | none | none |
| `link-tape-pod` | A dashed link from the tape to the Pod: an Event points at the object it is about | `selector` link | none | none |
| `link-script-available` | A dashed link from `script` to `lamp-available`: what the script waits on | `selector` link | none | none |
| `link-readyz-checks` | A dashed link from `lamp-readyz` to `checks` | `selector` link | none | none |
| `kubelet`, `sched` | Two small unlabeled blocks beside the tape, step `tape` only | `controller`, small | none | none |

NEW kind `ticker`: a strip of paper that prints lines in time order and is trimmed at the old end. Nothing existing
shows a history that is limited in time: `storage` holds data that stays, and `ghost` is an empty slot.

NEW kind `lamp`: already asked for in an earlier lesson. A small lit-or-off indicator on its own base. No existing kind
reads as a yes-or-no value. The state is carried by a tick or a cross inside the lamp as well as by green or red.

NEW kind `control-plane`: already asked for in lesson 12.3. The API server needs a role of its own; no existing kind
reads as the component every request goes through.

NEW kind `mini-table`: already asked for in lesson 14.3. A flat card of labelled rows; no existing kind shows a list.

NEW icon `api`: already asked for in lesson 12.3: the upstream community icon for the API server. No existing icon
stands for it.

Note for the person who builds it: the blueprint lists `kubelet` and `sched` but gives them no labels, and the checked
sources do not say which component writes which event. They are drawn as small unlabeled blocks and must not be
connected to individual lines. Decide whether to keep them.

## Layout

Grid tiles, x to the right, y towards the viewer. The whole scene spans 12 by 8 tiles, so it fits a phone. Positions
are absolute.

- `tape`: at (0.4, 2.6), size 3.8 by 2.8. Five line slots, each 3.2 by 0.3, at x 0.7 and y 2.8, 3.3, 3.8, 4.3, 4.8 (oldest at the back). The sticker `events` sits above the strip.
  - `ln-scheduled`, `ln-pulled`, `ln-created`, `ln-started`: slots 1 to 4.
  - `ln-other`: slot 5 (y 4.8). Starts on `tape-b` at (0.7, 6.2).
  - `ln-unhealthy`: slot 1 (the tape is empty by then).
- `tape-b`: at (0.4, 6.0), size 3.8 by 0.8, hidden except in the move into `warnings`.
- `cutter`: a dashed line across the tape at y 2.7, 3.8 wide. Its sticker `oneHour` to the left.
- `kubelet`: at (0.6, 0.8), size 0.9 by 0.9. `sched`: at (1.8, 0.8), size 0.9 by 0.9.
- `pod-web`: at (5.2, 3.8), size 1.8 by 1.4. Sticker `web` on its front.
- Panel lamps, each 0.5 by 0.5, at x 7.2 and y 3.0, 3.6, 4.2, 4.8: `lamp-scheduled`, `lamp-initialized`, `lamp-containers`, `lamp-ready`. Stickers to the right of each, with short leaders. The panel touches the Pod's right edge.
- `deploy`: at (5.0, 0.4), size 2.4 by 1.4, hidden until step `wait`. `lamp-progressing` at (5.4, 1.2) and `lamp-available` at (6.4, 1.2), each 0.4 by 0.4, on its front.
- `script`: at (8.6, 0.5), size 2.0 by 1.0, hidden until step `wait`. Sticker `kubectlWait` above it.
- `link-script-available`: from the left edge of `script` to the right side of `lamp-available`.
- `link-tape-pod`: from the right edge of `tape` (4.2, 4.0) to the left edge of the Pod (5.2, 4.5).
- `api`: at (8.6, 6.0), size 3.0 by 1.6, hidden until step `health`. `lamp-livez` at (9.0, 6.9) and `lamp-readyz` at (10.2, 6.9), each 0.5 by 0.5, on its front.
- `checks`: at (4.8, 6.1), size 3.0 by 1.4, to the left of `api`. `link-readyz-checks` from `lamp-readyz` to its right edge.

## Steps

"hidden" means not drawn. Counts: `lamps` is the Pod's lamps that are lit, `lines` is the lines on the tape. The
Deployment's and API server's lamps are not counted.

| step | `pod-web`, panel lamps | `tape` and its lines | `cutter`, `tape-b` | `deploy` group and `script` | `api` group | `kubelet`, `sched` | counts |
|---|---|---|---|---|---|---|---|
| `tape` | drawn; four lamps lit, no names | four Normal lines, `link-tape-pod` drawn | hidden | hidden | hidden | drawn | lamps 4, lines 4 |
| `warnings` | four lamps lit, no names | five lines: `ln-other` (Warning, tinted) joined; the four Normal lines dimmed | `tape-b` gone | hidden | hidden | hidden | lamps 4, lines 5 |
| `fade` | four lamps lit, no names | no lines | `cutter` drawn with `1 h` | hidden | hidden | hidden | lamps 4, lines 0 |
| `lamps` | four lamps lit, each with its name | no lines | `cutter` hidden | hidden | hidden | hidden | lamps 4, lines 0 |
| `broken` | `lamp-containers` and `lamp-ready` red with a cross, each with `reason` and `lastTransition`; the other two lit | one Warning line `ln-unhealthy`, tinted | hidden | hidden | hidden | hidden | lamps 2, lines 1 |
| `wait` | four lamps lit again; the `reason` and `lastTransition` stickers gone | the Warning line dimmed (history) | hidden | `deploy` drawn; both lamps lit; `script` drawn with its link, having gone on | hidden | hidden | lamps 4, lines 1 |
| `health` | four lamps lit | the Warning line dimmed | hidden | hidden | `api` drawn; `lamp-livez` and `lamp-readyz` lit; `checks` drawn with its link | hidden | lamps 4, lines 1 |
| `recap` | four lamps lit | the Warning line dimmed | hidden | hidden | as `health` | hidden | lamps 4, lines 1 |

## Motion

Beats run in order, each 120 ms after the previous one ends, except where a beat is said to overlap: it then starts
with the beat before it.

### `tape` -> `warnings`

1. `hide` `kubelet` and `sched`, together: they were only there to show who is acting.
2. `show` `tape-b` with `ln-other` at its rest place (0.7, 6.2): another object's tape.
3. `move` `ln-other` from (0.7, 6.2) to slot 5 at (0.7, 4.8), 1.4 tiles toward the back: the tapes merge.
4. `remove` `tape-b`, now empty.
5. `dim` `ln-scheduled`, `ln-pulled`, `ln-created` and `ln-started`, together: the Normal lines fade.
6. `pulse` `ln-other`, overlapping beat 5: the Warning line is tinted and stands out.

Plan: 420 + 120 + 560 + 120 + 820 + 120 + 560 + 120 + 560 = 3400 ms (beat 5, 420 ms, ends inside beat 6).

### `warnings` -> `fade`

1. `show` `cutter` with its `1 h` sticker across the tape's old end.
2. `move` the five lines `ln-*` together 1.6 tiles toward the back, through the cut: time passes.
3. `remove` the five lines together: they fall off at the cutter. The `lines` count goes from 5 to 0. The Pod's lamps do not move.

Plan: 560 + 120 + 820 + 120 + 560 = 2180 ms.

### `fade` -> `lamps`

1. `hide` `cutter`.
2. `show` the four lamp stickers (names), together: the panel gets its names.
3. `pulse` the four lamps, together: all green, still lit.

Plan: 420 + 120 + 560 + 120 + 560 = 1780 ms.

### `lamps` -> `broken`

1. `show` `ln-unhealthy` on the tape.
2. `pulse` `lamp-containers` and `lamp-ready`, overlapping beat 1: they switch to red with a cross. The `lamps` count goes from 4 to 2.
3. `show` the `reason` and `lastTransition` stickers on `lamp-containers` and `lamp-ready`, together.

Plan: 560 + 120 + 560 = 1240 ms (beat 2 runs with beat 1; beat 3 follows).

### `broken` -> `wait`

1. `pulse` `lamp-containers` and `lamp-ready`: they switch back to lit. `hide` the four `reason` and `lastTransition` stickers and `dim` `ln-unhealthy`, all overlapping this beat.
2. `show` `deploy` with its two lamps: `lamp-progressing` lit, `lamp-available` off.
3. `show` `script` and `link-script-available`, together.
4. `ready` `lamp-available`: it turns green.
5. `hop` `script`: it goes on.

Plan: 560 + 120 + 560 + 120 + 560 + 120 + 520 + 120 + 420 = 3100 ms.

### `wait` -> `health`

1. `hide` `deploy`, its lamps, `script` and `link-script-available`, together.
2. `enter` `api`.
3. `show` `lamp-livez` and `lamp-readyz`, together, lit.
4. `show` `checks` and `link-readyz-checks`, together.

Plan: 420 + 120 + 940 + 120 + 560 + 120 + 560 = 2840 ms.

### `health` -> `recap`

1. `pulse` `tape`, the Pod's four lamps and `api`, together: the three places the cluster reports from.

Plan: 560 ms.

## Counts and labels

- `lamps`: the Pod's lamps that are lit, limit 4.
- `lines`: events still on the tape, limit 5.
- Scene labels: `web`, `events`, `normal`, `warning`, `scheduled`, `pulled`, `created`, `started`, `unhealthy`, `oneHour`, `podScheduled`, `initialized`, `containersReady`, `ready`, `available`, `progressing`, `kubectlWait`, `livez`, `readyz`, `apiServer`, `reason`, `lastTransition`.

## Must not show

- An event lasting beyond the cutter: after step `fade` no old line is on the tape.
- A condition without a value: every lamp is either lit with a tick or off with a cross, never blank.
- The tape and the panel disagreeing about the present: the Warning line is dimmed once the lamps are lit again, so a past failure does not read as a current one.

## Reduced motion and small screens

Each step is readable still. From `tape` to `warnings` the tape's remaining lines and the state of every lamp are
drawn: four lamps lit throughout, until `broken`. At `fade` and `lamps` the tape is empty and the four lamps are lit,
so a reader without animation sees that the events are gone and the state remains. At `broken` one Warning line is
on the tape and two lamps are red with a cross. From `wait` on the lamps are lit again and the Warning line is
faded. Where numbered markers replace stickers, number the lamps top to bottom, then the tape lines, then the
Deployment and API server lamps, and give each lamp's value in the caption list.
