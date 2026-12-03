# Scene brief: 18.3 Designing for failure

## Actors

One small service, `web`, put through five failures in a row. The manifest starts as a bare Pod and gains one chip per step. The counts on the stage are failed requests (5 down to 0) and defences (0 up to 5).

| id | What it is | Box kind | Icon | Sticker |
|---|---|---|---|---|
| `users` | The people sending requests. Request beads leave it towards `svc` and on to the ready Pods; a bead that finds no ready Pod is a failed request | `app` (NEW) | none | `failedRequests` ("failed requests") |
| `svc` | The Service | `network` | `svc` | `web` ("web") |
| `pod-1` | A Pod, with its status light | `pod` | `pod` | none; `notReady` ("not ready") only while its light is amber |
| `pod-2` | A Pod, with its status light | `pod` | `pod` | none |
| `pod-3` | A Pod, with its status light | `pod` | `pod` | `notReady` while its light is amber, `recovered` ("recovered") at step `together` |
| `pod-new` | The Pod of the bad version, a different Pod template | `pod-alt` | `pod` | `notReady` while amber |
| `node-1` | A node | `node` | `node` | none |
| `node-2` | A node | `node` | `node` | none |
| `node-3` | A node | `node` | `node` | none |
| `cards` | Five failure cards in a row: `card-hang`, `card-pod`, `card-node`, `card-drain`, `card-version` | `config` | none | `hang` ("hang"), `podDies` ("Pod dies"), `nodeDies` ("node dies"), `drain` ("drain"), `badVersion` ("bad version") |
| `deploy` | The Deployment | `controller` | `deploy` | `replicas3` ("replicas: 3") |
| `shield` | A ring drawn round a node plate, standing for the budget | `boundary` (NEW) | none | `pdb` ("PDB") and `minAvailable2` ("minAvailable 2"), as one sticker reading "PDB minAvailable 2"; `allowedDisruptions` ("allowed disruptions") is a second line of it |
| `drain` | A flat arrow. At step `pdb` it is the drain, labelled `drain`; at step `rollout` it is the rollout arrow, labelled `stalled` ("stalled") | `arrow` (NEW) | none | `drain` or `stalled` |
| `blocks` | Five small manifest chips: `chip-replicas`, `chip-readiness`, `chip-spread`, `chip-pdb`, `chip-requests` | `config` | none | `replicas3`, `readiness` ("readiness probe"), `spread` ("spread"), `pdb` + `minAvailable2`, `requests` ("requests") |

NEW kind `app`: asked for in an earlier lesson. A client program that is not a Kubernetes object; no existing kind fits.

NEW kind `boundary`: asked for in an earlier lesson. A ring or outline drawn round a node, not a block; `ghost` is an empty slot and every other kind is a solid object.

NEW kind `arrow`: a flat arrow that points from one block to another. No existing kind fits: link styles (`owner`, `selector`, `mount`) are lines that mean ownership, selection or mounting, and none of those is a drain or a rollout.

The blueprint's "rollout arrow" is the same `drain` actor, moved and relabelled, so the scene has one arrow actor, not two. No other new kind or icon is needed.

## Layout

Grid tiles, x to the right, y towards the viewer. The scene spans 12 by 8 tiles.

