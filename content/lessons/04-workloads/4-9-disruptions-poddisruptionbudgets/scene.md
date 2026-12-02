# Scene brief: 4.9 Disruptions and PodDisruptionBudgets

Two worker nodes stay on stage with a Deployment of three Pods spread across them: two on worker-1, which is about to be drained, and one on worker-2. A meter beside them reads how many evictions are allowed now. The reader watches an administrator empty worker-1 while the meter decides, Pod by Pod, whether each eviction may go ahead.

## Actors

| id | What it is | Box kind | Icon | Sticker |
|---|---|---|---|---|
| `worker-1` | the node being drained | `node` | `node` | `worker1` "Node worker-1" |
| `worker-2` | the node that takes the replacements | `node` | `node` | `worker2` "Node worker-2" |
| `web-1`, `web-2` | the two Pods on worker-1 at the start | `pod` | `pod` | none |
| `web-3` | the Pod on worker-2 at the start | `pod` | `pod` | none |
| `web-4`, `web-5` | the replacements, both placed on worker-2 | `pod` | `pod` | none |
| `deploy` | the Deployment, linked to its Pods by owner links | `controller` | `deploy` | `deploy` "Deployment web" |
| `meter` | gauge of evictions allowed now (NEW) | lamp-style gauge (NEW) | none | `meter` "may be evicted now: N" |
| `admin` | the administrator who runs the drain (NEW) | identity chip (NEW) | none | `admin` "administrator" |
| `code` | the refusal answer travelling back to the administrator (NEW) | chip (NEW) | none | `refused` "429" |
| `cordon` | band along worker-1's front edge (NEW) | band (NEW) | none | `cordoned` "cordoned" |
| `crossed` | three small crossed-out icons beside the meter: node failure, direct delete, rollout | strike icons (NEW composite) | `node`, `pod`, `deploy` under a strike | none |

NEW, with the reason an existing element will not do:

- `meter`: NEW lamp-style gauge. The `lamp` element already asked for in earlier lessons is a light with no number; this one needs to read a count that changes.
- `admin`: NEW identity chip (the `identity` element already asked for earlier). It stands for a person, not a Kubernetes object, so no box kind fits.
- `code`: NEW chip. A short text mark that travels as an answer; no box kind or icon is a message.
- `cordon`: NEW band. The reserved node band names what runs on the node; this one marks a node state and no existing marker does.
- `crossed`: NEW composite. It reuses the `node`, `pod` and `deploy` icons with the Pod strike mark; no new icon is needed, but no existing element puts three struck icons in a row.

## Layout

Grid tiles, x to the right, y towards the back. The scene spans about 12 by 8 tiles, which fits a phone.

- `deploy`: at (3.5, 0), 3 by 1.5.
- `worker-1`: at (0, 2.5), 4.5 by 4. `web-1` at (0.75, 3.25), `web-2` at (2.5, 3.25), each 1 by 1. `cordon`: along worker-1's front edge, at (0, 6.1), 4.5 by 0.4.
- `worker-2`: at (5.5, 2.5), 4.5 by 4. `web-3` at (6.25, 3.25). `web-4` at (8, 3.25). `web-5` at (6.25, 4.75). Pods are 1 by 1.
- `meter`: at (10.5, 3.5), 1.5 by 1.5, to the right of worker-2.
- `crossed`: three icons of 0.6 by 0.6 at (10.5, 5.4), (11.2, 5.4) and (10.5, 6.1), below the meter.
- `admin`: at (10, 0.5), 2 by 1, at the back right.
- `code`: starts at (8.5, 1.5) beside the back edge, and hops to `admin`.

Links: owner links (dotted) run from `deploy` straight to each Pod it has at that step. The ReplicaSet is left out on purpose.

## Steps

A Pod's state is its light: ready, not ready (shown with the pending light), terminating. "gone" means absent.

