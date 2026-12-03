# Scene brief: 11.1 HorizontalPodAutoscaler

## Actors

| id | What it is | Box kind | Icon | Sticker |
|---|---|---|---|---|
| `deploy` | The Deployment `web`, with a `replicas` field drawn on its top face that shows the current number | `controller` | `deploy` | `web` ("Deployment web"); field sticker `replicas` ("replicas") |
| `pod-1`, `pod-2` | The two Pods that exist from the start | `pod` | `pod` | none |
| `pod-3` .. `pod-6` | The four Pods added at step `scale-up`, removed at `scale-down` | `pod` | `pod` | none |
| `hpa` | The HorizontalPodAutoscaler | `controller` | generic controller (see below) | `hpa` ("HPA"); small stickers `min2` ("min 2") and `max6` ("max 6") from step `scale-up` |
| `dial` | A gauge drawn as a dial with a needle (0 to 200) and a fixed mark at 50. It shows the Pods' average CPU as a percent of request | `gauge` (NEW, as asked in 9.1) | none | `target50` ("target 50%") on the mark; `average` ("average") on the needle |
| `ms` | The metrics server | `controller` | generic controller (see below) | `metricsServer` ("metrics-server") |
| `req` | A request mark on each Pod: a short fixed bar on the Pod's front face. Group; each Pod carries its own | sticker on a Pod | none | `request` ("request"), on `pod-1` only |
| `use` | A usage needle on each Pod, against its request mark. Group | sticker on a Pod | none | none |
| `sum` | A flat sticker with the formula and its numbers | sticker | none | `formula` ("2 × 150 ÷ 50 = 6") |
| `timer` | A small round timer face | sticker | none | `timer300` ("300 s") |
| `event` | An event slip, a small note | `config` | none | `newSize` ("New size: 2") |
| `kubectl` | The command line | `app` (NEW, already asked for in earlier lessons) | none | `kubectl` ("kubectl") |
| `arrow-hpa` | An arrow from `hpa` to the `replicas` field of `deploy` | link `write` (NEW) | none | none |
| `arrow-kubectl` | An arrow from `kubectl` to the `replicas` field, with a cross across it | link `write` (NEW) | none | none |

NEW kind `gauge` for `dial`: the same kind 9.1 and 10.2 ask for (a bar against a capacity), here drawn as a dial with
a needle and a mark. No existing kind shows a value against a limit.

NEW app for `kubectl`: already asked for in earlier lessons; reuse the same element.

NEW link style `write` for `arrow-hpa` and `arrow-kubectl`: a solid line with an arrowhead, from something that sets a
value to the field it sets. The three existing styles say owns (`owner`), selects (`selector`) and mounts (`mount`);
none says "writes this value", and this lesson is about who writes one field. The cross over `arrow-kubectl` is a
mark like the cross in 10.2, so the meaning does not rest on hue.

NEW icon `hpa`: not needed. `hpa` and `ms` use the generic `controller` look without an icon; the sticker names them.
If the engine wants an icon per controller, add `hpa`; no existing icon fits, since `deploy` and `ds` name other
resources.

## Layout

Grid tiles, x to the right, y towards the viewer. The scene spans 12 by 8 tiles.

- `hpa`: at (0, 0.2), size 3 by 1.4. Stickers `min2` and `max6` stand beside it.
- `deploy`: at (4.5, 0.2), size 3 by 1.4. The `replicas` field is on its top face, 1 by 0.5.
- `arrow-hpa`: from the right edge of `hpa` at (3, 0.9) to the `replicas` field at (5, 0.9).
- Pod row at y = 3, each Pod 1.5 by 1.4: `pod-1` at x = 0.2, `pod-2` at 2.1, `pod-3` at 4, `pod-4` at 5.9, `pod-5` at 7.8,
  `pod-6` at 9.7. Only `pod-1` and `pod-2` exist before step `scale-up`.
