# Scene brief: 18.1 Loosely coupled services

## Actors

| id | What it is | Box kind | Icon | Sticker |
|---|---|---|---|---|
| `mono` | The shop as one program: one large block on the left with four name stickers inside. Drawn at every step. A resting ripple (`ripple-l`) on it | `container` | none | `oneProgram` ("one program"); inside it `shop`, `cart`, `orders`, `payments` |
| `s-shop` | The shop service, right-hand shape. Step `definition` on | `pod` | `pod` | `shop` |
| `s-cart` | The cart service. At step `stateless` it is replaced by copies `s-cart-b`, `s-cart-c` beside it (same kind and icon) | `pod` | `pod` | `cart`; on the copies `replicas` ("copies") |
| `s-orders` | The orders service, drawn as one Pod standing for the Pods behind the name. At step `contract` it is replaced by `s-orders-v2` in the same place (same kind and icon) | `pod` | `pod` | `orders` |
| `s-pay` | The payments service. Failed at step `failure` (red light, crossed out, per `podStatus`) and ready again at `cost` | `pod` | `pod` | `payments` |
| `lines` | Three thin links, each labelled: `shop`-`cart`, `shop`-`orders`, `shop`-`payments`. Step `definition` on | `contract-line` (NEW) | none | none |
| `ripple-l` | A ring on `mono` that spreads from the `payments` name and reaches the block's edge. At rest from step `definition` | `ripple` (NEW) | none | `ripple` ("one change") |
| `ripple-r` | A ring on `s-pay` that stops at its own boundary, at the line. Steps `definition`, `failure` and `recap` | `ripple` (NEW) | none | `ripple` ("one change") |
| `svcname` | A sticker on the `shop`-`orders` line | none | none | `ordersPort` ("orders:80"); `stableName` ("a stable name") |
| `cfg` | A small config card plugged into `s-orders` from the outside, with a plug-shaped end. From step `config` | `config` | `cm` | `config` |
| `db-a`, `db-b` | The database behind `s-orders`: `db-a` first, then `db-b` in the same place. Linked to `s-orders` by a thin labelled line. Never shared with another service | `storage` | none | `db-a`: `backingStore`; `db-b`: `managedDatabase` |
| `store` | The cart's own state, beside the cart copies. Step `stateless` on | `storage` | none | `backingStore` ("backing store") |
| `banner` | A small banner on `s-shop`. Step `failure` only | none | none | `paymentsUnavailable` ("payments unavailable") |
| `pipes` | Four small conveyors, one behind each service. Step `cost` on | `conveyor` (NEW, asked for in 12.9) | none | one sticker on the row: `pipelines` ("pipelines") |
| `trace` | A thin line that runs across `s-shop`, `s-orders` and `s-pay`, with a dot on each. Step `cost` on | none (an ink line, like a link) | none | `trace` ("trace") |
| `balance` | A two-pan balance | `balance` (NEW, asked for in 14.6) | none | `independence` on one pan, `complexity` on the other |

NEW kind `contract-line`: a labelled link that stands for the interface between two services. The existing link styles
(`owner`, `selector`, `mount`) show ownership, matching and mounting; none of them means "this is how one service asks
another". The `selector` style with a label could stand in if the engine prefers.

NEW kind `ripple`: a ring that spreads from an actor and stops at a boundary. Nothing existing shows how far a change
reaches; a pulse (`pulse`) scales a block, it does not mark a distance.

NEW kind `conveyor` (asked for in 12.9): a small belt for a delivery pipeline. Nothing existing shows a pipeline.

NEW kind `balance` (asked for in 14.6): a two-pan balance. Nothing existing weighs two things against each other.

Icons: none are needed. `pod` and `cm` exist. No NEW icon.

## Layout

Grid tiles, x to the right, y towards the viewer. The whole scene spans about 12 by 8 tiles, so it fits a phone.

