# Scene brief: 16.3 CI/CD pipelines for Kubernetes

One conveyor crosses the stage from the developer on the left to the cluster on the right. One change rides it as a
parcel and changes form at each of five stations. A vertical line between the third and fourth station is the point of
the lesson. This is the belt of lesson 12.9, seen from the builder's side.

## Actors

| id | What it is | Box kind | Icon | Sticker |
|---|---|---|---|---|
| `dev` | The developer: where the change starts | `person` (NEW, asked for in 13.5) | none | `developer` |
| `chore-1` to `chore-5` | Five small cards on the developer block: the hand-carried steps of step 1 | `config` | none | none |
| `belt` | The conveyor surface, left to right | `conveyor` (NEW, asked for in 12.9) | none | none |
| `s1` | Station 1, on the belt | `controller` | none | `commit` |
| `s2` | Station 2 | `controller` | none | `buildAndTest` |
| `s3` | Station 3 | `controller` | none | `image` |
| `s4` | Station 4 | `controller` | none | `manifest` |
| `s5` | Station 5 | `controller` | none | `rollout` |
| `parcel` | The change. Its sticker changes with its form: `commit`, `buildAndTest`, `image` with `tagCommit` beneath, `manifest`, `rollout` | `container` | none | changing, as listed |
| `tick` | A green tick mark on the parcel, drawn like a stamp, sticker only | stamp (existing) | none | none |
| `registry` | Where the image goes after station 3 | `storage` | none | `registry` |
| `line` | The vertical line between station 3 and station 4 | `boundary` (NEW, already asked for) | none | none |
| `ci-tag`, `cd-tag` | The two stickers of the line, one each side | sticker only | none | `ci`, `cd` |
| `gate` | A gate across the belt just right of the line, with a hand on it | `gate` (NEW, asked for in 9.2) | none | `approve` |
| `manifest` | A manifest card with an image tag field | `config` | none | `manifest`, tag field shows `tagCommit` |
| `cluster` | The cluster, a plate that holds the workload | `node` | `node` | `insideCluster` (at step 7 only) |
| `deploy` | The Deployment inside the cluster | `controller` | `deploy` | none |
| `pods-old` | Three Pods that run before the rollout | `pod-alt` | `pod` | none |
| `pods` | Three Pods that run after the rollout | `pod` | `pod` | none |
| `slip` | The status slip that returns to the pipeline | `config` | none | `rollout status`, second line `statusOk` |
| `slip-fail` | A faded copy of the slip, the other outcome | `ghost` | none | `statusFailed` |
| `key` | The pipeline's credentials | `token` (NEW, already asked for) | none | `credentials` |
| `belt-in` | The belt drawn again inside the cluster: five small Pods in a row | `pod` x5 | `pod` | none |
| `outside` | A sticker over the outside belt | sticker only | none | `outsideCluster` |

NEW kind `person`: asked for in lesson 13.5. A developer is not a machine, a workload or a block of data, so no
existing kind fits.

NEW kind `conveyor`: asked for in lesson 12.9. A belt that carries something from station to station is not a link
(`owner`, `selector` and `mount` connect objects; nothing travels on them) and not a block that stands still.

NEW kind `boundary`: already asked for in earlier lessons. Nothing existing marks one side of a thing against the other.

NEW kind `gate`: asked for in lesson 9.2. Nothing existing is an object that stops something until a person acts.

NEW kind `token`: already asked for in earlier lessons. A credential is none of the existing blocks.

No new icon. The `pod`, `deploy` and `node` icons already exist.

Links: `owner` (dotted) from `deploy` to `pods`, from step `rollout` on. No other links.

## Layout

Grid tiles, x to the right, y towards the viewer. The scene spans 12 by 8 tiles, so it fits a phone. Positions are
absolute.

