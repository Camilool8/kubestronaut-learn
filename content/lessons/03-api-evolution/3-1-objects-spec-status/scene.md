# Scene brief: 3.1 Objects: spec and status

The stage is split in two halves that stay on screen for the whole lesson. On the left lies the sheet you wrote (spec).
On the right lies the sheet the cluster writes (status). The reader counts two numbers, desired and ready, and watches
the right sheet catch up with the left. The scene ends on the two sheets in agreement, with generation 2 on both sides.

## Actors

| id | what it is | box kind | icon | sticker (label key) |
|---|---|---|---|---|
| `spec-sheet` | the object as you wrote it, a flat sheet about 3 by 4 tiles | `config` | none | list sticker: title `specTitle`; from `added` on, lines `uid`, `resourceVersion`, `creationTimestamp`, `generation` (param `n`), each with a small `api` tag; `stored` on the stamp |
| `status-sheet` | the same size, on the right | `ghost` until `spec`, then `config` | none | list sticker: title `statusTitle`; lines `readyReplicas` (param `n`), `observedGeneration` (param `n`), `stale` while dimmed |
| `deploy` | a small controller block between the sheets | `controller` | `deploy` | Deployment controller (`deploy`) |
| `pod-1`, `pod-2`, `pod-3`, `pod-4`, `pod-5` | the Pods, in a row under the status sheet | `pod` | `pod` | none |

There is no `api-tag` actor: the `api` tag is a small mark on each added sticker line of `spec-sheet`. The `status:`
line dropped in `status-is-theirs` is a short-lived extra sticker line of `spec-sheet`, not an actor.

NEW kinds: none. NEW icons: none. Every kind and icon above is already in `docs/visual-vocabulary.md`.

## Layout

Units are grid tiles, x to the right, y towards the viewer. The scene spans about 10.5 by 6 tiles.

- `spec-sheet`: x 0, y 0, size 3 by 4, flat (height about 0.15).
- `deploy`: x 3.7, y 1.5, size 1.6 by 1.0, height about 0.5. Midway between the sheets, level with their middle.
- `status-sheet`: x 6.0, y 0, size 3 by 4, flat. A dashed ghost outline until `spec`.
- `pod-1` to `pod-5`: 0.8 by 0.8 each, y 4.8, x 6.0, 6.9, 7.8, 8.7, 9.6, in front of the status sheet, so each Pod reads as hanging from it.
- No links. The two sheets and the controller between them carry the meaning.

## Steps

"absent" means not on stage. "dim" is the dimmed look of 0.4 opacity.

| step | spec-sheet | status-sheet | deploy | pod-1..5 |
|---|---|---|---|---|
| `record` | on stage, lying flat on the left; sticker with `specTitle` only; lines 1 to 4 of the code highlighted | ghost outline, empty | on stage, at rest | absent |
| `four-fields` | as above; the four parts light up one after another | ghost outline, empty | at rest | absent |
| `spec` | `stored` stamp on; sticker still title only | `config` sheet, empty, sticker `statusTitle`; `readyReplicas` 0 | at rest | absent |
| `status` | `stored` stamp on | `readyReplicas` 3 | at rest | `pod-1..3` on stage, ready |
| `added` | the four added lines (`uid`, `resourceVersion`, `creationTimestamp`, `generation` 1), each with the `api` tag | full: `readyReplicas` 3, `observedGeneration` 1 | at rest | `pod-1..3` ready |
| `generation` | `generation` 2; code line 6 reads `replicas: 5` | dim; `observedGeneration` 1, `readyReplicas` 3, `stale` shown | at rest | `pod-1..3` ready, dim with the sheet |
| `caught-up` | `generation` 2 | not dim; `observedGeneration` 2, `readyReplicas` 5; `stale` gone | at rest | `pod-1..5` ready |
| `status-is-theirs` | the `status:` line drops on it and bounces off; at rest the line is gone; sheet unchanged | not dim; pulses | at rest | `pod-1..5` ready |
| `recap` | `generation` 2 | `observedGeneration` 2, `readyReplicas` 5 | at rest | `pod-1..5` ready |

## Motion

All durations use the engine values: enter 940, show 560, hide 420, move 820, pulse 560, ready 520, stamp 400, dim 420,
plus 120 between sequential beats. Every step stays under 8000 ms. Beats run in order unless noted. Times are start
times in ms from the start of the step.

### `record` -> `four-fields`

1. `pulse` `spec-sheet`: the `apiVersion` part lights (0 to 560 ms).
2. `pulse` `spec-sheet`: the `kind` part lights (680 ms).
3. `pulse` `spec-sheet`: the `metadata` part lights (1360 ms).
4. `pulse` `spec-sheet`: the `spec` part lights (2040 ms). Each beat follows the one before it after a 120 ms gap; none overlap.

Total about 2600 ms.

### `four-fields` -> `spec`

1. `stamp` `spec-sheet`: the `stored` stamp lands on the left sheet (400 ms).
2. `show` `status-sheet`: the ghost outline becomes an empty `config` sheet titled `statusTitle` (560 ms). It starts together with beat 1, so it overlaps it.

Total about 560 ms.

### `spec` -> `status`

