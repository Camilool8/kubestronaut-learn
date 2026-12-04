# Scene brief: 18.4 Multi-tenancy patterns

Four floor plans of the same office building, drawn top-down in a row, and six teams that move in. Two meters per plan
say what one team can do to another and how much the platform team must run. Neither meter reads zero on any plan.

## Actors

| id | What it is | Box kind | Icon | Sticker |
|---|---|---|---|---|
| `plan-rooms` | First floor plan: one floor that holds six team areas. It is the namespace pattern. Drawn from step `question` | `floor-plan` (NEW) | none | `roomPerTeam` ("A room per team") |
| `plan-open` | Second floor plan: one open floor with desks grouped by team, no fences. Drawn from step `question`. Its six desks show at step `choose` | `floor-plan` (NEW) | none | `openFloor` ("One open floor") |
| `plan-virtual` | Fourth plan, between the second and the third: rooms on one floor, each with a small ceiling. Enters at step `virtual` | `floor-plan` (NEW) | none | `virtualControlPlane` ("Virtual control plane per team") |
| `plan-buildings` | Third floor plan: one small building per team. Drawn from step `question`. Moves right at step `virtual` to make room | `floor-plan` (NEW) | none | `buildingPerTeam` ("A building per team") |
| `teams` | Six person tokens in six colours, each with a numeral 1 to 6 so colour is never the only mark. Token 1 is blue. They wait above the plans, then move into `plan-rooms`, then into `plan-buildings` | `token` (NEW, asked for in 13.5) | none | none |
| `fences` | Six boundaries, one around each team area of `plan-rooms`. Each takes its team's colour. The first carries the `teamBlue` sticker | `boundary` (asked for earlier) | none | `teamBlue` ("team-blue") on the first fence only |
| `badges` | Four small stickers on each fence of `plan-rooms`: `psa`, `quota`, `network`, `rbac` | none | none | `psa`, `quota`, `network`, `rbac` |
| `ceiling` | A shared band hovering above `plan-rooms`, the full width of the plan | `layer` (NEW, asked for in 12.8) | none | `sharedCeiling` ("shared by all") on the band; `crds`, `nodes`, `apiServer` on three parts of it |
| `buildings` | Six small control-plane blocks, one per team, in `plan-buildings`. Each takes its team's colour | `control-plane` (NEW, asked for earlier) | none | none |
| `platform` | One person token, different from the team tokens (a taller figure, no numeral). It runs between the six buildings | `token` (NEW) | none | `platformTeam` ("platform team") |
| `rooms` | Six rooms on the floor of `plan-virtual`, each in its team's colour, each under a small ceiling of its own | `boundary` | none | none |
| `mini-ceilings` | Six small bands, one over each room of `plan-virtual`. They are separate from each other, and the floor is not | `layer` (NEW) | none | none |
| `meters` | Two dials per plan, eight in all: `meter-affect` and `meter-operate` on each of the four plans | `gauge` (NEW, asked for in 9.1) | none | `canAffectOthers` ("can affect others") and `thingsToOperate` ("things to operate") on the first plan's pair only; the other pairs repeat the dials without text |
| `mix-mark` | A dashed outline drawn round `plan-rooms` and round one building of `plan-buildings`, with one sticker. Step `choose` | none (a highlight outline, drawn with the dashed ghost line style) | none | `mixed` ("a mix") |

NEW kind `floor-plan`: a top-down outline of a building floor that holds team areas. A `node` plate with namespace
plates on it would read as machines and Pods, and this scene is about who lives where, not about scheduling.

NEW kind `token` (a person): asked for in 13.5. Nothing existing stands for a team or the platform team as people.

NEW kind `layer` (a shared band): asked for in 12.8. Nothing existing is drawn across the top of a group of blocks to
say that all of them share it.

NEW kind `gauge` (a dial): asked for in 9.1. Nothing existing shows a measured value; `storage` reads as a volume.

NEW kind `control-plane` and kind `boundary`: already asked for in earlier lessons. Reuse the same drawings.

NEW highlight outline (`mix-mark`): the orange dashed outline already means "traffic goes here" for a Service, so it
cannot be reused. This one uses the ink dashed ghost line and a sticker.

Icons: none are needed. No NEW icon.

## Layout

Grid tiles, x to the right, y towards the viewer. The whole scene spans about 12 by 8 tiles, so it fits a phone. All
four plans are the same size, 2.7 by 2.7 tiles.

