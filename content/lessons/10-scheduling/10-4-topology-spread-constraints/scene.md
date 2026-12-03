# Scene brief: 10.4 Topology spread constraints

## Actors

| id | What it is | Box kind | Icon | Sticker |
|---|---|---|---|---|
| `zone-a` | A tray that groups two nodes: zone a | `zone` (NEW) | none | `zoneA` ("zone a") |
| `zone-b` | A tray that groups two nodes: zone b | `zone` (NEW) | none | `zoneB` ("zone b") |
| `node-a1`, `node-a2` | The two nodes in zone a, low plates on the tray | `node` | `node` | none |
| `node-b1`, `node-b2` | The two nodes in zone b | `node` | `node` | none |
| `count-a` | A single-cell counter above zone a: the number of `web` Pods in that zone | `mini-table` (NEW) | none | none; it carries the number |
| `count-b` | The same counter above zone b | `mini-table` (NEW) | none | none; it carries the number |
| `bracket` | A bracket drawn between the two counters, with the gap printed on it | `bracket` (NEW element) | none | `skew` ("skew {n}", n is the current difference); `maxSkew1` ("maxSkew 1") sits beside it at step `skew` |
| `pod-1` to `pod-6` | The six `web` Pods, one at a time | `pod` | `pod` | none; `pod-6` carries `pending` ("Pending") at step `zone-lost` |
| `deploy` | The Deployment `web`, in front of the trays | `controller` | `deploy` | `web` ("Deployment web") |

Other stickers: `doNotSchedule` ("DoNotSchedule") on `zone-b` at step `zone-lost`, and `scheduleAnyway`
("ScheduleAnyway") on `bracket` at step `anyway`. A caution sticker reading `noRebalance` ("no rebalancing") sits on
the trays at step `caveats`. `notCounted` ("not counted") is in the label list but the blueprint's steps show nothing
that needs it; the person who draws the scene decides whether it has a place.

NEW kind `zone`: a shallow tray that holds nodes. The `node` kind is one machine and nothing existing groups nodes. If
the engine prefers, reuse the `boundary` plate (NEW from earlier lessons) with a zone label.

NEW element `mini-table` (already asked for in earlier lessons): a small one-cell table that shows a number.

NEW element `bracket`: a line with end ticks that spans the gap between two counters and holds a sticker. The three
link styles (owner, selector, mount) join two objects and cannot span a difference between them.

No new icon is needed.

## Layout

Grid tiles, x to the right, y towards the viewer. The whole scene spans 12 by 8 tiles, so it fits a phone.

- `count-a`: at (1.5, 0), size 2.5 by 1. `count-b`: at (8, 0), size 2.5 by 1. Each sits above the middle of its tray.
- `bracket`: at (4.2, 0.2), size 3.6 by 0.6, between the two counters, with its sticker above it.
- `zone-a`: at (0, 1.8), size 5.5 by 5.2, a shallow tray. Sticker below the tray. `zone-b`: at (6.5, 1.8), size 5.5 by
  5.2.
- `node-a1`: at (0.4, 2.4), size 2.3 by 2.4. `node-a2`: at (2.8, 2.4), size 2.3 by 2.4. `node-b1`: at (6.9, 2.4),
  `node-b2`: at (9.3, 2.4), the same size.
- Pod slots, size 1 by 1, on a node plate: slot 1 at the node's (0.1, 0.7), slot 2 at its (1.2, 0.7). `pod-1`: node-a1
  slot 1. `pod-5`: node-a1 slot 2. `pod-3`: node-a2 slot 1. `pod-6`: node-a2 slot 2. `pod-2`: node-b1 slot 1. `pod-4`:
  node-b2 slot 1.
- `pod-6` while Pending: hovering 1.2 tiles above its slot on `node-a2`, never touching the plate.
- `deploy`: at (4.5, 7.2), size 3 by 0.8, in front of the trays.
- Links: none.

## Steps

"hidden" means not drawn. Counters read `count-a` / `count-b`.

