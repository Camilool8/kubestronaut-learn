# Scene brief: 14.4 Upgrading a cluster

## Actors

The three-node cluster of lesson 14.2, with a version badge on every component. A badge is the actor's sticker; its text changes from `v1.36` (`v136`) to `v1.37` (`v137`).

| id | What it is | Box kind | Icon | Sticker |
|---|---|---|---|---|
| `cp-1` | The control plane node | `node` | `node` | `cp1` ("cp-1") |
| `worker-1` | A worker node | `node` | `node` | `worker1` ("worker-1") |
| `worker-2` | A worker node | `node` | `node` | `worker2` ("worker-2") |
| `apiserver` | The API server, on `cp-1` | `control-plane` (NEW) | `api` (NEW) | `apiServer` ("API server") + badge `v136` / `v137` |
| `cm` | The controller manager, on `cp-1` | `controller` | none | `controllerManager` ("controller manager") + badge |
| `sched` | The scheduler, on `cp-1` | `controller` | none | `scheduler` ("scheduler") + badge |
| `kubelet-cp` | The kubelet of `cp-1`, small | `controller` | none | `kubelet` ("kubelet") + badge |
| `kubelet-w1` | The kubelet of `worker-1`, small | `controller` | none | `kubelet` + badge |
| `kubelet-w2` | The kubelet of `worker-2`, small | `controller` | none | `kubelet` + badge |
| `kubeadm` | The installer, a chip beside `cp-1` | `config` | none | `kubeadm` ("kubeadm") + badge |
| `kubectl` | The admin's client, beside `cp-1` | `app` (NEW) | none | `kubectl` ("kubectl") + badge |
| `strip` | The skew rule, a strip under the stage | `mini-table` (NEW) | none | `skewRule` ("API server newest; kubelet may lag") |
| `plan` | The plan sheet: current and target versions | `config` | none | `plan` ("plan") |
| `pods` | Four Pods, `pod-1` to `pod-4`, on the workers | `pod` | `pod` | none |
| `cordon` | A ring drawn round a node while it is drained | `boundary` (NEW) | none | `cordoned` ("cordoned"), then `drained` ("drained") |
| `cert` | A certificate chip | `config` | none | `certificates` ("certificates") |
| `cniblock` | The network plugin block, with its own badge | `network` | none | `networkPlugin` ("network plugin") + badge `ownVersion` ("its own version") |

NEW kind `control-plane`: asked for earlier (the API server in the middle, as in `docs/visual-vocabulary.md`). No existing kind is a component of the control plane.

NEW icon `api`: asked for earlier, for the API server.

NEW kind `app`: asked for earlier. A client program that is not a Kubernetes object; no existing kind fits.

NEW kind `mini-table`: asked for earlier. One row of cells, here the rule strip. No existing kind holds a line of text cells.

NEW kind `boundary`: asked for earlier. A ring or outline drawn round a node, not a block: `ghost` is an empty slot and every other kind is a solid object.

No other new kind or icon is needed.

## Layout

Grid tiles, x to the right, y towards the viewer. The scene spans 12 by 8 tiles.

- `cp-1`: plate at (3.5, 0), size 5 by 3. It holds `apiserver` at (3.9, 0.4), `cm` at (5.4, 0.4) and `sched` at (6.9, 0.4), each 1.2 by 1.2, and `kubelet-cp` at (3.9, 2.0), size 1.4 by 0.8.
- `worker-1`: plate at (0, 3.6), size 5.5 by 3. It holds `kubelet-w1` at (0.4, 5.5), size 1.4 by 0.8, and four Pod slots in a row at y 4.1: x 0.5, 1.7, 2.9 and 4.1, each 1 by 1.
- `worker-2`: plate at (6.5, 3.6), size 5.5 by 3. It holds `kubelet-w2` at (6.9, 5.5), size 1.4 by 0.8, and four Pod slots in a row at y 4.1: x 7.0, 8.2, 9.4 and 10.6, each 1 by 1.
- `pod-1` and `pod-2` start in the first two slots of `worker-1`; `pod-3` and `pod-4` in the first two slots of `worker-2`.
- `kubeadm`: chip at (9.0, 0.2), size 1.8 by 1. `kubectl`: at (9.0, 1.4), size 1.8 by 1. Both beside `cp-1`, right side.
- `plan`: sheet at (9.0, 2.5), size 2.4 by 1. Hidden until step `plan`. It sits just above `worker-2`.
- `cert`: chip at (0.2, 0.2), size 2.2 by 1. `cniblock`: at (0.2, 1.5), size 2.4 by 1.4. Both hidden until step `around`, at the back left, beside `cp-1`.
- `cordon`: a ring that fits one node plate, size the plate plus 0.3 on each side. It is shown at `cp-1`, `worker-1` or `worker-2`, one at a time.
- `strip`: at (0, 7.0), size 12 by 1, along the front, under both workers.
- No links. Stickers: node names above the plates; badges above each component; the `cordoned` or `drained` sticker on the ring.

