# Scene brief: 12.5 Pod Security Standards and Admission

## Actors

| id | What it is | Box kind | Icon | Sticker |
|---|---|---|---|---|
| `gate-p` | The Privileged gate: a thin wall with a doorway, one of three side by side | `gate` (NEW) | none | `privileged` ("Privileged") |
| `gate-b` | The Baseline gate. From step `labels` it stands on the left edge of the namespace plate, solid | `gate` (NEW) | none | `baseline` ("Baseline") |
| `gate-r` | The Restricted gate. From step `labels` it stands inside the plate behind `gate-b`, dotted (outline only, dashed like a ghost) | `gate` (NEW) | none | `restricted` ("Restricted") |
| `pod-root` | The Pod that asks for everything (privileged) | `pod-alt` | `pod` | `privileged` ("Privileged") |
| `pod-web` | The plain nginx Pod | `pod` | `pod` | `plainNginx` ("plain nginx") |
| `pod-tight` | The tightened Pod. Only in steps `levels` | `pod` | `pod` | `hardened` ("hardened") |
| `ns` | The namespace plate `shop`, from step `labels` | `namespace` (NEW) | `ns` | `shop` ("shop") |
| `tag-enforce`, `tag-warn`, `tag-audit` | Three tag stickers on the `ns` plate, one per label | sticker, no block | none | `enforce` ("enforce: baseline"), `warn` ("warn: restricted"), `audit` ("audit: restricted") |
| `api` | The API server, at the back left, from step `refused` | `control-plane` (NEW) | `api` (NEW) | none |
| `slip` | The slip that comes back to `pod-root` | `config` | none | `forbidden` ("Forbidden") |
| `note` | A small note attached to `pod-web` | `config` | none | `warning` ("Warning") |
| `deploy` | The Deployment `priv`, inside the plate | `controller` | `deploy` | `deployment` ("Deployment priv") |
| `rs` | Its ReplicaSet, inside the plate | `set` | `rs` | `replicaSet` ("ReplicaSet") |
| `pod-rs` | The Pod the ReplicaSet tries to create. It never gets in | `pod` | `pod` | none |
| `slip-rs` | A second slip at `pod-rs`, the same kind as `slip` | `config` | none | `failedCreate` ("Pod refused") |
| `link-deploy-rs`, `link-rs-pod` | Dotted links from `deploy` to `rs` and from `rs` to `pod-rs` | `owner` link | none | none |
| `sweep` | The dry run: a highlight that crosses the existing Pods, with a sticker | runtime `spot` effect, not a block | none | `dryRun` ("dry run") |
| `no-custom` | A sticker over the three gates | sticker, no block | none | `noCustom` ("no custom gates") |

NEW `gate` (asked for in 9.2): reuse that kind. `boundary` is only a line, and this scene needs a line with a doorway that can stop a Pod. This scene adds one state to it, dotted, for the gate that warns and does not stop: the same shape with an outline only, dashed like a ghost slot. It is a state of the kind, not a second kind.

NEW `namespace` (already asked for): none of the existing kinds is a plate that holds other objects. The icon `ns` exists.

NEW `control-plane` (already asked for): no existing kind reads as the component a request goes through.

NEW icon `api` (already asked for): the community icon for the API server. No existing icon stands for it.

## Layout

Grid tiles, x to the right, y towards the viewer. The scene spans 12 by 8 tiles, so it fits a phone. Positions are absolute. A Pod block is 1 by 1.

- Gates, each 0.5 by 5, standing across the lanes from y 1.5 to y 6.5: `gate-p` at x 2.75, `gate-b` at x 4.75, `gate-r` at x 8.2. Their stickers sit above them at y 0.6.
- Lanes run left to right. A Pod starts at x 0.5. Steps `levels`: `pod-root` y 2.0, `pod-web` y 3.6, `pod-tight` y 5.2.
- Resting places in `levels`: `pod-root` at x 3.5 (between `gate-p` and `gate-b`), `pod-web` at x 6.2 (between `gate-b` and `gate-r`), `pod-tight` at x 10.
- `ns`: at (5, 1), size 7 by 6, a flat plate, right. `gate-b` stands on its left edge, `gate-r` inside it. The three tags sit on the plate's front edge, side by side.
- `api`: at (0.3, 0.2), size 2 by 0.9, at the back left, clear of the gate stickers.
- From step `refused`: `pod-root` rests outside the plate at (3.5, 3.2), against `gate-b`. `slip` lies at (2.2, 4.4), below it.
- `pod-web` enters on the lane y 5.0 and rests inside the plate at (10, 5.0), `note` on it.
- `deploy` at (5.6, 3.0), size 1.6 by 1, inside the plate between the two gates. `rs` at (5.5, 1.6), size 2.4 by 0.9, above it. Links: `link-deploy-rs` runs from `deploy` up to `rs`; `link-rs-pod` runs left from `rs` through `gate-b` to `pod-rs`.
- `pod-rs`: on the lane y 1.6, resting at (3.5, 1.6) outside `gate-b`. `slip-rs` lies at (2.2, 2.9).
- `sweep` crosses the plate from left to right over the existing Pods at y 3 to 6; its sticker sits at the top of the plate.
- Step `limits`: `gate-p` is shown again at x 2.75; `no-custom` sits above the three gates.

