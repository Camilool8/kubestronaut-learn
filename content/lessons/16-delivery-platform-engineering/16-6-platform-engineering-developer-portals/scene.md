# Scene brief: 16.6 Platform engineering and developer portals

## Actors

| id | What it is | Box kind | Icon | Sticker |
|---|---|---|---|---|
| `dev` | The new developer, a small figure who travels from idea to production. Drawn at every step | `person` (NEW, asked for in 13.5) | none | `developer` ("developer") |
| `idea`, `prod` | The two end markers of the journey, on the left and the right of the stage | `config` | none | `idea` ("idea"), `production` ("production") |
| `signposts` | Twelve small chips, `sp-1`..`sp-12`, one per decision: Dockerfile, chart, pipeline, probes, requests, ServiceAccount, NetworkPolicy, logs, dashboard, alert, docs, owner. They carry no sticker; their names are in the captions list | `config` | none | none |
| `huts` | Three blocks for other teams, `hut-1`..`hut-3`, then a fourth, `hut-platform` | `controller` | none | `platformTeam` ("platform team") on `hut-platform` only |
| `road` | The paved path laid over the stage. From step `platform-team` in sections, complete from `golden-path` | `road` (NEW) | none | `goldenPath` ("golden path") from step `golden-path` |
| `door` | The gate at the start of the road, with three panels `panel-catalog`, `panel-templates`, `panel-docs`. From step `portal` | `gate` (NEW, asked for in 9.2) | none | `portal` ("portal"); on the panels `catalog` ("catalog"), `templates` ("templates"), `docs` ("docs") |
| `wires` | Three links from `door` to `git`, `pipe` and `cluster`. From step `portal` | links, style `selector` | none | none |
| `git` | The Git repositories behind the door | `storage` | none | `git` ("Git") |
| `pipe` | The pipeline behind the door | `conveyor` (NEW, asked for in 12.9) | none | `pipeline` ("pipeline") |
| `cluster` | The cluster behind the door | `node` (a group of nodes) | none | `cluster` ("cluster") |
| `bell` | An alert bell over one Pod. Step `catalog` only | `bell` (NEW, asked for in 15.5) | none | none |
| `pods` | A row of small Pods on the cluster, `pod-n`; one of them, `pod-owned`, is under the bell. Step `catalog` on | `pod` | `pod` | `owner` ("owner") on the hut that owns it |
| `dials` | Four dials beside the road, `dial-adoption`, then `dial-lead`, `dial-deploy` and one more, taken from lesson 15.5. From step `measure` | `gauge` (NEW dial) | none | `adoption` ("adoption"), `leadTime` ("lead time"), `deployFrequency` ("deploy frequency") |
| `ladder` | A short table with four rungs, from step `measure` | `mini-table` (already asked for) | none | one per rung: `provisional`, `operationalized`, `scalable`, `optimizing` |
| `counter` | The day counter, a sticker on the stage that reads the `days` count | none (a sticker) | none | `days` ("days") |

Labels `decisions`, `selfService` and `tickets` are in the label list. `decisions` names the second count. `selfService`
and `tickets` are the two ends of a line on the `ladder`: `tickets` beside the lowest rung and `selfService` beside the
highest.

NEW kind `person`: a figure for a human role, asked for in 13.5. `pod` and `node` are workloads and machines.

NEW kind `road`: a paved path laid over the stage, on which an actor travels quickly. Nothing existing shows a supported
route; a `link` joins two objects, but it does not carry a traveller.

NEW kind `gate`: a door with panels, asked for in 9.2. No existing kind has an opening or panels.

NEW kind `conveyor`: a belt that carries work from one end to the other, asked for in 12.9. `controller` reads as a thing
that keeps Pods running, not as a line that moves work along.

NEW kind `bell`: a bell that rings, asked for in 15.5. A sticker reads as a name, not as something that fires.

NEW kind `gauge`: a dial that shows one measured value, four of them here, asked for in 9.1 and 15.5. Nothing existing
shows a single measured value.

NEW kind `mini-table`: a small table of four rows, already asked for. A sticker holds one line, not four rungs in order.

Icons: only the existing `pod` icon is used. No NEW icon.

## Layout

Grid tiles, x to the right, y towards the viewer. The whole scene spans about 12 by 7 tiles, so it fits a phone.

- `idea`: at (0.3, 3.0), size 1.0 by 1.0. `prod`: at (10.7, 3.0), size 1.0 by 1.0.
- The plain runs between them, 9.4 tiles wide. `sp-1`..`sp-12`: each 0.5 by 0.5, in two rows of six. The first row at
  y = 2.2, x = 2.0, 3.6, 5.2, 6.8, 8.4, 9.6; the second row at y = 4.3 with the same x.
