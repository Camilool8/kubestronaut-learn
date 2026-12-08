# Scene brief: 19.8 AI conformance and the AI community

## Actors

| id | What it is | Box kind | Icon | Sticker |
|---|---|---|---|---|
| `cluster-a`, `cluster-b` | Two cluster outlines side by side. Step `gap` only | `boundary` (NEW, already asked for) | none | `certifiedKubernetes`, one conformant sticker on each |
| `workload-a` | The AI workload inside `cluster-a`, ready. Step `gap` | `pod` | `pod` | `aiWorkload` |
| `workload-b` | The same AI workload inside `cluster-b`, in the `failed` state (red light, crossed out). Step `gap` | `pod` | `pod` | `aiWorkload` |
| `board` | The checklist: one plate that holds the headings and the 15 tiles. From `programme` to the end | `checklist-board` (NEW) | none | none |
| `col-1` to `col-6` | The six column headings: accelerators, networking, scheduling, observability, security, operator. From `programme` | `config` | none | `accelerators`, `networking`, `scheduling`, `observability`, `security`, `operator` |
| `legend-must`, `legend-should` | Two small chips that say what the two lit colours mean. `legend-must` from `must`, `legend-should` from `should` | `config` | none | `must`, `should` |
| `t-driver` | Tile: driver and runtime management. SHOULD | `checklist-board` tile (NEW) | none | none (the blueprint gives no lesson) |
| `t-gpu-sharing` | Tile: GPU sharing. SHOULD | tile | none | `lesson` with n = "19.2" |
| `t-virtual` | Tile: virtualized accelerator. SHOULD | tile | none | none |
| `t-inference` | Tile: inference traffic through Gateway API. MUST | tile | none | `lesson` with n = "7.2, 19.6" |
| `t-gaie` | Tile: Gateway API Inference Extension. SHOULD | tile | none | `lesson` with n = "19.6" |
| `t-hpn` | Tile: high-performance networking. SHOULD | tile | none | none |
| `t-disagg` | Tile: disaggregated inference. SHOULD | tile | none | none |
| `t-gang` | Tile: gang scheduling. MUST | tile | none | `lesson` with n = "10.6, 19.4" |
| `t-cluster-as` | Tile: cluster autoscaling. MUST | tile | none | `lesson` with n = "11.4, 19.5" |
| `t-pod-as` | Tile: Pod autoscaling. MUST | tile | none | `lesson` with n = "11.1, 19.5" |
| `t-accel-metrics` | Tile: accelerator metrics. MUST | tile | none | `lesson` with n = "15.2" |
| `t-ai-metrics` | Tile: AI service metrics. MUST | tile | none | `lesson` with n = "15.2" |
| `t-secure-accel` | Tile: secure accelerator access. MUST | tile | none | `lesson` with n = "19.2, 19.3" |
| `t-sandbox` | Tile: workload sandboxing. SHOULD | tile | none | `lesson` with n = "12.8" |
| `t-operator` | Tile: robust controller (a complex AI operator). MUST | tile | none | `lesson` with n = "13.2" |
| `vendor`, `reviewer` | Two people. Step `how` only | `person` (NEW, asked for in 13.5) | none | `vendor`, `reviewer` |
| `sheet` | A small copy of the filled board that travels from the vendor to the reviewer. Step `how` | `checklist-board` (NEW), small | none | none |
| `badge` | The certification card: a small flat card. From `how` to `read` | `config` | none | `badge` (reads "certification"), with `version` and `oneYear` under it. No number of any kind |
| `magnifier` | A magnifier ring over the certification card. Step `read` | sticker only | none | three rows: `product`, `version`, `configuration` |
| `speedometer` | A gauge beside the certification card, crossed out. Step `read` | `gauge` (NEW, asked for in 9.1) | none | `notMeasured` |
| `table-dm`, `table-batch` | One small table per working group. From `community` | `mini-table` (NEW, asked for earlier) as a `config` card | none | `workingGroup` with `deviceManagement` or `batch` |
| `links-dm`, `links-batch` | Dashed lines from each table to the board tiles on its topic: `table-dm` to `t-driver`, `t-gpu-sharing`, `t-virtual` and `t-secure-accel`; `table-batch` to `t-gang`, `t-cluster-as` and `t-pod-as`. From `community` | link `selector` | none | none |

NEW kind `checklist-board`: a plate with a grid of small tiles in labelled columns. Each tile is an empty dashed
outline when off, and lights in one of two colours: a solid fill with a solid rim for MUST, a lighter fill with a
dashed rim for SHOULD, so the two never differ by colour alone. Nothing existing shows a list of requirements being
met: a `config` card is a setting a Pod reads, and a Pod light says one Pod is ready.

NEW kinds `boundary`, `person`, `gauge`, `mini-table`: already asked for in earlier lessons (the names are reused here,
nothing new is added).

Icons: none are needed. `pod` exists. No NEW icon.

Note on the magnifier: the `product` label key now exists in `lesson.yaml` and `en.yaml`.

## Layout

Grid tiles, x to the right, y towards the viewer. The whole scene spans about 12 by 9 tiles, so it fits a phone.

