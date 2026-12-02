# Scene brief: 4.5 Deployment strategies

## Actors

| id | What it is | Box kind | Icon | Sticker |
|---|---|---|---|---|
| `svc` | The Service `web`, in the middle of the stage for the whole lesson. Its sticker carries one line with the selector | `network` | `svc` | `svc` ("Service web"), plus one line: `selBlue` at `two-built-in`, `green-up`, `test-green` and `back`; `selGreen` at `switch`; `selBoth` at `canary`, `widen` and `recap` |
| `blue-1` to `blue-4` | The Pods of the blue release, the one in production | `pod` | `pod` | none |
| `green-1` to `green-4` | The Pods of the green release, the new one | `pod-alt` | `pod` | none |
| `links` | One selector link from `svc` to each Pod it reaches. Each Pod's link is shown or hidden on its own | `selector` link (dashed) | none | none |
| `you` | A chip for the reader, with the dashed test link to one green Pod | `identity` (NEW) | none | `you` ("you") |
| `testLink` | Dashed link from `you` to `green-3`, shown only at `test-green` | `selector` link style, see below | none | `testLink` ("test") |
| `dep-blue` | Deployment `web-blue`, a small block behind the blue Pods | `controller` (small) | `deploy` | `depBlue` ("web-blue") |
| `dep-green` | Deployment `web-green`, a small block behind the green Pods | `controller` (small) | `deploy` | `depGreen` ("web-green") |

Reused names, NEW in this lesson: `identity`.

NEW `identity` for `you`: the name was reserved by an earlier lesson, and no existing kind is a person. A small chip,
not a block with a floor shadow of its own.

`pod-alt` is purple in `docs/visual-vocabulary.md`, not green. The green release is therefore drawn purple, and the
text says so once (`green-up`). The sticker on `dep-green`, the selector line and the step text carry which release is
which, so hue never carries it alone.

The dashed test link has no style of its own. `selector` is the only dashed style, so `testLink` uses it. What tells it
apart from a Service link is where it starts (the `you` chip, not `svc`) and its sticker `test`. If that is not enough
on the stage, a link style `test` would be NEW; the brief does not ask for one.

No new box kind or icon is needed: `network`, `pod`, `pod-alt` and `controller` exist, and so do the icons `svc`, `pod`
and `deploy`. The Service's orange traffic outline, as in 4.4, sits under `svc` and under every Pod that has a link.

## Layout

Grid tiles, x to the right, y towards the viewer. The whole scene spans 12 by 8 tiles, so it fits a phone.

- `svc`: at (5, 3.25), size 2 by 1.5, in the middle. It does not move. Its sticker sits above it with the selector line
  under the title.
- Blue Pods, a 2 by 2 group on the left, each 1 by 1 (the standard Pod size):
  - `blue-1`: at (1, 2). `blue-2`: at (2.5, 2).
  - `blue-3`: at (1, 4). `blue-4`: at (2.5, 4).
- `dep-blue`: at (1, 0.25), size 2.5 by 1, behind the blue Pods.
- Green Pods, a 2 by 2 group on the right, mirrored:
  - `green-1`: at (9, 2). `green-2`: at (10.5, 2).
  - `green-3`: at (9, 4). `green-4`: at (10.5, 4).
- `dep-green`: at (9, 0.25), size 2.5 by 1, behind the green Pods.
- `you`: at (9.25, 6.25), size 1.5 by 0.75, below the green group.
- Links: each runs from the side of `svc` that faces the Pod to the Pod's near face.
  - to `blue-1`, `blue-2`, `blue-3`, `blue-4`: from the left face of `svc`, fanned out, ending at x = 2 and x = 3.5.
  - to `green-1`, `green-2`, `green-3`, `green-4`: from the right face of `svc`, fanned out, ending at x = 9 and
    x = 10.5.
  - `testLink`: from `you` up to `green-3`, a short straight line at x = 9.75, from y = 6.25 to y = 5.