- `hut-1`, `hut-2`, `hut-3`: each 1.4 by 1.0, at (2.4, 0.2), (5.0, 0.2), (7.6, 0.2). `hut-platform`: at (9.6, 0.2),
  1.4 by 1.0. Step `platform-team` on.
- `road`: a band 1.0 wide from `idea` to `prod` along y = 3.0, through the middle of both rows of signposts, which sit on it
  from step `golden-path`. At step `platform-team` only sections of it exist; the rest is plain. `goldenPath` sticker at (5.5, 3.0).
- `dev`: size 0.8 by 0.8. In steps `open-country` and `platform-team` it stands at (0.5, 3.1) and zigzags between the
  signposts and huts. From step `golden-path` it stands on the road at (8.8, 3.1).
- `counter`: a sticker over `idea` at (0.3, 1.6), reading the days count.
- `door`: at (1.4, 2.6), size 0.6 wide by 1.8 tall, on the road, just after `idea`. Panels, each 0.5 by 0.5, stacked in
  its face: `panel-catalog` at (1.4, 2.6), `panel-templates` at (1.4, 3.2), `panel-docs` at (1.4, 3.8). Step `portal` on.
- `git`: at (1.4, 5.6), size 1.2 by 0.8. `pipe`: at (3.2, 5.6), size 2.4 by 0.8. `cluster`: at (6.4, 5.4), size 4.0 by
  1.2, with `pod-1`..`pod-6`, each 0.5 by 0.5, standing on it from x = 6.8, 7.4, 8.0, 8.6, 9.2, 9.8 at y = 5.6.
  Step `portal` on. `pod-owned` is `pod-3` at x = 8.0.
- `wires`: from `door`'s back, at (1.7, 4.4), to `git`, to the near end of `pipe` and to the near edge of `cluster`.
- `bell`: at (8.0, 4.7), size 0.6 by 0.6, over `pod-owned`. A line from it passes through `panel-catalog`, then to the
  owning team's hut, `hut-2`. Step `catalog` only.
- `dials`: each 0.9 by 0.9, at (2.0, 0.0), (3.0, 0.0), (4.0, 0.0), (5.0, 0.0), beside the road above the huts. The huts
  are dimmed. Step `measure` on.
- `ladder`: at (9.6, 1.4), size 1.8 by 1.6, four rows, the lowest at the bottom. Step `measure` on.

## Steps

"hidden" means not drawn. `dev`, `idea`, `prod` and `counter` are drawn at every step. "Plain" means no road.

| step | `signposts` | `huts` | `road` | `door`, `wires`, `git`, `pipe`, `cluster` | `bell`, `pods` | `dials`, `ladder` | `dev` | counts |
|---|---|---|---|---|---|---|---|---|
| `open-country` | twelve, standing on the plain | three, `hut-platform` hidden | none; plain | hidden | hidden | hidden | zigzags between signposts and huts, mid-way | days 30, decisions 12 |
| `platform-team` | twelve, on the plain | four, `hut-platform` labelled `platformTeam` | first sections laid, the rest plain | hidden | hidden | hidden | as `open-country` | 30, 12 |
| `golden-path` | twelve, now part of the road | four | complete from `idea` to `prod`, `goldenPath` sticker | hidden | hidden | hidden | on the road, near `prod` | 3, 2 |
| `portal` | part of the road | four | complete | drawn at the start of the road; three panels; wires to `git`, `pipe` and `cluster` | hidden | hidden | on the road | 3, 2 |
| `catalog` | part of the road | four, `hut-2` carries `owner` | complete | as `portal` | `bell` over `pod-owned` among the six Pods; line through `panel-catalog` to `hut-2` | hidden | on the road | 3, 2 |
| `measure` | part of the road | four, dimmed | complete | as `portal`, dimmed | hidden | four dials beside the road; ladder with four rungs | on the road | 3, 2 |
| `recap` | part of the road | four, full opacity | complete | as `portal`, full opacity | hidden | as `measure` | on the road | 3, 2 |

## Motion

Beat times use the engine's values: enter 940, show 560, hide 420, move 820, pulse 560, ready 520, terminate 560,
remove 560, stamp 400, shake 480, hop 420, dim 420, plus 120 between beats that run in order. Beats listed as
"together" start at the same moment. No step comes near 8000 ms.

### `open-country` -> `platform-team`

1. `enter` `hut-platform`: the fourth hut drops in at the right, with the `platformTeam` sticker (940 ms).
2. `show` `road` sections: the first sections of road appear one after the next, each starting 200 ms after the previous
   one starts, near `hut-platform` and `prod` (560 ms each), after beat 1 and a 120 ms gap. Four sections.
   Total about 2220 ms.