## Steps

"hidden" means not drawn.

| step | `gate-p` | `gate-b` | `gate-r` | Pods `pod-root`, `pod-web`, `pod-tight` | `ns`, tags, `api` | `slip`, `note` | `deploy`, `rs`, `pod-rs`, `slip-rs`, links | `sweep`, `no-custom` | counts |
|---|---|---|---|---|---|---|---|---|---|
| `why` | solid | solid | solid | hidden | hidden | hidden | hidden | hidden | refused 0, warned 0 |
| `levels` | solid | solid | solid | `pod-root` stopped at `gate-b`; `pod-web` stopped at `gate-r`; `pod-tight` past all three | hidden | hidden | hidden | hidden | refused 0, warned 0 |
| `labels` | hidden | solid, on the plate edge | dotted | hidden | `ns` and its three tags drawn; `api` hidden | hidden | hidden | hidden | refused 0, warned 0 |
| `refused` | hidden | solid | dotted | `pod-root` outside `gate-b` | `ns`, tags and `api` drawn | `slip` beside `pod-root` | hidden | hidden | refused 1, warned 0 |
| `warned` | hidden | solid | dotted | `pod-root` outside, dimmed; `pod-web` inside the plate | drawn | `slip` stays; `note` on `pod-web` | hidden | hidden | refused 1, warned 1 |
| `workloads` | hidden | solid | dotted | `pod-root` dimmed; `pod-web` inside | drawn | `slip` and `note` stay | all drawn; `pod-rs` outside `gate-b`; `slip-rs` beside it | `sweep` highlights `pod-web` | refused 1, warned 1 |
| `limits` | solid | solid | dotted | as `workloads` | drawn | stay | stay | `sweep` gone; `no-custom` shown | refused 1, warned 1 |
| `recap` | solid | solid | dotted | as `workloads` | drawn | stay | stay | `no-custom` stays | refused 1, warned 1 |

## Motion

Beat times use the engine's values: enter 940, show 560, hide 420, move 820, pulse 560, ready 520, terminate 560, remove 560, stamp 400, shake 480, hop 420, dim 420, plus 120 between beats that run in order. The `sweep` is a runtime effect, not an engine action; allow about 1000 ms. No step comes near 8000 ms.

### Opening of `why`

Nothing plays: the three gates are in place.

### `why` -> `levels`

1. `enter` `pod-root`, `pod-web` and `pod-tight`: the three Pods drop in at the left of their lanes (940 ms), all together.
2. `move` `pod-root` to x 3.5, `pod-web` to x 6.2, `pod-tight` to x 10: each is sent through the gates it passes (820 ms), after beat 1 and a 120 ms gap. The three moves start together.
3. `shake` `pod-root`: the privileged Pod shakes at `gate-b` (480 ms), after beat 2 and a 120 ms gap.
4. `shake` `pod-web`: the plain nginx Pod shakes at `gate-r` (480 ms). Beats 3 and 4 overlap and start together.
5. `pulse` `pod-tight`: the hardened Pod pulses once, past the last gate (560 ms), after beat 3 and a 120 ms gap. Total about 3.2 s.

### `levels` -> `labels`

1. `hide` `pod-root`, `pod-web` and `pod-tight` (420 ms), all together.
2. `hide` `gate-p` (420 ms). Beats 1 and 2 overlap and start together.
3. `enter` `ns`: the `shop` plate drops in at the right, over where the Pods were (940 ms), after beat 1 and a 120 ms gap.
4. `show` `tag-enforce`, `tag-warn` and `tag-audit`: the three tags fade in on the plate (560 ms), after beat 3 and a 120 ms gap.
5. `pulse` `gate-b`: the Baseline gate, solid at the plate's edge, pulses (560 ms), after beat 4 and a 120 ms gap.
6. `hide` `gate-r`: the solid Restricted gate fades out (420 ms). Beats 5 and 6 overlap and start together.
7. `show` `gate-r`: it fades back in at the same place, now dotted (560 ms), after the longer of beats 5 and 6 and a 120 ms gap. Total about 3.7 s.

### `labels` -> `refused`

1. `show` `api`: the API server fades in at the back left (560 ms).
2. `enter` `pod-root`: the privileged Pod drops in at the left of lane y 3.2 (940 ms). Beats 1 and 2 overlap and start together.
3. `move` `pod-root`: it travels to the Baseline gate (820 ms), after beat 2 and a 120 ms gap.
4. `shake` `pod-root`: it shakes at the gate and does not pass (480 ms), after beat 3 and a 120 ms gap.
5. `show` `slip`: the Forbidden slip fades in at `api` (560 ms), after beat 4 and a 120 ms gap.
6. `move` `slip`: it travels from `api` to beside `pod-root` (820 ms), after beat 5 and a 120 ms gap. The refused count turns 1. Total about 4.1 s.

