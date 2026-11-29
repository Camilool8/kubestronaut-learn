# Scene brief: 2.2 The reconciliation loop

## Actors

| id | What it is | Box kind | Icon | Sticker |
|---|---|---|---|---|
| `api` | The API server, the block that holds the object | `control-plane` (NEW) | none | `api` ("API server") |
| `card` | The Deployment object `web`, a card with two halves that stands on top of `api`: the left half is the spec, the right half is the status | `config` | `deploy` | `deploy` ("Deployment web"); half labels `spec` ("spec: replicas {n}") and `status` ("status: ready {n}"), both with the param `n` |
| `ctrl` | The controller | `controller` | `deploy` | `controller` ("controller") |
| `ring` | A three-part ring around `ctrl`: three labelled arcs that can turn | `loop-ring` (NEW element, not a box) | none | arc labels `observe`, `compare`, `act` |
| `link` | One two-way link between `ctrl` and `api`: observe in one direction, act in the other | `owner` link (dotted), heads at both ends | none | none |
| `node` | The node the Pods stand on | `node` | `node` | `node` ("Node") |
| `p1` to `p5` | The Pods | `pod` | `pod` | `podName` ("web-{id}", param `id`; the tags are made up) |
| `frame` | A frame around the controllers, shown from step `everywhere` | `ghost` | none | `cm` ("controller manager") |
| `c-job` | A second, smaller controller with its own small ring | `controller` | `job` | `cJob` ("Job") |
| `c-node` | A third, smaller controller with its own small ring | `controller` | `node` | `cNode` ("Node") |

NEW kind `control-plane`: a block for a control-plane component, the API server here. No existing kind fits. `node`
is a machine that Pods stand on, `controller` is something that keeps Pods running to a spec, and `config` is
settings a Pod reads, so none of them says "the component every other part talks to". Its icon is none, so it needs a
face set of its own in `scene.css` (a new role gets a new face set, not a reused colour).

NEW element `loop-ring`: a ring with three labelled arcs that can turn, drawn around a controller. Nothing in the
visual vocabulary draws a cycle: links run one way between two blocks, and a stamp or a status ring marks one state.
It also needs a small variant for `c-job` and `c-node`, where the arcs carry no label.

No new icon is needed: `deploy`, `node`, `job` and `pod` exist in `ICON_IDS`.

## Layout

Grid tiles, x to the right, y towards the viewer. The whole scene spans about 12.2 by 8 tiles (x from 0 to 12.2, y
from -0.4 to 8), so it fits a phone.

- `api`: at (0, 0), size 5 by 3.5, a low plate. Its sticker label sits to the upper left.
- `card`: on the top face of `api`, at (0.6, 0.6), size 3.8 by 2.3. The spec half is the left 1.9 by 2.3 (at 0.6, 0.6),
  the status half the right 1.9 by 2.3 (at 2.5, 0.6). The `deploy` icon sits at the card's top left corner.
- `ctrl`: at (7, 0.9), size 1.6 by 1.6. Hidden until step `loop`.
- `ring`: a circle about 3.4 tiles across, centred on `ctrl` at (7.8, 1.7), so it spans (6.1, 0) to (9.5, 3.4). Hidden
  until step `loop`.
- `link`: a straight line at y 1.7 from the right edge of `api` (5, 1.7) to the left edge of `ring` (6.1, 1.7). Hidden
  until step `loop`.
- `node`: at (0, 4.5), size 12 by 3.5, a low plate. Its sticker label sits below the front edge. Visible from the
  first step.
- `p1` to `p5`: each 1 by 1, in one row at y 5.6, at x 1.2, 3.3, 5.4, 7.5 and 9.6 (`p1` to `p5`). Name-tag stickers sit
  above each Pod.
- `frame`: at (5.6, -0.4), size 6.6 by 4.2, a dashed outline around `ctrl`, its ring and the two small controllers.
  Hidden until step `everywhere`.
- `c-job`: at (10.2, 0.3), size 1.2 by 1.2, with a small ring about 1.8 tiles across centred on it (10.8, 0.9).
- `c-node`: at (10.2, 2.2), size 1.2 by 1.2, with a small ring about 1.8 tiles across centred on it (10.8, 2.8).
- Links: only `link`, from `ctrl` to `api`. No link from `ctrl` to a Pod or to `node`, and none for `c-job` or `c-node`.

