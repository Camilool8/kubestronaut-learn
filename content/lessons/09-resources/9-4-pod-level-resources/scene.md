# Scene brief: 9.4 Pod-level resources

One Pod, drawn as an open tank on a node, holds two containers, `app` and `logs`. First a wall splits the tank into two sealed compartments: one fills up, the other stays nearly empty, and the empty room is out of reach. Then the wall slides out, a floor line and a ceiling line appear on the tank itself, and the containers' fills move freely under the ceiling.

## Actors

| id | What it is | Box kind | Icon | Sticker |
|---|---|---|---|---|
| `node` | The machine the tank stands on, a wide low plate, on stage at every step. Its front edge carries the gauge | `node` | `node` | `node` ("Node") |
| `gauge` | A bar along the node's front edge with a `promised` fill that grows at step 3 | NEW gauge (asked for in 9.1; reuse the name) | none | `promised` ("promised") on the fill |
| `tank` | The open Pod, drawn as a container for two fills | `pod` | `pod` | Title `shop` ("Pod shop") |
| `c-app` | The `app` container, a cube inside the tank with a fill level | `container` | none | `app` ("app") |
| `c-logs` | The `logs` container, a cube inside the tank with a fill level | `container` | none | `logs` ("logs") |
| `fill-app`, `fill-logs` | The level inside each container: how much memory it uses | NEW `fill` | none | none |
| `wall` | A low straight divider across the tank at step 1, part of the Pod drawing | `boundary`, drawn as a straight wall (reuse, see below) | none | none |
| `lines` | Two marks on the tank: the floor (request) and the ceiling (limit) | NEW `limit-mark` | none | `request` ("request"), `limit` ("limit"), `shared` ("shared by app and logs") |
| `inner` | A small ceiling on `c-logs` only | `limit-mark`, small | none | `limit` |
| `inner-tall` | A ceiling on `c-logs` that is taller than the tank's lid, with the `refused` stamp | `limit-mark`, tall | none | `refused` ("refused") |
| `stranded` | The empty part of the `logs` compartment that `app` cannot use, shown as an empty slot | `ghost` | none | `outOfReach` ("out of reach") |
| `list` | A short list sticker beside the tank | none (a sticker) | none | `podBudget` ("CPU, memory, hugepages") |

NEW gauge: no existing marker shows a level on a block. 9.1 asks for the same one; if 9.1 is not built yet, build it here: a bar on the node's front edge with room for a promised fill.

NEW `fill`: a level drawn inside a container cube, taller when it uses more. No existing element shows how much of something a container uses.

NEW `limit-mark`: a flat line across the tank with a short tick, for the floor and the ceiling. Lessons 1.1 and 1.6 ask for a limit mark too; reuse that one if it exists. `boundary` encloses other actors and does not read as a level.

The `wall` can reuse `boundary`, as the gate frames in 3.8 do, drawn as one low straight segment with no enclosure, so no NEW `divider` is needed. The `stranded` area uses `ghost` (dashed outline, no fill) and not hatching, because the visual vocabulary says no hatching: stripes alias at small sizes.

## Layout

Grid tiles, x to the right, y towards the viewer. The whole scene spans about 12 by 8 tiles, so it fits a phone.

- `node`: at (0, 1), size 12 by 7, low plate. Its sticker on the left edge.
- `gauge`: along the node's front edge at (1.5, 6.6), 9 tiles by 0.5. The `promised` fill grows from its left end, on a 256Mi scale: at step 3 it is 128/256 of the bar, or 4.5 tiles.
- `tank`: at (1.5, 1.5), size 9 by 4.5, open. All positions below are relative to its corner.
- `wall`: at x 4.5, running the full depth of the tank, 0.2 thick, low. Present only at `per-container`.
- `c-app`: at (1.2, 1.4), size 2 by 2. `c-logs`: at (5.8, 1.4), size 2 by 2.
- `fill-app`, `fill-logs`: inside each cube, as a share of the tank's height (the ceiling is 1.0): at `per-container` app 0.5, logs 0.125; at `one-budget` and `scheduler` the same; from `kernel` on app 0.75, logs 0.25.
- `lines`: the floor at 0.5 of the tank's height and the ceiling at 1.0, each across the whole width, with the stickers `request` and `limit` at the left end. `shared` on the right end of the ceiling.
- `stranded`: the empty slot above `fill-logs` up to the compartment's ceiling at 0.5, inside the `logs` compartment, 3.3 by 3.3 by 0.375 of the tank's height.
- `inner`: a short ceiling across `c-logs` only, at 0.4 of the tank's height.
- `inner-tall`: a short ceiling across `c-logs` at 1.5 of the tank's height, above the lid.
- `list`: a sticker at (9.5, 2.5), outside the tank on the node's right.

No links run in this scene.

## Steps

"hidden" means not drawn. Fill heights are shares of the tank's height. Counts: stranded (Mi) / blocks.

