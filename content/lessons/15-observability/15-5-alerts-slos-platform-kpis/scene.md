# Scene brief: 15.5 Alerts, SLOs and platform KPIs

## Actors

| id | What it is | Box kind | Icon | Sticker |
|---|---|---|---|---|
| `chart` | The one chart that stays on stage: the share of shop requests that fail, a wavering line on a flat plate. Drawn at every step | `chart` (NEW, asked for in 15.2) | none | `failingRequests` ("failing requests"); from step `slo` also `sli` ("SLI: share of requests that succeed") |
| `threshold` | A horizontal line across `chart` at 1%. Steps `bell` to `symptoms` | none (a line on the chart) | none | `onePercent` ("1%") |
| `bell` | The bell beside the chart: an alert that fires and reaches a person | `bell` (NEW) | none | `bell` ("alert") |
| `person` | The figure who is woken | `person` (NEW, asked for in 13.5) | none | `onCall` ("on call") |
| `am` | Alertmanager, between the bell and the outlets. From step `for-and-route` | `controller` | none | `alertmanager` ("Alertmanager") |
| `outlets` | Two chips, `page-outlet` and `ticket-outlet`. From step `for-and-route` | `config` | none | `page` ("page"), `ticket` ("ticket"); at step `burn` also `fastBurn` ("fast burn") on the page chip and `slowBurn` ("slow burn") on the ticket chip |
| `cpuchart` | A second chart, CPU, with its own small bell drawn on its face (part of this actor, not a second `bell`). Crossed out. Step `symptoms` only | `chart` (NEW) | none | `cpu` ("CPU") |
| `four` | Four small charts: `latency`, `traffic`, `errors`, `saturation`. Step `symptoms` only | `chart` (NEW, small) | none | one each: `latency`, `traffic`, `errors`, `saturation` |
| `tank` | The error budget, drawn as a tank with a liquid surface | `gauge` (NEW, asked for in 9.1) | none | `errorBudget` ("error budget: 0.1% of this month's requests"); from step `slo` also `slo` ("SLO: 99.9% over 30 days") |
| `dials` | Four dials, `dial-lead`, `dial-deploy`, `dial-fail`, `dial-recover`. From step `kpis` | `gauge` (NEW dial) | none | `leadTime`, `deployFrequency`, `changeFailRate`, `recoveryTime` |

Parts the motion needs, which the blueprint's actor list does not name. They have no sticker unless stated, and they are
drawn as part of the actor they belong to:

| id | Part of | What it is |
|---|---|---|
| `blip-1`..`blip-5` | `chart` | Five short peaks of the line; each one reaches the threshold. Step `noise` on |
| `window` | `chart` | A bracket over one blip's width on the line, the `for` window. Stickers `pending` ("pending") and `firing` ("firing") at its two ends. Step `for-and-route` on |
| `bell-b`, `bell-c` | `bell` | Two more small bells, used only to show several bells becoming one. Step `for-and-route` only |
| `grouped` | `bell` | A sticker on the single bell after the merge: `grouped` ("grouped") |
| `cross` | `cpuchart` | A cross over the CPU chart and its bell |
| `level` | `tank` | The liquid surface. It only ever moves down |
| `burn-mark` | `tank` | A tick on the tank's side that carries `burnRate` ("burn rate"). Step `burn` on |

NEW kind `chart`: a flat plate that holds a line. Nothing existing draws a measured value over time; `config` is a flat
plate but has no line, and a sticker cannot show a wavering line.

NEW kind `bell`: a bell that rings. Nothing existing shows a notification; a sticker reads as a name, not as something
that fires and reaches a person.

NEW kind `person`: a figure for a human role, asked for in 13.5. `pod` and `node` are workloads and machines.

NEW kind `gauge`: a tank and a set of dials, asked for in 9.1. Nothing existing shows an amount that is used up or a
single measured value; `storage` holds data and reads as a volume, not as a level.

Icons: none are needed; no resource is drawn. No NEW icon.

## Layout

Grid tiles, x to the right, y towards the viewer. The whole scene spans about 12 by 6.4 tiles, so it fits a phone.
There are no link lines: the bell, `am` and the outlets stand in a row, and their order carries the flow.

- `chart`: at (0.3, 0.8), size 4.5 by 2.8. `threshold`: along its upper third, from (0.3, 1.7) to (4.8, 1.7). It spans
  the chart's width. `blip-1`..`blip-5`: each 0.5 wide, spread along the line at x = 0.8, 1.6, 2.4, 3.2, 4.0.
  `window`: at (1.8, 1.3), size 1.2 by 0.5, above blip-3 and the stretch after it.
- `bell`: at (5.2, 1.4), size 0.9 by 0.9. `bell-b` at (5.2, 0.5) and `bell-c` at (5.2, 2.4), both 0.6 by 0.6.
- `am`: at (6.6, 1.2), size 1.6 by 1.2. From step `for-and-route`.
- `page-outlet`: at (9.0, 0.7), size 1.4 by 0.7. `ticket-outlet`: at (9.0, 2.3), size 1.4 by 0.7.
- `person`: size 0.9 by 0.9. At step `noise` it stands at (6.6, 1.4), near the bell. From step `for-and-route` it stands
  at (10.9, 0.6), beside `page-outlet`.