- `req` and `use`: on the front face of each Pod, 0.9 by 0.6 each.
- `ms`: at (0, 5.2), size 3 by 1.2, below `pod-1`.
- `dial`: at (4, 5), size 3.6 by 2.4. The mark at 50 is on the upper arc.
- `sum`: at (8.2, 5), size 3.6 by 0.9.
- `timer`: at (8.2, 6.1), size 1.6 by 1.
- `event`: at (9.9, 6.1), size 1.9 by 1.
- `kubectl`: at (0, 6.6), size 3 by 1.2 (from step `caveats` on).
- `arrow-kubectl`: from the top edge of `kubectl` at (1.5, 6.6) up to the `replicas` field of `deploy`; crosses the Pod
  row between `pod-1` and `pod-2`. It is drawn only at step `caveats` and after.
- Flows (beads, a runtime effect): from each Pod to `ms`, and from `ms` to `dial`.

## Steps

"hidden" means not drawn; "dim" means opacity 0.4.

| step | `deploy` | `pod-1`, `pod-2` | `pod-3` .. `pod-6` | `hpa` | `dial` | `ms` | `req`, `use` | `sum` | `timer` | `event` | `kubectl`, `arrow-kubectl` | counts |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| `by-hand` | drawn, field 2 | ready | hidden | drawn, `arrow-hpa` to the field | needle 20, mark 50 | hidden | hidden | hidden | hidden | hidden | hidden | replicas 2, % of request 20 |
| `metrics` | drawn, field 2 | ready | hidden | drawn | needle 20 | drawn, beads flow Pods to `ms` to dial | hidden | hidden | hidden | hidden | hidden | replicas 2, 20 |
| `target` | drawn, field 2 | ready, `req` and `use` shown | hidden | drawn | needle 20 | drawn | shown on both Pods | hidden | hidden | hidden | hidden | replicas 2, 20 |
| `scale-up` | drawn, field 6 | ready | ready, `req` and `use` shown | drawn, `min2` and `max6` | needle 50 | drawn | shown on all six | shown | hidden | hidden | hidden | replicas 6, 50 |
| `calm` | drawn, field 6 | ready | ready | drawn | needle 20 | drawn | shown on all six | hidden | drawn | hidden | hidden | replicas 6, 20 |
| `scale-down` | drawn, field 2 | ready | hidden | drawn | needle 20 | drawn | shown on both | hidden | hidden | drawn | hidden | replicas 2, 20 |
| `caveats` | drawn, field 2 | ready | hidden | drawn | needle 20 | drawn | shown on both | hidden | hidden | drawn | `kubectl` drawn, `arrow-kubectl` crossed | replicas 2, 20 |
| `recap` | as `caveats` | as `caveats` | hidden | as `caveats` | needle 20 | as `caveats` | as `caveats` | hidden | hidden | drawn | as `caveats` | replicas 2, 20 |

## Motion

Beat times use the engine's values: enter 940, show 560, hide 420, move 820, pulse 560, ready 520, terminate 560,
remove 560, stamp 400, shake 480, hop 420, dim 420, plus 120 between beats that run in order. The longest step is
about 5500 ms, well under 8000. The beads that flow in `metrics` and `target` are a runtime effect, not an action, so
they are not numbered beats.

### `by-hand` -> `metrics`

1. `enter` `ms`: the metrics server drops in below the Pods (940 ms). When it lands, beads start to flow from the Pods
   to `ms` and from `ms` to the dial, and keep flowing. The needle stays at 20.

### `metrics` -> `target`

1. `show` `req`: the request marks fade in on both Pods (560 ms).
2. `show` `use`: the usage needles fade in on both Pods (560 ms). Beats 1 and 2 overlap and start together.

### `target` -> `scale-up`

1. `move` `dial`: the needle swings from 20 to 150, past the mark (820 ms).
2. `show` `sum`: the formula sticker appears (560 ms), after beat 1 and a 120 ms gap.
3. `pulse` `hpa`: the HPA pulses once (560 ms), after beat 2 and a 120 ms gap.
4. `pulse` `deploy`: the Deployment pulses once while its `replicas` field changes from 2 to 6 (560 ms), after beat 3
   and a 120 ms gap.