| step | `zone-a`, `zone-b`, nodes | `count-a` / `count-b` | `bracket` | Pods | `deploy` | counts |
|---|---|---|---|---|---|---|
| `why` | both trays, all four nodes, empty | 0 / 0, drawn | hidden | none | drawn | skew 0, pending 0 |
| `skew` | unchanged | 0 / 0 | drawn, `skew` 0, `maxSkew1` | none | drawn | skew 0, pending 0 |
| `place` | unchanged | 2 / 2 (after 1/0, 1/1, 2/1) | `skew` 0 at the end | `pod-1`, `pod-3` in zone a; `pod-2`, `pod-4` in zone b, all ready | drawn | skew 0, pending 0 |
| `zone-lost` | `zone-b` and its nodes and Pods dimmed, `doNotSchedule` on it | 3 / 2 | `skew` 1 | `pod-5` ready in zone a; `pod-6` pending, hovering | drawn | skew 1, pending 1 |
| `anyway` | `zone-b` still dimmed; `scheduleAnyway` on the bracket | 4 / 2 | amber, `skew` 2 | `pod-6` ready in zone a | drawn | skew 2, pending 0 |
| `caveats` | `zone-b` back to full strength | 0 / 2 | `skew` 2, amber; caution sticker `noRebalance` | `pod-2`, `pod-4` in zone b; zone a empty | drawn | skew 2, pending 0 |
| `recap` | unchanged | 0 / 0 | hidden | none | drawn | skew 0, pending 0 |

The blueprint gives `recap` no picture. This brief returns it to the empty state of step `why`, to match its
counts of 0 and 0.

## Motion

Beat times use the engine's values: enter 940, show 560, hide 420, move 820, pulse 560, ready 520, terminate 560,
remove 560, stamp 400, shake 480, hop 420, dim 420, plus 120 between beats that run in order. No step comes near
8000 ms.

### `why` -> `skew`

1. `show` `bracket`: the bracket fades in between the counters with `skew` 0 (560 ms).
2. `pulse` `count-a`: the counter pulses once (560 ms), after beat 1 and a 120 ms gap.
3. `pulse` `count-b`: the other counter pulses once. Beats 2 and 3 overlap and start together. Total about 1240 ms.

### `skew` -> `place`

1. `enter` `pod-1`: the first Pod drops onto node-a1 (940 ms). `count-a` changes from 0 to 1 and `bracket` reads
   `skew` 1 when it lands.
2. `ready` `pod-1`: its light turns green (520 ms), after beat 1 and a 120 ms gap.
3. `enter` `pod-2`: the second Pod drops onto node-b1 in the other zone. Beats 2 and 3 overlap and start together.
   `count-b` changes from 0 to 1, `skew` 0.
4. `ready` `pod-2` (520 ms), after beat 3 and a 120 ms gap.
5. `enter` `pod-3`: node-a2, zone a. Beats 4 and 5 overlap. `count-a` 2, `skew` 1.
6. `ready` `pod-3` (520 ms), after beat 5 and a 120 ms gap.
7. `enter` `pod-4`: node-b2, zone b. Beats 6 and 7 overlap. `count-b` 2, `skew` 0.
8. `ready` `pod-4` (520 ms), after beat 7 and a 120 ms gap. Total about 4760 ms.

### `place` -> `zone-lost`

1. `dim` `zone-b`: the tray, its nodes and its Pods dim, and `doNotSchedule` shows on it (420 ms).
2. `enter` `pod-5`: the fifth Pod drops onto node-a1, slot 2 (940 ms), after beat 1 and a 120 ms gap. `count-a`
   changes from 2 to 3 and `bracket` reads `skew` 1.
3. `ready` `pod-5` (520 ms), after beat 2 and a 120 ms gap.
4. `enter` `pod-6`: the sixth Pod drops in and stays hovering above node-a2, status pending. Beats 3 and 4 overlap and
   start together. It never lands.
5. `shake` `pod-6`: it shakes once, refused (480 ms), after beat 4 and a 120 ms gap.
6. `show` `pod-6`: the `pending` sticker fades in (560 ms). Beats 5 and 6 overlap and start together. The pending
   count changes from 0 to 1 and is tinted in place. Total about 3140 ms.