- `cpuchart`: at (0.3, 4.2), size 2.4 by 1.6, with its bell at its right corner. `cross` over it. Step `symptoms` only.
- `four`: each 1.2 by 1.2, at (3.2, 4.2), (4.6, 4.2), (6.0, 4.2), (7.4, 4.2). Step `symptoms` only.
- `tank`: at (0.3, 4.2), size 2.4 by 2.0, the cpu chart's place. `level` is its surface: full at the top, resting at 62%
  of the height from step `burn`.
- `dials`: each 1.2 by 1.2. The first pair, `dial-lead` and `dial-deploy`, at (3.2, 4.2) and (4.6, 4.2). The second
  pair, `dial-fail` and `dial-recover`, at (6.4, 4.2) and (7.8, 4.2). The 0.6 gap between the pairs is the grouping.

## Steps

"hidden" means not drawn. The chart is drawn at every step.

| step | `threshold` | `chart` extras | `bell`, `person` | `am`, outlets | `cpuchart`, `four` | `tank` | `dials` | counts |
|---|---|---|---|---|---|---|---|---|
| `bell` | drawn at 1%, line calm below it | no blips | bell idle, `person` hidden | hidden | hidden | hidden | hidden | pointless pages 0, budget left 100 |
| `noise` | drawn | five blips, each touching the line | bell idle after ringing five times; `person` near the bell | hidden | hidden | hidden | hidden | 5, 100 |
| `for-and-route` | drawn | `window` over the long blips; the three short blips dimmed | one bell, `grouped`; `person` beside `page-outlet` | `am` drawn; two outlets drawn | hidden | hidden | hidden | 2, 100 |
| `symptoms` | drawn | as `for-and-route` | as `for-and-route` | as `for-and-route` | `cpuchart` crossed out and faded; four charts drawn, `errors` is the one that matches `chart` | hidden | hidden | 2, 100 |
| `slo` | hidden | blips and `window` hidden; `sli` sticker on `chart` | as `for-and-route`, idle | as `for-and-route` | hidden | drawn full, `errorBudget` and `slo` | hidden | 2, 100 |
| `burn` | hidden | as `slo` | bell idle after one ring; `person` at the page outlet | outlets lit: `fastBurn` on page, `slowBurn` on ticket | hidden | level at 62%, `burn-mark` with `burnRate` | hidden | 0, 62 |
| `kpis` | hidden | as `slo` | all dimmed | dimmed | hidden | dimmed at 62% | drawn, two and two | 0, 62 |
| `recap` | hidden | as `slo` | full opacity | full opacity, outlets as in `burn` | hidden | 62% | drawn | 0, 62 |

## Motion

Beat times use the engine's values: enter 940, show 560, hide 420, move 820, pulse 560, ready 520, terminate 560,
remove 560, stamp 400, shake 480, hop 420, dim 420, plus 120 between beats that run in order. Beats listed as
"together" start at the same moment. No step comes near 8000 ms.

### `bell` -> `noise`

1. `enter` `person`: the figure who will be woken drops in beside the bell (940 ms).
2. Five cycles, one per blip, each after the previous cycle's last beat and a 120 ms gap. In each cycle:
   `show` `blip-n`: the line peaks and touches the threshold (560 ms); `shake` `bell`: the bell rings (480 ms), starting
   280 ms into the blip; `hop` `person`: the figure jumps awake (420 ms), together with the shake.
3. The counter climbs from 0 to 5, tinted in place as the step ends. Each cycle lasts 760 ms plus the gap. Total about
   5340 ms.

### `noise` -> `for-and-route`

1. `show` `window`: the ten-minute bracket appears on the chart with `pending` and `firing` (560 ms).
2. `dim` `blip-1`, `blip-3` and `blip-5`: the three blips shorter than the window fade, and nothing rings (420 ms),
   after beat 1 and a 120 ms gap.
3. `enter` `am`: Alertmanager drops in beside the bell (940 ms), after beat 2 and a 120 ms gap.
4. `show` `page-outlet` and `ticket-outlet`: the two outlets appear on the right (560 ms), together, after beat 3 and
   a 120 ms gap.
5. `show` `bell-b` and `bell-c`: two more bells appear beside the first (560 ms), together, after beat 4 and a 120 ms
   gap.
6. `move` `bell-b` and `bell-c`: both travel into `bell` (820 ms), together, after beat 5 and a 120 ms gap.
7. `hide` `bell-b` and `bell-c`: they fade as they arrive (420 ms), starting 400 ms into beat 6.
8. `show` `grouped`: the sticker appears on the single bell (560 ms), after beats 6 and 7.
9. `move` `person`: the figure walks to the page outlet (820 ms), after beat 8 and a 120 ms gap. The counter falls from
   5 to 2. Total about 6080 ms.

### `for-and-route` -> `symptoms`

