# Scene brief: 11.3 Serverless on Kubernetes

## Actors

| id | What it is | Box kind | Icon | Sticker |
|---|---|---|---|---|
| `card` | The manifest hello.yaml, a small card on the left | `config` | none | `manifest` ("hello.yaml") |
| `knative` | The Knative Serving block: a wide low plate that holds everything generated | `controller` | none | `knative` ("Knative Serving") |
| `cfg` | The Configuration | `config` | none | `configuration` ("Configuration") |
| `rev-1` | Revision hello-00001, a long low slab | `set` | none | `revision1` ("Revision hello-00001") |
| `rev-2` | The second Revision, a slab beside the first | `set` | none | `revision2` ("hello-00002") |
| `route` | The Route | `network` | none | `route` ("Route") |
| `deploy` | The Deployment under `rev-1` | `controller` | `deploy` | none |
| `pod-1`, `pod-2`, `pod-3` | The Pods. Each has a small in-flight counter | `pod` | `pod` | none |
| `c-qp-1`, `c-qp-2`, `c-qp-3` | The queue-proxy container inside each Pod; each travels with its Pod | `container` | none | `queueProxy` ("queue-proxy") |
| `activator` | The waiting room: a block on the request path that can hold a bead | `waiting-room` (NEW) | none | `activator` ("activator") |
| `kpa` | The autoscaler | `controller` | none | `autoscaler` ("autoscaler") |
| `req` | Request beads from the left edge. A runtime effect, not a block. One bead at steps `cold`, many at `busy` | none | none | `helloV1` ("Hello v1!") on the reply bead; `held` ("held") while a bead waits; `inFlight` ("in flight") on a counter |

