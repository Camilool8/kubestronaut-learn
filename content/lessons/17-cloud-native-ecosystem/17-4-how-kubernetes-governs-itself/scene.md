# Scene brief: 17.4 How Kubernetes governs itself

## Actors

| id | What it is | Box kind | Icon | Sticker |
|---|---|---|---|---|
| `map` | The project's outline, divided into six labelled regions `r-node`, `r-network`, `r-storage`, `r-scheduling`, `r-auth`, `r-apps`. An item can be placed in a region | `region-map` (NEW) | none | `sigNode`, `sigNetwork`, `sigStorage`, `sigScheduling`, `sigAuth`, `sigApps`, one per region |
| `wg` | A dotted region that spans two SIG regions (`r-node` and `r-network`). Step `wgs` on | `boundary` (already asked for), dotted | none | `workingGroup` ("a working group") |
| `steering` | A small region at the top of the map. Step `wgs` on | a small `region-map` region | none | `steeringCommittee` ("Steering Committee") |
| `idea` | The idea card. Steps `no-boss` to `sigs`; replaced by `kep` at `kep` | `config` | none | `podSnooze` ("pod snooze") |
| `kep` | A document with four short numbered section lines and a stamp. Steps `kep` on, in `r-node` | `config`, drawn as a document | none | `kep` ("KEP"); stamp `approved` ("approved by SIG Node") |
| `calendar` | A strip of five release cells, numbered 1 to 5, along the bottom, with a start tick for the idea. A marker shows the current release | `mini-table` (already asked for) | none | `release` ("release") |
| `gates` | Three gates standing on the calendar: `gate-alpha` in cell 2, `gate-beta` in cell 3, `gate-stable` in cell 4. Step `alpha-beta-ga` on | `gate` (asked for in 9.2) | none | `alpha`, `beta`, `stable`; under them `offByDefault` on `gate-alpha`, `onByDefault` on `gate-beta`, `featureGate` on the group |
| `feature` | The feature card, the `kep` document after it enters the calendar; it passes the gates. Its sticker changes with its stage | `config` | none | `alpha`, `beta` or `stable` as it passes each gate |
| `train` | A row of release cars, `car-1`..`car-5`, one above each calendar cell. Step `release` on | `conveyor` (asked for in 12.9) | none | `nextRelease` on `car-5`; `enhancementsFreeze` and `codeFreeze` on two marks near the start of the train |
| `late` | A second feature card that is not ready in time. Step `release` only | `config` | none | none |

NEW kind `region-map`: an outline divided into labelled regions in which an item can be placed. A `namespace` plate holds objects, but it is a single container drawn as a plate, not several regions of one outline with items moving between them.

`boundary`, `mini-table`, `gate` and `conveyor` are asked for in earlier lessons; no new kind beyond `region-map`. No NEW icon: no actor carries an icon.

All six regions are SIGs on the community's SIG list (checked 2026-12-03): Node, Network, Storage, Scheduling, Auth and Apps.

## Layout

Grid tiles, x to the right, y towards the viewer. The whole scene spans about 12 by 8 tiles.

- `map`: at (0.0, 0.0), size 12.0 by 5.0. Six regions in two rows of three, each 3.6 by 1.8, at x = 0.4, 4.2, 8.0 and y = 1.0 (`r-node`, `r-network`, `r-storage`) and y = 3.0 (`r-scheduling`, `r-auth`, `r-apps`).
- `steering`: at (4.6, 0.0), size 2.8 by 0.8, on the top edge of the map. Step `wgs` on.
- `wg`: at (0.4, 0.8), size 7.4 by 2.2, dotted, covering `r-node` and `r-network`. Step `wgs` on.
- `idea`: 1.2 by 0.8. At step `no-boss` at (5.4, -1.2), outside the map. At `sigs` at (1.2, 1.5), inside `r-node`.
- `kep`: 1.4 by 1.0, at (1.1, 1.4), inside `r-node`. Step `kep` on, taking the place of `idea`.
- `calendar`: at (0.4, 6.4), size 11.2 by 0.8. Five cells, each 2.0 by 0.8, at x = 1.4, 3.4, 5.4, 7.4, 9.4; the start tick at x = 0.8. Step `kep` on.
- `gates`: `gate-alpha`, `gate-beta`, `gate-stable`, each 0.6 wide by 1.2 tall, at (4.1, 5.0), (6.1, 5.0) and (8.1, 5.0), standing on the calendar inside cells 2, 3 and 4. Step `alpha-beta-ga` on.
- `feature`: 1.0 by 0.8. At step `kep` on `calendar` cell 1, at (1.9, 5.5). It moves along the strip to cell 4 at (7.9, 5.5) at step `alpha-beta-ga`, and to cell 5 at step `release`.
- `train`: five cars, each 1.8 by 0.8, at y = 7.4, below the calendar, x = 1.5, 3.5, 5.5, 7.5, 9.5. Step `release` on.
- `late`: 1.0 by 0.8, at (7.9, 5.5) at step `release`, then at (9.9, 5.5).

## Steps

"Hidden" means not drawn.