- `cards`: five cards in a row along the back, each 2.2 by 0.9, at y 0 and x 0, 2.4, 4.8, 7.2 and 9.6, in the order `card-hang`, `card-pod`, `card-node`, `card-drain`, `card-version`.
- `users`: at (0, 3.4), size 1.4 by 1.4. Beads travel to the right from it.
- `svc`: at (2.0, 3.2), size 1.8 by 1.8.
- `node-1`: plate at (4.4, 1.3), size 3.8 by 1.8. It holds three Pod slots in a row at y 1.7: x 4.7, 5.8 and 6.9, each 1 by 1.
- `node-2`: plate at (4.4, 3.3), size 3.8 by 1.8. Slots at y 3.7: x 4.7, 5.8 and 6.9.
- `node-3`: plate at (4.4, 5.3), size 3.8 by 1.8. Slots at y 5.7: x 4.7, 5.8 and 6.9.
- `pod-1`, `pod-2` and `pod-3` start in the three slots of `node-1`, left to right, until step `spread`. After step `spread` they stand in the first slot of `node-1`, `node-2` and `node-3`; the recreated `pod-3` stands in the second slot of `node-2`. `pod-new` stands in the second slot of `node-3`.
- `deploy`: at (8.7, 1.3), size 1.8 by 1.8, beside `node-1`.
- `shield`: a ring round `node-2`, the plate plus 0.3 on each side. It is shown only at step `pdb`.
- `drain`: a flat arrow 1.6 by 0.6. At step `pdb` it starts at (8.7, 2.0) pointing left at `node-1`, then moves to (8.7, 4.0) at `node-2`. At step `rollout` it sits at (8.7, 5.6) pointing left from `deploy`'s side at `pod-new`.
- `blocks`: five chips in a row along the front, each 2.2 by 0.8, at y 7.2 and x 0, 2.4, 4.8, 7.2 and 9.6, in the order replicas, readiness, spread, pdb, requests.
- Links: a `selector` link from `svc` to each ready Pod it sends traffic to, with the orange traffic outline under `svc` and under each of those Pods. An `owner` link from `deploy` to each Pod, shown from step `replicas`.
- Stickers: node names are not used. The `web` sticker is on `svc`; the card names on the cards; the chip names on the chips.

## Steps

"visible" means drawn at rest. "ready" is the green light, "amber" the starting light. The counts are the facts `failed` and `defences`.

| step | `users`, `svc` | `deploy` | Pods | `pod-new` | nodes | `cards` | `shield` | `drain` | `blocks` | counts |
|---|---|---|---|---|---|---|---|---|---|---|
| `certain` | visible; beads reach `pod-1` | hidden | `pod-1` ready on `node-1`; `pod-2`, `pod-3` hidden | hidden | `node-1` visible; `node-2`, `node-3` hidden | all five visible | hidden | hidden | none | failed 5, defences 0 |
| `replicas` | visible; traffic outlines on three Pods | visible with `replicas3`, owner links to the three Pods | all three ready on `node-1` | hidden | `node-1` only | all five | hidden | hidden | `chip-replicas` | failed 4, defences 1 |
| `readiness` | visible; outlines on `pod-1` and `pod-2` only | visible | `pod-1`, `pod-2` ready; `pod-3` amber with `notReady`, no outline or selector link | hidden | `node-1` only | all five | hidden | hidden | replicas, readiness | failed 3, defences 2 |
| `spread` | visible; outlines on the Pods that are ready | visible | `pod-1` ready on `node-1`; `pod-2` ready on `node-2`; `pod-3` ready on `node-2`, second slot (recreated) | hidden | all three visible; `node-3` dark (dimmed) | all five | hidden | hidden | replicas, readiness, spread | failed 2, defences 3 |
| `pdb` | visible | visible | `pod-1` ready again on `node-1` (the new Pod); `pod-2` and `pod-3` ready on `node-2` | hidden | all three visible, `node-3` back to normal | all five | visible round `node-2` | hidden at rest | replicas, readiness, spread, pdb | failed 1, defences 4 |
| `rollout` | visible; outlines on the three old Pods only | visible | `pod-1`, `pod-2`, `pod-3` ready | visible on `node-3`, amber with `notReady`; no outline | all three | all five | hidden | visible as the rollout arrow, labelled `stalled`, from `deploy` towards `pod-new` | all five | failed 0, defences 5 |
| `together` | visible; outlines on the three Pods | visible | all three ready, each briefly `recovered` | hidden | all three | all five | hidden | hidden | all five | failed 0, defences 5 |
| `recap` | visible | visible | all three ready | hidden | all three | all five | hidden | hidden | all five | failed 0, defences 5 |

The failed count falls with each defence because a failure that its block covers sends no bead to a dead end. It does not move inside a step; it takes its new value when the step's motion ends.

## Motion

Beat times use the engine's values: enter 940, show 560, hide 420, move 820, pulse 560, ready 520, terminate 560, remove 560, stamp 400, shake 480, hop 420, dim 420, plus 120 between beats that run in order. Beats that share a number start together. The longest move is `readiness` -> `spread` at about 6900 ms; none comes near 8000 ms. Request beads are a runtime flow, not a beat: they always run from `users` through `svc` to the ready Pods only.