## Steps

"visible" means drawn at rest. The old count is the number of components of `apiserver`, `cm`, `sched`, the three kubelets and `kubectl` that read `v136`. `kubeadm` is not counted.

| step | `apiserver`, `cm`, `sched` | `kubelet-cp` | `kubelet-w1`, `kubelet-w2` | `kubeadm` | `kubectl` | `strip` | `plan` | `cordon` | `pods` | `cert`, `cniblock` | counts |
|---|---|---|---|---|---|---|---|---|---|---|---|
| `rules` | visible, `v136` | visible, `v136` | visible, `v136` | visible, `v136` | visible, `v136` | visible, green | hidden | hidden | 2 on `worker-1`, 2 on `worker-2` | hidden | old 7, skipped 0 |
| `plan` | `v136` | `v136` | `v136` | `v137` | `v136` | green | visible: current 1.36, target 1.37 | hidden | as before | hidden | old 7, skipped 0 |
| `apply` | `v137` | `v136` | `v136` | `v137` | `v136` | green | visible | hidden | as before | hidden | old 4, skipped 0 |
| `kubelet` | `v137` | `v137` | `v136` | `v137` | `v136` | green | hidden | hidden (lifted at the end of the step) | as before | hidden | old 3, skipped 0 |
| `workers` | `v137` | `v137` | `v137` | `v137` | `v137` | green | hidden | hidden | all 4 on `worker-1` | hidden | old 0, skipped 0 |
| `around` | `v137` | `v137` | `v137` | `v137` | `v137` | green | hidden | hidden | all 4 on `worker-1` | `cert` visible; `cniblock` visible with its own badge | old 0, skipped 0 |
| `recap` | `v137` | `v137` | `v137` | `v137` | `v137` | green | hidden | hidden | all 4 on `worker-1` | `cert` and `cniblock` visible | old 0, skipped 0 |

The `kubectl` badge turns `v137` at the end of the `workers` move, after the last kubelet. The blueprint's counts (3 at `kubelet`, 0 at `workers`) need it to stay `v136` until then. The code installs kubectl with the kubelet on `cp-1` (line 6), and on a worker with kubeadm before the drain (line 10), so this is a simplification of the picture.

The `cordon` row shows the state at rest. During a move the ring is shown and lifted, as the Motion section lists.

## Motion

Beat times use the engine's values: enter 940, show 560, hide 420, move 820, pulse 560, ready 520, terminate 560, remove 560, stamp 400, shake 480, hop 420, dim 420, plus 120 between beats that run in order. A badge "flip" is a `pulse` of the actor whose sticker text changes from `v1.36` to `v1.37` while it plays. No step comes near 8000 ms.

Step `rules` is the first step: every actor is shown at rest with no beats.

### `rules` -> `plan`

1. `pulse` `kubeadm`: its badge flips to `v1.37` (560 ms). It is the only badge that changes.
2. `show` `plan`: the plan sheet appears with the current and target versions (560 ms), after beat 1 and a 120 ms gap. Total about 1240 ms.

### `plan` -> `apply`

1. `pulse` `apiserver`: its badge flips to `v1.37` (560 ms).
2. `pulse` `cm`: its badge flips (560 ms), after beat 1 and a 120 ms gap.
3. `pulse` `sched`: its badge flips (560 ms), after beat 2 and a 120 ms gap. The kubelet badges do not move. The `plan` sheet stays. Total about 1960 ms.