### `zone-lost` -> `anyway`

On a real cluster, changing the constraint starts a rollout and a new sixth Pod is created; the diagram reuses the
`pod-6` block for it. The text never says the same Pod moves.

1. `move` `pod-6`: the Pod travels down from its hover onto node-a2, slot 2 (820 ms). The `pending` sticker goes with
   it and then fades. `count-a` changes from 3 to 4.
2. `ready` `pod-6`: its light turns green (520 ms), after beat 1 and a 120 ms gap.
3. `pulse` `bracket`: the bracket pulses, turns amber and reads `skew` 2; `scheduleAnyway` shows on it (560 ms).
   Beats 2 and 3 overlap and start together. The pending count changes from 1 to 0. Total about 1580 ms.

### `anyway` -> `caveats`

1. `undim` `zone-b`: the tray returns to full strength and `doNotSchedule` fades (420 ms).
2. `hide` `pod-5`: the fifth Pod fades out (420 ms).
3. `hide` `pod-6`: the sixth Pod fades out. Beats 1, 2 and 3 overlap and start together. This resets zone a to its
   two Pods, 2 and 2.
4. `remove` `pod-1`: the first Pod lifts and fades (560 ms), after beats 1 to 3 and a 120 ms gap.
5. `remove` `pod-3`: the third Pod lifts and fades. Beats 4 and 5 overlap and start together. `count-a` reads 0, `count-b`
   stays 2, and `bracket` reads `skew` 2. Nothing in zone b moves.
6. `show` `noRebalance`: the caution sticker fades in (560 ms), after beats 4 and 5 and a 120 ms gap. Total about
   1780 ms.

### `caveats` -> `recap`

1. `hide` `noRebalance`: the caution sticker fades (420 ms).
2. `hide` `bracket`: the bracket fades. Beats 1 and 2 overlap and start together.
3. `remove` `pod-2`: the Pod lifts and fades (560 ms), after beats 1 and 2 and a 120 ms gap.
4. `remove` `pod-4`: the Pod lifts and fades. Beats 3 and 4 overlap and start together. Both counters read 0. Total
   about 1100 ms.

## Counts and labels

Counts on the stage (two, three at most):

- `skew`, "Difference between the zones" (short "skew"), limit 2.
- `pending`, "Pods left Pending" (short "pending"), limit 1.

Scene label keys (texts in `en.yaml`, kept short): `zoneA`, `zoneB`, `web`, `skew` (takes `{n}`), `maxSkew1`,
`pending`, `doNotSchedule`, `scheduleAnyway`, `notCounted`, `noRebalance`.

## Must not show

- A running Pod moved to restore balance. At step `caveats` Pods only leave; none changes zone.
- A counter that counts Pods of another app. Both counters count `web` Pods only.
- A skew above 1 while the rule is `DoNotSchedule`. Skew 2 appears only at step `anyway`, where the bracket carries
  `scheduleAnyway`, and at step `caveats`, where it is the result of removals and the caution sticker says so. The
  scheduler never places a Pod to make 4 and 2 under `DoNotSchedule`.

## Reduced motion and small screens

Each step's still state shows both counters, the skew and any Pending Pod.

- `why`: two empty trays, both counters 0.
- `skew`: the same, with the bracket reading skew 0 and `maxSkew 1`.
- `place`: four Pods, two per tray; counters 2 and 2; skew 0.
- `zone-b` dimmed (`zone-lost`): counters 3 and 2; skew 1; the sixth Pod hovering with `Pending`; pending count 1.
- `anyway`: counters 4 and 2; the amber bracket reads skew 2; no Pending Pod.
- `caveats`: counters 0 and 2; skew 2; the caution sticker `no rebalancing`.
- `recap`: both trays empty, both counters 0.

Where numbered markers replace stickers, the caption list repeats each sticker, including the zone names, the skew,
`Pending`, `DoNotSchedule`, `ScheduleAnyway` and the caution sticker.
