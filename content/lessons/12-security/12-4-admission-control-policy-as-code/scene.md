# Scene brief: 12.4 Admission control and policy as code

The building of lesson 12.2 is back. Desks 1 and 2 are already passed. Everything happens at desk 3.

## Actors

| id | What it is | Box kind | Icon | Sticker |
|---|---|---|---|---|
| `building` | The API server's building, a wide low plate that holds the desks, stations, card and binding | `control-plane` (NEW) | `api` (NEW) | `apiServer` ("API server") |
| `desk-1` | Desk 1, passed | `controller`, dimmed green | none | `authentication` |
| `desk-2` | Desk 2, passed | `controller`, dimmed green | none | `authorization` |
| `station-m` | The first half of desk 3, the mutating station | `controller` | none | `mutating` (from step `two-phases`) |
| `station-v` | The second half of desk 3, the validating station | `controller` | none | `validating` (from step `two-phases`) |
| `plates` | Three small stickers: `limitRanger` and `serviceAccount` on `station-m`, `resourceQuota` on `station-v` | none (stickers) | none | `limitRanger`, `serviceAccount`, `resourceQuota` |
| `card` | The ValidatingAdmissionPolicy, a small card at the validating station; greyed until bound | `config` | none | `maxReplicas` ("max-replicas") |
| `binding` | The ValidatingAdmissionPolicyBinding, a small card beside `card`, with three chips on top: `deny` (selected), `warn`, `audit` | `config` | none | `binding` ("binding: Deny") |
| `ns` | A namespace plate outside the building, with a tag | `namespace` (NEW) | `ns` | tag `environmentTest` ("environment=test") |
| `etcd` | The store outside the building; can hold one manifest chip | `storage` | none | `etcd` |
| `req` | The request bead, carrying a manifest chip; the chip says `replicas3` or `replicas8` (`refusedMessage` when it is the slip) | none (a small bead) | none | none; the chip text is the label |
| `kubectl` | The client outside the building where requests start and refusals return | `app` (NEW) | none | none (no label key for it; the step text and `sceneAlt` name it) |
| `hook` | The webhook service, outside the building | `ghost` | none | `webhook`, with the caution sticker `ifDown` |

At step `third-desk` `station-m` and `station-v` touch and read as one block, desk 3, with no stickers and no plates.

NEW kind `control-plane` (already asked for in earlier lessons): the building. No existing kind draws the API server's
house; `node` is a machine that Pods stand on.

NEW kind `namespace` (already asked for): the namespace plate. `node` and `config` have the wrong role: a namespace
holds objects, it does not run or configure them.

NEW kind `app` (already asked for): kubectl, a client that is not part of the cluster.

NEW icon `api` (already asked for): the building's top face. The API server has no icon in `ICON_IDS`.

The bead (`req`) and its chip are small drawn shapes, not boxes. The tick and the cross are marks on `card`, not actors.

## Layout

Grid tiles, x to the right, y towards the viewer. The whole scene spans 12 by 7.5 tiles, so it fits a phone.

- `kubectl`: at (0, 3.1), size 1.6 by 1.6, outside the building on the left.
- `building`: at (2, 0.5), size 8 by 6.5, low plate. Icon on its top left corner. Sticker below the plate.
- `desk-1`: at (2.4, 3.2), size 1.2 by 1.2, on the plate.
- `desk-2`: at (4, 3.2), size 1.2 by 1.2, on the plate.
- `station-m`: at (5.6, 3.0), size 1.6 by 1.6, on the plate. Fixed.
- `station-v`: size 1.6 by 1.6, on the plate. At step `third-desk` at (7.2, 3.0), touching `station-m`. From step
  `two-phases` at (8.2, 3.0), a gap of 1 tile.
- `plates`: `limitRanger` and `serviceAccount` stacked on `station-m`; `resourceQuota` on `station-v`. Small, one line
  each.
- `card`: at (8.3, 4.9), size 1.4 by 1.0, on the plate, in front of `station-v`.
- `binding`: at (6.3, 4.9), size 1.4 by 1.0, on the plate, in front of `station-m`, with the three chips along its back
  edge.
