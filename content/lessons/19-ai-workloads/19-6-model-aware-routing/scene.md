# Scene brief: 19.6 Model-aware routing

Three identical model servers stay on stage for the whole lesson, each with a visible queue and a visible cache.
Requests arrive and are dealt out in turn; the queues grow uneven. The scene then lights the signals a sensible
dealer would want, swaps the Service for an InferencePool, adds a picker that reads the signals, and deals the same
requests again.

## Actors

| id | what it is | box kind | icon | sticker (label key) |
|---|---|---|---|---|
| `s1`, `s2`, `s3` | Three identical model servers. Drawn at every step | `pod-alt` | `pod` | model server (`modelServer`) |
| `queue-bar-1`, `queue-bar-2`, `queue-bar-3` | A short bar on the front of each server: one segment per waiting request, up to five | `queue-bar` (NEW, asked for in 19.1) | none | queue (`queue`) on `queue-bar-2` only |
| `cache-1`, `cache-2`, `cache-3` | A cache chip on each server. Drawn at every step, dimmed until `signals` | label chip (reserved in the vocabulary; no new kind) | none | cache (`cache`) on `cache-1` only |
| `adapter-1`, `adapter-2`, `adapter-3` | An adapter tag on each server. Shown from `signals` | label chip, as the cache chip | none | adapter (`adapter`) on `adapter-1` only |
| `svc` | The Service in front of the servers. Steps `fair` to `signals` | `network` | `svc` | Service (`service`) |
| `gw` | The gateway the requests enter by. Drawn at every step | `network` | none (`ing` is the Ingress icon; a Gateway is not one) | Gateway (`gateway`) |
| `route` | The route, above the gateway. Drawn at every step | `config` | none | HTTPRoute llm (`httpRoute`) |
| `link-svc`, `link-pool` | The route's arrow to its backend: `link-svc` to `svc` until `signals`, `link-pool` to `pool` from `pool`. Never both at once | `selector` link | none | none |
| `pool` | A box round the three servers. From `pool` | `set` | none (`rs` is the ReplicaSet icon) | InferencePool llm-pool (`inferencePool`) |
| `pool-b` | A second, smaller pool, empty of Pods. Step `by-name` only | `set`, outline | none | none |
| `picker` | The Endpoint Picker, beside the gateway. From `picker` | `controller` | none (`deploy` would read as a Deployment) | Endpoint Picker (`endpointPicker`) |
| `link-pick-1`, `link-pick-2`, `link-pick-3` | Thin lines from `picker` to the three servers' indicators. From `picker` | `selector` link, thin | none | none |
| `req-1` to `req-15` | Request beads that move from `gw` to a server. Short and long ones | `request` bead (NEW) | none | short (`short`) and long (`long`) on the first short and the first long bead, from `unequal`; request (`request`) on `req-1` at `fair` |
| `body` | An opened request card showing the model name and a priority chip. Step `by-name` only | `config` | none | model: chat-v2 (`modelName`), priority (`priority`) |
| `tag-1`, `tag-2`, `tag-3` | Implementation tags in a row under the gateway. From `where` | `config`, small | none | implementations (`implementations`) on `tag-1` only |
| `tick` | A tick beside the tags. From `where` | `tick` (NEW) | none | conformance (`conformance`) |

NEW kind `queue-bar`: a short bar on a block showing how many requests wait (asked for in 19.1). No existing marker
counts waiting work; a Pod's status light says only whether the Pod is ready.

NEW element `request` bead: a bead of a chosen length for one request. The `flow` beads of the vocabulary are
uniform, and this lesson needs a short and a long request to look different.

NEW kind `tick`: a check mark that says a requirement is met. The `ready` light means a Pod is ready, not that a
checklist item is met, so it does not fit.

No new icon is needed. The cache chip and adapter tag reuse the label chip reserved in `docs/visual-vocabulary.md`;
the artist may instead draw them as small `config` blocks.

## Layout

Floor about 12 by 7 tiles. Units are grid tiles, x to the right, y towards the viewer.

- `route`: at (0.3, 0.4), 2.2 by 0.9.
- `gw`: at (0.3, 2.5), 2.2 by 1.4.
- `svc`: at (2.9, 2.5), 1.8 by 1.4. Steps `fair` to `signals` only.
- `s1`, `s2`, `s3`: at (5.6, 2.4), (7.6, 2.4) and (9.6, 2.4), each 1.6 by 1.4.
- `queue-bar-n`: on the front of each server, 1.4 wide, y 3.8, five segments.
- `cache-n`: a chip on the top face of each server, back left. `adapter-n`: a tag on the top face, back right.
- `pool`: at (5.3, 1.9), 6.2 by 3.0, low, round the three servers.
- `pool-b`: at (7.6, 5.0), 3.6 by 1.3, outline only.
- `picker`: at (2.9, 5.0), 2.2 by 1.2. `link-pick-n` run from its right edge to the front of each server's indicators.
- `body`: at (0.3, 4.9), 2.4 by 1.6, in front of the gateway. Its top edge opens upwards from the gateway.
- `tag-1`, `tag-2`, `tag-3`: at (0.3, 4.1), (1.1, 4.1) and (1.9, 4.1), each 0.7 by 0.5. `tick`: at (2.6, 4.2), 0.5 by 0.5.
- `link-svc`: from `route` (right edge) to `svc` (top). `link-pool`: from `route` to the top left corner of `pool`.
- Request beads travel from the front of `gw` along y 3.2 to a server. Beads are 0.3 deep; a short one is 0.3 long, a long one 0.9.