1. `enter` `pod-1`: the first Pod drops under the right sheet (940 ms).
2. `ready` `pod-1`: its light turns green (520 ms), after beat 1 and a 120 ms gap. The `readyReplicas` line changes to 1 as this beat starts.
3. `enter` `pod-2`: the second Pod drops in (940 ms). It starts together with beat 2.
4. `ready` `pod-2`: its light turns green (520 ms), after beat 3 and a 120 ms gap. `readyReplicas` changes to 2.
5. `enter` `pod-3`: the third Pod drops in (940 ms). It starts together with beat 4.
6. `ready` `pod-3`: its light turns green (520 ms), after beat 5 and a 120 ms gap. `readyReplicas` changes to 3.

Total about 3700 ms.

### `status` -> `added`

1. `show` `spec-sheet`: the four lines `uid`, `resourceVersion`, `creationTimestamp` and `generation` slide into its metadata, each with the `api` tag (560 ms).
2. `pulse` `spec-sheet`: the sheet pulses while the lines arrive (560 ms). It starts together with beat 1, so it overlaps it.
3. `show` `status-sheet`: the `observedGeneration` line joins `readyReplicas`, and the sheet reads as full (560 ms). It starts together with beat 1.

Total about 560 ms.

### `added` -> `generation`

1. `pulse` `spec-sheet`: the sheet pulses as `generation` changes to 2 and code line 6 changes to `replicas: 5` (560 ms).
2. `dim` `status-sheet`: the right sheet and its three Pods fade to 0.4, and `stale` appears (420 ms), after beat 1 and a 120 ms gap.

Total about 1100 ms.

### `generation` -> `caught-up`

1. `enter` `pod-4`: the fourth Pod drops under the right sheet (940 ms).
2. `ready` `pod-4`: its light turns green (520 ms), after beat 1 and a 120 ms gap.
3. `enter` `pod-5`: the fifth Pod drops in (940 ms). It starts together with beat 2.
4. `ready` `pod-5`: its light turns green (520 ms), after beat 3 and a 120 ms gap. `readyReplicas` changes to 5 and `observedGeneration` to 2 as this beat starts.
5. `undim` `status-sheet`: the right sheet and the first three Pods return to full opacity and `stale` goes (420 ms). It starts together with beat 4, so it overlaps it.

Total about 2640 ms.

### `caught-up` -> `status-is-theirs`

1. `show` `spec-sheet`: a `status:` line appears above the left sheet (560 ms).
2. `shake` `spec-sheet`: the line is dropped on the sheet and bounces off (480 ms), after beat 1 and a 120 ms gap. The sheet stays unchanged.
3. `hide` `spec-sheet`: the stray `status:` line fades out (420 ms), after beat 2 and a 120 ms gap.
4. `pulse` `status-sheet`: the right sheet pulses once (560 ms). It starts together with beat 3.

Total about 1760 ms.

### `status-is-theirs` -> `recap`

1. `pulse` `spec-sheet`: the left sheet pulses once (560 ms). Nothing else changes.
2. `pulse` `status-sheet`: the right sheet pulses once (560 ms). It starts together with beat 1, so the two sheets pulse as a pair.

Total about 560 ms.

## Counts and labels

Counts on the stage (three, in this order):

- `desired`, "Replicas you asked for", short "desired", limit 5.
- `ready`, "Replicas ready", short "ready", limit 5.
- `gen`, "Generation", short "generation", no limit.

Scene label keys (texts in `en.yaml`): `specTitle`, `statusTitle`, `stored`, `deploy`, `uid`, `resourceVersion`,
`creationTimestamp`, `generation` (param `n`), `observedGeneration` (param `n`), `readyReplicas` (param `n`), `stale`.
The key `deploy` is not in the blueprint's list; it is added because the controller block needs a sticker.

## Must not show

- The user editing the status sheet successfully: the dropped `status:` line always bounces off.
- ReplicaSets: lesson 4.4 adds them. The Pods hang from the status sheet, not from a ReplicaSet.
- etcd or the API server as blocks: lesson 2.4 covered them. The `api` tag is a mark on a line, not a block.
- Real-looking UIDs presented as real: the `uid`, `resourceVersion` and `creationTimestamp` labels read "(made-up value)" or "(made-up date)".
- A link from the controller to a Pod or to a sheet.

## Reduced motion and small screens

Each still picture has to show both sheets, the numbers each carries, and whether the status sheet is dimmed. The counts
line carries desired, ready and generation.

- `record`: left sheet `web` with spec; right half an empty outline. Desired 0, ready 0, generation 0.
- `four-fields`: the same picture; the step text names the four parts.
- `spec`: left sheet stamped `stored`; right sheet empty, titled `status`. Desired 3, ready 0, generation 1.
- `status`: right sheet `readyReplicas` 3, three ready Pods. Desired 3, ready 3, generation 1.
- `added`: left sheet with the four `api`-tagged lines; right sheet full. Desired 3, ready 3, generation 1.
- `generation`: left sheet `generation` 2; right sheet dimmed, marked `stale`, `observedGeneration` 1, `readyReplicas` 3. Desired 5, ready 3, generation 2.
- `caught-up`: right sheet not dimmed, `observedGeneration` 2, `readyReplicas` 5, five Pods. Desired 5, ready 5, generation 2.
- `status-is-theirs`: the same picture as `caught-up`; under reduced motion the dropped `status:` line is not drawn, and the step text carries the point.
- `recap`: the same as `caught-up`.

Where numbered markers replace stickers, the caption list repeats each sticker: the spec sheet and its added lines, the
status sheet and its lines, the `stale` mark, and the Deployment controller.
