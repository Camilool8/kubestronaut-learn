# Scene brief: 15.2 Metrics

One Deployment stands in the middle of the stage. Three questions are asked about it, and each is answered by a tap
at a different height: on the node under the Pods (usage), on the API server (object state) and on the application
(its own counters). The taps open one at a time. At the end one collector visits all three and keeps what it reads.

## Actors

| id | What it is | Box kind | Icon | Sticker |
|---|---|---|---|---|
| `deploy` | The Deployment, above the Pods | `controller` | `deploy` | `web` ("Deployment web") |
| `pod-1`, `pod-2`, `pod-3` | Three Pods on the node; `pod-2` runs the application | `pod` | none | none |
| `node` | The machine the Pods stand on | `node` | `node` | `node` ("Node") |
| `api` | The API server | `control-plane` (NEW) | `api` (NEW) | `apiServer` ("API server") |
| `tap-usage` | Outlet on the node's front edge, under the Pods | `tap` (NEW) | none | `usage` ("usage") |
| `tap-state` | Outlet on the API server | `tap` (NEW) | none | `objectState` ("object state") |
| `tap-app` | Outlet on `pod-2`, the application itself | `tap` (NEW) | none | `appCounters` ("app counters") |
| `ms` | metrics-server | `controller` | none | `metricsServer` ("metrics-server") |
| `ksm` | kube-state-metrics | `controller` | none | `kubeStateMetrics` ("kube-state-metrics") |
| `kubectl` | The client that reads the usage | `app` (NEW) | none | `kubectl` ("kubectl") |
| `page` | A page of text lines; its lines change by step | `config` | none | `metricsPage` ("/metrics") |
| `prom` | Prometheus | `controller` | none | `prometheus` ("Prometheus") |
| `store` | Prometheus's store, under `prom` | `storage` | none | `timeSeries` ("time series") |
| `chart` | A small line chart on top of `store` | `chart` (NEW) | none | `labels` ("name + labels") |
| `calendar` | A calendar page beside `ms` | `config` | none | `yesterday` ("yesterday") |
| `counter`, `gauge`, `histogram` | Three small stickers beside `tap-app`; the gauge is a needle, the histogram a few bars | `gauge` (NEW, for the gauge only); the others are stickers | none | `counter`, `gauge`, `histogram` |
| `puller` | A bead that travels from `prom` to each tap, from the existing `flow` effect | bead (not a block) | none | `scrape` ("scrape") |
| `reading` | A bead that carries a reading from `tap-usage` through `ms` to `kubectl` | bead (not a block) | none | none |
| `spike` | A sticker on the highest point of `chart` | sticker | none | `spike` ("spike") |
| `ask-logs`, `ask-traces` | Two stickers with a dashed link and a question mark from `chart` | stickers | none | `logs` ("logs"), `traces` ("traces") |

NEW kind `control-plane`: already asked for in an earlier lesson. NEW icon `api`: already asked for. NEW kind `app`:
already asked for. NEW kind `gauge`: already asked for in lesson 9.1.

NEW kind `tap`: a small outlet on an actor where numbers can be read. Nothing existing marks a metrics endpoint: `socket`
is a plug for a call into a program, and a tap is a place where values flow out. Closed: drawn dark and capped. Open: lit,
with a short spout.

NEW kind `chart`: a small line chart over time. Nothing existing shows how a value changed; `gauge` shows one value now.

No other new icon is needed.

## Layout

Grid tiles, x to the right, y towards the viewer. The scene spans about 12 by 8.5 tiles.

- `api`: at (0.2, 0.3), size 3.2 by 1.4. Sticker `apiServer` above it.
- `tap-state`: 0.6 by 0.6 at (1.4, 1.3), on the API server's front edge. Sticker `objectState` below it.
- `ksm`: at (5.0, 0.4), size 2.4 by 1.2. Sticker above. A dashed link runs from `ksm` left to `api`.
- `page`: at (3.6, 0.3), size 1.2 by 1.0, between `api` and `ksm`; it stands behind the link and holds lines such as
  `name{labels} value`.
- `deploy`: at (3.2, 2.7), size 2.6 by 1.4, in the middle. Sticker `web` above it.
- `node`: at (0, 4.5), size 8 by 3.5, a flat plate.
- `pod-1`, `pod-2`, `pod-3`: each 1.2 by 1.2 at y = 5.3, x = 1.2, 3.4, 5.6.
- `tap-usage`: 0.6 by 0.6 at (3.7, 7.1), on the node in front of the Pods. Sticker `usage` below it.
- `tap-app`: 0.5 by 0.5 at (3.75, 5.45), on top of `pod-2`. Sticker `appCounters` above it.
- `counter`, `gauge`, `histogram`: at (6.9, 5.3), (6.9, 6.1), (6.9, 6.9), each about 1.0 by 0.6, to the right of
  `pod-3`, on the plate.