### `refused` -> `warned`

1. `dim` `pod-root`: the refused Pod dims where it stands (420 ms).
2. `enter` `pod-web`: the plain nginx Pod drops in at the left of lane y 5.0 (940 ms). Beats 1 and 2 overlap and start together.
3. `move` `pod-web`: it travels through `gate-b` and `gate-r` to its place in the plate without stopping (820 ms), after beat 2 and a 120 ms gap.
4. `pulse` `gate-r`: the dotted gate pulses as the Pod crosses it (560 ms), starting about 410 ms into beat 3.
5. `show` `note`: the Warning note appears on `pod-web` and stays on it (560 ms). Beats 4 and 5 overlap and start together. The warned count turns 1. Total about 2.0 s.

### `warned` -> `workloads`

1. `enter` `deploy`: the Deployment drops in between the gates (940 ms).
2. `enter` `rs`: its ReplicaSet drops in above it (940 ms), after beat 1 and a 120 ms gap.
3. `show` `link-deploy-rs`: the link from Deployment to ReplicaSet fades in (560 ms), after beat 2 and a 120 ms gap.
4. `enter` `pod-rs`: a Pod drops in at the left of lane y 1.6 (940 ms), after beat 3 and a 120 ms gap.
5. `show` `link-rs-pod`: the link from the ReplicaSet to that Pod fades in (560 ms), after beat 4 and a 120 ms gap.
6. `move` `pod-rs`: it travels to `gate-b` (820 ms), after beat 5 and a 120 ms gap.
7. `shake` `pod-rs`: it shakes and does not pass (480 ms), after beat 6 and a 120 ms gap.
8. `show` `slip-rs`: the slip appears beside it (560 ms), after beat 7 and a 120 ms gap.
9. `show` `sweep`: the dry run sticker and the highlight start (560 ms), after beat 8 and a 120 ms gap.
10. `pulse` `pod-web`: the sweep crosses the plate and the Pod pulses as it is reached (560 ms). Beats 9 and 10 overlap and start together. Total about 7.7 s.

### `workloads` -> `limits`

1. `hide` `sweep`: the highlight and its sticker fade out (420 ms).
2. `show` `gate-p`: the Privileged gate fades in again at x 2.75 (560 ms), after beat 1 and a 120 ms gap.
3. `show` `no-custom`: the sticker appears over the three gates (560 ms), after beat 2 and a 120 ms gap. Total about 1.8 s.

### `limits` -> `recap`

1. `pulse` `ns`: the namespace plate pulses once (560 ms). Total about 560 ms.

## Counts and labels

Counts on the stage (two):

- `refused`, "Pods refused by the namespace", short "refused", limit 1.
- `warned`, "Pods accepted with a warning", short "warned", limit 1.

The refused count stays at 1 in `workloads`: the Pod that `rs` fails to create is shown with its own slip and is not added to the count.

Scene label keys (texts in `en.yaml`): `privileged`, `baseline`, `restricted`, `shop`, `enforce`, `warn`, `audit`, `plainNginx`, `hardened`, `forbidden`, `warning`, `deployment`, `replicaSet`, `failedCreate`, `dryRun`, `noCustom`. The key `privileged` labels both the Privileged gate and the privileged Pod.

## Must not show

- The admission controller modifying a Pod.
- A Deployment refused under enforce.
- The warn gate stopping a Pod.
- A field name or any text of the real error message on a slip.

## Reduced motion and small screens

Each still state has to read from the namespace's three tags, which gate is solid and each Pod's verdict. Where a step has no namespace yet, the gates and the Pods carry it.

- `why`: three gates in a row, named Privileged, Baseline and Restricted; no Pods.
- `levels`: all three gates solid; the privileged Pod stopped at Baseline, plain nginx stopped at Restricted, the hardened Pod past all three; no namespace yet.
- `labels`: `shop` with its three tags; Baseline solid at its edge, Restricted dotted behind it; no Pods.
- `refused`: the privileged Pod outside the solid gate with a Forbidden slip; refused 1.
- `warned`: the plain nginx Pod inside with a Warning note; the privileged Pod dimmed outside; refused 1, warned 1.
- `workloads`: the Deployment and ReplicaSet inside; the ReplicaSet's Pod outside the solid gate with a slip; the sweep on the plain nginx Pod.
- `limits` and `recap`: as `workloads`, with the Privileged gate back and the sticker no custom gates in `limits`.

Where numbered markers replace stickers, the caption list repeats each one: the three gates, the three Pods, the namespace and its three tags, the two slips, the note, the Deployment and the ReplicaSet.