## Steps

"Hidden" means not drawn. The Pod tags are made up: step `act` uses `k4q2`, `m8zt`, `w9vc` for `p1` to `p3`; step
`drift` uses `r6hd`, `t2np`, `x5je` for the same three actors; step `change-desired` adds `b3fs` for `p4` and `c8gl` for
`p5`.

| step | `api` and `card` | `ctrl`, `ring`, `link` | `node` and Pods | `frame`, `c-job`, `c-node` | counts |
|---|---|---|---|---|---|
| `intent` | `api` drawn; `card` drawn, spec 3, status 0 | hidden | `node` drawn, empty | hidden | desired 3, observed 0, to fix 3 |
| `loop` | unchanged | drawn, ring at rest with its three arcs labelled, link drawn | `node` empty | hidden | desired 3, observed 0, to fix 3 |
| `act` | spec 3, status 3 | drawn, ring at rest | `p1` to `p3` on the node, ready, tags `k4q2`, `m8zt`, `w9vc` | hidden | desired 3, observed 3, to fix 0 |
| `drift` | spec 3, status 3 | drawn, ring at rest | `p1` to `p3` on the node, ready, new tags `r6hd`, `t2np`, `x5je` | hidden | desired 3, observed 3, to fix 0 |
| `change-desired` | spec 5, status 5 | drawn, ring at rest | `p1` to `p5` on the node, ready | hidden | desired 5, observed 5, to fix 0 |
| `everywhere` | spec 5, status 5 | drawn, ring at rest | `p1` to `p5` ready | `frame` drawn around the controllers; `c-job` and `c-node` drawn, each with a small ring at rest | desired 5, observed 5, to fix 0 |
| `recap` | spec 5, status 5 | drawn, ring at rest | `p1` to `p5` ready | as `everywhere` | desired 5, observed 5, to fix 0 |

## Motion

Beat times use the engine's values: enter 940, show 560, hide 420, move 820, pulse 560, ready 520, terminate 560,
remove 560, stamp 400, shake 480, hop 420, dim 420, plus 120 between beats that run in order. The `pulse` on a ring
also turns it one full turn: that is the loop running once. No step comes near 8000 ms.

### `intent` -> `loop`

1. `enter` `ctrl`: the controller block drops in beside the API server (940 ms). `ring` enters with it, as one piece.
2. `show` `link`: the two-way link between `ctrl` and `api` fades in (560 ms), after beat 1 and a 120 ms gap.
3. `pulse` `ring`: the ring pulses and turns once, observe, compare, act (560 ms), after beat 2 and a 120 ms gap. The to-fix count, 3, is tinted in place at the same time.

Total about 2300 ms.

### `loop` -> `act`

1. `pulse` `ring`: the ring turns once (560 ms).
2. `enter` `p1`: the first Pod drops onto the node (940 ms), after beat 1 and a 120 ms gap.
3. `ready` `p1`: its light turns green and pops (520 ms), after beat 2 and a 120 ms gap.
4. `stamp` `card`: the status half changes to 1 (400 ms). Beats 3 and 4 start together.
5. `enter` `p2`: the second Pod drops onto the node (940 ms). It starts together with beats 3 and 4, so it overlaps them.
6. `ready` `p2`: the light turns green (520 ms), after beat 5 and a 120 ms gap.
7. `stamp` `card`: the status half changes to 2 (400 ms). Beats 6 and 7 start together.
8. `enter` `p3`: the third Pod drops onto the node (940 ms). It starts together with beats 6 and 7.
9. `ready` `p3`: the light turns green (520 ms), after beat 8 and a 120 ms gap.
10. `stamp` `card`: the status half changes to 3 (400 ms). Beats 9 and 10 start together. The ring is at rest again.

Total about 4400 ms.

### `act` -> `drift`