## Steps

State of each actor at each step. "absent" means not on stage.

| step | `s1`..`s3` | `queue-bar-1` / `-2` / `-3` | `cache-n` | `adapter-n` | `svc`, `link-svc` | `pool`, `link-pool` | `gw`, `route` | `picker`, `link-pick-n` | requests | `body`, `pool-b` | `tag-n`, `tick` |
|---|---|---|---|---|---|---|---|---|---|---|---|
| `fair` | three servers, equal | 0 / 0 / 0 | present, dimmed | absent | present; `link-svc` on it | absent | present | absent | six short beads dealt 1-2-3-1-2-3, each served on arrival | absent | absent |
| `unequal` | as above | 0 / 5 / 0 | as above | absent | as above | absent | present | absent | beads of two lengths; the long ones land on `s2` | absent | absent |
| `signals` | as above | 0 / 5 / 0, each bar lit | full colour, lit | present, lit | as above | absent | present | absent | none in flight | absent | absent |
| `pool` | as above | 0 / 5 / 0 | full colour | present | absent | present round the servers; `link-pool` on it | present | absent | none in flight | absent | absent |
| `picker` | as above | 1 / 1 / 1 | full colour | present | absent | present | present | present, thin lines to the indicators | the same beads as `unequal`, dealt by the picker's answers | absent | absent |
| `by-name` | as above | 1 / 1 / 1 | full colour | present | absent | present | present | present | one bead entering `pool` | `body` open on `gw`; `pool-b` present | absent |
| `where` | as above | 1 / 1 / 1 | full colour | present | absent | present | present | present | none in flight | absent | three tags and the tick |
| `recap` | as above | 1 / 1 / 1 | full colour | present | absent | present | present | present | none in flight | absent | as `where` |

## Motion

All durations use the engine values: enter 940, show 560, hide 420, move 820, pulse 560, ready 520, terminate 560,
remove 560, stamp 400, shake 480, hop 420, dim 420, undim 420, plus 120 between sequential beats. Every step stays
under 8000 ms. "Set" below means three beads, one for each server.

### Intro of `fair`

1. `show` `req-1`, `req-2`, `req-3` at the gateway: three short requests arrive, 560 ms. Starts at 0.
2. `move` `req-1` to `s1`, 820 ms. Starts at 680 ms. Ends at 1500 ms.
3. `move` `req-2` to `s2`, 820 ms. Starts at 960 ms, overlapping beat 2. Ends at 1780 ms.
4. `move` `req-3` to `s3`, 820 ms. Starts at 1240 ms, overlapping beat 3. Ends at 2060 ms.
5. `hide` `req-1`, `req-2`, `req-3`, each starting as its move ends (1500, 1780 and 2060 ms), 420 ms each. A short request is served at once, so the queue bars stay empty. Ends at 2480 ms.
6. `show` `req-4`, `req-5`, `req-6` at the gateway, 560 ms. Starts at 2600 ms.
7. `move` `req-4` to `s1`, `req-5` to `s2`, `req-6` to `s3`, each 820 ms, starting at 3280, 3560 and 3840 ms. Ends at 4660 ms.
8. `hide` `req-4`, `req-5`, `req-6`, each starting as its move ends, 420 ms each. Ends at 5080 ms.

### `fair` -> `unequal`

Five sets, A to E, run one after another, each starting 1000 ms after the one before: at 0, 1000, 2000, 3000 and 4000 ms. In every set the beads are short, long, short, so the long one always goes to `s2`. Each set has these beats, with times counted from the set's start:

1. `show` the set at the gateway, now with lengths: the middle bead is long, 560 ms. Starts at +0.
2. `move` the first bead to `s1`, the long one to `s2`, the third to `s3`, each 820 ms, starting at +680, +960 and +1240 ms. Overlap.
3. `hide` the two short beads as each lands, 420 ms: a short request is served at once.
4. `pulse` `queue-bar-2`, 560 ms, as the long bead lands at +1780 ms: the bar gains one segment and the long bead stays as it. Set E ends at 4000 + 2340 = 6340 ms, with the bar at five segments.

### `unequal` -> `signals`