| step | `node`, `gauge` | `tank` | `wall` | `fill-app`, `fill-logs` | `lines` | `inner`, `inner-tall` | `stranded` | `list` | counts |
|---|---|---|---|---|---|---|---|---|---|
| `per-container` | on stage, gauge empty | open Pod | shown | app 0.5 (at its ceiling), logs 0.125 | hidden | hidden | shown, above logs' fill | hidden | 96 / 2 |
| `one-budget` | as before | open Pod | gone | app 0.5, logs 0.125 | floor and ceiling shown | hidden | hidden | hidden | 0 / 1 |
| `scheduler` | `promised` fill shown, as tall as the floor | open Pod | gone | app 0.5, logs 0.125 | floor and ceiling | hidden | hidden | hidden | 0 / 1 |
| `kernel` | as before | open Pod | gone | app 0.75, logs 0.25; sum 1.0 | floor and ceiling | hidden | hidden | hidden | 0 / 1 |
| `both` | as before | open Pod | gone | app 0.75, logs 0.25 | floor and ceiling | `inner` shown on `c-logs`; `inner-tall` hidden again after its stamp | hidden | hidden | 0 / 1 |
| `limits` | as before | open Pod | gone | app 0.75, logs 0.25 | floor and ceiling | `inner` shown | hidden | shown | 0 / 1 |
| `recap` | as before | open Pod | gone | app 0.75, logs 0.25 | floor and ceiling | `inner` shown | hidden | shown | 0 / 1 |

## Motion

Beat times use the engine's values: enter 940, show 560, hide 420, move 820, pulse 560, ready 520, terminate 560, remove 560, stamp 400, shake 480, hop 420, dim 420, plus 120 between beats that run in order. No step comes near 8000 ms.

### `per-container` -> `one-budget`

1. `remove` `wall`: the wall lifts and fades out, the two compartments become one space (560 ms).
2. `hide` `stranded`: the out of reach area fades, the room is usable now (420 ms). It overlaps beat 1 and starts with it.
3. `show` `lines`: the floor line and the ceiling line are drawn on the tank, with `request`, `limit` and `shared` (560 ms), after beat 1 and a 120 ms gap. Total about 1240 ms.

### `one-budget` -> `scheduler`

1. `pulse` `lines`: the floor line pulses, the number the node reads (560 ms).
2. `show` `gauge`: the `promised` fill appears on the node gauge, as tall as the floor line (560 ms), after beat 1 and a 120 ms gap. Total about 1240 ms.

### `scheduler` -> `kernel`

1. `move` `fill-app`: the app's fill rises from 0.5 to 0.75 (820 ms).
2. `move` `fill-logs`: the logs' fill rises from 0.125 to 0.25 (820 ms). It overlaps beat 1 and starts with it. The sum reaches the ceiling and stops there.
3. `pulse` `lines`: the ceiling pulses, the total touches it and never crosses it (560 ms), after beat 1 and a 120 ms gap. Total about 1500 ms.

### `kernel` -> `both`

1. `show` `inner`: a small ceiling appears on `c-logs` only (560 ms).
2. `show` `inner-tall`: a taller ceiling appears on `c-logs`, above the tank's lid (560 ms), after beat 1 and a 120 ms gap.
3. `stamp` `inner-tall`: the `refused` stamp lands on it (400 ms), after beat 2 and a 120 ms gap.
4. `shake` `inner-tall`: the tall ceiling shakes, it does not fit (480 ms). It overlaps beat 3 and starts with it.
5. `hide` `inner-tall`: the tall ceiling and its stamp leave (420 ms), after beat 4 and a 120 ms gap. Total about 2380 ms.

### `both` -> `limits`

1. `show` `list`: the list sticker appears beside the tank (560 ms).

### `limits` -> `recap`

No beats. The stage stays as at `limits`; the Recap step restates what was shown.

## Counts and labels

Counts on the stage (two):

- Memory reserved but out of reach, `stranded`, in Mi, limit 96. It is 96 at `per-container` and 0 from `one-budget` on.
- Resource blocks to maintain, `blocks`, limit 2. It is 2 at `per-container` and 1 from `one-budget` on.

Scene labels (`labelKeys`): `node` ("Node"), `shop` ("Pod shop"), `app` ("app"), `logs` ("logs"), `request` ("request"), `limit` ("limit"), `outOfReach` ("out of reach"), `shared` ("shared by app and logs"), `promised` ("promised"), `refused` ("refused"), `podBudget` ("CPU, memory, hugepages").

## Must not show

- A container fill above the tank's ceiling. The sum of the two fills touches the ceiling and never crosses it.
- The scheduler adding the container requests together when the Pod-level request is set. The gauge grows by the floor line only.
- Two Pods. There is one tank in every step.

## Reduced motion and small screens

Each step still shows the tank, whether the wall is present, the lines and both fill levels.

- `per-container`: the tank has its wall, `app` is full to its compartment's ceiling, `logs` is nearly empty and the empty part is marked out of reach.
- `one-budget`: no wall, one floor line and one ceiling line on the tank, no out of reach area.
- `scheduler`: as before, plus the promised fill on the node gauge.
- `kernel`: both fills are higher than at `scheduler`, together touching the ceiling.
- `both`: a small ceiling on `logs` only. The refused stamp is part of the motion and is not at rest; the step text says it.
- `limits`: as `both`, plus the list sticker.
- `recap`: as `limits`.

With numbered markers in place of stickers, the markers are, in order: the tank, the floor line, the ceiling line, `app`, `logs`, the node gauge and, from `limits`, the list.