1. `show` `cpuchart`: the CPU chart appears with its own bell, below the main chart (560 ms).
2. `stamp` `cross`: a cross lands on it (400 ms), after beat 1 and a 120 ms gap. Neither bell rings.
3. `terminate` `cpuchart`: the CPU chart fades to half (560 ms), together with beat 2.
4. `show` `four`: the four charts appear, one after the other, each starting 200 ms after the previous one starts, in
   the order latency, traffic, errors, saturation (560 ms each), after beat 3 and a 120 ms gap.
5. `pulse` `chart` and `errors`: the main chart and the errors chart pulse together, to say they are the same signal
   (560 ms), after beat 4 and a 120 ms gap. Total about 3200 ms.

### `symptoms` -> `slo`

1. `hide` `threshold`, `window`, `blip-1`..`blip-5` and `four`: the threshold and everything about it fade (420 ms),
   together.
2. `remove` `cpuchart` and `cross`: the crossed-out chart lifts away (560 ms), together with beat 1.
3. `enter` `tank`: the budget tank drops in where the CPU chart stood, full (940 ms), after beats 1 and 2 and a 120 ms
   gap.
4. `show` `sli` and the `slo` sticker on `tank`: the two tags appear (560 ms), together, after beat 3 and a 120 ms gap.
5. `pulse` `tank`: the tank pulses once (560 ms), after beat 4 and a 120 ms gap. Total about 2980 ms.

### `slo` -> `burn`

1. `show` `burn-mark`: the burn rate tick appears on the side of the tank (560 ms).
2. `move` `level`: the surface sinks slowly from full to about 86% (820 ms), after beat 1 and a 120 ms gap.
3. `pulse` `ticket-outlet`: the ticket outlet lights (560 ms), together with `show` `slowBurn` (560 ms), after beat 2
   and a 120 ms gap.
4. `move` `level`: the surface drops steeply from 86% to 62% (820 ms), after beat 3 and a 120 ms gap.
5. `shake` `bell` (480 ms), `pulse` `page-outlet` (560 ms), `hop` `person` (420 ms) and `show` `fastBurn` (560 ms) start
   together, after beat 4 and a 120 ms gap. The counter falls from 2 to 0 and the budget count from 100 to 62.
   Total about 3780 ms.

### `burn` -> `kpis`

1. `dim` the alert group (`chart`, `bell`, `person`, `am`, the outlets and `tank`): they fade to 0.4 (420 ms).
2. `show` `dial-lead` and `dial-deploy`: the first pair appears (560 ms), together, after beat 1 and a 120 ms gap.
3. `show` `dial-fail` and `dial-recover`: the second pair appears (560 ms), together, after beat 2 and a 120 ms gap.
   Total about 1780 ms.

### `kpis` -> `recap`

1. `undim` the alert group: everything returns to full opacity (420 ms). Nothing else moves, and `level` stays at 62%.

## Counts and labels

Two counts, both on the stage line:

- Pointless pages (`noise`): "Alerts that needed no action", limit 5.
- Budget left (`budget`): "Error budget left this month", in percent, limit 100. It reads 100 from the first step, before
  the tank exists, and does not move until step `burn`.

Scene labels, all 25 keys in `lesson.yaml`: `failingRequests` and `onePercent` on `chart` and `threshold`; `bell` on
`bell`; `onCall` on `person`; `pending` and `firing` on `window`; `page` and `ticket` on the outlets; `alertmanager` on
`am`; `grouped` on the merged bell; `cpu` on `cpuchart`; `latency`, `traffic`, `errors` and `saturation` on `four`;
`sli` on `chart` and `slo` on `tank`; `errorBudget` on `tank`; `burnRate` on `burn-mark`; `fastBurn` and `slowBurn` on the
outlets; `leadTime`, `deployFrequency`, `changeFailRate` and `recoveryTime` on the four dials. The `sli` line is the
complement of the plotted line: the chart plots failure, the SLI is success.

## Must not show

- An SLO of 100%, in a sticker, a tank label or a dial.
- A page fired by the CPU chart after step `symptoms` begins: neither the CPU chart's bell nor any other bell rings for
  it.
- The budget refilling within the month: `level` only moves down, and no beat moves it up.

## Reduced motion and small screens

Each step still shows the chart, what stands in for the threshold, and which outlet, if any, fired. With no animation
and with numbered markers in place of stickers:

- `bell`: the chart with the 1% line and the idle bell. Nothing has fired.
- `noise`: the chart with five blips on the threshold and the bell beside the on-call person. The counter reads 5.
- `for-and-route`: the chart with the ten-minute window, three dimmed blips, one grouped bell, Alertmanager and both
  outlets. The counter reads 2.
- `symptoms`: the chart beside the four signal charts, with the CPU chart crossed out and no bell ringing.
- `slo`: the chart with the full tank in place of the threshold. No outlet has fired.
- `burn`: the tank at 62%, the page outlet lit as fast burn and the ticket outlet lit as slow burn.
- `kpis`: the four dials, grouped two and two, with the alert group dimmed behind them.
- `recap`: the chart, the tank at 62%, both outlets and the four dials.