- Steps `gap` only: `cluster-a` at (0.4, 2.2), 5.2 by 4.2; `cluster-b` at (6.4, 2.2), 5.2 by 4.2. `workload-a` at (2.4, 3.8) and `workload-b` at (8.4, 3.8), each 1.0 by 1.0.
- `board`: at (0.6, 1.0), 10.9 by 6.2.
- `legend-must`: at (0.9, 0.1), 2.0 by 0.7. `legend-should`: at (3.2, 0.1), 2.0 by 0.7.
- `col-1` to `col-6`: at y 1.3, x = 0.9 + 1.75 × (n − 1), each 1.55 by 0.7.
- Tiles are 1.55 by 0.9, in the column of their area at x = 0.9 + 1.75 × (column − 1). Rows at y 2.3, 3.4, 4.5 and 5.6.
  - Column 1 (accelerators): `t-driver` row 1, `t-gpu-sharing` row 2, `t-virtual` row 3.
  - Column 2 (networking): `t-inference` row 1, `t-gaie` row 2, `t-hpn` row 3, `t-disagg` row 4.
  - Column 3 (scheduling): `t-gang` row 1, `t-cluster-as` row 2, `t-pod-as` row 3.
  - Column 4 (observability): `t-accel-metrics` row 1, `t-ai-metrics` row 2.
  - Column 5 (security): `t-secure-accel` row 1, `t-sandbox` row 2.
  - Column 6 (operator): `t-operator` row 1.
- `vendor`: at (0.6, 7.5), 1.0 by 1.0. `reviewer`: at (10.4, 7.5), 1.0 by 1.0.
- `sheet`: starts at (2.0, 7.7), 1.8 by 1.1, and moves to (8.0, 7.7).
- `badge`: enters at (8.8, 7.7), 1.4 by 0.9, then moves to (2.0, 7.7). At `read` it moves to (3.6, 7.6) and stays there.
- `magnifier`: its ring is centred over `badge`, 1.6 by 1.6, with its sticker above. `speedometer`: at (6.0, 7.6), 1.2 by 1.0, with the strike across it.
- `table-dm`: at (0.9, 7.6), 2.8 by 1.2. `table-batch`: at (8.4, 7.6), 2.8 by 1.2.
- Links: `table-dm` runs up to the four tiles listed; `table-batch` runs up to the three. Lines are `selector` (dashed, ink).

## Steps

"hidden" means not drawn. "off" means the tile is an empty dashed outline.

| step | `cluster-n`, `workload-n` | `board`, `col-n` | tiles | `legend-n` | `vendor`, `reviewer`, `sheet` | `badge`, `magnifier`, `speedometer` | `table-n`, `links-n` | counts |
|---|---|---|---|---|---|---|---|---|
| `gap` | both clusters with the conformant sticker; `workload-a` ready; `workload-b` failed | hidden | hidden | hidden | hidden | hidden | hidden | must 0, should 0 |
| `programme` | hidden | drawn, six headings | all 15 off | hidden | hidden | hidden | hidden | 0, 0 |
| `must` | hidden | stay | the 8 MUST tiles lit solid with their lesson stickers; the 7 SHOULD tiles off | `legend-must` | hidden | hidden | hidden | 8, 0 |
| `should` | hidden | stay | all 15 lit; the 7 SHOULD tiles with a dashed rim and a lighter fill | both | hidden | hidden | hidden | 8, 7 |
| `how` | hidden | stay, dimmed to 0.4 | stay | both, dimmed | both people; `sheet` at the reviewer, then hidden | `badge` at the vendor | hidden | 8, 7 |
| `read` | hidden | stay, undimmed | stay | both | hidden | `badge` in the middle, `magnifier` over it, `speedometer` crossed out | hidden | 8, 7 |
| `community` | hidden | stay | stay | both | hidden | hidden | both tables; 7 lines | 8, 7 |
| `recap` | hidden | stay | stay | both | hidden | hidden | stay | 8, 7 |

## Motion

Beat times use the engine's values: enter 940, show 560, hide 420, move 820, pulse 560, ready 520, terminate 560,
remove 560, stamp 400, shake 480, hop 420, dim 420, plus 120 between beats that run in order. Beats marked "together"
start at the same moment. Where a beat names several actors, they start 200 ms apart, except tiles and links, which
start 120 ms apart. No step comes near 8000 ms. Step `gap` is a resting state: nothing plays into it.

### `gap` -> `programme`

1. `hide` `workload-a`, `workload-b`: the two Pods fade out (420 ms). Together with beat 2.
2. `hide` `cluster-a`, `cluster-b`: the two clusters fade out (420 ms). Together with beat 1.
3. `enter` `board`: the empty board drops in (940 ms), after beats 1 and 2 and a 120 ms gap.
4. `show` `col-1` to `col-6`: the six headings appear left to right, 200 ms apart (last ends 1560 ms), after beat 3 and a 120 ms gap.
5. `show` all 15 tiles as empty outlines: each column's tiles start 120 ms apart as its heading appears, so the tiles overlap beat 4.

### `programme` -> `must`