- `teams`: six tokens, each 0.5 by 0.5, in a row at y = 0.2, x = 3.2, 4.0, 4.8, 5.6, 6.4, 7.2 while they wait.
- `plan-rooms`: at (0.5, 2.0). `plan-open`: at (3.4, 2.0). `plan-virtual`: at (6.3, 2.0), absent until step `virtual`.
  `plan-buildings`: at (6.3, 2.0) until step `virtual`, then at (9.2, 2.0).
- `fences`: six areas in a grid of 3 columns by 2 rows inside `plan-rooms`, each 0.7 wide by 1.0 deep, at x = 0.65, 1.45, 2.25 and
  y = 2.3, 3.5 (a 0.1 gap between them). The `teams` stand inside them, each
  0.4 by 0.4, near the front.
- `badges`: four stickers per fence. They are stacked on the fence's front edge, so a phone shows them as a short strip.
- `ceiling`: at (0.5, 1.1), size 2.7 by 0.6, above `plan-rooms` and clear of every fence, with 0.3 tile of air between
  it and the fences' top edge. Its three stickers sit at x = 0.8, 1.6, 2.4.
- `plan-open` desks: six small team-coloured blocks, each 0.5 by 0.5, in a grid of 3 by 2 at (3.65, 2.5), no fences.
- `buildings`: six, each 0.65 by 0.65, in a grid of 3 columns by 2 rows inside `plan-buildings`, at offsets 0.25, 1.0
  and 1.75 across and 0.3 and 1.3 down. The `teams` stand beside them, at the front edge.
- `platform`: 0.5 by 0.7, at the front edge of `plan-buildings`. Its path runs along the front of the six buildings, left
  to right.
- `plan-virtual` rooms: six, each 0.7 by 0.9, in a grid of 3 by 2 at (6.45, 2.3). `mini-ceilings` above each room, each 0.7
  by 0.2, 0.15 tile above its room.
- `meters`: eight dials, each 0.8 by 0.8, at y = 5.3, two under each plan, at the plan's x + 0.3 and x + 1.5.
- `mix-mark`: an outline round `plan-rooms` (0.4 beyond its edge) and a small one round the first building. No link
  line joins them.

No link style is used. The six team colours must also differ by numeral.

## Steps

"hidden" means not drawn. Meter states are reading levels only, never numerals.

| step | plans | `teams` | `fences`, `badges` | `ceiling` | `buildings`, `platform` | `plan-virtual` rooms, `mini-ceilings` | `meters` | `mix-mark` |
|---|---|---|---|---|---|---|---|---|
| `question` | `plan-rooms`, `plan-open`, `plan-buildings` drawn, empty | six waiting in a row above | hidden | hidden | hidden | `plan-virtual` hidden | hidden | hidden |
| `namespace-per-team` | same | in the six areas of `plan-rooms` | six fences, each with its four badges; `teamBlue` on the first | hidden | hidden | hidden | hidden | hidden |
| `what-leaks` | same | stay | stay | drawn over `plan-rooms`, with its three stickers | hidden | hidden | hidden | hidden |
| `cluster-per-team` | same | in the six buildings of `plan-buildings` | stay, areas empty | stays | six buildings; `platform` drawn and runs between them | hidden | hidden | hidden |
| `virtual` | four plans; `plan-buildings` at its new place | stay in their buildings | stay | stays | stay | `plan-virtual` drawn with six rooms, each under its small ceiling | hidden | hidden |
| `choose` | four plans | stay | stay | stays | stay | stay | all eight drawn, each pair above zero | drawn |
| `recap` | four plans | stay | stay | stays | stay | stay | stay | hidden |

Meter readings at `choose`: `plan-rooms`: affect medium, operate low. `plan-open`: affect high, operate low.
`plan-virtual`: affect low, operate medium. `plan-buildings`: affect low, operate high. None is at the bottom.
`plan-open` shows its six desks from this step on.

## Motion

Beat times use the engine's values: enter 940, show 560, hide 420, move 820, pulse 560, ready 520, terminate 560,
remove 560, stamp 400, shake 480, hop 420, dim 420, plus 120 between beats that run in order. No step comes near 8000 ms.

### `question` -> `namespace-per-team`

1. `move` `teams`: the six tokens walk down from the waiting row into the six areas of `plan-rooms` (820 ms), together.
2. `show` `fences`: the six fences appear around the areas (560 ms), after beat 1 and a 120 ms gap.
3. `show` `badges`: the four badges appear on each fence (560 ms), starting 280 ms after beat 2 starts, so beats 2 and 3
   overlap.