1. `terminate` `p1`: the Pod fades and is struck through (560 ms).
2. `terminate` `p2`: the same (560 ms). Beats 1 to 3 start together.
3. `terminate` `p3`: the same (560 ms).
4. `remove` `p1`: the Pod lifts and fades out (560 ms), after beats 1 to 3 and a 120 ms gap.
5. `remove` `p2`: the same (560 ms).
6. `remove` `p3`: the same (560 ms). Beats 4 to 6 start together.
7. `stamp` `card`: the status half drops to 0 (400 ms). It starts with beats 4 to 6.
8. `pulse` `ring`: the ring turns once (560 ms), after beats 4 to 7 and a 120 ms gap.
9. `enter` `p1`: a new Pod drops onto the node, with a new name tag (940 ms), after beat 8 and a 120 ms gap.
10. `ready` `p1`: its light turns green (520 ms), after beat 9 and a 120 ms gap.
11. `enter` `p2`: the second new Pod drops in (940 ms). It starts together with beat 10, so it overlaps it.
12. `ready` `p2`: its light turns green (520 ms), after beat 11 and a 120 ms gap.
13. `enter` `p3`: the third new Pod drops in (940 ms). It starts together with beat 12.
14. `ready` `p3`: its light turns green (520 ms), after beat 13 and a 120 ms gap.
15. `stamp` `card`: the status half returns to 3 (400 ms). It starts together with beat 14.

Total about 5800 ms.

### `drift` -> `change-desired`

1. `stamp` `card`: the spec half changes to 5 (400 ms). Line 6 of the code panel changes to `replicas: 5` at the same time.
2. `pulse` `ring`: the ring turns once (560 ms), after beat 1 and a 120 ms gap.
3. `enter` `p4`: a fourth Pod drops onto the node (940 ms), after beat 2 and a 120 ms gap.
4. `ready` `p4`: its light turns green (520 ms), after beat 3 and a 120 ms gap.
5. `enter` `p5`: the fifth Pod drops in (940 ms). It starts together with beat 4, so it overlaps it.
6. `ready` `p5`: its light turns green (520 ms), after beat 5 and a 120 ms gap.
7. `stamp` `card`: the status half changes to 5 (400 ms). It starts together with beat 6.

Total about 3800 ms.

### `change-desired` -> `everywhere`

1. `show` `frame`: the dashed frame labelled controller manager fades in around `ctrl` and its ring (560 ms).
2. `enter` `c-job`: the small Job controller drops into the frame, with its small ring (940 ms), after beat 1 and a 120 ms gap.
3. `enter` `c-node`: the small Node controller drops into the frame, with its small ring (940 ms). It starts together with beat 2.

Total about 1620 ms.

### `everywhere` -> `recap`

1. `pulse` `ring`: the ring around `ctrl` pulses once (560 ms). Nothing else moves.

Total about 560 ms.

## Counts and labels

Counts on the stage (three, none with a limit or a floor):

- `desired`, "Pods desired (spec.replicas)", short "desired".
- `observed`, "Pods ready (status)", short "observed".
- `diff`, "Difference the controller must close", short "to fix", formula "desired − observed".

Scene label keys (texts in `en.yaml`): `api`, `deploy`, `spec` (param `n`), `status` (param `n`), `controller`,
`observe`, `compare`, `act`, `node`, `podName` (param `id`), `cm`, `cJob`, `cNode`.

## Must not show

- A link from the controller straight to a Pod or to the node: it acts through the API server.
- A ReplicaSet: lesson 4.4 adds it. Here the Deployment card stands for the workload.
- The same Pods coming back after deletion: the new Pods carry new name tags.
- A Service.
- The loop stopping for good: the ring is at rest between steps, never gone, and the frame and the small controllers
  show more loops, not an end.

## Reduced motion and small screens

Each still picture has to read from the two halves of the card (spec n, status n) and the number of Pods on the node.
The counts line carries desired, observed and to fix.

- `intent`: card with spec 3, status 0; empty node; no controller; to fix 3.
- `loop`: as `intent`, with the controller, its labelled ring and the link to the API server; to fix 3.
- `act`: card spec 3, status 3; three Pods on the node; to fix 0.
- `drift`: the same picture as `act`, with different name tags on the Pods; the step text and the tags carry the change.
- `change-desired`: card spec 5, status 5; five Pods on the node; to fix 0.
- `everywhere`: as `change-desired`, with the frame and two more small controllers, Job and Node.
- `recap`: the same as `everywhere`.

Where numbered markers replace stickers, the caption list repeats each sticker: the API server, the Deployment and its
two halves, the controller and the names of its three arcs, the node, the Pod names, the controller manager frame and
the Job and Node controllers.