1. `pulse` `queue-bar-1`, `queue-bar-2`, `queue-bar-3` together: the queue is the first signal, 560 ms. Starts at 0.
2. `undim` `cache-1`, `cache-2`, `cache-3`: the cache chips come to full colour, 420 ms. Starts at 680 ms.
3. `pulse` `cache-1`, `cache-2`, `cache-3`, 560 ms. Starts at 1220 ms, after beat 2.
4. `show` `adapter-1`, `adapter-2`, `adapter-3`: the adapter tags appear, 560 ms. Starts at 1900 ms.
5. `pulse` `adapter-1`, `adapter-2`, `adapter-3`, 560 ms. Starts at 2580 ms. Ends at 3140 ms.

### `signals` -> `pool`

1. `hide` `svc`: the Service leaves, 420 ms. Starts at 0.
2. `hide` `link-svc`: the route's arrow to it leaves, 420 ms. Overlaps beat 1, starting at 0.
3. `show` `pool`: the box round the three servers appears, 560 ms. Starts at 540 ms, after beats 1 and 2. The Service and the pool are never on stage together.
4. `show` `link-pool`: the route's arrow re-attaches to the pool, 560 ms. Starts at 1220 ms.
5. `pulse` `pool`, 560 ms. Starts at 1900 ms. Ends at 2460 ms.

### `pool` -> `picker`

1. `show` `picker` beside the gateway, 560 ms. Starts at 0.
2. `show` `link-pick-1`, `link-pick-2`, `link-pick-3`: thin lines to the indicators, 560 ms. Starts at 680 ms.
3. `hide` segments 2 to 5 of `queue-bar-2`: the old queue drains and the bars read 0, 1, 0, 420 ms. Starts at 1360 ms.
4. The same five sets as in `fair` -> `unequal` arrive again, starting at 1800, 2500, 3200, 3900 and 4600 ms. In each set: `show` the beads at the gateway (560 ms, +0); `pulse` `picker` (560 ms, +680): it is asked; `move` each bead to the server the picker answered, 820 ms, starting at +1360, +1560 and +1760 ms. The long beads go to the shortest queue, so the bars end at 1, 1, 1. The picker never carries a bead. Last set ends at 4600 + 2580 = 7180 ms.

### `picker` -> `by-name`

1. `show` `pool-b`, the second pool, 560 ms. Starts at 0.
2. `show` `body`: a request card opens at the gateway and shows the model name and the priority chip, 560 ms. Starts at 680 ms, after beat 1.
3. `pulse` `gw`: the gateway reads the card, 560 ms. Starts at 1360 ms.
4. `move` `req-1` from `body` into `pool`: the request goes to the pool that matches, 820 ms. Starts at 2040 ms. Ends at 2860 ms.

### `by-name` -> `where`

1. `hide` `body`, 420 ms. Starts at 0.
2. `hide` `pool-b`, 420 ms. Overlaps beat 1, starting at 0.
3. `show` `tag-1`, `tag-2`, `tag-3` under the gateway, 560 ms. Starts at 540 ms.
4. `stamp` `tick` beside the tags, 400 ms. Starts at 1220 ms. Ends at 1620 ms.

### `where` -> `recap`

1. `pulse` `pool`, 560 ms. Starts at 0.
2. `pulse` `picker`, 560 ms. Starts at 680 ms. Ends at 1240 ms.

## Counts and labels

Two counts on the stage, in this order:

- signals the router reads (`signals`), limit 3: 0, 0, 3, 3, 3, 3, 3, 3.
- longest queue (`longest`), limit 5: 0, 5, 5, 5, 1, 1, 1, 1.

Scene labels: `modelServer` = model server, `service` = Service, `gateway` = Gateway, `httpRoute` = HTTPRoute llm, `inferencePool` = InferencePool llm-pool, `endpointPicker` = Endpoint Picker, `queue` = queue, `cache` = cache, `adapter` = adapter, `request` = request, `long` = long, `short` = short, `modelName` = model: chat-v2, `priority` = priority, `implementations` = implementations, `conformance` = conformance.

## Must not show

- The picker carrying the request. It only answers which Pod; the beads go from the gateway to the server.
- The Service and the pool both receiving traffic. `svc` leaves before `pool` appears.
- A server marked failed. A long queue is not a failure.
- A product name on an implementation tag. The tags are generic.

## Reduced motion and small screens

Each step still shows the three queue bars and which box is the route's backend:

- `fair`: three servers with empty bars; the route's arrow ends on the Service.
- `unequal`: the bar of `s2` at five, the others empty; the arrow ends on the Service.
- `signals`: the same bars, with a lit cache chip and adapter tag on each server.
- `pool`: the Service is gone; the arrow ends on the box round the servers.
- `picker`: the picker with its lines; the bars read 1, 1, 1.
- `by-name`: the open card with the model name; two pools; the arrow still ends on `llm-pool`.
- `where`, `recap`: as `picker`, with the tags and the tick.

The counts line carries the signals and the longest queue at every step, so the numbers do not depend on the stickers.
