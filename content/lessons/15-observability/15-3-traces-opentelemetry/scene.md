# Scene brief: 15.3 Traces and OpenTelemetry

## Actors

| id | What it is | Box kind | Icon | Sticker |
|---|---|---|---|---|
| `svc-shop` | The shop service, left of the row | `pod` | `pod` | `shop` ("shop") |
| `svc-orders` | The orders service, middle of the row | `pod` | `pod` | `orders` ("orders") |
| `svc-pay` | The payments service, right of the row | `pod` | `pod` | `payments` ("payments") |
| `db` | The orders database, in front of `svc-orders` | `storage` | none | `ordersDb` ("orders db") |
| `req` | The request bead, entering at the left, with a tag on it | request bead (the engine's bead) | none | `traceId` ("trace ID") on the tag; `traceparent` ("traceparent") while the tag rides the header |
| `piles` | Three piles of log lines, one above each service | `config` | none | `logs` ("logs") |
| `charts` | Three small charts, one beside each pile | `chart` (NEW, asked for in 15.2) | none | `metrics` ("metrics") |
| `stopwatch` | A stopwatch above the row | sticker only | none | `ms900` ("900 ms") |
| `axis` | The time axis under the stage, on which the bars are drawn | `timeline` (NEW) | none | none |
| `bar-shop` | The root bar, the full width of the axis | `config` strip | none | `rootSpan` ("shop: POST /order"), `span` ("span") |
| `bar-orders` | Child bar "orders: create", 650 ms | `config` strip | none | `childSpan` (name "orders: create", ms 650) |
| `bar-db` | Child bar "db: insert", 40 ms, inside `bar-orders` | `config` strip | none | `childSpan` (name "db: insert", ms 40) |
| `bar-pay` | Child bar "payments: charge", 560 ms, inside `bar-orders` | `config` strip | none | `childSpan` (name "payments: charge", ms 560); `longBar` ("longest bar") at step `read` |
| `shares` | The share of the time written at the end of each bar: 250, 90 and 560 ms | sticker only | none | the numbers, from `childSpan` and `rootSpan` |
| `sdk` | Three small chips, one inside each service | `config` | none | `otelSdk` ("OTel SDK") |
| `spans` | Small beads that carry spans from the chips to the Collector and on to the store | request bead (the engine's bead) | none | none |
| `collector` | The OpenTelemetry Collector, right of the services, inside the cluster | `controller` | none | `collector` ("Collector") |
| `cells` | Three cells inside `collector`: receive, process, export | `mini-table` (NEW, asked for earlier) | none | `receive`, `process`, `export` |
| `boundary` | The cluster's outline, around the services, `db` and `collector` | `boundary` (NEW, asked for earlier) | none | none |
| `store` | The tracing backend, outside `boundary` | `storage` | none | `backend` ("tracing backend") |

Links: none.

NEW kind `chart`: asked for in 15.2. A small chart of a metric over time; no existing kind draws one.

NEW kind `timeline`: a time axis under the stage on which bars are drawn. Nothing existing shows durations, and the bars need a shared scale.

NEW kind `boundary`: asked for earlier. An outline for the cluster, so `store` can stand outside it.

NEW kind `mini-table`: asked for earlier. Three cells side by side for the Collector's stages.

No new icon is needed. `piles` and `bar-*` are `config` strips because no kind draws a record or a duration; the scene builder may confirm.

## Layout

Grid tiles, x to the right, y towards the viewer. The scene spans about 12 by 8 tiles.

- `boundary`: at (0, 1.2), size 10.4 by 3.6, an outline round the row.
- `svc-shop`: at (0.3, 1.8), size 2.2 by 1.8. `svc-orders`: at (2.8, 1.8), same size. `svc-pay`: at (5.3, 1.8), same size.
  - `sdk`: a chip of 0.8 by 0.5 on each service's top face. Hidden until step `otel`.
- `db`: at (3.2, 3.9), size 1.4 by 0.8, in front of `svc-orders`. Hidden until step `tree`.
- `piles`: at (0.5, 0.1), (3.0, 0.1) and (5.5, 0.1), each 1.2 by 0.7, above each service. `charts`: at (1.8, 0.1), (4.3, 0.1) and (6.8, 0.1), each 0.8 by 0.7.
- `stopwatch`: a sticker above `svc-orders`, at (3.4, -0.5).
- `req`: rests at (-0.8, 2.4), left of `svc-shop`; it moves to the service doors at (1.4, 3.7), (3.9, 3.7) and (6.4, 3.7).
- `collector`: at (7.9, 1.8), size 2.0 by 1.8.
  - `cells`: at (8.0, 2.4), size 1.8 by 0.6, on the front of `collector`. Hidden until step `collector`.
- `store`: at (10.9, 1.9), size 1.4 by 1.6, outside `boundary`. Hidden until step `collector`.
- `axis`: at (0.3, 5.3), size 9.6 by 2.6, on the floor below the row. Time runs left to right: 900 ms is 9.6 tiles, so 1 tile is about 94 ms.
  - `bar-shop`: row 1, at x 0 to 9.6 (0 to 900 ms), height 0.5.
  - `bar-orders`: row 2, x 1.07 to 8.0 (100 to 750 ms).
  - `bar-db`: row 3, x 1.6 to 2.03 (150 to 190 ms).
  - `bar-pay`: row 4, x 2.03 to 8.0 (190 to 750 ms).
  - Rows are 0.5 tall and 0.6 apart, from y 5.5 to 7.8. Every child bar lies inside its parent's bar.
  - `shares`: a number at the right end of each bar.
- Stickers: the service names above their blocks; `ordersDb` on `db`; `ms900` above the row; `traceId` and `traceparent` on `req`; bar stickers at the left end of their bar; `collector`, `backend` and `otelSdk` above their blocks.

## Steps

"Visible" means drawn at rest.

| step | `svc-*`, `req`, `stopwatch` | `piles`, `charts` | `axis`, `bar-shop` | `db`, `bar-orders`, `bar-db`, `bar-pay` | tag on `req` | `shares` | `sdk` | `collector`, `cells`, `boundary`, `store` | counts |
|---|---|---|---|---|---|---|---|---|---|
| `question` | visible; `req` at the door of `svc-shop` | visible | hidden | hidden | hidden | hidden | hidden | hidden | 0 services, 0 ms |
| `span` | visible; `req` inside `svc-shop` | visible | visible; `bar-shop` 900 ms | hidden | `traceId`, visible | hidden | hidden | hidden | 1 service, 250 ms |
| `tree` | visible; `req` at `svc-pay` | visible | visible | all visible, nested in `bar-orders` | `traceId`, visible | hidden | hidden | hidden | 2 services, 400 ms |
| `context` | visible; `req` at `svc-pay` | visible | visible | visible, as in `tree` | `traceparent`, visible | hidden | hidden | hidden | 3 services, 900 ms |
| `read` | visible | visible | visible | visible; `bar-pay` highlighted, `longBar` | `traceparent`, visible | visible | hidden | hidden | 3 services, 900 ms |
| `otel` | visible | visible | visible | visible, `bar-pay` highlighted | hidden | visible | visible in all three services | hidden | 3 services, 900 ms |
| `collector` | visible | visible | visible | visible | hidden | visible | visible | all visible; `boundary` round the row and `collector`, `store` outside it | 3 services, 900 ms |
| `recap` | as `collector` | as `collector` | as `collector` | as `collector` | hidden | visible | visible | as `collector` | 3 services, 900 ms |

## Motion

Beat times use the engine's values: enter 940, show 560, hide 420, move 820, pulse 560, ready 520, terminate 560,
remove 560, stamp 400, shake 480, hop 420, dim 420, plus 120 between beats that run in order. Every move stays under
8000 ms.

Step `question` is the first step: every actor is shown at rest with no beats.

### `question` -> `span`

1. `stamp` `req`: the tag `traceId` is tied to the bead at the door (400 ms).
2. `move` `req`: the bead goes into `svc-shop` (820 ms), after beat 1 and a 120 ms gap.
3. `show` `axis`: the time axis appears under the stage (560 ms). Beat 3 starts together with beat 2.
4. `show` `bar-shop`: the root bar, 900 ms long, appears on the axis (560 ms), after beats 2 and 3 and a 120 ms gap. Total about 2020 ms.

### `span` -> `tree`

1. `move` `req`: the bead goes from `svc-shop` to `svc-orders` (820 ms).
2. `show` `bar-orders`: the 650 ms bar appears inside the root bar (560 ms), after beat 1 and a 120 ms gap.
3. `show` `db`: the database appears (560 ms), after beat 2 and a 120 ms gap. Beat 4 starts together with beat 3.
4. `show` `bar-db`: the 40 ms bar appears inside `bar-orders` (560 ms).
5. `move` `req`: the bead goes from `svc-orders` to `svc-pay` (820 ms), after beats 3 and 4 and a 120 ms gap.
6. `show` `bar-pay`: the 560 ms bar appears inside `bar-orders` (560 ms), after beat 5 and a 120 ms gap. Total about 3800 ms.

### `tree` -> `context`

1. `move` `req`: the bead goes back to `svc-shop` (820 ms).
2. `show` `req`: the tag shows its `traceparent` label (560 ms). Beat 2 starts together with beat 1.
3. `move` `req`: the bead, with its tag, goes to `svc-orders` (820 ms), after beat 1 and a 120 ms gap.
4. `pulse` `svc-orders`: orders reads the tag (560 ms), after beat 3 and a 120 ms gap.
5. `move` `req`: the bead, still with its tag, goes to `svc-pay` (820 ms), after beat 4 and a 120 ms gap.
6. `pulse` `svc-pay`: payments reads the tag (560 ms), after beat 5 and a 120 ms gap. Total about 4060 ms.

### `context` -> `read`

1. `pulse` `bar-pay`: the 560 ms bar is highlighted, with the sticker `longBar` (560 ms).
2. `show` `shares`: the share of each bar appears at its end (560 ms), after beat 1 and a 120 ms gap. Total about 1240 ms.

### `read` -> `otel`

1. `enter` `sdk`: the three OTel SDK chips drop into the three services (940 ms). The three enters start together. The tag on `req` is hidden at rest. Total 940 ms.

### `otel` -> `collector`

1. `enter` `collector`: the Collector drops in, with `cells` on its front (940 ms).
2. `enter` `store`: the tracing backend drops in outside the cluster, and `boundary` is drawn (940 ms). Beat 2 starts together with beat 1.
3. `move` `spans`: spans travel from the three chips to the Collector (820 ms), after beats 1 and 2 and a 120 ms gap.
4. `pulse` `collector`: the cells receive, process and export light in turn (560 ms), after beat 3 and a 120 ms gap.
5. `move` `spans`: spans leave the Collector and cross `boundary` to the store (820 ms), after beat 4 and a 120 ms gap. Total about 3500 ms.

### `collector` -> `recap`

The blueprint gives no motion for this move; this brief adds one beat so the move is not empty.

1. `pulse` `bar-pay`: the long bar pulses once (560 ms). Total 560 ms.

## Counts and labels

Counts on the stage (two):

- `known`, "Services whose share of the time is known", short "accounted for", limit 3.
- `ms`, "Milliseconds explained", short "ms explained", limit 900. The unit is in the label; the facts shape has no unit field.

Scene label keys (texts in `en.yaml`): `shop`, `orders`, `payments`, `ordersDb`, `traceId`, `logs`, `metrics`, `ms900`,
`span`, `rootSpan`, `childSpan` (takes `name` and `ms`), `traceparent`, `longBar`, `otelSdk`, `collector`,
`receive`, `process`, `export`, `backend`.

## Must not show

- A span without a start and an end.
- A child bar that extends beyond its parent's bar.
- The Collector storing or displaying traces. It only passes spans on; the store is outside the cluster.

## Reduced motion and small screens

Each still state shows the three services and the bar picture with every bar's length.

- `question`: the three services, the bead, the piles and charts, 900 ms; no bars.
- `span`: the root bar, 900 ms, with the bead and its trace ID tag.
- `tree`: the root bar and the three nested bars, 650, 40 and 560 ms.
- `context`: the same bars; the bead with its `traceparent` tag.
- `read`: the same bars with each share written at its end; the payments bar highlighted as the longest.
- `otel`: as `read`, with an OTel SDK chip in each service.
- `collector`: as `otel`, with the Collector and its three cells, and the tracing backend outside the cluster.
- `recap`: the same picture as `collector`.

Where numbered markers replace stickers, the caption list repeats each sticker: the three services, the database, the
trace ID, the logs and metrics, 900 ms, the span names with their lengths, the traceparent tag, the OTel SDK chips,
the Collector and its three cells, and the tracing backend.