| step | `map` | `wg`, `steering` | `idea` | `kep` | `calendar`, `gates`, `train` | `feature` | counts |
|---|---|---|---|---|---|---|---|
| `no-boss` | outline only, no regions | hidden | outside the outline, sticker `podSnooze` | hidden | hidden | hidden | releases 0, stages 0 |
| `sigs` | six labelled regions | hidden | inside `r-node` | hidden | hidden | hidden | 0, 0 |
| `wgs` | six regions | both drawn: dotted `wg` over two SIGs, `steering` at the top | inside `r-node` | hidden | hidden | hidden | 0, 0 |
| `kep` | six regions | drawn | replaced by `kep` | document in `r-node` with stamp `approved` | `calendar` drawn, marker at release 1; no gates, no train | hidden | 1, 0 |
| `alpha-beta-ga` | six regions | drawn | hidden | document stays in `r-node` | marker at release 4; three gates standing | on the calendar, past all three gates, sticker `stable`; one gate passed per release | 4, 3 |
| `release` | six regions | drawn | hidden | stays | marker at release 5; train of five cars, marks `enhancementsFreeze` and `codeFreeze` | at cell 5 with `late` beside it | 5, 3 |
| `recap` | six regions | drawn | hidden | stays | as `release` | at cell 5, `stable` | 5, 3 |

## Motion

Beat times use the engine's values: enter 940, show 560, hide 420, move 820, pulse 560, ready 520, terminate 560, remove 560, stamp 400, shake 480, hop 420, dim 420, plus 120 between beats that run in order. Beats listed as "together" start at the same moment. No step comes near 8000 ms.

### `no-boss` -> `sigs`

1. `show` `map` regions `r-node`..`r-apps`: the six regions appear one after the next, each starting 150 ms after the previous one starts (560 ms each). The beats overlap.
2. `move` `idea`: the card travels into `r-node` (820 ms), after beat 1 and a 120 ms gap. Total about 2500 ms.

### `sigs` -> `wgs`

1. `show` `wg`: the dotted region appears over `r-node` and `r-network` (560 ms).
2. `show` `steering`: the small region appears at the top (560 ms), after beat 1 and a 120 ms gap. Total about 1240 ms.

### `wgs` -> `kep`

1. `hide` `idea`: the card fades (420 ms).
2. `show` `kep`: the document appears in its place (560 ms), together with beat 1.
3. `stamp` `kep` stamp `approved`: it lands on the document (400 ms), after beat 2 and a 120 ms gap.
4. `show` `calendar`: the strip appears with the marker at release 1 (560 ms), after beat 3 and a 120 ms gap. Total about 1660 ms.

### `kep` -> `alpha-beta-ga`

1. `show` `gates`: the three gates appear on the calendar, one after the next, each starting 150 ms after the previous one starts (560 ms each).
2. `show` `feature`: the feature card appears on cell 1 (560 ms), after beat 1 and a 120 ms gap.
3. `move` `feature`: it travels to cell 2 and through `gate-alpha`, sticker `alpha` (820 ms), after beat 2 and a 120 ms gap. The marker moves to release 2.
4. `move` `feature`: it travels to cell 3 and through `gate-beta`, sticker `beta` (820 ms), after beat 3 and a 120 ms gap. The marker moves to release 3.
5. `move` `feature`: it travels to cell 4 and through `gate-stable`, sticker `stable` (820 ms), after beat 4 and a 120 ms gap. The marker moves to release 4. Each move passes one gate. The counts rise as each gate is passed. Total about 4900 ms.

### `alpha-beta-ga` -> `release`

1. `show` `train` cars `car-1`..`car-5` and the `enhancementsFreeze` and `codeFreeze` marks: each starting 150 ms after the previous one starts (560 ms each).
2. `move` `feature`: it moves from cell 4 to cell 5 (820 ms), after beat 1 and a 120 ms gap.
3. `show` `late`: the second feature card appears on cell 4 (560 ms), after beat 2 and a 120 ms gap.
4. `move` `car-4`..`car-5`: the cars pass along the calendar (820 ms), after beat 3 and a 120 ms gap. `late` stays and misses `car-4`.
5. `move` `late`: it moves to cell 5 and boards `car-5`, sticker `nextRelease` (820 ms), after beat 4 and a 120 ms gap. The marker moves to release 5. Total about 5400 ms.

### `release` -> `recap`

1. `pulse` `calendar`: the strip pulses once (560 ms). Nothing else moves.

## Counts and labels

Two counts on the stage line:

- Releases (`releases`): "Releases since the idea was proposed", limit 5. It reads 0 for the first three steps, 1 at `kep`, 4 at `alpha-beta-ga` and 5 from `release` on.
- Stages passed (`gates`): "Stages passed", limit 3. It reads 0 until `alpha-beta-ga`, then 3.

Scene labels, all 21 keys in `lesson.yaml`: `sigNode`, `sigNetwork`, `sigStorage`, `sigScheduling`, `sigAuth` and `sigApps` on the six regions; `workingGroup` on `wg`; `steeringCommittee` on `steering`; `podSnooze` on `idea`; `kep` on the document; `approved` on its stamp; `alpha`, `beta` and `stable` on the three gates and on the feature as it passes them; `featureGate` on the gate group; `offByDefault` under `gate-alpha`; `onByDefault` under `gate-beta`; `release` on the calendar; `enhancementsFreeze` and `codeFreeze` on two marks at the start of the train; `nextRelease` on `car-5`.

## Must not show

- A real KEP number.
- A feature passing two gates in one release.
- A company logo owning a region.

## Reduced motion and small screens

Each step still shows the map, where the feature is and which gates it has passed. With no animation and with numbered markers in place of stickers:

- `no-boss`: the empty outline, with the idea card outside it. Releases 0, stages 0.
- `sigs`: the six labelled regions, with the idea card in SIG Node.
- `wgs`: the same, with the dotted working group over two SIGs and the Steering Committee at the top.
- `kep`: the document with its stamp in SIG Node, and the calendar at release 1. Releases 1, stages 0.
- `alpha-beta-ga`: the calendar at release 4, with three gates passed and the feature labelled stable. Releases 4, stages 3.
- `release`: the train of five cars, with one feature card that missed a car and boarded the next. Releases 5, stages 3.
- `recap`: the map, the stable feature on the calendar at release 5, and the train.
