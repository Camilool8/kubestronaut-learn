# Scene brief: 10.6 Gang and workload-aware scheduling

Two training jobs, red and blue, each need four workers at once. Six node slots are free. First the scheduler of lesson 10.1 places Pods one at a time and both jobs end at three of four. Then the same six slots go to a scheduler that treats each job as a group: red gets four and runs, blue waits whole and holds nothing. The slots, Pods and stage are the same in both halves. The reader counts jobs actually running.

## Actors

| id | what it is | box kind | icon | sticker |
|---|---|---|---|---|
| `slot-1` .. `slot-6` | one free place for one Pod; small | `node` | `node` | `Slot`, on `slot-1` only |
| `job-red` | the red training job | `controller` | `job` | `Red job`, and the counter sticker `n/4` (`threeOfFour`); the `waiting` and `running` stamps hang on it |
| `job-blue` | the blue training job | `controller` | `job` | `Blue job`, the counter sticker `n/4`; the `waiting` stamp at `one-by-one` |
| `ghost-red`, `ghost-blue` | four dashed outlines each, the empty worker places of a job; visible at `need-all` only | `ghost` | none | none |
| `pod-r1` .. `pod-r4` | red workers | `pod` | `pod` | none |
| `pod-b1` .. `pod-b4` | blue workers | `pod-alt` | `pod` | none |
| `bundle-red`, `bundle-blue` | NEW bundle: a band tying four Pods into one unit; carries the `minCount 4` tag (`minCount4`) | bundle (not a box kind) | none | `minCount 4` |
| `workload` | the Workload object | `config` | none | `Workload`; `beta, off by default` at `today` and `recap` |
| `pg-red`, `pg-blue` | the PodGroup of each job | `config` | none | `PodGroup`; `beta, off by default` at `today` and `recap` |
| `sched` | the scheduler | `controller` | none | `kube-scheduler` |

The job names are labels only. Pods use the `pod` (blue) and `pod-alt` (purple) faces by kind, so the red job's Pods are not red: the job cards and the counters carry the names `Red job` and `Blue job`, never the hue.

New elements:

- `bundle` (NEW): a band that ties several Pods into one unit. Nothing existing groups Pods that are not yet placed: an owner link needs an owner object, a `set` slab holds Pods that exist, and a `ghost` only marks an empty place. The band wraps the four Pods of a job and carries a tag. It is drawn flat, in ink, around the four Pods, and it moves with them.
- No new box kind and no new icon. The `job` icon, the `ghost` kind and the link styles already exist.

## Layout

Grid tiles, x to the right, y towards the front. The scene spans about 10.5 by 8.5 tiles.

