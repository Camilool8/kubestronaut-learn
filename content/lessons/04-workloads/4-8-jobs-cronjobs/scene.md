# Scene brief: 4.8 Jobs and CronJobs

## Actors

| id | What it is | Box kind | Icon | Sticker |
|---|---|---|---|---|
| `job` | The Job `resize`. Stamped `complete` from the `complete` step on | `controller` | `job` | `job` ("Job resize") |
| `boxes` | Six floor marks in a row: the work to be done. Each gets a tick mark when a Pod succeeds | none (floor marks, not blocks) | none | none |
| `p1`..`p7` | The Pods. Each has its own slot in one row, so a finished Pod stays where it ran. A finished Pod is muted with a check mark; the failed one (`p3`) is red and crossed out | `pod` | `pod` | none |
| `clock` | The CronJob `report`, drawn as a clock | `controller` | `cronjob` | `cron` ("CronJob report"), with a schedule line `schedule`. Shows `suspended` in `by-hand` |
| `m1`..`m4` | Four small Job blocks, each with one small Pod standing in front. `m1`..`m3` are the three ticks; `m4` is the hand-made Job | `controller` (small) | `job` | none; a `tick` marker on the arrow from the clock to each of `m1`..`m3` |
| `branches` | Three tiny outcome sketches (step `overlap`), each two small Job blocks with a Pod: both run (`allow`); the new one skipped, drawn as a `ghost` outline (`forbid`); the old one's Pod terminating and the new one running (`replace`) | `controller` (small), `pod`, `ghost` | `job`, `pod` | `allow`, `forbid`, `replace` |

No new box kind is needed: `controller`, `pod`, `ghost` exist, and so do the `job` and `cronjob` icons.

NEW marker `tick-mark`: a tick drawn on a floor box. No existing marker fits: `succeeded` is a solid dot on a Pod, and
a floor box is not a Pod. It reuses the floor-mark idea of 4.6's `seat`.

NEW marker `check` on a succeeded Pod: the blueprint wants "dim with a check". The existing `succeeded` status is a
solid ink dot with muted faces, which does not read as a check mark. If the builder keeps the dot, the box ticks carry
the meaning.

## Layout

Grid tiles, x to the right, y towards the viewer. The scene spans 12 by 10 tiles, so it fits a phone. Steps 1 to 4
use only the lower part, y 4 to 8.

- `clock`: at (4.5, 0), 3 by 1.2.
- `m1`, `m2`, `m4`, `m3`: small Job blocks, each 1.4 by 0.8, at x = 0.6, 3.0, 5.4, 7.8 and y 1.6. Each Pod is 0.7 by 0.7
  in front of its block, at y 2.6. Arrows (the `tick` markers) run from the clock to `m1`, `m2`, `m3`; `m4` has none.
- `branches`: three sketches at y 3.6, each 3.2 by 2.4, at x = 0.6, 4.4 and 8.2. Their stickers sit under them.
- `boxes`: six floor marks, each 1 by 1, at x = 1.5, 2.9, 4.3, 5.7, 7.1, 8.5 and y 4.0 (from `cron` on they sit at y 7.4).
- `job`: at (4.5, 5.4), 3 by 1.2, below the boxes (from `cron` on it sits at y 8.8). A thin owner link runs from the
  Job to the Pods in steps 1 to 4.
- `p1`..`p7`: each 1 by 1, in one row at y 7.0 and x = 1.0, 2.5, 4.0, 5.5, 7.0, 8.5, 10.0. The two Pods that run
  together are always next to each other: `p1`/`p2`, `p3`/`p4`, then `p5`/`p6`, then `p7`.

## Steps

"hidden" means not drawn. "dimmed" means 40% opacity.

| step | `boxes` | `job` | `p1`..`p7` | `clock` | `m1`..`m4` | `branches` | counts |
|---|---|---|---|---|---|---|---|
| `finish` | six empty boxes | drawn, no stamp | hidden | hidden | hidden | hidden | succeeded 0, failed 0 |
| `parallel` | boxes 1 and 2 ticked | drawn | `p1`, `p2` succeeded; `p3`, `p4` ready; others hidden | hidden | hidden | hidden | 2, 0 |
| `failure` | boxes 1 to 3 ticked | drawn | `p1`, `p2`, `p4` succeeded; `p3` failed; `p5` ready; others hidden | hidden | hidden | hidden | 3, 1 |
| `complete` | all six ticked | stamped `complete` | `p1`, `p2`, `p4` to `p7` succeeded; `p3` failed | hidden | hidden | hidden | 6, 1 |
| `cron` | all six ticked, moved down, dimmed | stamped, moved down, dimmed | hidden | drawn with `cron` and `schedule` | `m1`, `m2` succeeded, `m3` ready; `m4` hidden | hidden | 0, 0 |
| `overlap` | as `cron` | as `cron` | hidden | drawn | `m1`, `m2` succeeded, `m3` ready (still running) | drawn with `allow`, `forbid`, `replace` | 0, 0 |
| `by-hand` | as `cron` | as `cron` | hidden | dimmed, with `suspended` | `m1`..`m3` as before; `m4` ready | hidden | 0, 0 |
| `recap` | as `cron` | as `cron` | hidden | dimmed, with `suspended` | as `by-hand` | hidden | 0, 0 |