- Stickers: `svc` above, `dep-blue` and `dep-green` above their blocks, `you` beside the chip, `testLink` at the middle
  of the dashed line. The Pods have none.

## Steps

State of each actor at the end of each step. "hidden" means not drawn. A Pod that is drawn is `ready` (lit).

| step | selector line on `svc` | `dep-blue` | `dep-green` | `blue-1`, `blue-2` | `blue-3`, `blue-4` | `green-1` | `green-2`, `green-3` | `green-4` | links to blue Pods | links to green Pods | `you` and `testLink` | counts |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| `two-built-in` | `selBlue` | drawn | hidden | drawn, linked | drawn, linked | hidden | hidden | hidden | all four shown | none | hidden | share 0, pods 4 |
| `green-up` | `selBlue` | drawn | drawn | drawn, linked | drawn, linked | drawn, no link | drawn, no link | drawn, no link | all four shown | none | hidden | share 0, pods 8 |
| `test-green` | `selBlue` | drawn | drawn | drawn, linked | drawn, linked | drawn, no link | drawn, no link; `green-3` has the test link | drawn, no link | all four shown | none | drawn, `testLink` shown to `green-3` | share 0, pods 8 |
| `switch` | `selGreen` | drawn | drawn | drawn, no link | drawn, no link | drawn, linked | drawn, linked | drawn, linked | none | all four shown | hidden | share 100, pods 8 |
| `back` | `selBlue` | drawn | drawn | drawn, linked | drawn, linked | drawn, no link | drawn, no link | drawn, no link | all four shown | none | hidden | share 0, pods 8 |
| `canary` | `selBoth` | drawn | drawn | drawn, linked | drawn, linked | drawn, linked | hidden | hidden | all four shown | `green-1` only | hidden | share 20, pods 5 |
| `widen` | `selBoth` | drawn | drawn | drawn, linked | hidden | drawn, linked | drawn, linked | hidden | `blue-1`, `blue-2` | `green-1`, `green-2`, `green-3` | hidden | share 60, pods 5 |
| `recap` | `selBoth` | drawn | drawn | drawn, linked | hidden | drawn, linked | drawn, linked | hidden | `blue-1`, `blue-2` | `green-1`, `green-2`, `green-3` | hidden | share 60, pods 5 |

Notes on the table:

- A Pod never changes colour or release. A Pod that is not linked stays on stage, lit, with no orange outline.
- A Pod that is linked has the orange traffic outline, as in 4.4. A reader who counts the outlines counts the Pods that
  get traffic.

## Motion

Beat times use the engine's values: enter 940, show 560, hide 420, move 820, pulse 560, ready 520, terminate 560,
remove 560, stamp 400, shake 480, hop 420, dim 420, plus 120 between beats that run in order. No step comes near
8000 ms.

### `two-built-in` -> `green-up`

1. `enter` `dep-green`: the Deployment `web-green` lands on the right (940 ms).
2. `enter` `green-1`: the first green Pod lands (940 ms), after beat 1 and a 120 ms gap.
3. `enter` `green-2`: the second green Pod lands (940 ms). Beats 2 to 5 overlap and start together.
4. `enter` `green-3`: the third green Pod lands (940 ms).
5. `enter` `green-4`: the fourth green Pod lands (940 ms). No link appears: the Service does not select them. Total
   about 2000 ms.

### `green-up` -> `test-green`

1. `show` `you`: the chip appears below the green Pods (560 ms).
2. `show` `testLink`: the dashed line from `you` to `green-3` appears (560 ms). Beats 1 and 2 overlap and start
   together. Total about 560 ms.

### `test-green` -> `switch`

1. `hide` `testLink`: the dashed test line fades out (420 ms).
2. `hide` `you`: the chip fades out (420 ms). Beats 1 and 2 overlap and start together.
3. `hide` the links to `blue-1` to `blue-4`: the four links to the blue Pods fade out (420 ms), after beat 2 and a
   120 ms gap.