- `dev`: at (0.3, 0.5), size 2.4 by 1.6. `chore-1` to `chore-5`: small cards, 0.4 by 0.4, in a row at y 1.0, x 0.5 to 2.2 (step 0.4).
- `belt`: at (0.3, 3.35), size 8.1 by 0.6, running east. It starts below the developer and ends at the cluster edge.
- `s1`: at (0.5, 3.15), size 1.0 by 1.0. `s2`: at (2.0, 3.15). `s3`: at (3.5, 3.15). `s4`: at (5.5, 3.15). `s5`: at (7.0, 3.15). All 1.0 by 1.0.
- `line`: a vertical line at x 5.0, from y 0.3 to 7.7, between `s3` (ends x 4.5) and `s4` (starts x 5.5). `ci-tag` at (3.4, 0.3), left of it; `cd-tag` at (5.2, 0.3), right of it.
- `gate`: at (5.1, 2.95), size 0.3 by 1.0, across the belt just right of the line. Its `approve` sticker is above it, at (4.9, 2.2).
- `registry`: at (3.2, 4.8), size 1.6 by 1.0, below `s3`, left of the line.
- `parcel`: size 0.6 by 0.6, rests on the belt at the station it is at: `s1` at (0.7, 3.35), `s2` at (2.2, 3.35), `s4` at (5.7, 3.35), `s5` at (7.2, 3.35). At steps `artifact` and `line` it rests in the registry at (3.7, 5.0). At `rollout` it rests on `deploy` at (9.3, 2.9).
- `tick`: on the parcel's top, 0.3 by 0.3.
- `manifest`: at (5.4, 4.8), size 1.4 by 1.0, below `s4`, right of the line.
- `cluster`: at (8.8, 1.6), size 3.0 by 5.5. Its edge is the cluster edge. `insideCluster` sticker at its top.
- `deploy`: at (9.3, 2.0), size 1.0 by 1.0. A link to `pods`.
- `pods-old` and `pods`: three Pods each, 0.8 by 0.8, at y 3.4. x 9.1, 10.0, 10.9. `pods-old` and `pods` share the places; `pods-old` is gone before `pods` is complete.
- `slip`: 1.4 by 0.8, rests at (7.0, 1.4) above `s5` once it has returned. It starts at `deploy`. `slip-fail`: same size, at (7.0, 0.4), above `slip`.
- `belt-in`: five Pods, 0.45 by 0.45 each, with 0.12 gaps, at y 5.8, x 9.1 to 11.5, inside `cluster`.
- `key`: at (8.2, 3.9), size 0.6 by 0.6, below the end of `belt`, pointing into the cluster. `outside` sticker at (0.4, 4.4), below `s1`.
- Stickers: `developer` above `dev`; the station stickers above their stations; `registry` under the registry block.

## Steps

"hidden" means not drawn. Counts are passed stations / manual steps.

| step | `dev`, `chore-*` | `belt`, `s1` to `s5` | `parcel`, `tick` | `registry` | `line`, `ci-tag`, `cd-tag` | `gate` | `manifest` | `cluster`, `deploy`, `pods-old` | `pods`, `slip`, `slip-fail` | `key`, `outside`, `belt-in` | counts |
|---|---|---|---|---|---|---|---|---|---|---|---|
| `by-hand` | drawn; the five chores on it | drawn, empty | hidden | hidden | hidden | hidden | hidden | drawn, old Pods ready, no outer sticker | hidden | hidden | 0 / 5 |
| `ci` | drawn; chores hidden | drawn | at `s2`, sticker `buildAndTest`, `tick` drawn | hidden | hidden | hidden | hidden | as before | hidden | hidden | 2 / 1 |
| `artifact` | drawn | drawn | in the registry, sticker `image` and `tagCommit`; no tick | drawn | `line` drawn; stickers hidden | hidden | hidden | as before | hidden | hidden | 3 / 1 |
| `line` | drawn | drawn | in the registry | drawn | `line` and both stickers drawn | drawn, `approve` | hidden | as before | hidden | hidden | 3 / 1 |
| `change` | drawn | drawn | at `s4`, sticker `manifest` | drawn | drawn | drawn | drawn; tag field shows `tagCommit` | as before | hidden | hidden | 4 / 1 |
| `rollout` | drawn | drawn | on `deploy`, sticker `rollout` | drawn | drawn | drawn | drawn | `deploy` drawn, link to `pods`; `pods-old` gone | `pods` three, ready; `slip` at `s5`; `slip-fail` faded beside it | hidden | 5 / 1 |
| `where` | drawn | drawn, `outside` over it | dimmed | drawn | drawn | drawn | drawn | dimmed, `insideCluster` drawn | `pods` dimmed; `slip`, `slip-fail` dimmed | `key` drawn, `outside` drawn, `belt-in` drawn | 5 / 1 |
| `recap` | drawn | drawn | on `deploy`, sticker `rollout` | drawn | drawn | drawn | drawn | drawn | `pods` ready; `slip` at `s5`; `slip-fail` hidden | hidden | 5 / 1 |

## Motion

Durations: enter 940, show 560, hide 420, move 820, pulse 560, ready 520, terminate 560, remove 560, stamp 400, shake 480, hop 420, dim 420, plus 120 between beats. Beats run in order unless a line says they overlap.

### `by-hand` -> `ci`

1. `hide` `chore-1` to `chore-5`: the hand-carried steps are put down. The five hides overlap.
2. `enter` `parcel` at `s1`: the commit starts as a parcel, sticker `commit`.
3. `move` `parcel` to `s2`: it travels along the belt and the sticker becomes `buildAndTest`.
4. `pulse` `s2`: the build and test runs.
5. `stamp` `tick` on `parcel`: the tests passed.

