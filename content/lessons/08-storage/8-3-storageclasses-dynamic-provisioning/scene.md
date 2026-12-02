# Scene brief: 8.3 StorageClasses and dynamic provisioning

## Actors

| id | What it is | Box kind | Icon | Sticker |
|---|---|---|---|---|
| `shelf` | The shelf from lesson 8.2, empty: nobody has prepared a disk. Drawn as in lesson 8.2 | as in lesson 8.2 | as in lesson 8.2 | none |
| `ask-1`, `ask-2`, `ask-3` | Three waiting tickets of different sizes, each with a question mark. Only at step `by-hand` | `config` | `pvc` | none |
| `machine` | The machine that makes volumes, beside the shelf | `controller` | none | `provisioner` ("provisioner") |
| `card-keep` | The recipe card on the machine | `config` | `sc` | `classKeep` ("StorageClass keep") |
| `card-default` | A second card beside it, dimmed | `config` (dimmed) | `sc` | `classDefault` ("the cluster's default") |
| `ns` | A plot that holds the claim | `namespace` (NEW) | none | `namespace` ("namespace") |
| `ticket` | The claim `data`, in `ns` | `config` | `pvc` | `pvc` ("PVC data"); phase tag `pending`, then `bound` |
| `node-1` | The node the Pod lands on, in front of the shelf | `node` | `node` | `node` ("node-1") |
| `pod` | Pod `app`, on `node-1`, with a mount link to `ticket` | `pod` | `pod` | `pod` ("Pod app") |
| `disk` | The volume made on demand, on the shelf | `storage` | `pv` | `pvName` ("pvc-3f8a21", made up); phase tag `released` at the end |
| `cord` | Link from `ticket` to `disk` | link style `mount` | none | `bound` ("Bound") on the ticket's tag |
| `small-keep`, `small-none`, `small-empty` | Three small tickets: one naming `keep`, one naming nothing, one with empty quotes. Only at step `default` | `config` | `pvc` | none; `small-none` has `noClass` ("no class named"), `small-empty` has `emptyClass` (`storageClassName: ""`) |
| `arrow-none`, `arrow-empty` | Arrows from `small-none` to `card-default` and from `small-empty` to the bare shelf | link style `selector` | none | none |
| `ghost-disk` | A ghost sketch beside `disk`: a disk from a class with no reclaim policy, vanishing with its claim | `ghost` | `pv` | `deletedWithClaim` ("deleted with its claim") |
| `edge` | A frame around the whole scene | `boundary` (NEW) | none | `cluster` ("cluster") |

New elements, each marked NEW above:

- NEW `namespace`: already asked for in earlier lessons. A plot that groups objects; no box kind does that.
- NEW `boundary`: already asked for in earlier lessons. Nothing in the vocabulary draws the cluster's edge.
- No new icon: `pvc`, `pv`, `sc`, `node` and `pod` exist. The recipe card uses `sc`.

## Layout

Grid tiles, x to the right, y towards the viewer. The scene spans about 12 by 8 tiles. Positions are a starting point.

- `edge`: from (0, 0) to (12, 8).
- `shelf` at (6.5, 0.5), size 5 by 2.2. `disk` sits on it at (7.3, 0.9), size 1.6 by 1.0. `ghost-disk` at (9.4, 0.9), same size.
- `machine` at (0.6, 0.5), size 2.4 by 1.6, so it stands beside the shelf. `card-keep` at (0.8, 0.7), size 1.4 by 1.0, on its top. `card-default` at (3.2, 0.7), size 1.4 by 1.0, dimmed, beside it.
- `ns` at (0.5, 3.4), size 4.2 by 2.2. `ticket` at (1.0, 3.9), size 1.8 by 1.1, inside it.
- `ask-1`, `ask-2`, `ask-3` at (0.8, 3.7), (2.4, 3.9), (4.0, 3.6), sizes 1.0 by 0.8, 1.2 by 0.9 and 0.8 by 0.6.
- `node-1` at (7.0, 4.2), size 4.2 by 2.4. `pod` at (8.4, 4.8), size 1.2 by 1.2, on it. The mount link from `pod` runs to `ticket` along y 4.5.
- `cord` runs from `ticket` to `disk`, along the gap between `ns` and the shelf.
- `small-keep` at (0.8, 6.3), `small-none` at (3.4, 6.3), `small-empty` at (6.0, 6.3), each 1.4 by 0.9. `arrow-none` runs from `small-none` up to `card-default`. `arrow-empty` runs from `small-empty` up to the front of `shelf`.

## Steps

"Hidden" means not drawn. "Always" means drawn at every step, in its resting state.

| step | `shelf` | `ask-*` | `machine`, cards | `ns`, `ticket` | `node-1`, `pod` | `disk`, `cord` | small tickets, arrows | `ghost-disk` | counts |
|---|---|---|---|---|---|---|---|---|---|
| `by-hand` | always: empty | three, with question marks | hidden | hidden | hidden | hidden | hidden | hidden | created 0, by hand 0 |
| `class` | empty | hidden | `machine` with `card-keep`; `card-default` dimmed beside it | hidden | hidden | hidden | hidden | hidden | 0, 0 |
| `waiting` | empty | hidden | as before; machine idle | `ns` drawn; `ticket` in it, tag `pending`, drawn as a normal waiting state | hidden | hidden | hidden | hidden | 0, 0 |
| `provisioned` | one disk on it | hidden | as before | `ticket` tag `bound` | `node-1` with `pod`; mount link to `ticket` | `disk` with `pvName`; `cord` to `ticket` | hidden | hidden | 1, 0 |
| `default` | disk as before | hidden | as before | as before | as before | as before | three small tickets; `arrow-none` to `card-default` (undimmed for this step), `arrow-empty` to the shelf | hidden | 1, 0 |
| `reclaim` | disk as before | hidden | as before | `ticket` removed | `pod` removed; `node-1` stays | `disk` stays, tag `released`; `cord` gone | hidden | drawn, vanishing, with `deletedWithClaim` | 1, 0 |
| `recap` | disk as before | hidden | as before | hidden | `node-1` stays | `disk` tagged `released` | hidden | hidden | 1, 0 |