### `platform-team` -> `golden-path`

1. `show` `road` sections: the remaining sections appear, left to right, each starting 150 ms after the previous one
   starts (560 ms each), until the road is complete. The signposts become part of the road as it reaches them.
2. `stamp` the `goldenPath` sticker: it lands on the road (400 ms), after beat 1 and a 120 ms gap.
3. `move` `dev`: the developer walks the road from `idea` to near `prod` in a straight line (820 ms), after beat 2 and a
   120 ms gap. The counters fall from 30 to 3 and from 12 to 2 as it arrives.
   Total about 3700 ms.

### `golden-path` -> `portal`

1. `enter` `door`: the gate drops in at the start of the road, over `idea` side (940 ms).
2. `show` `panel-catalog`, `panel-templates` and `panel-docs`: the three panels appear on its face (560 ms), together,
   after beat 1 and a 120 ms gap.
3. `show` `git`, `pipe` and `cluster`: the three things behind the door appear (560 ms), together, after beat 2 and a
   120 ms gap.
4. `show` `wires`: the three wires appear from the door to each of them (560 ms), after beat 3 and a 120 ms gap.
   Total about 3380 ms.

### `portal` -> `catalog`

1. `show` `pod-1`..`pod-6`: the Pods appear on the cluster (560 ms), together.
2. `show` `bell` over `pod-owned`, then `shake` `bell`: the bell appears and rings (560 ms, then 480 ms), after beat 1
   and a 120 ms gap.
3. `pulse` `panel-catalog`: the catalog panel lights (560 ms), after beat 2 and a 120 ms gap.
4. `show` the line from `bell` through `panel-catalog` to `hut-2`, and the `owner` sticker on `hut-2` (560 ms),
   together, after beat 3 and a 120 ms gap.
   Total about 3200 ms.

### `catalog` -> `measure`

1. `hide` `bell`, the line and `pod-1`..`pod-6`: the alert and its trace fade (420 ms), together.
2. `dim` `huts`, `door`, `wires`, `git`, `pipe` and `cluster`: they fade to 0.4 (420 ms), together with beat 1.
3. `show` `dials`: the four dials appear beside the road, one after the next, each starting 200 ms after the previous
   one starts (560 ms each), after beats 1 and 2 and a 120 ms gap.
4. `show` `ladder` with its four rungs and stickers (560 ms), after beat 3 and a 120 ms gap.
   Total about 2300 ms.

### `measure` -> `recap`

1. `undim` `huts`, `door`, `wires`, `git`, `pipe` and `cluster`: everything returns to full opacity (420 ms). Nothing
   else moves.

## Counts and labels

Two counts, both on the stage line:

- Days (`days`): "Days from idea to production", limit 30. It reads 30 at the first two steps and 3 from `golden-path` on.
- Decisions (`choices`): "Decisions the developer makes alone", limit 12. It reads 12 at the first two steps and 2 from
  `golden-path` on.

Scene labels, all 24 keys in `lesson.yaml`: `developer` on `dev`; `idea` and `production` on the end markers;
`platformTeam` on `hut-platform`; `goldenPath` on `road`; `portal` on `door`; `catalog`, `templates` and `docs` on the
panels; `owner` on `hut-2`; `days` on `counter`; `decisions` on the second count; `selfService` and `tickets` at the
two ends of the ladder; `git`, `pipeline` and `cluster` on the three things behind the door; `adoption`, `leadTime` and
`deployFrequency` on three of the dials; `provisional`, `operationalized`, `scalable` and `optimizing` on the four rungs.

## Must not show

- A wall beside the road that stops a team leaving it.
- The portal running workloads itself: the wires reach Git, the pipeline and the cluster, and no Pod is drawn inside the
  door.
- A real company's logo.

## Reduced motion and small screens

Each step still shows the plain or the road, where the developer is and both counters. With no animation and with
numbered markers in place of stickers:

- `open-country`: the plain with twelve signposts and three huts. The developer is among the signposts. The counters read 30 and 12.
- `platform-team`: the same plain with a fourth hut and the first sections of road. The counters read 30 and 12.
- `golden-path`: the complete road under all twelve signposts, with the developer on it. The counters read 3 and 2.
- `portal`: the road with the door at its start, three panels, and wires to Git, the pipeline and the cluster. The counters
  read 3 and 2.
- `catalog`: the bell over one Pod, and a line through the catalog panel to a team hut. The counters read 3 and 2.
- `measure`: the road with four dials and a ladder of four rungs. The counters read 3 and 2.
- `recap`: the road, the door, the dials and the ladder, with the developer on the road.