- `mono`: at (0.3, 2.4), size 4.6 by 4.2. Four name stickers in a 2 by 2 grid inside it. `ripple-l`: centred on the `payments` name at (3.7, 5.2), radius 1.9, so it reaches the block's edge.
- `s-shop`: at (7.7, 0.8), 1.5 by 1.5.
- `s-cart`: at (5.6, 4.0), 1.5 by 1.5. Step `stateless`: three copies of 1.5 by 0.8 at (5.6, 4.0), (5.6, 4.95) and (5.6, 5.9). `store`: at (5.6, 7.1), 1.5 by 0.9.
- `s-orders`: at (7.7, 4.0), 1.5 by 1.5. `s-orders-v2` at the same place.
- `s-pay`: at (9.8, 4.0), 1.5 by 1.5. `ripple-r`: centred on it at (10.55, 4.75), radius 1.05.
- `lines`: `shop`-`cart` from (7.7, 2.3) to (6.35, 4.0); `shop`-`orders` from (8.45, 2.3) to (8.45, 4.0); `shop`-`payments` from (9.2, 2.3) to (10.55, 4.0). `svcname` sits on the middle of the `shop`-`orders` line.
- `cfg`: at (7.7, 5.9), 1.5 by 0.6, plugged into the front of `s-orders`. `db-a` and `db-b`: at (7.7, 6.8), 1.5 by 0.9.
- `banner`: on top of `s-shop`, 1.8 by 0.5, at (7.55, 0.3).
- `pipes`: each 1.5 by 0.35, directly behind its service: at (7.7, 0.3), (5.6, 3.5), (7.7, 3.5) and (9.8, 3.5).
- `trace`: from (8.45, 1.55) down to (8.45, 4.75), then right to (10.55, 4.75).
- `balance`: at (9.8, 6.0), 2.0 by 1.8.

## Steps

"hidden" means not drawn. `mono` is drawn at every step.

| step | `mono` and `ripple-l` | `s-shop` | `s-cart` | `s-orders` | `s-pay` | `lines` | `ripple-r` | `svcname` | `cfg`, `db-a`, `db-b` | `store` | `banner` | `pipes`, `trace`, `balance` | counts |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| `coupled` | block with four names; ripple reaches its edge | hidden | hidden | hidden | hidden | hidden | hidden | hidden | hidden | hidden | hidden | hidden | affected 4, deploy alone 0 |
| `definition` | drawn, ripple at rest | drawn | drawn | drawn | drawn, ready | three lines drawn | drawn, stops at the boundary | hidden | hidden | hidden | hidden | hidden | 1, 4 |
| `contract` | drawn | drawn | drawn | `s-orders-v2` in place, `s-orders` gone | drawn | drawn | hidden | drawn on its line | hidden | hidden | hidden | hidden | 1, 4 |
| `config` | drawn | drawn | drawn | drawn | drawn | drawn | hidden | drawn | `cfg` plugged in; `db-b` in place, `db-a` gone | hidden | hidden | hidden | 1, 4 |
| `stateless` | drawn | drawn | two copies of three (one removed), `replicas` sticker | drawn | drawn | drawn | hidden | drawn | stay | drawn | hidden | hidden | 1, 4 |
| `failure` | drawn | drawn | stay | drawn | failed: red light, crossed out | drawn | drawn, stops at its line | drawn | stay | drawn | drawn | hidden | 1, 4 |
| `cost` | drawn | drawn | stay | drawn | ready again | drawn | hidden | drawn | stay | drawn | hidden | four pipes, trace line, balance drawn | 1, 4 |
| `recap` | drawn | drawn | stay | drawn | drawn | drawn | drawn, stops at the boundary | drawn | stay | drawn | hidden | stay | 1, 4 |

## Motion

Beat times use the engine's values: enter 940, show 560, hide 420, move 820, pulse 560, ready 520, terminate 560,
remove 560, stamp 400, shake 480, hop 420, dim 420, plus 120 between beats that run in order. Beats listed as
"together" start at the same moment. No step comes near 8000 ms.

### `coupled` -> `definition`

1. `enter` `s-shop`, `s-cart`, `s-orders`, `s-pay`: the four services drop in, one after another, each starting 200 ms after the previous one starts (940 ms each). They end at 1540 ms.
2. `show` `lines`: the three thin lines appear (560 ms), after beat 1 and a 120 ms gap.
3. `show` `ripple-r`: the ring appears on payments and stops at its boundary (560 ms), after beat 2 and a 120 ms gap.
4. `pulse` `ripple-l`: the left ring pulses once so both can be compared (560 ms), together with beat 3. Total about 2900 ms.

### `definition` -> `contract`

1. `hide` `ripple-r`: the ring fades out (420 ms).
2. `show` `svcname`: the label `orders:80` appears on the line (560 ms), together with beat 1.
3. `terminate` `s-orders`: the old orders Pod fades (560 ms), after beat 2 and a 120 ms gap.
4. `enter` `s-orders-v2`: a new orders Pod drops into the same place (940 ms), after beat 3 and a 120 ms gap.
5. `remove` `s-orders`: the old Pod lifts away (560 ms), together with beat 4.
6. `pulse` `svcname`: the label pulses once: the name did not change (560 ms), after beat 4 and a 120 ms gap. Total about 3200 ms.

### `contract` -> `config`