Step `certain` is the first step: every actor is shown at rest with no beats.

### `certain` -> `replicas`

1. `show` `deploy` and `show` `chip-replicas`, together (560 ms): the Deployment and the first manifest chip appear. The owner links to the Pods draw in with them.
2. `enter` `pod-2` and `pod-3`, together (940 ms), after beat 1 and a 120 ms gap: two more Pods land on `node-1`, beside `pod-1`.
3. `ready` `pod-2` and `pod-3`, together (520 ms), after beat 2 and a 120 ms gap: their lights go green and the traffic outlines appear.
4. `pulse` `card-pod` (560 ms), after beat 3 and a 120 ms gap: the failure fires.
5. `terminate` `pod-2` (560 ms), after beat 4 and a 120 ms gap: the struck Pod fades and is struck through. Beads go to `pod-1` and `pod-3`.
6. `remove` `pod-2` (560 ms), after beat 5 and a 120 ms gap.
7. `enter` `pod-2` (940 ms), after beat 6 and a 120 ms gap: the replacement lands in the same slot.
8. `ready` `pod-2` (520 ms), after beat 7 and a 120 ms gap. Total about 6000 ms.

### `replicas` -> `readiness`

1. `show` `chip-readiness` (560 ms): the probe chip appears before the failure.
2. `pulse` `card-hang` (560 ms), after beat 1 and a 120 ms gap: the failure fires.
3. `pulse` `pod-3` (560 ms), after beat 2 and a 120 ms gap: its light turns amber and the `notReady` sticker appears.
4. `hide` `svc` traffic outline and selector link to `pod-3` (420 ms), starting with beat 3: the arrow to the Pod disappears. Beads go to `pod-1` and `pod-2`. Total about 1920 ms.

### `readiness` -> `spread`

1. `show` `chip-spread` (560 ms): the spread chip appears before the failure.
2. `ready` `pod-3` (520 ms), after beat 1 and a 120 ms gap: the hung Pod's light is green again, so all three Pods are ready.
3. `enter` `node-2` and `node-3`, together (940 ms), after beat 2 and a 120 ms gap: the two other nodes appear.
4. `move` `pod-2` to `node-2` and `pod-3` to `node-3`, together (820 ms), after beat 3 and a 120 ms gap: one Pod on each node.
5. `pulse` `card-node` (560 ms), after beat 4 and a 120 ms gap: the failure fires.
6. `dim` `node-3` and `terminate` `pod-3`, together (420 ms and 560 ms; the beat is 560 ms), after beat 5 and a 120 ms gap: the node goes dark and its Pod fades.
7. `remove` `pod-3` (560 ms), after beat 6 and a 120 ms gap. Beads keep going to `pod-1` and `pod-2`.
8. `enter` `pod-3` (940 ms), after beat 7 and a 120 ms gap: the recreated Pod lands in the second slot of `node-2`. It is placed there while hidden.
9. `ready` `pod-3` (520 ms), after beat 8 and a 120 ms gap. Total about 6900 ms.

### `spread` -> `pdb`

1. `undim` `node-3` and `show` `chip-pdb`, together (560 ms): the dark node comes back and the budget chip appears.
2. `pulse` `card-drain` and `show` `drain`, together (560 ms), after beat 1 and a 120 ms gap: the failure fires and the drain arrow appears at `node-1` with its `drain` sticker.
3. `terminate` `pod-1` (560 ms), after beat 2 and a 120 ms gap: the drain starts removing the Pod.
4. `remove` `pod-1` (560 ms), after beat 3 and a 120 ms gap.
5. `move` `drain` to `node-2` (820 ms), after beat 4 and a 120 ms gap: the arrow goes for a second Pod.
6. `show` `shield` (560 ms), after beat 5 and a 120 ms gap: the ring appears round `node-2` with its sticker, in front of the arrow.
7. `shake` `drain` and `enter` `pod-1`, together (940 ms, the longer of the two), after beat 6 and a 120 ms gap: the arrow is refused and does not take a Pod, while the new Pod lands on `node-1`.
8. `ready` `pod-1` and `hide` `drain`, together (520 ms), after beat 7 and a 120 ms gap: the new Pod is ready and the arrow lifts. Total about 5900 ms.