## Motion

Beat times use the engine's values: enter 940, show 560, hide 420, move 820, pulse 560, ready 520, terminate 560, remove 560, stamp 400, shake 480, hop 420, dim 420, plus 120 between beats that run in order. No step comes near 8000 ms. Beats that overlap are named; the rest run in order.

### `by-hand` -> `class`

1. `hide` `ask-1`, `ask-2`, `ask-3`: the three question tickets leave (420 ms, together). The blueprint does not say what happens to them; this beat clears the stage.
2. `enter` `machine`: the machine drops in with `card-keep` on it (940 ms), after beat 1 and a 120 ms gap.
3. `show` `card-default`: the dimmed second card appears beside it (560 ms), after beat 2 and a 120 ms gap. Total about 2160 ms.

### `class` -> `waiting`

1. `enter` `ns`: the namespace plot drops in (940 ms).
2. `enter` `ticket`: the claim drops into the plot (940 ms). It starts 300 ms after beat 1 starts, so the two overlap.
3. `stamp` `ticket`: the `pending` tag stamps onto the ticket (400 ms), after beat 2 ends and a 120 ms gap. Total about 2000 ms.

### `waiting` -> `provisioned`

1. `enter` `pod`: the Pod drops onto `node-1` (940 ms); `node-1` shows with it. `show` the mount link to `ticket` starts together with it (560 ms).
2. `pulse` `machine`: the machine pulses once (560 ms), after beat 1 and a 120 ms gap.
3. `enter` `disk`: the disk drops onto the shelf with its generated name (940 ms), after beat 2 and a 120 ms gap.
4. `show` `cord`: the cord runs from the ticket to the disk (560 ms), after beat 3 and a 120 ms gap. `stamp` `ticket` starts with it: the tag changes to `bound` (400 ms). Total about 3500 ms.

### `provisioned` -> `default`

1. `show` `small-keep`, `small-none`, `small-empty`: the three small tickets appear (560 ms, together).
2. `undim` `card-default`: the default card lights up (420 ms), after beat 1 and a 120 ms gap.
3. `show` `arrow-none`, `show` `arrow-empty`: both arrows appear (560 ms, together), after beat 2 and a 120 ms gap. Total about 1780 ms.

### `default` -> `reclaim`

1. `hide` `small-keep`, `small-none`, `small-empty`, `arrow-none`, `arrow-empty`: the small tickets and arrows leave (420 ms, together). `dim` `card-default` runs with them (420 ms).
2. `remove` `pod`: the Pod lifts away (560 ms), after beat 1 and a 120 ms gap.
3. `terminate` `ticket`: the ticket fades (560 ms), after beat 2 and a 120 ms gap. `hide` `cord` runs with it (420 ms).
4. `remove` `ticket`: the ticket lifts away (560 ms), after beat 3 and a 120 ms gap.
5. `stamp` `disk`: the tag changes to `released` (400 ms), after beat 4 and a 120 ms gap.
6. `show` `ghost-disk`: the sketch of that disk appears beside it (560 ms), after beat 5 and a 120 ms gap; then `hide` `ghost-disk` (420 ms), after a 120 ms gap, so it vanishes. Total about 3880 ms.

### `reclaim` -> `recap`

1. `remove` `ns`: the empty namespace plot lifts away (560 ms).
2. `pulse` `disk`: the disk pulses once (560 ms), after beat 1 and a 120 ms gap. Total about 1240 ms.

## Counts and labels

Counts on the stage: `made` ("Volumes created on demand", short "created"), limit 1; it reads 0 until step `provisioned` and 1 from then on. `byHand` ("Volumes written by hand", short "by hand"), limit 0; it reads 0 at every step. Stage title: "Class keep".

Scene labels: `cluster` "cluster", `provisioner` "provisioner", `classKeep` "StorageClass keep", `classDefault` "the cluster's default", `namespace` "namespace", `pvc` "PVC data", `pending` "Pending", `bound` "Bound", `released` "Released", `node` "node-1", `pod` "Pod app", `pvName` "pvc-3f8a21" (made up), `noClass` "no class named", `emptyClass` `storageClassName: ""`, `deletedWithClaim` "deleted with its claim".

## Must not show

- An administrator writing the PersistentVolume.
- The volume appearing before the Pod under `WaitForFirstConsumer`.
- A cloud vendor's name.
- The claim Pending drawn as an error: no red, no shake, no warning mark.

## Reduced motion and small screens

- With reduced motion each step shows its final state at once. Each still shows whether the disk exists and the ticket's phase: `by-hand` an empty shelf and three waiting tickets; `class` the machine with its cards and no ticket; `waiting` the ticket tagged Pending and no disk; `provisioned` the disk on the shelf tied to the ticket, tagged Bound; `default` the same plus the three small tickets and their arrows; `reclaim` no ticket, the disk tagged Released and the ghost disk gone; `recap` the Released disk. The stage count reads 1 from `provisioned` and by hand stays 0.
- With numbered markers in place of stickers, markers go on `machine`, both cards, `ticket`, `pod`, `disk`, the three small tickets and `ghost-disk`. The caption list says at each step whether the disk exists and the ticket's phase, so nothing depends on sticker text.