| step | worker-1 / cordon | web-1 | web-2 | web-3 | web-4 | web-5 | deploy | meter | admin | code | crossed |
|---|---|---|---|---|---|---|---|---|---|---|---|
| `two-kinds` | plate, no band | ready | ready | ready (on worker-2) | gone | gone | visible, owner links to 1-3 | hidden | visible | hidden | hidden |
| `drain` | band shown | ready, flashing | ready, flashing | ready | gone | gone | as before | hidden | visible | hidden | hidden |
| `budget` | band shown | ready | ready | ready | gone | gone | as before | shown, reads 1 | visible | hidden | hidden |
| `first` | band shown | gone | ready | ready | not ready (on worker-2) | gone | links to 2, 3, 4 | reads 0 | visible | hidden | hidden |
| `refused` | band shown | gone | ready, shaken | ready | not ready | gone | as before | reads 0 | visible | shown at admin | hidden |
| `proceeds` | band shown, plate empty | gone | gone | ready | ready | ready | links to 3, 4, 5 | reads 1 | visible | hidden | hidden |
| `limits` | band hidden, plate empty | gone | gone | ready | ready | ready | as before | reads 1 | visible | hidden | shown |
| `recap` | band hidden, plate empty | gone | gone | ready | ready | ready | as before | reads 1 | visible | hidden | shown |

## Motion

Each move is listed by the step ids. Beats run in order, 120 ms apart, except where a beat says it overlaps.

### `two-kinds` -> `drain`

1. `show` cordon: the band appears on worker-1's front edge. 560 ms.
2. `pulse` web-1 and `pulse` web-2: both Pods flash as about to leave. The two start together and overlap each other. 560 ms.

### `drain` -> `budget`

1. `show` meter: the gauge appears reading 1. 560 ms.

### `budget` -> `first`

1. `terminate` web-1: the first eviction is allowed. 560 ms.
2. `remove` web-1: it leaves worker-1. 560 ms.
3. `enter` web-4: the replacement drops onto worker-2, not ready. 940 ms.

The meter label changes to 0 when the step rests. No beat.

### `first` -> `refused`

1. `shake` web-2: the eviction is refused and the Pod stays. 480 ms.
2. `show` code: the 429 chip appears beside web-2's node, overlapping the shake from its start. 560 ms.
3. `hop` code: the chip bounces back to the administrator. 420 ms.

### `refused` -> `proceeds`

1. `hide` code: the chip clears. 420 ms.
2. `ready` web-4: its light turns green and the meter reads 1. Starts with the `hide` and overlaps it. 520 ms.
3. `terminate` web-2: the second eviction is allowed. 560 ms.
4. `remove` web-2: it leaves worker-1. 560 ms.
5. `enter` web-5: its replacement drops onto worker-2, not ready. 940 ms.
6. `ready` web-5: its light turns green and the meter reads 1 again. 520 ms.

### `proceeds` -> `limits`

1. `hide` cordon: the band leaves worker-1. 420 ms.
2. `show` crossed: the three crossed-out icons appear beside the meter, one after another. They overlap each other, and the first starts with the `hide`. 560 ms.

### `limits` -> `recap`

No beats. The scene holds as it is at `limits`.

## Counts and labels

Counts on the stage:

- `ready`: Ready Pods, floor 2, at most 3.
- `allowed`: Evictions allowed now, at most 1.

Scene labels: `worker1`, `worker2`, `deploy`, `meter` (takes `n`), `admin`, `cordoned`, `refused`.

At `two-kinds` and `drain` the `allowed` count reads 0 only because no budget exists yet; the meter is hidden. The count line starts to carry meaning at `budget`.

## Must not show

- Both Pods on worker-1 leaving at once after the budget exists.
- A replacement scheduled onto the cordoned node.
- The budget preventing a node failure.
- A ReplicaSet block.

## Reduced motion and small screens

Every step must still show which Pods are on which node, which are ready, and the meter value. With no animation, each step shows its resting state from the Steps table, with the lights and the meter reading telling the story. The 429 chip appears at `refused` and is gone at `proceeds`. With numbered markers in place of stickers, the markers are: 1 worker-1, 2 worker-2, 3 Deployment web, 4 the meter, 5 the administrator, 6 cordoned, 7 the 429 refusal.