- `ms`: at (8.8, 6.0), size 2.2 by 1.2, right of the node. Sticker `metricsServer` below it.
- `calendar`: at (10.4, 7.4), size 1.2 by 0.9, under and to the right of `ms`.
- `kubectl`: at (8.8, 4.2), size 1.8 by 1.0, above `ms`.
- `prom`: at (8.6, 0.3), size 2.8 by 1.2. Sticker above.
- `store`: at (8.6, 1.6), size 2.8 by 0.8, under `prom`. Sticker `timeSeries` to its right.
- `chart`: at (9.0, 1.65), size 2.0 by 0.5, on top of `store`. The `labels` sticker sits below the chart.
- `spike`: on the chart at (10.3, 1.65). `ask-logs` at (11.0, 3.2) and `ask-traces` at (11.0, 3.9), each joined to `chart` by
  a dashed link; a question mark sits on the link.
- `reading` runs from `tap-usage` (4.0, 7.4) right along the plate to `ms`, then up to `kubectl`.
- `puller` runs from `prom` to `tap-state`, then to `tap-usage`, then to `tap-app`, along straight lines.
- Links: `ksm` to `api`, dashed (selector style: watches). No other link.

## Steps

"closed" means the tap is drawn dark and capped; "open" means lit with its spout. Hidden actors are not drawn.

| step | `deploy`, `pod-*`, `node`, `api` | taps | `ms`, `kubectl`, `reading` | `calendar` | `page` | `ksm` | app stickers | `prom`, `store`, `chart`, `puller` | end-of-lesson stickers | counts |
|---|---|---|---|---|---|---|---|---|---|---|
| `now` | visible; three Pods on the node | `tap-usage` open; `tap-state`, `tap-app` closed | visible; `reading` has reached `kubectl` | hidden | hidden | hidden | hidden | hidden | hidden | answered 1, hours kept 0 |
| `no-memory` | visible | as `now` | visible; `noHistory` ("latest only") on `ms`; the reading is replaced by a newer one | visible, blank | hidden | hidden | hidden | hidden | hidden | 1, 0 |
| `components` | visible | `tap-usage`, `tap-state` open; `tap-app` closed | visible | visible, blank | visible, lines from the API server | hidden | hidden | hidden | hidden | 2, 0 |
| `state` | visible | `tap-usage`, `tap-state` open; `tap-app` closed | visible | visible, blank | visible, a line `deployment replicas ready 3` added | visible, linked to `api` | hidden | hidden | hidden | 3, 0 |
| `app` | visible | all three open | visible | visible, blank | visible | visible | `counter`, `gauge`, `histogram` visible | hidden | hidden | 3, 0 |
| `prometheus` | visible | all three open | visible | visible, blank | visible | visible | visible | `prom`, `store`, `chart` visible; `puller` has visited all three; the chart is full | hidden | 4, 24 |
| `limits` | visible | all three open | visible | visible | visible | visible | visible | visible; the chart has a spike | `spike`, `ask-logs`, `ask-traces` visible | 4, 24 |
| `recap` | visible | all three open | visible | visible | visible | visible | visible | visible, with the spike | visible | 4, 24 |

## Motion

Beat times use the engine's values: enter 940, show 560, hide 420, move 820, pulse 560, ready 520, terminate 560,
remove 560, stamp 400, shake 480, hop 420, dim 420, plus 120 between beats that run in order. The longest step is about
5.2 s, under 8000 ms.

`now` is the first step: every actor is shown at rest, with no beats.

### `now` -> `no-memory`

1. `shake` `reading`: the reading in `ms` is replaced by a newer one (480 ms).
2. `show` `calendar`: the blank page labelled `yesterday` appears (560 ms), after beat 1 and a 120 ms gap.
3. `show` `ms`: the `noHistory` sticker appears on `ms` (560 ms). Beats 2 and 3 overlap and start together. Total about
   1160 ms.

### `no-memory` -> `components`

1. `ready` `tap-state`: the tap on the API server opens (520 ms).
2. `show` `page`: the page of `name{labels} value` lines appears (560 ms), after beat 1 and a 120 ms gap. The lines scroll
   while it shows. Total about 1200 ms.

