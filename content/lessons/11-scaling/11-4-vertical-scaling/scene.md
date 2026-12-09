# Scene brief: 11.4 Vertical scaling

## Actors

| id | What it is | Box kind | Icon | Sticker |
|---|---|---|---|---|
| `pod-api` | One Pod of Deployment `api`, standing at the front of the scene. It is the Pod the gauge measures | `pod` | `pod` | none |
| `gauge` | A horizontal bar for that Pod's CPU on a scale of 0 to 1000m, above the Pod. It carries four marks: the solid request mark (500m), the limit mark (to the right of the request mark, no number), a needle for real use (100m) with a faint trail behind it, and, from step `recommender`, a dashed ghost mark near 120m. The band between the request mark and the needle is the unused request | `gauge` (NEW, from 9.1, with a ghost mark and a needle trail) | none | `request` ("request") on the solid mark; `limit` ("limit") on the limit mark; `inUse` ("in use") on the needle; `recommended` ("recommended") on the ghost mark; `unused` ("unused") on the band |
| `rec` | The Recommender, in the control-plane row | `controller` | none | `recommender` ("Recommender") |
| `upd` | The Updater, in the control-plane row; step `apply` only | `controller` | none | `updater` ("Updater") |
| `hook` | The admission webhook, a small block at the API server; step `apply` only | `controller` | none | `webhook` ("admission webhook") |
| `api` | The API server, a block at the top left. It is the backdrop for `hook` and `vpa` and is drawn at every step | `control-plane` (NEW) | `api` (NEW) | `api` ("API server") |
| `card` | The recommendation card: four rows, `lowerBound`, `target`, `upperBound`, `uncappedTarget`, each with a made-up number (for the made-up example: lowerBound 90m, target 120m, upperBound 200m; uncappedTarget 120m, a made-up number too) | `mini-table` (NEW) | none | row labels `lowerBound` ("lowerBound"), `target` ("target"), `upperBound` ("upperBound"), `uncappedTarget` ("uncappedTarget") |
| `vpa` | The VPA object, beside the API server | `config` | none | `vpa` ("VPA api"); a mode sticker that reads `modeOff` ("mode Off") at steps `read`, `recreate` ("Recreate") at step `apply`, `inPlace` ("InPlaceOrRecreate") at step `in-place` |
| `hpa` | The HPA; step `with-hpa` only | `controller` | none | `hpa` ("HPA") |
| `pod-new` | The replacement Pod at step `apply`, in the place of `pod-api`. It has the same look | `pod` | `pod` | none |
| `gauge-b` | A second gauge, a copy of `gauge` with its request mark at the ghost mark, for the split at step `with-hpa` (not in the blueprint's actor list; the split onto two gauges needs a second one) | `gauge` (NEW, as above) | none | `request` ("request"), `inUse` ("in use") |
| `pull-vpa`, `pull-hpa` | Two lines, one from `vpa` and one from `hpa` to the request mark on `gauge`, for "both pull on the same mark" (not in the blueprint's actor list) | link, style `selector` | none | none |
| `cross` | A strike across both pull lines; step `with-hpa` (not in the blueprint's actor list) | none (strike, as the Pod strike of `docs/visual-vocabulary.md`) | none | none |

NEW kind `gauge` (from 9.1): a horizontal bar with a request mark, a limit mark and a needle for real use. Nothing
existing shows a value against a scale. This lesson adds two things to it: a ghost mark (a dashed mark for a value that
does not exist yet) and a faint trail behind the needle. The `ghost` kind is a whole empty box, so it does not fit a
single mark on a bar.

NEW kind `control-plane` (already asked for in earlier lessons): the API server is not a `node` and not a
`controller`.

NEW icon `api` (already asked for): no icon in `ICON_IDS` stands for the API server.

NEW element `mini-table` (already asked for): the card is a small table of four labelled rows. No kind draws one.

No existing link style means "pulls on". `pull-vpa` and `pull-hpa` use `selector` (a line from the thing that chooses to
what it chose), the closest fit, as in 10.1. No new style is asked for.

The pods stay `pod`, not `pod-alt`: there is only one Pod template, so no need to tell two apart.

## Layout

Grid tiles, x to the right, y towards the viewer. The scene spans about 12 by 7 tiles, so it fits a phone.

- `api`: at (0, 0), size 3 by 1.4.
- `vpa`: at (3.4, 0), size 2.4 by 1, to the right of `api`. Its mode sticker sits on it.
- `rec`: at (6.2, 0), size 2.4 by 1, to the right of `vpa`. Steps `recommender` onward.
- `upd`: at (8.8, 0), size 2.4 by 1, to the right of `rec`. Step `apply` only.
- `hook`: at (0.4, 1.6), size 2.6 by 0.9, just below `api`. Step `apply` only.
- `hpa`: at (9.2, 1.4), size 2 by 0.9, below `upd`. Step `with-hpa` only.
- `gauge-b`: at (3.4, 2), size 5.8 by 0.7, below `rec`, above `gauge`. Step `with-hpa` only; scale 0 to 1000m as `gauge`.
- `gauge`: at (2.2, 3.2), size 7 by 0.9; 1 tile is about 143m. On it, measured from its left end: needle at 0.7
  (100m), ghost mark at 0.84 (120m), request mark at 3.5 (500m), limit mark at 5.6 (800m, unlabelled with a number).
  After the request mark moves to the ghost mark, it is at 0.84.
- `pod-api`, `pod-new`: size 1.4 by 1.2, at (4.8, 4.8), below the gauge, in the same place (never both at once, except
  while `pod-api` fades out).
- `card`: at (8.2, 4.4), size 3.2 by 2.2, to the right of the Pod, below the gauge.
- `pull-vpa`: from `vpa` down to the request mark on `gauge`; `pull-hpa`: from `hpa` down to the same mark. Both short
  dashed lines; they cross the gap above the gauge. `cross`: a strike over both, at (7.4, 2.4).
- Links: only `pull-vpa` and `pull-hpa`.

## Steps

State of each actor at each step. "hidden" means not drawn.

| step | `api`, `vpa` | `rec` | `gauge` | `pod-api` | `card` | `upd`, `hook` | `pod-new` | `hpa`, `gauge-b`, pulls, `cross` | counts |
|---|---|---|---|---|---|---|---|---|---|
| `guess` | `api` drawn; `vpa` hidden | hidden | request mark 500m, limit mark, needle 100m, unused band; no ghost mark | standing, ready | hidden | hidden | hidden | hidden | unused request 400, replaced 0 |
| `recommender` | `api` drawn; `vpa` drawn, no mode sticker | drawn, reading the needle's trail | as `guess`, plus the ghost mark near 120m | as `guess` | hidden | hidden | hidden | hidden | unused request 400, replaced 0 |
| `read` | drawn, `vpa` sticker "mode Off" | drawn | as `recommender` | as `guess` | drawn, four rows | hidden | hidden | hidden | unused request 400, replaced 0 |
| `apply` | drawn, `vpa` sticker "Recreate" | drawn | request mark at the ghost mark; the unused band is gone | gone (evicted, removed) | drawn | drawn, `upd` just pulsed, `hook` just pulsed | standing, ready, in the place of `pod-api` | hidden | unused request 0, replaced 1 |
| `in-place` | drawn, `vpa` sticker "InPlaceOrRecreate" | drawn | request mark at the ghost mark (it slides there in this step); no band at the end | standing, ready; the same Pod as at `read` | drawn | hidden | hidden | hidden | unused request 0, replaced 0 |
| `with-hpa` | drawn, `vpa` sticker "InPlaceOrRecreate" | drawn | as `in-place` | as `in-place` | hidden | hidden | hidden | `hpa` drawn; both pull lines to the request mark of `gauge`, crossed out; then `hpa` stands at `gauge-b`, the pulls are hidden and `cross` is hidden | unused request 0, replaced 0 |
| `recap` | drawn, `vpa` sticker "InPlaceOrRecreate" | drawn | as `in-place`, pulsed once | as `in-place` | hidden | hidden | hidden | hidden | unused request 0, replaced 0 |

## Motion

Beat times use the engine's values: enter 940, show 560, hide 420, move 820, pulse 560, ready 520, terminate 560,
remove 560, stamp 400, shake 480, hop 420, dim 420, plus 120 between beats that run in order. No step comes near
8000 ms.

### `guess` -> `recommender`

1. `enter` `vpa`: the VPA object drops in beside the API server (940 ms).
2. `enter` `rec`: the Recommender drops in beside it. Beats 1 and 2 overlap and start together.
3. `pulse` `rec`: the Recommender pulses once as it reads the needle's trail (560 ms), after beats 1 and 2 and a 120 ms
   gap.
4. `show` `gauge`: the ghost mark and its "recommended" sticker fade in near 120m (560 ms), after beat 3 and a 120 ms
   gap. Total about 2300 ms.

### `recommender` -> `read`

1. `show` `card`: the card with its four rows fades in beside the Pod (560 ms).
2. `show` `vpa`: the "mode Off" sticker fades in on the VPA object. Beats 1 and 2 overlap and start together. Total
   about 560 ms.

### `read` -> `apply`

1. `enter` `upd`: the Updater drops in (940 ms).
2. `enter` `hook`: the admission webhook drops in at the API server. Beats 1 and 2 overlap and start together.
3. `pulse` `upd`: the Updater pulses once, because it acts on the Pod (560 ms), after beats 1 and 2 and a 120 ms gap.
4. `terminate` `pod-api`: the old Pod is evicted, fades and is struck through (560 ms), after beat 3 and a 120 ms gap.
5. `remove` `pod-api`: the old Pod lifts and leaves (560 ms), after beat 4 and a 120 ms gap.
6. `pulse` `hook`: the webhook pulses once as the replacement Pod passes through it (560 ms), after beat 5 and a 120 ms
   gap.
7. `enter` `pod-new`: the replacement Pod drops into the old place (940 ms). Beats 6 and 7 start together.
8. `move` `gauge`: the request mark slides from 500m to the ghost mark (820 ms), starting together with beats 6 and 7,
   because the new Pod is created with the new request. The unused request count changes from 400 to 0 and the replaced
   count from 0 to 1; both are tinted in place. The "Recreate" sticker replaces "mode Off". Total about 4040 ms.

### `apply` -> `in-place` (replay from the step `read` state)

Step `in-place` starts from the state of step `read`, not from the end of `apply`: the original Pod stands again with
its request at 500m.

1. `hide` `upd`: the Updater fades out (420 ms).
2. `hide` `hook`: the webhook fades out.
3. `hide` `pod-new`: the replacement Pod fades out. Beats 1, 2 and 3 overlap and start together.
4. `show` `pod-api`: the original Pod fades back in, with the request mark at 500m (560 ms), after beats 1 to 3 and a
   120 ms gap.
5. `move` `gauge`: the request mark slides down from 500m to the ghost mark on this same Pod (820 ms), after beat 4 and
   a 120 ms gap. The replaced count stays 0; the unused request count goes from 400 to 0 and is tinted in place. The
   "InPlaceOrRecreate" sticker replaces "Recreate". Total about 2040 ms.

### `in-place` -> `with-hpa`

1. `hide` `card`: the card fades out (420 ms).
2. `enter` `hpa`: the HPA drops in (940 ms). Beats 1 and 2 overlap and start together.
3. `show` `pull-vpa`: a line from the VPA to the request mark (560 ms), after beats 1 and 2 and a 120 ms gap.
4. `show` `pull-hpa`: a line from the HPA to the same mark. Beats 3 and 4 overlap and start together.
5. `stamp` `cross`: a strike lands across both lines (400 ms), after beats 3 and 4 and a 120 ms gap.
6. `move` `hpa`: the HPA travels to the second gauge (820 ms), after beat 5 and a 120 ms gap.
7. `show` `gauge-b`: the second gauge fades in (560 ms). Beats 6 and 7 start together.
8. `hide` `cross`: the strike fades out (420 ms).
9. `hide` `pull-vpa`: the line fades out.
10. `hide` `pull-hpa`: the line fades out. Beats 8, 9 and 10 overlap and start together, after beats 6 and 7 and a 120 ms
    gap. Total about 3620 ms.

### `with-hpa` -> `recap`

1. `hide` `hpa`: the HPA fades out (420 ms).
2. `hide` `gauge-b`: the second gauge fades out. Beats 1 and 2 overlap and start together.
3. `pulse` `gauge`: the gauge pulses once, because the gap is almost gone (560 ms), after beats 1 and 2 and a 120 ms
   gap. Total about 1100 ms.

## Counts and labels

Counts on the stage (two, three at most):

- `wasted`, "CPU requested but unused" (short "unused request"), limit 400.
- `restarts`, "Pods replaced to apply a change" (short "replaced"), limit 1.

Scene label keys (texts in `en.yaml`, kept short): `api`, `request`, `limit`, `inUse`, `recommended`, `recommender`,
`updater`, `webhook`, `vpa`, `hpa`, `lowerBound`, `target`, `upperBound`, `uncappedTarget`, `unused`, `modeOff`,
`recreate`, `inPlace`.

## Must not show

- The VPA changing the replica count. The number of Pods is one at every step; no Pod is added or copied by the VPA.
- A change applied in mode Off. At step `read` the request mark stays at 500m and `pod-api` is untouched; the card only
  lists numbers.
- The limit mark below the request mark. The limit mark is always to the right of the request mark, and at step
  `in-place` the request mark stops at the ghost mark, left of the limit mark.
- A needle that moves because of the VPA. The needle is real use; it stays at 100m at every step.
- Any number on the stage that no step text gives, other than the made-up ones: 500m, 100m, near 120m and the card's
  numbers.

## Reduced motion and small screens

Each step still shows the gauge with the request mark, the ghost mark (from `recommender`) and the needle, and the
Pod's restart state.

- `guess`: the gauge with the request mark at 500m, the limit mark and the needle at 100m; the unused band between
  them; no ghost mark; one Pod; unused request 400, replaced 0.
- `recommender`: as `guess`, plus the VPA object, the Recommender and the ghost mark near 120m; the Pod unchanged.
- `read`: as `recommender`, plus the card with its four rows and the "mode Off" sticker; the Pod unchanged, request
  mark still at 500m.
- `apply`: the Updater and the webhook; one new Pod in the place of the old; the request mark at the ghost mark;
  unused request 0, replaced 1.
- `in-place`: the same Pod as at `read`, with the request mark at the ghost mark; the "InPlaceOrRecreate" sticker;
  unused request 0, replaced 0.
- `with-hpa`: the HPA beside the VPA; the two pull lines crossed out, then the HPA on a gauge of its own; the first
  gauge as at `in-place`.
- `recap`: one Pod and its gauge with the request mark at the ghost mark, the VPA and Recommender beside the API
  server.

Where numbered markers replace stickers, the caption list repeats each sticker: request, limit, in use, recommended,
unused, the card's four rows, the mode on the VPA and the names of the Recommender, Updater and webhook.