1. `show` `legend-must`: the MUST chip appears (560 ms).
2. `stamp` `t-inference`, `t-gang`, `t-cluster-as`, `t-pod-as`, `t-accel-metrics`, `t-ai-metrics`, `t-secure-accel`, `t-operator`: each MUST tile lights in the solid colour, in column order, 200 ms apart (last ends 1800 ms), after beat 1 and a 120 ms gap. Each tile's lesson sticker comes with its stamp.

### `must` -> `should`

1. `show` `legend-should`: the SHOULD chip appears (560 ms).
2. `stamp` `t-driver`, `t-gpu-sharing`, `t-virtual`, `t-gaie`, `t-hpn`, `t-disagg`, `t-sandbox`: each SHOULD tile lights in the second colour with the dashed rim, in column order, 200 ms apart (last ends 1600 ms), after beat 1 and a 120 ms gap. Lesson stickers come with the stamp where a tile has one.

### `should` -> `how`

1. `dim` `board`, with its headings, tiles and chips (420 ms). Together with beat 2.
2. `enter` `vendor`, `reviewer`: the two people drop in at the ends of the bottom row, 200 ms apart (last ends 1140 ms). Together with beat 1.
3. `enter` `sheet`: the small copy of the filled board appears beside the vendor (940 ms), after beat 2 and a 120 ms gap.
4. `move` `sheet`: it travels to the reviewer (820 ms), after beat 3 and a 120 ms gap.
5. `pulse` `reviewer`: the reviewer checks it (560 ms), after beat 4 and a 120 ms gap.
6. `hide` `sheet`: the copy fades out (420 ms). Together with beat 5.
7. `enter` `badge`: the certification card appears beside the reviewer (940 ms), after beat 5 and a 120 ms gap.
8. `move` `badge`: it travels back to the vendor along a low arc (820 ms), after beat 7 and a 120 ms gap.

### `how` -> `read`

1. `undim` `board`, with its headings, tiles and chips (420 ms). Together with beat 2.
2. `hide` `vendor`, `reviewer`: the people fade out (420 ms). Together with beat 1.
3. `move` `badge`: it slides to the middle of the bottom row (820 ms), after beats 1 and 2 and a 120 ms gap.
4. `show` `magnifier`: the ring and its three rows appear over the certification card (560 ms), after beat 3 and a 120 ms gap.
5. `show` `speedometer`: the gauge appears beside the certification card (560 ms), after beat 4 and a 120 ms gap.
6. `stamp` the strike across `speedometer` (400 ms), after beat 5 and a 120 ms gap.

### `read` -> `community`

1. `hide` `magnifier`, `speedometer`, `badge`: all three fade out (420 ms), together.
2. `show` `table-dm`, `table-batch`: the two tables appear, 200 ms apart (last ends 760 ms), after beat 1 and a 120 ms gap.
3. `show` `links-dm` (four lines), then `links-batch` (three lines), 120 ms apart, after beat 2 and a 120 ms gap. Each line is a dashed `selector` link.

### `community` -> `recap`

1. `pulse` `table-dm`, `table-batch`: both tables swell once (560 ms), together. They mark the places to follow; nothing else changes.

## Counts and labels

Counts on the stage, two:

- `must`: requirements marked MUST, limit 8, in the v1.37 checklist. 0, 0, 8 from `must` on.
- `should`: requirements marked SHOULD, limit 7. 0 until `should`, then 7.

Scene labels: `certifiedKubernetes`, `aiWorkload`, `accelerators`, `networking`, `scheduling`, `observability`, `security`,
`operator`, `must`, `should`, `lesson` (with the number as `{n}`), `product`, `vendor`, `reviewer`, `badge`, `version`,
`configuration`, `oneYear`, `notMeasured`, `workingGroup`, `deviceManagement`, `batch`.

## Must not show

- A vendor's name or logo, on the vendor, the certification card or anywhere else.
- A SHOULD tile in the MUST colour, or a MUST tile with a dashed rim. The colours are never the only difference.
- A performance number on the certification card, or on the crossed-out speedometer. The certification card carries a version and a validity of one year, nothing else.
- Requirement names or levels beyond those in this brief, drawn on the tiles.
- Which cluster in `gap` failed or why: the diagram shows only that the workload works on one and not on the other.

## Reduced motion and small screens

Every step still shows the board with the tiles lit so far and the two counters.

- `gap`: the two clusters with the same conformant sticker, `workload-a` ready and `workload-b` crossed out. No board.
- `programme`: the board with six headings and 15 empty tiles. Counters 0 and 0.
- `must`: the 8 MUST tiles lit in the solid colour with their lesson numbers; the rest empty. Counters 8 and 0.
- `should`: all 15 tiles lit, MUST solid and SHOULD lighter with a dashed rim. Counters 8 and 7.
- `how`: the board dimmed, the vendor and reviewer, and the certification card with a version and a validity of one year next to the vendor. The copy of the board is not needed.
- `read`: the board, the certification card with the magnifier's three rows, and the crossed-out speedometer.
- `community`: the board, the two tables and their lines to the tiles. On a small screen numbered markers on the tables list the working groups in the caption list.
- `recap`: the same as `community`.