### `components` -> `state`

1. `enter` `ksm`: the kube-state-metrics block drops into place (940 ms).
2. `pulse` `api`: the API server pulses, to show that `ksm` watches it (560 ms), after beat 1 and a 120 ms gap.
3. `show` `page`: the line `deployment replicas ready 3` is added to the page (560 ms). Beats 2 and 3 overlap and
   start together. Total about 1620 ms.

### `state` -> `app`

1. `ready` `tap-app`: the tap on the application opens (520 ms).
2. `show` `counter`: the counter sticker appears, ticking up (560 ms), after beat 1 and a 120 ms gap.
3. `show` `gauge`: the gauge needle appears (560 ms), starting 120 ms after beat 2 starts, so beats 2 and 3 overlap.
4. `show` `histogram`: the bars appear (560 ms), starting 120 ms after beat 3 starts, so beats 3 and 4 overlap. Total
   about 1500 ms.

### `app` -> `prometheus`

1. `enter` `prom`: the Prometheus block drops into place (940 ms).
2. `show` `store`: the store appears under it, with `timeSeries` (560 ms), starting 300 ms after beat 1 starts, so
   beats 1 and 2 overlap.
3. `move` `puller`: the bead travels from `prom` to `tap-state` (820 ms), after beat 1 ends and a 120 ms gap.
4. `move` `puller`: on to `tap-usage` (820 ms), after beat 3 and a 120 ms gap.
5. `move` `puller`: on to `tap-app` (820 ms), after beat 4 and a 120 ms gap.
6. `show` `chart`: the line chart grows on top of the store, with the `labels` sticker (560 ms), starting together with
   beat 5, so beats 5 and 6 overlap. Total about 4900 ms. The hours-kept count climbs from 0 to 24 during beat 6.

### `prometheus` -> `limits`

1. `pulse` `chart`: a spike appears on the chart (560 ms). `show` `spike` starts together (560 ms).
2. `show` `ask-logs`: the logs sticker appears, with a dashed link and a question mark (560 ms), after beat 1 and a
   120 ms gap.
3. `show` `ask-traces`: the traces sticker appears the same way (560 ms). Beats 2 and 3 overlap and start together.
   Total about 1240 ms.

### `limits` -> `recap`

The blueprint gives no motion for this move. There are no beats: the scene rests as at `limits`.

## Counts and labels

Counts on the stage (two):

- `answered`, "Questions you can answer", short "answered", limit 4.
- `history`, "Hours of history kept", short "hours kept", limit 24.

Scene label keys (texts in `en.yaml`): `web`, `node`, `apiServer`, `usage`, `objectState`, `appCounters`, `metricsServer`,
`kubeStateMetrics`, `kubectl`, `metricsPage`, `prometheus`, `timeSeries`, `yesterday`, `noHistory`, `counter`, `gauge`,
`histogram`, `scrape`, `labels`, `spike`, `logs`, `traces`.

## Must not show

- metrics-server holding history: the calendar page beside it stays blank at every step.
- Prometheus receiving pushes from the Pods: every arrow and bead at `prometheus` runs from `prom` to a tap, never the
  other way.
- kube-state-metrics measuring CPU: its lines are object state only, and no link joins it to the node or the Pods.

## Reduced motion and small screens

Each still state shows the three taps, which are open, and whether a collector with history exists.

- `now`: three taps drawn, only the usage tap open; a reading reaches `kubectl`; no collector; answered 1.
- `no-memory`: the same, with a blank `yesterday` page and `latest only` on metrics-server; 1.
- `components`: usage and API server taps open, with the `/metrics` page of lines; 2.
- `state`: the same, with kube-state-metrics watching the API server and the line `deployment replicas ready 3`; 3.
- `app`: all three taps open, with counter, gauge and histogram beside the application tap; 3.
- `prometheus`: all three taps open; Prometheus with a time series store and a full chart; 4 answered, 24 hours kept.
- `limits`: the same, with a spike on the chart and two question-marked links to logs and traces.
- `recap`: the same picture as `limits`.

Where numbered markers replace stickers, the caption list repeats each sticker: the Deployment, the node, the API
server, the three taps, metrics-server, kube-state-metrics, kubectl, the `/metrics` page, Prometheus, the time series
store, `yesterday`, `latest only`, counter, gauge, histogram, `scrape`, `name + labels`, `spike`, logs and traces.
