# Scene brief: 18.7 Cost and sustainability

## Actors

One long bar is the whole monthly bill. It keeps its left end and its height from the first step to the last; only
its right end moves, at step 5. Everything else is sliced out of it, or stands beside it. All sizes below are
illustrative: no amount of money and no general percentage is drawn.

| id | What it is | Box kind | Icon | Sticker |
|---|---|---|---|---|
| `bar` | One long, low bar drawn horizontally. Its left 30% (2.1 of 7.0 tiles) is tinted as used; the rest is blank. A short end cap marks its right end | `bar` (NEW, asked for in 17.5) | none | `bill` ("this month's bill"); from `energy` on, `energy` ("this month's energy") in its place |
| `marks` | Two movable lines pinned to positions along the bar: `requested` at 4.7 tiles from the left end, `used` at 2.1 | none (a sticker whose leader is the line) | none | `requested`; `used` |
| `hatch-a` | The hatched stretch beyond the `requested` line, on the bar's top face | segment of `bar` | none | `unrequested` |
| `hatch-b` | The hatched stretch between the `used` line and the `requested` line | segment of `bar` | none | `requestedIdle` |
| `bands` | Crosswise coloured bands cut from the bar, one per team (A, B, C), and a grey `idle` band | segments of `bar` | none | `teamBand` (name = A, B, C); `idle` |
| `nodes` | A row of small node blocks under the bar; their number tracks the bar's length (one per 0.5 tile) | `node` | `node` | `nodes` ("14 nodes", then "6 nodes") |
| `levers` | Four chips in a row: right-size, scale with demand, consolidate, interruptible machines | `config` | none | `rightSize`; `scaleWithDemand`; `consolidate`; `interruptible` |
| `meter` | Three small gauges standing on the used part of the bar, one per Pod. The Pods themselves are not drawn | `gauge` (NEW, asked for in 9.1) | none | `watts` |
| `clock` | A short track with hour ticks, one tick marked, under the bar. A small `pod` block with the `job` icon (the batch job) sits on it | sticker on a track; the job is a `pod` block | `job` on the job | `greenerHour` on the marked tick |
| `headroom` | A marked stretch of the bar, distinct from the hatched waste | segment of `bar` | none | `headroomOnPurpose` |

NEW kind `bar`: a long bar with a value and a label, split into segments. No existing kind shows a quantity. Lesson
17.5 asked for it standing upright; here it lies down and is longer. A `node` or `config` block cannot be stretched to
this length and carry segments.

NEW kind `gauge`: a small dial. No existing kind shows a quantity, and a `pod` or `config` block cannot carry a
reading.

No new icon. No link is drawn in this scene.

## Layout

Grid tiles, x to the right, y towards the viewer. The scene spans about 12 by 8 tiles, so it fits a phone. Positions
are absolute.

- `bar`: x = 2.5, y = 3.0, 7.0 by 1.0, height 0.6. Its right end is at x = 9.5 until step 5, when it is at x = 5.5
  (length 3.0). The used part is x = 2.5 to 4.6 (2.1 long) throughout. The `bill` sticker sits above its left end.
- `marks`: stickers at y = 2.2 over x = 7.2 (`requested`) and x = 4.6 (`used`); each leader drops to the bar. From
  `levers` on, `requested` is at x = 4.9.
- `hatch-a`: on the bar's top face, x = 7.2 to 9.5. From `levers` on, x = 4.9 to 5.5.
- `hatch-b`: x = 4.6 to 7.2. From `levers` on, x = 4.6 to 4.9.
- `bands`: on the bar, A x = 2.5 to 4.5, B x = 4.5 to 6.1, C x = 6.1 to 7.2, `idle` x = 7.2 to 9.5. Stickers above.
- `nodes`: y = 4.4, 0.5 by 0.5 each, from x = 2.5 in 14 steps of 0.5 (to x = 9.0). After `levers`, 6 remain (to
  x = 5.0).
- `levers`: y = 5.6, each 2.4 by 0.8, at x = 0.75, 3.45, 6.15, 8.85.
- `meter`: three gauges, 0.5 by 0.5, standing on the used part at x = 2.8, 3.4, 4.0, y = 3.25.
- `clock`: track at x = 3.0, y = 7.0, 6.0 by 0.5. The job starts at x = 3.2 and ends at x = 7.8, on the marked tick.
- `headroom`: x = 4.9 to 5.2, on the bar. `hatch-a` is then x = 5.2 to 5.5.

## Steps

"hidden" means not drawn.