### `apply` -> `kubelet`

1. `hide` `plan`: the plan sheet fades out (420 ms). It overlaps beat 2 and starts with it.
2. `show` `cordon`: the ring appears round `cp-1` with the `cordoned` sticker (560 ms).
3. `pulse` `kubelet-cp`: its badge flips to `v1.37` (560 ms), after beat 2 and a 120 ms gap. `cp-1` holds no Pods, so the `cordoned` sticker becomes `drained` at once.
4. `hide` `cordon`: the ring lifts (420 ms), after beat 3 and a 120 ms gap. Total about 1840 ms.

### `kubelet` -> `workers`

1. `show` `cordon`: the ring appears round `worker-1` with the `cordoned` sticker (560 ms). The ring is placed on `worker-1` while it is hidden.
2. `move` `pod-1` and `pod-2`: both Pods rise in an arc from `worker-1` to the free slots of `worker-2` (820 ms), after beat 1 and a 120 ms gap. The two moves overlap. The sticker becomes `drained` when they land.
3. `pulse` `kubelet-w1`: its badge flips to `v1.37` (560 ms), after beat 2 and a 120 ms gap.
4. `hide` `cordon`: the ring lifts (420 ms), after beat 3 and a 120 ms gap.
5. `show` `cordon`: the ring appears round `worker-2` with `cordoned` (560 ms), after beat 4 and a 120 ms gap. Placed on `worker-2` while hidden.
6. `move` `pod-1`, `pod-2`, `pod-3` and `pod-4`: all four Pods go in an arc from `worker-2` to the slots of `worker-1` (820 ms), after beat 5 and a 120 ms gap. The four moves overlap. The sticker becomes `drained` when they land.
7. `pulse` `kubelet-w2`: its badge flips (560 ms), after beat 6 and a 120 ms gap.
8. `hide` `cordon`: the ring lifts (420 ms), after beat 7 and a 120 ms gap.
9. `pulse` `kubectl`: its badge flips (560 ms), after beat 8 and a 120 ms gap. The old count is now 0. Total about 6200 ms.

### `workers` -> `around`

1. `show` `cert`: the certificate chip appears (560 ms).
2. `pulse` `cert`: the chip refreshes (560 ms), after beat 1 and a 120 ms gap.
3. `show` `cniblock`: the network plugin block appears with its own badge and the `ownVersion` sticker (560 ms), after beat 2 and a 120 ms gap. Total about 1920 ms.

### `around` -> `recap`

The blueprint gives no motion for this move; this brief adds one beat so the move is not empty.

1. `pulse` `strip`: the rule strip pulses once, still green, to close the story (560 ms). Total 560 ms.

## Counts and labels

Counts, two of the three allowed:

- `old`, "on old version": limit 7. Components still on 1.36. It falls 7, 7, 4, 3, 0, 0, 0.
- `skipped`, "skipped": limit 0. Minor versions skipped. It stays 0 for the whole lesson.

Scene labels: `cp1`, `worker1`, `worker2`, `apiServer`, `controllerManager`, `scheduler`, `kubelet`, `kubeadm`, `kubectl`, `v136`, `v137`, `skewRule`, `plan`, `cordoned`, `drained`, `certificates`, `networkPlugin`, `ownVersion`.

## Must not show

- A kubelet badge newer than the API server's.
- Two nodes drained at once.
- A badge jumping two minors.

## Reduced motion and small screens

Each step still shows every badge and which node, if any, is ringed.

- `rules`: every badge reads `v136`; no node ringed; the strip is visible.
- `plan`: only `kubeadm` reads `v137`; the plan sheet is visible; no node ringed.
- `apply`: the API server, controller manager and scheduler read `v137`; the kubelets and `kubectl` read `v136`; no node ringed.
- `kubelet`: `cp-1` is shown as it was ringed (its kubelet reads `v137`); the worker kubelets and `kubectl` read `v136`; no node ringed at rest.
- `workers`: every badge reads `v137`; no node ringed; all four Pods on `worker-1`.
- `around`: every badge reads `v137`; the certificate chip and the network plugin block with its own badge are visible.
- `recap`: every badge reads `v137`; no node ringed.

Under numbered markers, the caption list repeats the stickers in the order of the table above.
