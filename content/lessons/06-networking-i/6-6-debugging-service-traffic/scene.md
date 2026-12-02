# Scene brief: 6.6 Debugging Service traffic

## Actors

| id | What it is | Box kind | Icon | Sticker |
|---|---|---|---|---|
| `client` | The client Pod, at the front left. It never changes | `pod-alt` | `pod` | `client` ("client") |
| `chain` | Five link tiles in a row across the top: `l-name`, `l-service`, `l-endpoints`, `l-port`, `l-app`. Drawn in step `symptom` and never removed. Each tile has a state light on its front face: hollow = not tested (grey), green = confirmed, red with a cross = failed. A tile is never told by colour alone | `network` (small tiles) | none | `linkName` ("name"), `linkService` ("Service"), `linkEndpoints` ("endpoints"), `linkPort` ("Pod port") with a second line `port8080` then `port80`, `linkApp` ("application") |
| `svc` | The Service `web`, standing under the `l-service` tile | `network` | `svc` | `svc` ("Service web") with a second line `selectorWrong` ("selector: app=wbe"), which becomes `selectorRight` ("selector: app=web") in step `selector` |
| `slice` | A small table under the `l-endpoints` tile: a header, then up to three rows `r-1`, `r-2`, `r-3`. The header appears empty in step `endpoints`; the rows appear in step `selector`; each row is one address of the slice | `mini-table` (NEW) | none | `slice` ("EndpointSlice") on the header; the rows show made-up addresses |
| `web-1`, `web-2`, `web-3` | The three Pods of the Deployment, ready, under the `l-port` and `l-app` tiles | `pod` | `pod` | `tagWeb` ("app=web"), a label tag on each |
| `request` | A small envelope chip: the request from the client | chip (NEW) | none | none |
| `bypass` | A dashed link from `client` to `web-1`, running along the ground under the Pods. Drawn in step `port`, hidden again in step `fixed` | link style `arrow` (NEW), drawn dashed | none | `bypass` ("direct call") |
| `extra` | Two more link tiles under the chain, `l-rules` and `l-policy`, grey. Drawn in step `beyond` | `network` (small tiles) | none | `linkRules` ("node rules"), `linkPolicy` ("policy") |
| `lens` | A highlight ring over `extra`. Drawn in step `beyond`. It is the engine's `spot` highlight, not a new block | runtime effect `spot` | none | none |

New elements, each marked NEW above:

- NEW `mini-table`: already asked for in earlier lessons. It is a small table of rows; no existing kind draws one.
- NEW chip `request`: nothing in the vocabulary draws a message in flight. `identity` is the nearest asked-for chip, but it means a party, not a request.
- NEW link style `arrow` (drawn dashed here): `selector` means "matches", `mount` a volume, `owner` ownership. None of them says "sends a request to". Already asked for in 6.2 as `l-call`; reuse that name if it is built.
- NEW link-tile state light: a light on a `network` tile, hollow, green, or red with a cross. The Pod status light exists only on Pods. The stamps in the Motion section (`stamp`) reuse the engine's stamp animation, but carry a check or a cross instead of "rev N".

## Layout

Grid tiles, x to the right, y towards the viewer. The scene spans about 11.2 by 7 tiles, so it fits a phone.