1. `enter` `cfg`: the config card drops in and plugs into orders (940 ms).
2. `show` `db-a`: the first database appears behind orders (560 ms), after beat 1 and a 120 ms gap.
3. `pulse` `cfg`: the card pulses once as it hands over the address (560 ms), after beat 2 and a 120 ms gap.
4. `hide` `db-a`: the first database fades out (420 ms), after beat 3 and a 120 ms gap.
5. `show` `db-b`: the managed database appears in the same place (560 ms), together with beat 4.
6. `pulse` `cfg`: only the card pulses: it is the one thing that changed (560 ms), after beat 5 and a 120 ms gap. Total about 3600 ms.

### `config` -> `stateless`

1. `hide` `s-cart`: the single cart block fades out (420 ms).
2. `enter` `s-cart`, `s-cart-b`, `s-cart-c`: three identical copies drop in, one after another, each starting 200 ms after the previous one starts (940 ms each), after beat 1 and a 120 ms gap.
3. `show` `store`: the cart store appears beside them (560 ms), together with beat 2.
4. `terminate` `s-cart-c`: one copy fades (560 ms), after beat 2 and a 120 ms gap.
5. `remove` `s-cart-c`: it lifts away; its `disposable` sticker shows briefly (560 ms), after beat 4 and a 120 ms gap.
6. `pulse` `lines`: the `shop`-`cart` line pulses once: requests continue (560 ms), after beat 5 and a 120 ms gap. Total about 3900 ms.

### `stateless` -> `failure`

1. `shake` `s-pay`: payments shakes, then its red light and cross mark (480 ms).
2. `show` `ripple-r`: the ring appears and stops at the `shop`-`payments` line (560 ms), after beat 1 and a 120 ms gap.
3. `show` `banner`: `payments unavailable` appears on shop (560 ms), after beat 2 and a 120 ms gap.
4. `pulse` `s-shop`: shop pulses once: it keeps serving (560 ms), after beat 3 and a 120 ms gap. Total about 2500 ms.

### `failure` -> `cost`

1. `hide` `banner`: the banner fades (420 ms).
2. `hide` `ripple-r`: the ring fades (420 ms), together with beat 1.
3. `ready` `s-pay`: payments is ready again (520 ms), together with beat 1.
4. `show` `pipes`: the four pipelines appear, one after another, each starting 200 ms after the previous one starts (560 ms each), after beat 1 and a 120 ms gap.
5. `show` `trace`: the trace line draws across the services (560 ms), after beat 4 and a 120 ms gap.
6. `show` `balance`: the balance appears (560 ms), after beat 5 and a 120 ms gap.
7. `pulse` `balance`: it pulses once (560 ms), after beat 6 and a 120 ms gap. Total about 3800 ms.

### `cost` -> `recap`

1. `show` `ripple-r`: the ring appears on payments and stops at its boundary (560 ms).
2. `pulse` `mono`: the single block pulses once (560 ms), together with beat 1.
3. `pulse` `s-shop`, `s-cart`, `s-orders`, `s-pay`: the four services pulse together (560 ms), after beat 2 and a 120 ms gap. Total about 1300 ms.

## Counts and labels

Two counts on the stage:

- `blast` ("affected"): the parts one change touches, limit 4. 4 at step `coupled`, then 1.
- `deploys` ("deploy alone"): the parts that can be deployed alone, limit 4. 0 at step `coupled`, then 4.

Scene labels: `shop`, `cart`, `orders`, `payments`, `oneProgram`, `ripple`, `stableName`, `ordersPort`, `config`,
`backingStore`, `managedDatabase`, `replicas`, `disposable`, `paymentsUnavailable`, `pipelines`, `trace`,
`independence`, `complexity`.

## Must not show

- Two services sharing one database table. `db-a`, `db-b` and `store` each belong to one service.
- A ripple crossing a line on the right-hand side.
- The single block drawn as wrong or broken at rest. It is a valid shape; only its ripple is wide.

## Reduced motion and small screens

Each step still shows both shapes and how far the current ripple reached.

- `coupled`: the single block with its ripple at the edge. Affected 4, deploy alone 0.
- `definition`: the block with its ripple at the edge and the four joined services with the ripple stopped at payments. Affected 1, deploy alone 4.
- `contract`: the `orders:80` label on its line, and the new orders Pod in place of the old one.
- `config`: the config card on orders and the managed database in place of the first. With numbered markers in place of stickers, marker 1 is the card and marker 2 the managed database.
- `stateless`: two cart copies and the cart store beside them.
- `failure`: payments red and crossed out, the ripple stopped at its line, and the banner on shop.
- `cost`: the four pipelines, the trace line and the balance.
- `recap`: both shapes together, with the ripple at the edge on the left and at one service on the right.
