# Scene brief: 12.11 Cluster hardening and compliance

The map from lesson 12.1, seen again, with the Cluster ring in front. Three doors stand on it, each with a lamp. A calendar strip slides in under the map, and at the end a board of dated rows replaces it.

## Actors

| id | What it is | Box kind | Icon | Sticker |
|---|---|---|---|---|
| `ring-cluster` | The Cluster ring, a low frame (band), drawn at every step | `core-ring` (NEW, already asked for) | none | `cluster` ("Cluster") |
| `rings-other` | The Cloud, Container and Code rings, dimmed at every step. Group | `core-ring` (NEW, already asked for) | none | none |
| `door-api`, `door-kubelet`, `door-etcd` | Three doors on the Cluster ring, one in front of each component | `gate` (NEW, asked for in 9.2) | none | `apiDoor` ("API server door"), `kubeletDoor` ("kubelet door"), `etcdDoor` ("etcd door") |
| `lamp-api`, `lamp-kubelet`, `lamp-etcd` | A lamp on each door: grey (not checked), green or red (red is not used in this lesson's steps). A mark inside it (check, cross) says the same, so colour is never the only signal | `lamp` (NEW, already asked for) | none | none |
| `api` | The API server, in the top band of the Cluster ring | `control-plane` (NEW, already asked for) | `api` (NEW, already asked for) | none |
| `node` | A node plate in the bottom band, with the kubelet behind `door-kubelet` | `node` | `node` | none |
| `values` | Two small stickers on `node`, the two values read from the kubelet. Group | sticker on `node` | none | `anonymousOff` ("anonymous: off"), `webhookMode` ("authorization: Webhook") |
| `etcd` | The etcd store, in the right band | `storage` | none | "etcd" (a fixed word, not a label key) |
| `anon` | A bead with no badge | bead (an actor, no box kind) | none | `anonymous` ("Anonymous caller") |
| `clipboard` | A clipboard that sweeps the three doors | `config` | none | `cisBenchmark` ("CIS Benchmark"); small sticker `kubeBench` ("kube-bench") |
| `calendar` | A strip of minors, oldest at the left, with a band over the supported ones | `mini-table` (NEW) | none | band `supported` ("supported"); old cells `outOfSupport` ("out of support") |
| `version` | A small bead on the strip: the cluster's own version | bead (an actor, no box kind) | none | `yourVersion` ("your version") |
| `board` | Three rows, one per door, with a result column and a date column | `mini-table` (NEW) | none | header sticker `rerun` ("rerun") |

NEW kind `lamp` states: the lamp asked for in 1.1 is a two-state marker. This scene needs a third state, grey for not checked, and a mark inside each state. Add the grey state and the marks.

NEW `mini-table` as a strip (`calendar`): reuses the name asked for in 9.2 and 9.3. It needs a variant with many narrow cells in a row and a band that moves across them. A table with columns and rows does not have a band that moves.

NEW `mini-table` as rows with a date column (`board`): the same variant with three rows and a text cell for a date. The made-up dates are drawn as plain text and carry no meaning of their own.

Reused as asked in earlier lessons, no new reason needed: `core-ring`, `gate`, `lamp`, `control-plane`, `mini-table`, icon `api`.

## Layout

Grid tiles, x to the right, y towards the viewer. The scene spans about 10 by 8 tiles (x 0 to 10, y 0 to 7.9).

- `rings-other`: Cloud ring at (0, 0), 10 by 6; Container ring at (1.8, 1.2), 6.4 by 3.6; Code ring at (2.8, 1.8), 4.4 by 2.4. All dimmed.
- `ring-cluster`: at (0.8, 0.5), 8.4 by 5.0. Sticker at its top-left corner. Bands: 1.0 wide at the sides, 0.7 at top and bottom.
- `api`: at (3.9, 0.6), 2.2 by 0.5, in the top band.
- `door-api`: at (4.5, 0.35), 1.2 by 0.3, on the top edge of the Cluster ring, in front of `api`. `lamp-api`: 0.3 by 0.3 at (5.8, 0.1).
- `node`: at (2.8, 4.9), 4.0 by 0.5, in the bottom band. `values`: two stickers on its front edge at x = 3.2 and 5.0.
- `door-kubelet`: at (6.9, 4.9), 0.9 by 0.4, at the right end of `node`. `lamp-kubelet`: 0.3 by 0.3 at (7.9, 4.85).
- `etcd`: at (8.35, 2.5), 0.8 by 0.8, in the right band.
- `door-etcd`: at (8.05, 2.3), 0.3 by 1.2, on the inner edge of the right band, in front of `etcd`. `lamp-etcd`: 0.3 by 0.3 at (8.05, 1.9).
- `anon`: 0.4 by 0.4, rests at (3.0, 0.1), outside the Cluster ring, and stops at `door-api` at (4.8, 0.25).
- `clipboard`: at (3.2, 2.2), 1.6 by 1.4, inside the Code ring. It rests there.
- `calendar`: at (0.8, 6.3), 8.4 by 1.4, under the map: eight cells 1.0 wide. `version` sits on one cell.
- `board`: at (0.8, 6.3), 8.4 by 1.6, in the same place as `calendar`; they are never drawn together.
- No links run in this scene.

## Steps

"hidden" means not drawn. The Cluster ring, `rings-other`, `api`, `node`, `etcd` and the three doors are drawn at every step.

| step | lamps | `anon` | `values` | `clipboard` | `calendar`, `version` | `board` | counts |
|---|---|---|---|---|---|---|---|
| `doors` | all three grey | hidden | hidden | hidden | hidden | hidden | checked 0 |
| `api-door` | `lamp-api` green; others grey | `anon` at `door-api` | hidden | hidden | hidden | hidden | checked 1 |
| `kubelet-door` | `lamp-api` green; `lamp-kubelet` green; `lamp-etcd` grey | hidden | both drawn on `node` | hidden | hidden | hidden | checked 2 |
| `benchmark` | `lamp-api` green; `lamp-kubelet` green; `lamp-etcd` grey | hidden | hidden | `clipboard` drawn and resting in the Code ring | hidden | hidden | checked 3 |
| `versions` | all three grey | hidden | hidden | hidden | drawn; `supported` band over the three newest cells; at the end the band has moved right twice, the older cells are red and `version` lies outside the band | hidden | checked 4 |
| `routine` | all three grey | hidden | hidden | hidden | hidden | drawn; three rows with a result and a made-up date each; `rerun` sticker on the header | checked 4 |
| `recap` | all three grey | hidden | hidden | hidden | hidden | as `routine` | checked 4 |

## Motion

Beat times use the engine's values: enter 940, show 560, hide 420, move 820, pulse 560, ready 520, terminate 560, remove 560, stamp 400, shake 480, hop 420, dim 420, plus 120 between beats that run in order. The longest step is about 6200 ms, under 8000. Beats that start at the same time overlap; the rest run in order.

### `doors` -> `api-door`

1. `enter` `anon`: the bead drops in outside the Cluster ring (940 ms). Starts at 0.
2. `move` `anon`: from its rest to `door-api` (820 ms). Starts at 1060, after beat 1.
3. `ready` `lamp-api`: the lamp turns green (520 ms). Starts at 2000, after beat 2.

### `api-door` -> `kubelet-door`

1. `hide` `anon`: the bead goes (420 ms).
2. `show` `values`: the two stickers appear on `node`, one after the other, each overlapping the previous (560 ms each, 120 ms apart). Starts at 540.
3. `pulse` `values`: each sticker pulses once in turn, to say the two values are read (560 ms each, 120 ms apart), after beat 2.
4. `ready` `lamp-kubelet`: the lamp turns green (520 ms), after beat 3.

### `kubelet-door` -> `benchmark`

1. `hide` `values`: the two stickers go (420 ms). Starts at 0.
2. `show` `clipboard`: the clipboard appears in the Code ring (560 ms). Starts at 540.

### `benchmark` -> `versions`

1. `hide` `clipboard`: it goes (420 ms). Starts at 0.
2. `enter` `calendar`: the strip slides in under the map (940 ms). Starts at 540.
3. `show` `version`: the bead for the cluster's own version appears on the strip, inside the green band (560 ms). Starts at 1600.
4. `move` `calendar`: the `supported` band moves one cell right, a month passing (820 ms). Starts at 2280.
5. `move` `calendar`: the band moves one cell right again (820 ms). Starts at 3220. The older cells are red at the end.
6. `pulse` `version`: the bead, now outside the band, pulses once (560 ms). Starts at 4160.
7. `dim` `lamp-api`, `lamp-kubelet` and `lamp-etcd`: the three lamps go grey (420 ms). Starts at 4160 and overlaps beat 6.

### `versions` -> `routine`

1. `hide` `calendar` and `version`: the strip goes (420 ms). Overlap. Starts at 0.
2. `show` `board`: the board appears under the map (560 ms). Starts at 540.
3. `stamp` `board`: the three dates land, one row after another (400 ms each, 120 ms apart). Starts at 1220, after beat 2.
4. `pulse` `board`: the `rerun` sticker pulses once (560 ms). Starts at 2780, after beat 3.

### `routine` -> `recap`

1. `pulse` `ring-cluster`: the ring (560 ms). Starts at 0.
2. `pulse` `board`: the board (560 ms). Starts at 0 and overlaps beat 1.

## Counts and labels

Count on the stage, with a limit:

- checked: limit 4.

Labels, from `sceneLabels`: `cluster`, `apiDoor`, `kubeletDoor`, `etcdDoor`, `anonymous`, `anonymousOff`, `webhookMode`, `cisBenchmark`, `kubeBench`, `supported`, `outOfSupport`, `yourVersion`, `rerun`.

## Must not show

- A lamp that stays green as the calendar advances past support. The `dim` beat at the end of `benchmark` -> `versions` greys all three lamps when the version marker has left the band.
- kube-bench fixing anything, or any lamp changing colour while the clipboard is shown. No result, count or tally from kube-bench is drawn.
- A list of permissions beside the API door.
- A compliance badge, seal or tick as an end state. The last view is a board that says "rerun".
- Real dates on the board: any date drawn is made up.

## Reduced motion and small screens

Each step still shows the three doors with their lamps and the version band.

- `doors`: three doors, three grey lamps.
- `api-door`: the green lamp on the API door and the anonymous bead.
- `kubelet-door`: the green lamp on the kubelet door, and the two values read.
- `benchmark`: the clipboard, with the lamps unchanged.
- `versions`: three grey lamps, and the calendar with the band and the version marker outside it.
- `routine` and `recap`: three grey lamps and the dated board.

When numbered markers replace stickers, number the three doors, the clipboard, the calendar band and the board, so the caption list names each one.