- `l-name` at (0.2, 0.4), `l-service` at (2.4, 0.4), `l-endpoints` at (4.6, 0.4), `l-port` at (6.8, 0.4), `l-app` at (9.0, 0.4), each 2.0 by 1.0. The tiles touch no one: 0.2 between them.
- `client` at (0.2, 2.4), size 1.4 by 1.4. Sticker above.
- `svc` at (2.5, 2.4), size 1.8 by 1.2, under `l-service`. Sticker above, the selector line under the name.
- `slice` at (4.5, 2.2), size 2.2 by 1.6: a header and three rows of 0.4, under `l-endpoints`.
- `web-1` at (7.0, 2.6), `web-2` at (8.4, 2.6), `web-3` at (9.8, 2.6), each 1.0 by 1.0. Tags above.
- `request` at rest beside the client at (1.7, 2.9), size 0.5 by 0.4. It rests at the Service at (3.0, 3.7) when it has moved there.
- `bypass`: from the front of `client` (0.9, 3.8) down to y 4.3, along the ground to x 7.5, up to the front of `web-1` (7.5, 3.6). Sticker at the middle.
- `l-rules` at (6.8, 5.4) and `l-policy` at (9.0, 5.4), each 2.0 by 1.0, under `l-port` and `l-app`. `lens` is a ring from (6.6, 5.2) to (11.2, 6.6).
- Links: none other than `bypass`. The chain order is read left to right.

## Steps

"Hidden" means not drawn. Addresses in the rows are made up. Grey = hollow light, untested.

| step | `chain` tiles | `client`, `request` | `svc` | `slice` | `web-1..3` | `bypass` | `extra` | counts |
|---|---|---|---|---|---|---|---|---|
| `symptom` | all five grey; `port8080` under `linkPort` | request at the client, stopped before `l-name` | drawn, `selectorWrong` | hidden | drawn, ready, `tagWeb` | hidden | hidden | good 0, endpoints 0 |
| `name` | `l-name` green; the rest grey | request at `svc` | as `symptom` | hidden | as `symptom` | hidden | hidden | good 1, endpoints 0 |
| `endpoints` | `l-name`, `l-service` green; `l-endpoints` red with a cross; `l-port`, `l-app` grey | request at `svc` | as `symptom` | header drawn, no rows | as `symptom` | hidden | hidden | good 2, endpoints 0 |
| `selector` | `l-name`, `l-service`, `l-endpoints` green; `l-port`, `l-app` grey | request at `svc` | `selectorRight` | header and three rows | as `symptom`, tags pulsed | hidden | hidden | good 3, endpoints 3 |
| `port` | `l-name`, `l-service`, `l-endpoints` green; `l-port` red with a cross, still `port8080`; `l-app` green | request back at the client | as `selector` | as `selector` | as `symptom` | drawn, from `client` to `web-1` | hidden | good 4, endpoints 3 |
| `fixed` | all five green; `port80` under `linkPort` | request at the client, after a trip to a Pod and back | as `selector` | as `selector` | as `symptom` | hidden | hidden | good 5, endpoints 3 |
| `beyond` | all five green | request at the client | as `selector` | as `selector` | as `symptom` | hidden | `l-rules`, `l-policy` grey, `lens` over them | good 5, endpoints 3 |
| `recap` | as `beyond` | as `beyond` | as `selector` | as `selector` | as `symptom` | hidden | as `beyond`, `lens` hidden | good 5, endpoints 3 |

## Motion

Beat times use the engine's values: enter 940, show 560, hide 420, move 820, pulse 560, ready 520, terminate 560, remove 560, stamp 400, shake 480, hop 420, dim 420, plus 120 between beats that run in order. No step comes near 8000 ms. A `stamp` on a tile sets its light and its check or cross.

### `symptom` -> `name`

1. `stamp` `l-name`: the name tile turns green with a check (400 ms).
2. `move` `request`: the request leaves the client and arrives at `svc` (820 ms), after beat 1 and a 120 ms gap. Total about 1340 ms.

### `name` -> `endpoints`

1. `stamp` `l-service`: the Service tile turns green with a check (400 ms).
2. `stamp` `l-endpoints`: the endpoints tile turns red with a cross (400 ms), after beat 1 and a 120 ms gap.
3. `show` `slice`: the empty table appears (560 ms). It starts together with beat 2 and overlaps it. Total about 1080 ms.

### `endpoints` -> `selector`