4. `show` the links to `green-1` to `green-4`: the four links to the green Pods appear (560 ms). Beats 3 and 4 overlap
   and start together: the links swing across in one move. The selector line on `svc` changes from `selBlue` to
   `selGreen` at the start of the beat, and the orange outlines follow the links. Total about 1100 ms.

### `switch` -> `back`

1. `hide` the links to `green-1` to `green-4`: the four links to the green Pods fade out (420 ms).
2. `show` the links to `blue-1` to `blue-4`: the four links to the blue Pods appear (560 ms). Beats 1 and 2 overlap
   and start together: the links swing back in one move. The selector line changes from `selGreen` to `selBlue`, and
   the orange outlines follow. The green Pods stay lit. Total about 560 ms.

### `back` -> `canary`

1. `remove` `green-2`: the second green Pod lifts and fades out (560 ms).
2. `remove` `green-3`: the third green Pod goes (560 ms).
3. `remove` `green-4`: the fourth green Pod goes (560 ms). Beats 1 to 3 overlap and start together.
4. `show` the link to `green-1`: the link from `svc` to the one green Pod that stays appears (560 ms), after beats
   1 to 3 and a 120 ms gap. The four links to the blue Pods are already on stage and do not move. The selector line
   changes from `selBlue` to `selBoth` at the start of the beat. Total about 1240 ms.

### `canary` -> `widen`

1. `remove` `blue-3`: the third blue Pod and its link leave (560 ms).
2. `remove` `blue-4`: the fourth blue Pod and its link leave (560 ms). Beats 1 and 2 overlap and start together.
3. `enter` `green-2`: a second green Pod lands (940 ms), after beats 1 and 2 and a 120 ms gap.
4. `enter` `green-3`: a third green Pod lands (940 ms). Beats 3 and 4 overlap and start together.
5. `show` the links to `green-2` and `green-3`: the new links appear (560 ms), after beats 3 and 4 and a 120 ms gap.
   The selector line does not change. Total about 2300 ms.

### `widen` -> `recap`

No beats. The scene rests as it was at `widen`. The blueprint gives no motion for this pair.

## Counts and labels

Counts on the stage (two, three at most):

- `newShare`, "% to new", limit 100.
- `pods`, "pods", no limit.

Scene label keys (texts in `en.yaml`, kept short): `svc`, `selBlue`, `selGreen`, `selBoth`, `depBlue`, `depGreen`,
`you`, `testLink`.

## Must not show

- An Ingress, a Gateway or a mesh. The only router is the Service.
- A percentage label on a link or a Pod. The share comes from the Pod counts only, and the counts line shows it.
- A Pod changing colour. A Pod never changes version: Pods are added and removed, never recoloured.
- An owner link from a Deployment to its Pods. The Deployments are drawn to name the two releases, not to show
  ownership.

## Reduced motion and small screens

Each step's still state has to show which Pods have a link, and the share, without animation. The counts line carries
the share and the Pod count.

- `two-built-in`: four blue Pods linked, no green. Share 0.
- `green-up`: four blue Pods linked, four green Pods lit with no link. Share 0.
- `test-green`: as `green-up`, plus the `you` chip with a dashed line to one green Pod. The dashed line is the only
  difference from `green-up`.
- `switch`: four green Pods linked, four blue Pods lit with no link; the selector line reads `selGreen`. Share 100.
- `back`: as `green-up` again; the selector line reads `selBlue`. Share 0.
- `canary`: four blue Pods linked and one green Pod linked; the selector line reads `selBoth`. Share 20.
- `widen`: two blue Pods and three green Pods linked. Share 60.
- `recap`: as `widen`.

Where numbered markers replace stickers, the caption list repeats each sticker: Service web with its selector line,
web-blue, web-green, you and test.