Total about 3.6 s.

### `ci` -> `artifact`

1. `move` `parcel` to `s3`: the sticker becomes `image`, and `tagCommit` appears under it.
2. `hide` `tick`: the tick belongs to the tested build, not to the image. Overlaps beat 3.
3. `show` `registry`: the registry appears under `s3`.
4. `move` `parcel` into `registry`: the image is pushed.
5. `show` `line`: the vertical line is drawn after the third station.

Total about 3.4 s.

### `artifact` -> `line`

1. `show` `ci-tag` and `cd-tag`: the two sides of the line are named. The two overlap.
2. `show` `gate`: the gate with the hand appears just after the line.

Total about 1.3 s.

### `line` -> `change`

1. `pulse` `gate`: the approval is given.
2. `move` `parcel` from the registry to `s4`, along the belt through the gate. It carries the sticker `manifest` when it lands.
3. `show` `manifest`: the manifest card appears under `s4` with an empty, dashed tag field.
4. `stamp` the tag `tagCommit` in the field of `manifest`: the old tag is replaced by the commit ID.
5. `pulse` `s4`: the station has made its edit.

Total about 4.0 s.

### `change` -> `rollout`

1. `move` `parcel` to `s5`: the sticker becomes `rollout`.
2. `pulse` `s5`: the station applies the change.
3. `move` `parcel` to `deploy`: the change reaches the cluster.
4. `pulse` `deploy`: the Deployment sees the new image tag.
5. `enter` the three `pods`, in a stagger: new Pods start. Beat 6 starts halfway through this beat.
6. `terminate` the three `pods-old`: the old Pods wind down.
7. `ready` the three `pods`: the new Pods pass their checks. Overlaps beat 8.
8. `remove` the three `pods-old`: they leave.
9. `show` `slip` at `deploy`, with `statusOk`, and `show` `slip-fail`, faded: the cluster reports back. This runs only after beat 7.
10. `move` `slip` to its place above `s5`: it returns to the pipeline.

Total about 6.5 s, under the limit of 8 s.

### `rollout` -> `where`

1. `dim` `parcel`, `deploy`, `pods`, `slip` and `slip-fail`: the first picture steps back. The dims overlap.
2. `show` `outside` and `key`: the belt outside the cluster holds the credentials. Overlaps beat 3.
3. `show` `cluster` sticker `insideCluster` and `belt-in`: the second belt, a row of Pods inside.
4. `pulse` `key`: the key points at the one that opens the way in.

Total about 2.8 s.

### `where` -> `recap`

1. `hide` `key`, `outside` and `belt-in`: the second picture goes away. The three hides overlap.
2. `undim` `parcel`, `deploy`, `pods` and `slip`: the finished belt returns. Overlaps beat 3.
3. `hide` `slip-fail`: only the real result stays.

Total about 1.1 s.

## Counts and labels

Counts on the stage (two):

- `passed`, stations this change has passed: limit 5.
- `manual`, manual steps: limit 5. It starts at 5 (the chores on the developer block) and is 1 from step `ci` on, the approval.

Scene labels: `commit`, `buildAndTest`, `image`, `manifest`, `rollout` (station and parcel stickers); `developer`; `registry`; `ci`, `cd`; `approve`; `tagCommit` (the tag `a1b2c3d` on the image and in the manifest); `statusOk` (second line of the slip) and `statusFailed` (the faded slip); `credentials`; `insideCluster`; `outsideCluster`. `statusFailed` is used only on the faded slip at `rollout`.

## Must not show

- The image rebuilt after the line: only one image block ever exists, and it is never drawn right of the line until it is deployed.
- The pipeline reporting success before the Pods are ready: `slip` with `statusOk` appears only after the `ready` beat.
- A tag reading `latest`: the only tag is `a1b2c3d`.
- The faded `statusFailed` slip looking like a result of this change: it stays faded and has no tick.

## Reduced motion and small screens

Every step shows the five stations, the line (from step `artifact`) and where the change is. With no animation:

- `by-hand`: the developer with five chores and the empty belt.
- `ci`: the parcel at station 2 with its tick, count 2.
- `artifact`: the image in the registry, tag `a1b2c3d`, the line after station 3, count 3.
- `line`: the same, with the labels CI and CD and the approve gate.
- `change`: the parcel at station 4 and the manifest showing `a1b2c3d`, count 4.
- `rollout`: the parcel at the cluster, three ready Pods, the slip `successfully rolled out` back at station 5, count 5.
- `where`: the key on the outside belt and the row of Pods on the inside one.
- `recap`: the whole belt, as at `rollout`.

With numbered markers in place of stickers, number the stations 1 to 5 in order, then the line, then the gate; the caption list gives each marker its label.