1. `pulse` `web-1`, `web-2`, `web-3` and `svc`: the three tags and the Service pulse together (560 ms) to show the labels now match; the Service's selector line switches to `selectorRight`.
2. `show` `r-1`, `r-2`, `r-3`: the rows appear one after the other (560 ms each, 120 ms gaps), after beat 1 and a 120 ms gap.
3. `stamp` `l-endpoints`: the tile turns green with a check (400 ms), after beat 2 and a 120 ms gap. Total about 3100 ms.

### `selector` -> `port`

1. `show` `bypass`: the dashed link draws from the client to `web-1` (560 ms). `move` `request` starts together with it and overlaps it: the request goes from `svc` back to the client (820 ms).
2. `move` `request`: the request travels along `bypass` to `web-1` (820 ms), after beat 1 and a 120 ms gap.
3. `hop` `request`: at `web-1` the Pod answers (420 ms), after beat 2 and a 120 ms gap.
4. `move` `request`: the request returns along `bypass` to the client (820 ms), after beat 3 and a 120 ms gap.
5. `stamp` `l-port`: the tile turns red with a cross (400 ms), after beat 4 and a 120 ms gap.
6. `stamp` `l-app`: the tile turns green with a check (400 ms), after beat 5 and a 120 ms gap. Total about 4300 ms.

### `port` -> `fixed`

1. `stamp` `l-port`: the tile turns green with a check, and its second line switches to `port80` (400 ms). `hide` `bypass` starts together with it and overlaps it (420 ms).
2. `move` `request`: the request travels along the whole chain, client to `svc` to `web-1`, through the `path` points (820 ms), after beat 1 and a 120 ms gap.
3. `hop` `request`: at `web-1` the Pod replies (420 ms), after beat 2 and a 120 ms gap.
4. `move` `request`: the request returns the same way to the client (820 ms), after beat 3 and a 120 ms gap. Total about 2800 ms.

### `fixed` -> `beyond`

1. `show` `l-rules` and `l-policy`: the two grey tiles appear together under the chain (560 ms).
2. `pulse` `l-rules` and `l-policy`: the `lens` ring appears over them and the two tiles pulse together (560 ms), after beat 1 and a 120 ms gap. Total about 1240 ms.

### `beyond` -> `recap`

1. `hide` `lens`: the ring goes away (420 ms).
2. `pulse` `l-name`, `l-service`, `l-endpoints`, `l-port`, `l-app`, `l-rules`, `l-policy`: the tiles pulse one after another, left to right, as the checklist order (560 ms each, 120 ms gaps), after beat 1 and a 120 ms gap. Total about 5200 ms.

## Counts and labels

Two counts sit on the stage:

- `good`, "Links confirmed", limit 5.
- `endpoints`, "Endpoints", limit 3.

Scene labels: `client`, `linkName`, `linkService`, `linkEndpoints`, `linkPort`, `linkApp`, `svc`, `slice`, `tagWeb`, `selectorWrong`, `selectorRight`, `port8080`, `port80`, `bypass`, `linkRules`, `linkPolicy`. No label has a parameter.

## Must not show

- More than one red link at a time before it is tested: untested links are grey.
- The fix applied before its test: line 7 is corrected only in step `selector`, line 10 only in step `fixed`.
- An Ingress or a Gateway.

## Reduced motion and small screens

Every step still shows the light of each link, with a check or a cross and not colour alone, and both counts. With no animation, a reader sees at each step:

- `symptom`: five untested links, good 0, endpoints 0.
- `name`: the name link confirmed, good 1.
- `endpoints`: Service confirmed, endpoints link failed, an empty table, good 2, endpoints 0.
- `selector`: the endpoints link confirmed, three rows, good 3, endpoints 3.
- `port`: Pod port failed, application confirmed, the direct call drawn, good 4, endpoints 3.
- `fixed`: all five confirmed, `port80`, good 5, endpoints 3.
- `beyond` and `recap`: the five confirmed and two untested links, good 5, endpoints 3.

With numbered markers in place of stickers, the markers keep the order of the chain and the caption list names each link and its state.