5. `enter` `pod-3`, `pod-4`, `pod-5`, `pod-6`: four Pods drop into the row, starting (940 ms). Their `req` and `use`
   come with them. The four beats overlap and start together. They start after beat 4 and a 120 ms gap.
6. `ready` `pod-3`, `pod-4`, `pod-5`, `pod-6`: each Pod's light pops once (520 ms), after beat 5 and a 120 ms gap.
   The four overlap and start together.
7. `move` `dial`: the needle settles from 150 to the mark at 50 (820 ms), after beat 6 and a 120 ms gap. The two
   counts change in place: replicas from 2 to 6, % of request from 20 to 50. Total about 5500 ms.

### `scale-up` -> `calm`

1. `hide` `sum`: the formula sticker fades out (420 ms).
2. `move` `dial`: the needle falls from 50 to 20 (820 ms). Beats 1 and 2 overlap and start together.
3. `show` `timer`: the 300 s timer appears (560 ms), after beat 2 and a 120 ms gap. The six Pods stay. Total about
   1500 ms.

### `calm` -> `scale-down`

1. `hide` `timer`: the timer fades out when it has run its time (420 ms).
2. `terminate` `pod-3`, `pod-4`, `pod-5`, `pod-6`: the four Pods fade and are struck through (560 ms), after beat 1
   and a 120 ms gap. The four overlap and start together.
3. `remove` `pod-3`, `pod-4`, `pod-5`, `pod-6`: the four Pods lift away (560 ms), after beat 2 and a 120 ms gap.
   The four overlap and start together.
4. `pulse` `deploy`: the Deployment pulses once while its `replicas` field changes from 6 to 2 (560 ms), after beat 3
   and a 120 ms gap.
5. `enter` `event`: the event slip `New size: 2` drops in (940 ms), after beat 4 and a 120 ms gap. The counts change
   in place: replicas from 6 to 2. Total about 3400 ms.

### `scale-down` -> `caveats`

1. `enter` `kubectl`: the command line drops in at the bottom left (940 ms).
2. `show` `arrow-kubectl`: the arrow from `kubectl` to the `replicas` field appears with its cross (560 ms), after
   beat 1 and a 120 ms gap.
3. `pulse` `hpa`: the HPA pulses once; its arrow stays solid (560 ms), after beat 2 and a 120 ms gap. Total about
   2300 ms.

### `caveats` -> `recap`

1. `pulse` `deploy`: the Deployment pulses once. Nothing else moves (560 ms).

## Counts and labels

Counts on the stage:

- `replicas`, "Replicas of web" (short "replicas"), limit 6.
- `cpu`, "Average CPU, percent of request" (short "% of request"), limit 200. The unit is percent; the facts schema has
  no unit field, so the unit is in the label and the formula text.

Scene label keys (texts in `en.yaml`, kept short): `web`, `replicas`, `hpa`, `metricsServer`, `target50`, `average`,
`request`, `formula`, `timer300`, `newSize`, `min2`, `max6`, `kubectl`, `unknown`.

`unknown` has no place in the blueprint's motion. It is free for the person who builds the scene to place, for
example on the dial before metrics arrive.

## Must not show

- The HPA creating Pods directly. `arrow-hpa` ends at the `replicas` field, never at a Pod.
- Replicas outside 2 to 6: never fewer than two Pods in the row, never a seventh.
- Pods removed before the timer ends. `timer` is hidden first at `calm` -> `scale-down`, and only then do the Pods
  terminate.
- A formula that no longer matches the dial. `sum` is hidden from step `calm` on.

## Reduced motion and small screens

Each step still shows the dial's needle against the mark at 50 and the replica count in the `replicas` field and in
the count line. At step `scale-up` the needle at 50 and the six Pods carry the result of the division; the formula
sticker repeats it.