4. `pulse` `fences`: the first fence, `teamBlue`, pulses once (560 ms), after beat 3 and a 120 ms gap. Total about
   2500 ms. The shared counter drops from 4 to 3.

### `namespace-per-team` -> `what-leaks`

1. `show` `ceiling`: the shared band appears over `plan-rooms` with its three stickers (560 ms).
2. `pulse` `ceiling`: it pulses once (560 ms), after beat 1 and a 120 ms gap. Total about 1250 ms.

### `what-leaks` -> `cluster-per-team`

1. `show` `buildings`: the six control-plane blocks appear in `plan-buildings` (560 ms), together with `platform`.
2. `move` `teams`: the six tokens walk from the areas of `plan-rooms` to the buildings, along an arc over `plan-open`
   (820 ms), together, after beat 1 and a 120 ms gap. The fences stay, empty.
3. `move` `platform`: the platform token runs along the front of the six buildings, at an even speed (820 ms), after
   beat 2 and a 120 ms gap.
4. `pulse` `buildings`: all six pulse once (560 ms), after beat 3 and a 120 ms gap. The clusters counter climbs from 1
   to 6 as beat 2 runs. Total about 3000 ms.

### `cluster-per-team` -> `virtual`

1. `move` `plan-buildings`: the third plan and everything on it (buildings, tokens, `platform`) slide 2.9 tiles to the
   right (820 ms).
2. `enter` `plan-virtual`: the fourth plan drops into the space between (940 ms), after beat 1 and a 120 ms gap.
3. `show` `rooms`: the six rooms appear on it (560 ms), after beat 2 and a 120 ms gap.
4. `show` `mini-ceilings`: the six small ceilings appear over the rooms (560 ms), starting 280 ms after beat 3 starts, so
   beats 3 and 4 overlap.
5. `pulse` `mini-ceilings`: they pulse once (560 ms), after beat 4 and a 120 ms gap. Total about 3600 ms.

### `virtual` -> `choose`

1. `show` `meters`: the dials appear plan by plan, left to right, each plan's pair starting 200 ms after the previous
   pair starts (560 ms each). The last pair starts 600 ms after the first.
2. `show` `plan-open` desks: the six desks appear on the second plan (560 ms), together with the first pair of beat 1.
3. `show` `mix-mark`: the dashed outlines appear round `plan-rooms` and round one building (560 ms), after beat 1 and a
   120 ms gap.
4. `pulse` `mix-mark`: it pulses once (560 ms), after beat 3 and a 120 ms gap. Total about 2800 ms.

### `choose` -> `recap`

1. `hide` `mix-mark`: the highlight fades out (420 ms).
2. `pulse` `meters`: all eight dials pulse once (560 ms), after beat 1 and a 120 ms gap. Total about 1100 ms.

## Counts and labels

Two counts on the stage:

- `clusters` ("clusters"): the clusters the platform team operates, limit 6. 1 at every step except `cluster-per-team`,
  where it reads 6.
- `shared` ("shared"): the things tenants share, limit 4. Reads 4, 3, 3, 0, 1, 3, 3 over the seven steps.

Scene labels: `openFloor`, `roomPerTeam`, `buildingPerTeam`, `virtualControlPlane`, `teamBlue`, `psa`, `quota`,
`network`, `rbac`, `sharedCeiling`, `crds`, `nodes`, `apiServer`, `platformTeam`, `canAffectOthers`,
`thingsToOperate`, `mixed`. The numerals on the team tokens need no label.

## Must not show

- A plan in which both meters read zero. No plan reads zero on either meter.
- A fence drawn through the shared ceiling. The ceiling is above the fences, with air between.
- A product logo, on a building, a token or a plan.
- A number on a meter. The dials show a level, not a measured value.

## Reduced motion and small screens

Each step still shows the plans with the teams placed and the two meters where they exist.

- `question`: three empty plans and the six waiting tokens.
- `namespace-per-team`: six fenced areas, each with a team and its four badges. With numbered markers in place of
  stickers, markers 1 to 4 are the four badges on the first fence.
- `what-leaks`: the shared ceiling over the fences, with CRDs, nodes and the API server.
- `cluster-per-team`: six buildings with their teams and the platform token. The clusters counter reads 6.
- `virtual`: the fourth plan, six rooms each under its own small ceiling.
- `choose`: four plans with teams placed, each with its two meters, and the mix outlined.
- `recap`: the same plans and meters, without the outline.