- `ns`: at (10.3, 4.4), size 1.7 by 1.6, outside the building on the right. Tag along its front edge.
- `etcd`: at (10.3, 2.2), size 1.7 by 1.4, outside the building on the right.
- `hook`: ghost at (10.3, 0.3), size 1.7 by 1.2, outside the building on the right, at the back.
- `req`: a bead 0.8 by 0.8. Rests: at (5.8, 3.4) in front of `station-m` (steps `third-desk`, `two-phases`); at
  (8.4, 3.4) in front of `station-v` (never at rest there); in `etcd` (the chip stays, the bead is hidden); at
  (0.4, 3.4) in front of `kubectl` (steps `denied`, `beyond`, `recap`, as the slip).
- Links: `binding` to `ns`, a `selector` link (dashed). `station-v` to `hook`, a `selector` link (dashed), in step
  `beyond`. No `owner` or `mount` link.

## Steps

State of each actor at each step. "hidden" means not drawn.

| step | `building`, `desk-1`, `desk-2`, `kubectl` | `station-m`, `station-v`, `plates` | `card` | `binding`, `ns` | `etcd` | `req` | `hook` | counts |
|---|---|---|---|---|---|---|---|---|
| `third-desk` | drawn; desks dimmed green with their stickers | touching, one block, no stickers, no plates | hidden | hidden | drawn, empty | at desk 3, chip is a manifest with no number | hidden | refused 0, rules 0 |
| `two-phases` | unchanged | apart, `mutating` and `validating` stickers, three plates | hidden | hidden | empty | waiting at `station-m` | hidden | refused 0, rules 0 |
| `policy` | unchanged | unchanged | drawn, greyed out, `maxReplicas` | hidden | empty | hidden | hidden | refused 0, rules 1 |
| `binding` | unchanged | unchanged | lit | `binding` drawn with chips, `deny` selected; `ns` drawn with tag; thread between them | empty | hidden | hidden | refused 0, rules 1 |
| `allowed` | unchanged | unchanged | lit, tick | unchanged | chip `replicas3` | bead consumed (hidden) | hidden | refused 0, rules 1 |
| `denied` | unchanged | unchanged | lit, cross | unchanged | chip `replicas3` | at `kubectl`, the slip `refusedMessage` | hidden | refused 1, rules 1 |
| `beyond` | unchanged | unchanged | lit, cross | unchanged | chip `replicas3` | at `kubectl`, the slip | ghost drawn, `webhook`, `ifDown`, link from `station-v` | refused 1, rules 1 |
| `recap` | unchanged | unchanged | lit, cross | unchanged | chip `replicas3` | at `kubectl`, the slip | as `beyond` | refused 1, rules 1 |

## Motion

Beat times use the engine's values: enter 940, show 560, hide 420, move 820, pulse 560, ready 520, terminate 560,
remove 560, stamp 400, shake 480, hop 420, dim 420, plus 120 between beats that run in order. No step comes near
8000 ms.

### `third-desk` -> `two-phases`

1. `move` `station-v`: it slides 1 tile to the right and splits desk 3 into two stations (820 ms).
2. `show` `station-m`: the `mutating` sticker appears (560 ms), after beat 1 and a 120 ms gap.
3. `show` `station-v`: the `validating` sticker appears. Beats 2 and 3 overlap and start together.
4. `show` `plates`: the three plates appear on the stations (560 ms), after beats 2 and 3 and a 120 ms gap. Total
   about 2180 ms.

### `two-phases` -> `policy`

1. `hide` `req`: the bead fades out (420 ms). No request is in flight.
2. `enter` `card`: the card drops in at the validating station, in its greyed state (940 ms), after beat 1 and a
   120 ms gap.
3. `dim` `card`: the card settles into the greyed look (420 ms), after beat 2 and a 120 ms gap. The rules count changes
   from 0 to 1 and is tinted in place. Total about 2020 ms.

### `policy` -> `binding`

1. `enter` `binding`: the binding drops in beside the card (940 ms).
2. `enter` `ns`: the namespace plate drops in on the right (940 ms). Beats 1 and 2 overlap and start together.
3. `undim` `card`: the card lights up, because it is now bound (420 ms), after beats 1 and 2 and a 120 ms gap.
4. `show` `binding`: the thread to `ns` and the three action chips appear (560 ms), after beat 3 and a 120 ms gap. The
   tag `environmentTest` shows on `ns` with the thread. Total about 2160 ms.