Route labels `ninety` ("90%") and `ten` ("10%") sit on the Route's two arrows at step `revisions`. `zeroPods`
("0 Pods") is the label of the empty row where the Pods stood at steps `zero` and `fit`. `coldStart` ("delayed first
request") is the label beside the held bead at step `cold`.

NEW kind `waiting-room`: a block on the request path that can hold beads while it waits. No existing kind holds a
request in flight: a `network` block (a Service) only sends traffic through, and a `pod` does the work. Draw it as a
low open pen the width of the lane, in the `network` colour family but with a dashed back edge so it reads as a
holding place, not a Service.

No new icon is needed. Configuration, Revision, Route, the autoscaler and the activator have no icon in `ICON_IDS`; their
stickers name them. A Revision uses the `set` kind for its role (it holds Pods), not the `rs` icon, because it is not a
ReplicaSet.

## Layout

Grid tiles, x to the right, y towards the viewer. The whole scene spans 12 by 8 tiles.

- `card`: at (0.2, 0.4), size 2.2 by 1.4, at the left edge.
- `knative`: at (3, 0.2), size 9 by 7.6, a low plate. Everything generated stands on it.
- Back row, y = 0.5, height 1.1: `cfg` at x = 3.3 (width 2); `rev-1` at x = 6 (width 2.6); `rev-2` at x = 9 (width 2.6).
- Second row, y = 2.2, height 1.1: `route` at x = 3.3 (width 2); `deploy` at x = 6 (width 2.6); `kpa` at x = 9 (width 2.6).
- Pod row, y = 4, size 1.7 by 1.2: `pod-1` at x = 6, `pod-2` at x = 7.9, `pod-3` at x = 9.8. Each queue-proxy container is
  0.8 by 0.5, on its Pod's top face. `pod-3` is also the Pod that stands under `rev-2` at step `revisions`.
- Request lane: y = 4.6 (the centre of the Pod row), from the left edge (x = 0) to the Pods.
- `activator`: on the lane at (3.3, 4), size 2 by 1.2. When it slides aside it rests at (3.3, 6.2).
- Empty-row label `zeroPods`: at (6, 4), the width of the Pod row.
- Links: owner (dotted) from `cfg` to `rev-1`, from `rev-1` to `deploy`, and from `deploy` to each Pod. Selector (dashed)
  from `route` to `rev-1` and from `route` to `rev-2`, running along the gap at y = 1.9. The two selector links are the
  Route's arrows.

## Steps

"hidden" means not drawn.

| step | `card` | `knative` | `cfg`, `rev-1`, `route`, `deploy` | `rev-2` | `kpa` | `activator` | Pods | `req` | Route arrows | counts |
|---|---|---|---|---|---|---|---|---|---|---|
| `idea` | drawn | drawn, empty | hidden | hidden | hidden | hidden | none | none | none | pods 0, held 0 |
| `objects` | drawn | drawn | drawn; `deploy` has no Pod drawn under it | hidden | hidden | hidden | none | none | `route` to `rev-1` only, unlabelled | pods 0, held 0 |
| `cold` | drawn | drawn | drawn | hidden | drawn | drawn, on the lane, holding one bead | `pod-1` ready, with `c-qp-1` | one bead held, then through, then the reply | `route` to `rev-1` only | pods 1, held 1 |
| `busy` | drawn | drawn | drawn | hidden | drawn | aside, at (3.3, 6.2) | `pod-1`, `pod-2`, `pod-3` ready, each with a counter | many beads on the lane | `route` to `rev-1` only | pods 3, held 0 |
| `zero` | drawn | drawn | drawn | hidden | drawn | back on the lane, holding nothing | none; `zeroPods` shown | none | `route` to `rev-1` only | pods 0, held 0 |
| `revisions` | drawn | drawn | drawn | drawn | drawn | on the lane | `pod-3` ready under `rev-2`, with `c-qp-3` | none | to `rev-1` (90%) and `rev-2` (10%), then to `rev-2` only | pods 1, held 0 |
| `fit` | drawn, in front | dimmed | dimmed | dimmed | dimmed | dimmed | none | none | dimmed, to `rev-2` only | pods 0, held 0 |
| `recap` | drawn | drawn | drawn | drawn | drawn | on the lane | none | none | to `rev-2` only | pods 0, held 0 |

At step `objects` the Route's arrow points at the only Revision there is. At step `revisions`, `pod-3` stands where
`rev-2`'s Pod stands; no request moves during that step.

## Motion

Beat times use the engine's values: enter 940, show 560, hide 420, move 820, pulse 560, ready 520, terminate 560,
remove 560, stamp 400, shake 480, hop 420, dim 420, plus 120 between beats that run in order. No step reaches 8000 ms.

### `idea` -> `objects`

1. `show` `cfg`: the Configuration fades in on the plate (560 ms).
2. `show` `rev-1`: Revision hello-00001 fades in.
3. `show` `route`: the Route fades in.
4. `show` `deploy`: the Deployment fades in under the Revision, with no Pods. Beats 1 to 4 overlap and start together,
   as the card fans out into them. Total about 560 ms.

### `objects` -> `cold`

1. `show` `activator`: the waiting room appears on the request lane (560 ms).
2. `show` `kpa`: the autoscaler appears. Beats 1 and 2 overlap and start together.
3. `enter` `req`: one request bead drops in at the left edge of the lane (940 ms), after beats 1 and 2 and a 120 ms gap.
4. `move` `req`: the bead travels along the lane into the activator, +3.4 tiles in x (820 ms), after beat 3 and a 120 ms
   gap. It stops there. The `held` count goes from 0 to 1 and is tinted in place. The `held` and `coldStart` labels appear.
5. `pulse` `kpa`: the autoscaler pulses once (560 ms), after beat 4 and a 120 ms gap.
6. `enter` `pod-1`: a Pod with its queue-proxy container drops in, starting (940 ms), after beat 5 and a 120 ms gap.
7. `ready` `pod-1`: the Pod's light turns ready (520 ms), after beat 6 and a 120 ms gap. The pods count goes from 0
   to 1.
8. `move` `req`: the bead leaves the activator and goes through into `pod-1`, +2.6 tiles in x (820 ms), after beat 7 and a
   120 ms gap. The `held` count goes from 1 to 0.
9. `move` `req`: the reply bead returns along the lane to the left edge, -6 tiles in x (820 ms), after beat 8 and a 120 ms
   gap.
10. `show` `req`: the label `helloV1` appears on the reply bead (560 ms). It starts with beat 9 and overlaps it.
    Total about 6800 ms.

### `cold` -> `busy`

1. `enter` `pod-2`: a second Pod drops in with its container (940 ms).
2. `enter` `pod-3`: a third Pod drops in with its container. Beats 1 and 2 overlap and start together.
3. `ready` `pod-2`: the second Pod's light turns ready (520 ms), after beats 1 and 2 and a 120 ms gap.
4. `ready` `pod-3`: the third Pod's light turns ready. Beats 3 and 4 overlap and start together. The pods count goes
   from 1 to 3.
5. `move` `activator`: the waiting room slides aside, +2.2 tiles in y, off the lane (820 ms), after beats 3 and 4 and a
   120 ms gap.
6. `enter` `req`: many beads drop in at the left edge, one after the other, each 120 ms after the last (940 ms for the
   first), after beat 5 and a 120 ms gap.
7. `move` `req`: the beads travel along the lane straight to the three Pods, no longer stopping in the activator
   (820 ms), after beat 6 and a 120 ms gap.
8. `show` `pod-1`: the in-flight counters appear on `pod-1`, `pod-2` and `pod-3` (560 ms). It starts with beat 7 and
   overlaps it. Total about 5400 ms.

### `busy` -> `zero`

1. `hide` `req`: the beads stop and fade (420 ms).
2. `terminate` `pod-3`: the third Pod fades and is struck through (560 ms), after beat 1 and a 120 ms gap.
3. `terminate` `pod-2`: the second Pod does the same.
4. `terminate` `pod-1`: the first Pod does the same. Beats 2 to 4 overlap and start together.
5. `remove` `pod-3`: the third Pod lifts and leaves (560 ms), after beats 2 to 4 and a 120 ms gap.
6. `remove` `pod-2`: the second Pod leaves.
7. `remove` `pod-1`: the first Pod leaves. Beats 5 to 7 overlap and start together. The pods count goes from 3 to 0
   and is tinted in place. The label `zeroPods` appears where the Pods stood.
8. `move` `activator`: the waiting room slides back onto the lane, -2.2 tiles in y (820 ms), after beats 5 to 7 and a
   120 ms gap. Total about 2800 ms.

### `zero` -> `revisions`

1. `enter` `rev-2`: the second Revision drops in beside the first, with its sticker (940 ms).
2. `enter` `pod-3`: a Pod with its container drops in under `rev-2` (940 ms), after beat 1 and a 120 ms gap.
3. `ready` `pod-3`: its light turns ready (520 ms), after beat 2 and a 120 ms gap. The pods count goes from 0 to 1. The
   `zeroPods` label fades with beat 2.
4. `show` `route`: the Route's second arrow, to `rev-2`, appears, and the labels `ninety` on the first arrow and `ten`
   on the second (560 ms), after beat 3 and a 120 ms gap.
5. `pulse` `route`: the Route pulses once while it holds the split (560 ms), after beat 4 and a 120 ms gap.
6. `hide` `route`: the first arrow and both labels fade (420 ms), after beat 5 and a 120 ms gap. The Route now points
   only at `rev-2`. Total about 4700 ms.

### `revisions` -> `fit`

1. `terminate` `pod-3`: the Pod fades and is struck through (560 ms).
2. `remove` `pod-3`: the Pod lifts and leaves (560 ms), after beat 1 and a 120 ms gap. The pods count goes from 1 to 0.
3. `dim` `knative`: the plate, `cfg`, `rev-1`, `rev-2`, `route`, `deploy`, `kpa`, `activator` and the Route's arrow
   dim together (420 ms). It starts with beat 2 and overlaps it.
4. `pulse` `card`: the manifest card pulses once, in front of the dimmed objects (560 ms), after beats 2 and 3 and a
   120 ms gap. Total about 1900 ms.

### `fit` -> `recap`

1. `undim` `knative`: the plate and everything on it return to full strength together (420 ms). Total about 420 ms.

## Counts and labels

Counts on the stage, two:

- Pods serving hello: limit 3. It is 0, then 1 at `cold`, 3 at `busy`, 0 at `zero`, 1 at `revisions`, 0 after.
- Requests held while a Pod starts: limit 1. It is 1 only while the bead waits in the activator at `cold`.

Scene labels, from `scene.labelKeys`: `manifest`, `knative`, `configuration`, `revision1`, `revision2`, `route`,
`activator`, `autoscaler`, `queueProxy`, `inFlight`, `helloV1`, `held`, `coldStart`, `ninety`, `ten`, `zeroPods`.

## Must not show

- A request failing while the Revision is at zero Pods. The bead stops in the activator and goes through.
- The activator on the lane while three Pods have capacity (step `busy`, after beat 5).
- `rev-1` being edited in place. A second Revision appears beside it.
- A bead moving at step `revisions`. The 90 and 10 labels are a setting, not a measured flow.
- A number on the in-flight counters that suggests a target per Pod. The course page set for this lesson does not give
  one, so the counters show only that Pods count requests.

## Reduced motion and small screens

Each step still shows the Pod count, whether the activator is on the lane, and which Revisions exist.

- `idea`: the card and an empty Knative block. No Revision, no Pod.
- `objects`: one Revision, hello-00001; a Deployment with no Pods; the activator not drawn yet.
- `cold`: one Revision; the activator on the lane holding one request; one Pod starting or ready.
- `busy`: one Revision; the activator aside; three Pods with counters.
- `zero`: one Revision; no Pods, labelled 0 Pods; the activator back on the lane.
- `revisions`: two Revisions; one Pod under hello-00002; the Route's arrow to the new one, with 90% and 10% labels
  shown first.
- `fit`: everything dimmed behind the card; no Pods.
- `recap`: two Revisions, the Route pointing at hello-00002, the activator on the lane, no Pods.

With numbered markers in place of stickers: 1 the card, 2 a Revision, 3 the Route, 4 a Pod, 5 the activator, 6 the
autoscaler. The caption list names each.