| step | `bar` | `marks` | `hatch-a` | `hatch-b` | `bands` | `nodes` | `levers` | `meter` | `clock` | `headroom` | counts on the stage |
|---|---|---|---|---|---|---|---|---|---|---|---|
| `bill` | 7.0 long, label `bill`, left 30% tinted `used` | hidden | hidden | hidden | hidden | 14 | hidden | hidden | hidden | hidden | useful 30, kinds of waste 0 |
| `requested` | as before | `requested` drawn at 4.7 | drawn at 7.2 to 9.5 | hidden | hidden | 14 | hidden | hidden | hidden | hidden | useful 30, kinds of waste 1 |
| `used` | as before | both drawn | drawn | drawn at 4.6 to 7.2 | hidden | 14 | hidden | hidden | hidden | hidden | useful 30, kinds of waste 2 |
| `allocate` | as before | both drawn, dimmed | dimmed | dimmed | drawn: A, B, C and grey `idle` | 14 | hidden | hidden | hidden | hidden | useful 30, kinds of waste 2 |
| `levers` | 3.0 long | both drawn, `requested` at 4.9 | shorter, 4.9 to 5.5 | shorter, 4.6 to 4.9 | hidden | 6 | drawn | hidden | hidden | hidden | useful 70, kinds of waste 3 |
| `energy` | 3.0 long, label `energy` | as before | as before | as before | hidden | 6 | drawn, still | three drawn, `watts` | drawn, job on the marked tick | hidden | useful 70, kinds of waste 3 |
| `limits` | 3.0 long, label `energy` | as before | shorter, 5.2 to 5.5 | as before | hidden | 6 | drawn, still | three drawn | drawn | drawn at 4.9 to 5.2 | useful 70, kinds of waste 3 |
| `recap` | as `limits` | as `limits` | as `limits` | as `limits` | hidden | 6 | drawn, still | three drawn | drawn | drawn | useful 70, kinds of waste 3 |

## Motion

Beats run in order, 120 ms apart, except where a line says it overlaps. Every step stays well under 8000 ms.

### `bill` -> `requested`

1. `show` `marks` (560 ms): the `requested` line is drawn at about two thirds along.
2. `show` `hatch-a` (560 ms): the stretch beyond the line is hatched.
3. `pulse` `hatch-a` (560 ms): the first kind of waste, `unrequested`.

### `requested` -> `used`

1. `show` `marks` (560 ms): the `used` line is drawn a third of the way along.
2. `show` `hatch-b` (560 ms): the stretch between the two lines is hatched.
3. `pulse` `hatch-b` (560 ms): the second kind of waste, `requestedIdle`.

### `used` -> `allocate`

1. `dim` `marks`, `hatch-a` and `hatch-b` (420 ms, started together): the slicing steps back.
2. `show` `bands` A, B and C (560 ms, started together). Overlaps beat 1, starting with it.
3. `show` the `idle` band (560 ms): the grey band at the right.
4. `pulse` `idle` (560 ms): capacity no workload was allocated.

### `allocate` -> `levers`

1. `hide` `bands` (420 ms) and `undim` `marks`, `hatch-a` and `hatch-b` (420 ms). The two overlap, starting together.
2. `show` `levers` (560 ms): the four chips.
3. `hide` `hatch-a` and `hatch-b` (420 ms, together): the old stretches go before the bar shortens.
4. `pulse` `levers` right-size (560 ms), with `move` `marks` `requested` 2.3 tiles left (820 ms). They start together.
5. `pulse` `levers` scale with demand (560 ms), with `move` the end cap of `bar` 1.5 tiles left (820 ms) and `remove`
   three of `nodes` (560 ms). They start together.
6. `pulse` `levers` consolidate (560 ms), with `move` the end cap 1.5 tiles left (820 ms) and `remove` three more of
   `nodes` (560 ms). They start together.
7. `pulse` `levers` interruptible machines (560 ms), with `move` the end cap 1.0 tile left (820 ms) and `remove` two
   more of `nodes` (560 ms). They start together. Six nodes remain.
8. `show` `hatch-a` and `hatch-b` (560 ms, together): the same stretches, redrawn at their new, shorter size.

### `levers` -> `energy`

1. `pulse` `bar` (560 ms): its label changes from `bill` to `energy` at the start of the pulse, and the currency
   sign becomes a power sign.
2. `show` `meter` (560 ms, three together): a gauge per Pod appears on the used part.
3. `show` `clock` (560 ms): the track, its marked tick and the batch job at its start.
4. `move` the job on `clock` 4.6 tiles right (820 ms): the batch job slides to the `greenerHour` tick.

### `energy` -> `limits`

1. `hide` `hatch-a` (420 ms): the old stretch before it is redrawn.
2. `show` `headroom` (560 ms) and `show` `hatch-a` (560 ms), shorter. They overlap, starting together.
3. `pulse` `headroom` (560 ms): the stretch labelled `headroomOnPurpose`, distinct from the hatched waste.

### `limits` -> `recap`

1. `pulse` `bar` (560 ms): the same bar, as it ends.
2. `pulse` `headroom` (560 ms). Overlaps beat 1, starting with it.

## Counts and labels

- Counts on the stage: `useful` "Share of the bill doing useful work", max 100; `gaps` "Kinds of waste identified",
  max 3. Facts card title "One monthly bill".
- Scene labels: `bill`, `used`, `requested`, `unrequested`, `requestedIdle`, `teamBand` (name), `idle`, `rightSize`,
  `scaleWithDemand`, `consolidate`, `interruptible`, `energy`, `watts`, `greenerHour`, `headroomOnPurpose`, `nodes`
  (n), `useful` (n).

## Must not show

- A currency amount, or a percentage presented as a general statistic. The 30 and 70 are this picture's own, and the
  `bill` sticker says so by being the only sticker on the bar.
- The bar at 100% used as the goal.
- A cloud provider's name.

## Reduced motion and small screens

Each step still shows the bar with its two lines, the hatched gaps and its current length. At `bill` that is the bar
alone, 30% tinted. At `requested` and `used` the lines and the gaps appear in turn. At `allocate` the bands are drawn
over the bar. From `levers` on the bar is short, with its row of 6 nodes. With numbered markers in place of stickers,
the caption list names each line, each gap, each lever and the headroom stretch.