### `pdb` -> `rollout`

1. `hide` `shield` (420 ms): the ring lifts.
2. `show` `chip-requests` (560 ms), after beat 1 and a 120 ms gap: the last chip appears before the failure.
3. `pulse` `card-version` (560 ms), after beat 2 and a 120 ms gap: the failure fires.
4. `pulse` `deploy` (560 ms), after beat 3 and a 120 ms gap: the Deployment starts the rollout.
5. `enter` `pod-new` (940 ms), after beat 4 and a 120 ms gap: the new Pod lands in the second slot of `node-3`, amber, with `notReady`.
6. `show` `drain` (560 ms), after beat 5 and a 120 ms gap: the arrow, now labelled `stalled`, appears from `deploy` towards `pod-new`. It is placed there while hidden.
7. `shake` `drain` (480 ms), after beat 6 and a 120 ms gap: the arrow stops. The old Pods keep receiving beads throughout. Total about 4900 ms.

### `rollout` -> `together`

1. `hide` `drain` and `hide` `pod-new`, together (420 ms): the stalled arrow and the bad Pod fade.
2. `pulse` `card-hang`, `card-pod`, `card-node`, `card-drain` and `card-version` (560 ms each), after beat 1 and a 120 ms gap. They overlap: each starts 280 ms after the one before, so the five end about 1680 ms after the first starts.
3. `dim` `pod-2` and `pod-3`, together (420 ms), starting with the third card: the Pods flicker. `pod-1` keeps its light, so beads always have a ready Pod.
4. `undim` `pod-2` and `pod-3`, together (420 ms), after beat 3 and a 120 ms gap.
5. `ready` `pod-1`, `pod-2` and `pod-3` (520 ms), together, with the `recovered` sticker on each, after beat 4 and a 120 ms gap. The counter stays at 0. Total about 3300 ms.

### `together` -> `recap`

The blueprint gives no motion for this move; this brief adds one beat so the move is not empty.

1. `pulse` `blocks`: the five chips pulse once together to close the story (560 ms). Total 560 ms.

## Counts and labels

Counts, both of the two allowed:

- `failed`, "failed requests": limit 5. It falls 5, 4, 3, 2, 1, 0, 0, 0.
- `defences`, "defences": limit 5. It rises 0, 1, 2, 3, 4, 5, 5, 5, one for each chip on the stage.

Scene labels: `web`, `failedRequests`, `hang`, `podDies`, `nodeDies`, `drain`, `badVersion`, `replicas3`, `readiness`, `spread`, `requests`, `pdb`, `minAvailable2`, `allowedDisruptions`, `notReady`, `stalled`, `recovered`.

## Must not show

- A PDB preventing the node failure. The ring never appears at step `spread`, and at step `pdb` it only refuses the drain.
- Traffic to a Pod that is not ready: no bead, selector link or orange outline for an amber Pod.
- All three Pods on one node after step `spread`.

## Reduced motion and small screens

Each step still shows the Pods on their nodes, which defences are present and the failed-request counter. Under numbered markers, the caption list repeats the stickers in the order of the table above.

- `certain`: one Pod on `node-1`, five failure cards, no chips, failed 5, defences 0.
- `replicas`: three Pods on `node-1` with traffic outlines, the `replicas3` chip, failed 4, defences 1.
- `readiness`: two Pods ready with outlines and one amber `notReady` Pod without one, two chips, failed 3, defences 2.
- `spread`: Pods on `node-1` and `node-2`, `node-3` dark, three chips, failed 2, defences 3.
- `pdb`: Pods on `node-1` and `node-2`, the ring round `node-2` with its sticker, four chips, failed 1, defences 4.
- `rollout`: three old Pods ready with outlines, the amber `pod-new` without one, the stalled arrow, five chips, failed 0, defences 5.
- `together`: three ready Pods, five chips, failed 0, defences 5.
- `recap`: the same as `together`.