- `job-red`: at (0.5, 0), 4.5 x 1. `job-blue`: at (5.5, 0), 4.5 x 1. Counter stickers on each.
- `ghost-red`: four outlines of 1 x 1 at the `pod-r1..r4` rest places (y 5.6). `ghost-blue`: the same at the `pod-b1..b4` rest places (y 4.2). They lie on the floor and are visible at `need-all` only.
- `sched`: at (8, 1.4), 2.5 x 1.
- `workload`: at (3.5, 1.4), 3 x 1. It appears at `workload`.
- `pg-red`: at (1, 2.8), 2.5 x 1. `pg-blue`: at (6.5, 2.8), 2.5 x 1. They appear at `workload`.
- Blue bundle row, y 4.2: `pod-b1..b4` at x 3.65, 5.15, 6.65, 8.15, each 1 x 1. `bundle-blue` wraps them.
- Red bundle row, y 5.6: `pod-r1..r4` at x 0.65, 2.15, 3.65, 5.15, each 1 x 1. `bundle-red` wraps them.
- `slot-1..6`: at y 7.2, each 1.3 x 1.3, at x 0.5, 2, 3.5, 5, 6.5, 8. A Pod in a slot stands at the slot's x plus 0.15, so the red bundle drops straight down onto slots 1 to 4.
- Links, `selector` style: from `pg-red` to `bundle-red` and from `pg-blue` to `bundle-blue` (the PodGroup's Pods); from each PodGroup to `workload` (the PodGroup names its template). No other links.

## Steps

State of each actor at each step. "Hover" means the Pod rests in its bundle row, `pending` (hollow light, dashed ring), not in a slot.

| step | slots | job-red | job-blue | pods red | pods blue | bundles | ghosts | workload, pg-red, pg-blue, links | sched |
|---|---|---|---|---|---|---|---|---|---|
| `need-all` | six, empty | counter `0/4` | counter `0/4` | hidden | hidden | hidden | shown | hidden | visible |
| `one-by-one` | six, all full: slot-1 r1, slot-2 b1, slot-3 r2, slot-4 b2, slot-5 r3, slot-6 b3; sticker `6 wasted` | counter `3/4`, `waiting` stamp | counter `3/4`, `waiting` stamp | r1, r2, r3 in slots, `starting`; r4 hovers `pending` | b1, b2, b3 in slots, `starting`; b4 hovers `pending` | hidden | hidden | hidden | visible |
| `gang` | six, empty | counter `0/4` | counter `0/4` | all four hover `pending` | all four hover `pending` | both shown, with the `minCount 4` tag | hidden | hidden | visible |
| `workload` | six, empty | counter `0/4` | counter `0/4` | hover `pending` | hover `pending` | shown, tags | hidden | all three shown, with their links | visible |
| `cycle` | slots 1-4 full (red), 5-6 empty | counter `4/4`, `running` stamp | counter `0/4` | r1..r4 in slots 1-4, `ready` | hover `pending`, whole | red wraps the Pods in the slots; blue shown above | hidden | shown, links | visible |
| `today` | as `cycle` | as `cycle` | as `cycle` | as `cycle` | as `cycle` | as `cycle` | hidden | shown, each with a `beta, off by default` sticker | visible |
| `recap` | as `today` | as `today` | as `today` | as `today` | as `today` | as `today` | hidden | as `today` | visible |

## Motion

Beats run in order, 120 ms apart, unless a beat is said to overlap the one before it. A counter changes its number at the start of its beat; the beat's `pulse` draws the eye to it.

### `need-all` -> `one-by-one`

1. `hide` `ghost-red` and `ghost-blue`: the empty worker places make way. Overlaps beat 2.
2. `show` `pod-r4` and `pod-b4` at their hover places, `pending`: the fourth Pod of each job has no slot. Overlaps beat 3.
3. `enter` `pod-r1`, `pod-b1`, `pod-r2`, `pod-b2`, `pod-r3`, `pod-b3` into slots 1 to 6, in that order: the scheduler takes Pods as they come, red and blue alternately. Each enter starts 480 ms after the previous one starts, so it overlaps that Pod's landing squash.
4. `pulse` `job-red` and `job-blue`: the counters change from `0/4` to `3/4`. Overlaps beat 5.
5. `stamp` `waiting` on `job-red` and `job-blue`: neither can start.
6. `show` the `6 wasted` sticker on the slot row. Overlaps beat 5.

Longest path about 4900 ms.

### `one-by-one` -> `gang`

1. `remove` `pod-r1`, `pod-b1`, `pod-r2`, `pod-b2`, `pod-r3`, `pod-b3` from the slots: the placements are undone. All six at once. Overlaps beat 2.
2. `hide` both `waiting` stamps and the `6 wasted` sticker: the stuck state is gone. The counters change to `0/4`.
3. `show` all eight Pods in their bundle rows, `pending`.
4. `show` `bundle-red` and `bundle-blue`: a band ties each job's four Pods into one unit. Overlaps beat 3.
5. `stamp` the `minCount 4` tag on each bundle.

Longest path about 2500 ms.

### `gang` -> `workload`

1. `enter` `workload`: the long-lived template.
2. `enter` `pg-red` and `pg-blue`, one after the other with a 120 ms gap: the runtime objects, one per job.
3. `show` the `selector` links: each PodGroup to its bundle and to the Workload. Overlaps beat 2.

Longest path about 2700 ms.

### `workload` -> `cycle`

1. `pulse` `sched`: the scheduler takes red's group.
2. `move` `bundle-red`: it drops 1.6 tiles, as one band, onto slots 1 to 4. `pod-r1..r4` move with it. They are bound together, not one by one.
3. `ready` `pod-r1..r4`: the four lights turn green.
4. `pulse` `job-red`: the counter changes from `0/4` to `4/4`. Overlaps beat 5.
5. `stamp` `running` on `job-red`.
6. `shake` `bundle-blue`: only two slots are left, fewer than four, so nothing of blue is bound. It stays where it is, whole.

Longest path about 3500 ms.

### `cycle` -> `today`

1. `show` the `beta, off by default` sticker on `workload`.
2. `show` the same sticker on `pg-red` and `pg-blue`. Overlaps beat 1.

Longest path about 700 ms.

### `today` -> `recap`

1. `pulse` `job-red`: the one running job is the lesson's result. Nothing else changes.

Longest path about 560 ms.

## Counts and labels

Counts on the stage (two):

- `running`, jobs able to run, limit 1. It is 0 from `need-all` to `workload` and 1 from `cycle`.
- `stuck`, slots held by a job that cannot start, limit 6. It is 6 at `one-by-one` and 0 at every other step.

Scene labels: `red`, `blue`, `slot`, `scheduler`, `waiting`, `running`, `minCount4`, `workload`, `podGroup`, `threeOfFour` (with `{n}`), `wasted` (with `{n}`), `betaOff`.

## Must not show

- A partial bundle bound in `cycle` or `today`: red is four Pods in four slots, or none.
- Blue Pods holding slots in `cycle`.
- The Workload object running containers: it has no Pods and no status light.

## Reduced motion and small screens

Each step still shows the six slots with their colours and each job's `n/4` counter.

- `need-all`: six empty slots, both counters `0/4`.
- `one-by-one`: slots alternately red and blue Pods, both counters `3/4`, both `waiting`, wasted 6.
- `gang`: empty slots, two bundles tagged `minCount 4`, counters `0/4`.
- `workload`: as `gang`, plus the Workload and two PodGroup cards with their links.
- `cycle`: slots 1 to 4 hold red Pods, 5 and 6 are empty, red `4/4` and `running`, blue `0/4` and whole above the slots.
- `today`, `recap`: as `cycle`, with the `beta, off by default` sticker.

With numbered markers in place of stickers, the two counters, the `waiting` and `running` stamps, the `minCount 4` tag, the Workload and PodGroup cards and the `beta, off by default` sticker each get a marker and a caption line.