## Motion

Beat times use the engine's values: enter 940, show 560, hide 420, move 820, pulse 560, ready 520, terminate 560,
remove 560, stamp 400, shake 480, hop 420, dim 420, plus 120 between beats that run in order. The longest step is
`complete` -> `cron` at about 5600 ms, under 8000.

### `finish` -> `parallel`

1. `enter` `p1`, `p2`: two Pods drop into their slots together (940 ms).
2. `ready` `p1`, `p2`: the lights turn green (520 ms), after beat 1 and a 120 ms gap.
3. `dim` `p1`, `p2`: both finish, muted with a check mark (420 ms), after beat 2 and a 120 ms gap.
4. `show` `boxes`: ticks appear on boxes 1 and 2 (560 ms). Beats 3 and 4 overlap and start together.
5. `enter` `p3`, `p4`: the next two Pods drop in (940 ms), after beat 4 and a 120 ms gap.
6. `ready` `p3`, `p4`: green (520 ms), after beat 5 and a 120 ms gap. Total about 3960 ms.

### `parallel` -> `failure`

1. `shake` `p3`: the Pod fails and turns red, crossed out; it stays in its slot (480 ms).
2. `dim` `p4`: `p4` finishes, muted with a check mark (420 ms), after beat 1 and a 120 ms gap.
3. `show` `boxes`: the tick on box 3 appears (560 ms). Beats 2 and 3 overlap and start together.
4. `enter` `p5`: the replacement drops in after a pause of 600 ms (940 ms), after beat 3 and a 120 ms gap.
5. `ready` `p5`: green (520 ms), after beat 4 and a 120 ms gap. Total about 3760 ms.

### `failure` -> `complete`

Never more than two Pods run at once.

1. `enter` `p6`: it joins `p5` (940 ms).
2. `ready` `p6`: green (520 ms), after beat 1 and a 120 ms gap.
3. `dim` `p5`, `p6`: both finish with check marks (420 ms), after beat 2 and a 120 ms gap.
4. `show` `boxes`: ticks on boxes 4 and 5 (560 ms). Beats 3 and 4 overlap and start together.
5. `enter` `p7`: the last Pod drops in alone (940 ms), after beat 4 and a 120 ms gap.
6. `ready` `p7`: green (520 ms), after beat 5 and a 120 ms gap.
7. `dim` `p7`: it finishes (420 ms), after beat 6 and a 120 ms gap.
8. `show` `boxes`: the tick on box 6 appears (560 ms). Beats 7 and 8 overlap and start together.
9. `stamp` `job`: the Job is stamped `complete` (400 ms), after beat 8 and a 120 ms gap. Total about 5160 ms.

### `complete` -> `cron`

1. `hide` `p1`..`p7`: the Pods fade out to make room (420 ms).
2. `move` `boxes`, `job`: the Job and its row of boxes move down by 3.4 tiles, to the bottom (820 ms), after beat 1
   and a 120 ms gap.
3. `dim` `boxes`, `job`: the Job row dims (420 ms). Beats 2 and 3 overlap and start together.
4. `enter` `clock`: the clock drops in at the top (940 ms), after beat 2 and a 120 ms gap.
5. `enter` `m1`: the first tick. The clock `pulse`s at the same moment (560 ms) as `m1` and its Pod drop in (940 ms).
   Beats start together, after beat 4 and a 120 ms gap.
6. `dim` `m1`: its Pod finishes (420 ms); at the same time `enter` `m2` with a `pulse` of `clock`, after beat 5 and a
   120 ms gap. `dim` `m2` and `enter` `m3` with a `pulse` of `clock` follow in the same way. `m3` stays ready.
   Total about 5600 ms.

### `cron` -> `overlap`

1. `pulse` `m3`: the Job that is still running is picked out (560 ms).
2. `show` `branches`: the three sketches appear (560 ms), after beat 1 and a 120 ms gap. Total about 1240 ms.

### `overlap` -> `by-hand`

1. `hide` `branches`: the sketches fade out (420 ms).
2. `enter` `m4`: a hand-made Job drops from the clock, between two ticks (940 ms), after beat 1 and a 120 ms gap.
3. `dim` `clock`: the clock dims, and `suspended` appears with it (420 ms), after beat 2 and a 120 ms gap.

Total about 2000 ms.

### `by-hand` -> `recap`

No beats: the scene does not change.

## Counts and labels

Counts on the stage: succeeded (limit 6) and failed (no limit).

Scene labels: `job` "Job resize", `complete` "Complete", `cron` "CronJob report", `schedule` "*/1 * * * *", `tick`
"tick", `allow` "Allow", `forbid` "Forbid", `replace` "Replace", `suspended` "suspended".

## Must not show

- A finished Pod restarting.
- More than two Pods running at once in steps `parallel` to `complete`.
- A CronJob creating Pods directly: the clock drops Jobs, and each Job has its own Pod.
- Real times of day.

## Reduced motion and small screens

Each still shows the six boxes with their ticks and the two counts, succeeded and failed. In `finish` the boxes are
empty. In `cron` to `recap` the Job row sits dimmed at the bottom, with its six ticks, and the clock and small Jobs
are above it. With numbered markers in place of stickers, the markers name the Job, the clock and, in `overlap`, the
three outcomes.