### `binding` -> `allowed`

1. `enter` `req`: the bead drops in at `kubectl` with the chip `replicas3` (940 ms).
2. `move` `req`: it travels along the desks to `station-m` and stops in front of it (820 ms), after beat 1 and a 120 ms
   gap.
3. `move` `req`: it passes on to `station-v`, in front of the card (820 ms), after beat 2 and a 120 ms gap. It never
   reaches `station-v` before it has stood at `station-m`.
4. `pulse` `card`: the card pulses and shows a tick (560 ms), after beat 3 and a 120 ms gap.
5. `move` `req`: the bead travels on into `etcd` (820 ms), after beat 4 and a 120 ms gap.
6. `hide` `req`: the bead fades out (420 ms) while `etcd` `show`s the chip `replicas3` (560 ms). Beat 6 starts when
   beat 5 ends and its two parts overlap. Total about 5140 ms.

### `allowed` -> `denied`

1. `enter` `req`: a new bead drops in at `kubectl` with the chip `replicas8` (940 ms).
2. `move` `req`: it travels to `station-m` (820 ms), after beat 1 and a 120 ms gap.
3. `move` `req`: it passes on to `station-v`, in front of the card (820 ms), after beat 2 and a 120 ms gap.
4. `shake` `req`: the bead shakes at the card and the card shows a cross in place of the tick (480 ms), after beat 3
   and a 120 ms gap.
5. `move` `req`: the chip turns into the slip `refusedMessage` and the bead travels back to `kubectl` (820 ms), after
   beat 4 and a 120 ms gap. `etcd` keeps `replicas3` and receives nothing. The refused count changes from 0 to 1 and
   is tinted in place. Total about 4500 ms.

### `denied` -> `beyond`

1. `show` `hook`: the ghost block `webhook` appears outside the building (560 ms).
2. `show` `station-v`: the dashed line grows from the validating station to `hook` (560 ms), after beat 1 and a
   120 ms gap.
3. `show` `hook`: the caution sticker `ifDown` appears (560 ms), after beat 2 and a 120 ms gap. Total about
   1920 ms.

### `beyond` -> `recap`

1. `pulse` `building`: the whole building pulses once, with the two stations and the card (560 ms). Nothing else
   moves. Total about 560 ms.

## Counts and labels

Counts on the stage (two):

- `refused`, "Requests refused at admission" (short "refused"), limit 1.
- `rules`, "Your own rules in force" (short "own rules"), limit 1.

Scene label keys (texts in `en.yaml`, kept short): `apiServer`, `authentication`, `authorization`, `mutating`,
`validating`, `limitRanger`, `serviceAccount`, `resourceQuota`, `maxReplicas`, `binding`, `deny`, `warn`, `audit`,
`environmentTest`, `etcd`, `replicas3`, `replicas8`, `refusedMessage`, `webhook`, `ifDown`.

## Must not show

- Validation before mutation: no bead ever stands at `station-v` before it has stood at `station-m`.
- An unbound policy refusing a request: while `card` is greyed (step `policy`) no bead is in flight at all.
- Anything written to `etcd` for the refused request: the `replicas8` bead never enters `etcd` and no chip with
  `replicas8` appears there.
- Any claim about which station each plate belongs to beyond where the Layout puts them. The step text does not state it.

## Reduced motion and small screens

Each step's still state shows the two stations, whether the card is bound and the last bead's verdict.

- `third-desk`: desks 1 and 2 green; desk 3 as one block; the bead with a manifest at desk 3; etcd empty.
- `two-phases`: two stations, `mutating` then `validating`, with the three plates; the bead at the first station.
- `policy`: the greyed card at the validating station; not bound; no bead.
- `binding`: the card lit; the binding with `Deny` selected; the thread to the namespace tagged `environment=test`.
- `allowed`: the card with a tick; etcd holds `replicas: 3`; verdict: passed.
- `denied`: the card with a cross; the slip `refused` at kubectl; etcd still holds `replicas: 3`; verdict: refused.
- `beyond`: as `denied`, plus the ghost `webhook` with `if it is down?`.
- `recap`: as `beyond`.

Where numbered markers replace stickers, the caption list repeats each sticker, including the station names, the three
plates, the card, the binding, the tag and the slip.
