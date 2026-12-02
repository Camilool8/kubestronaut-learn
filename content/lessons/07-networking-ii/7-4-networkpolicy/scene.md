# Scene brief: 7.4 NetworkPolicy

## Actors

| id | What it is | Box kind | Icon | Sticker |
|---|---|---|---|---|
| `web`, `api`, `db` | The three Pods, in a row. They stay on stage for the whole lesson | `pod` | `pod` | `web`, `api`, `db`, each with its label tag `tagWeb` ("app=web"), `tagApi`, `tagDb` |
| `a-wa`, `a-aw`, `a-ad`, `a-da`, `a-wd`, `a-dw` | The six arrows, one per ordered pair (`a-wa` runs web to api). Each is green (allowed) or dimmed grey (blocked) | link, `selector` style | none | `allowed` on `a-ad` from `open` to `default-deny`, then on `a-wa` from `egress` on; `blocked` on `a-wd` from step `select` on |
| `ring-db`, `ring-web`, `ring-api` | The ingress isolation ring around a Pod | NEW `boundary` | none | none; the caption list names each |
| `ring-api-out` | The outbound isolation ring around `api`: a double line, larger than `ring-api`, so inbound and outbound differ by shape and not by colour | NEW `boundary` | none | none |
| `sheet-db` | Policy sheet `db-from-api`, landing on the top of `db` | `config` (small) | `cm` | `policyDb` |
| `sheet-monitor` | The second small sheet, landing beside `sheet-db` on `db` (step `additive`) | `config` (small) | `cm` | none; the caption list names it |
| `sheet-deny` | The default-deny sheet, a long low sheet lying under the row of three Pods (step `default-deny` on) | `config` (small) | `cm` | `policyDeny` |
| `sheet-web-api` | The sheet that allows web to api, landing on `api` | `config` (small) | `cm` | `policyWebApi` |
| `monitor` | A fourth Pod, in front of `db` (step `additive` only) | `pod-alt` | `pod` | `monitor` |
| `a-am` | The arrow from `monitor` to `db`. It is not one of the six and is not counted | link, `selector` style | none | none |
| `dns` | The cluster DNS block, in front of `api` (step `egress` on) | `network` | `svc` | `dns` |
| `lookup` | The lookup arrow from `api` to `dns`. Not one of the six, not counted | link, `selector` style | none | none |
| `sheet-dns` | The small sheet that allows egress to cluster DNS, beside `dns` | `config` (small) | `cm` | `port53` |
| `plugin` | The plug block under the row of Pods, lit when it is the thing that draws the rings (steps `enforced-by`, `recap`) | NEW `socket` | none | `plugin` |
| `req-api`, `req-web` | A request envelope chip. It exists only inside the move `select` -> `test` | NEW `packet` (chip, named in 6.1) | none | none |

New elements:

- NEW `boundary` (already on the list of names asked for in earlier lessons): a ring drawn around a Pod, on the floor. The status ring is part of a Pod's own front face and says what state the Pod is in, so it cannot also say "this Pod is isolated". The inbound ring is one solid line; the outbound ring is two concentric lines.
- NEW `socket` (already named in 6.1): a plug block. No existing kind is a thing plugged under the Pods that makes something else work; `network` means "sends traffic to Pods".
- NEW `packet` (already named in 6.1): a small envelope chip for a request in transit. Nothing in the vocabulary draws a thing in transit.
- No other new kind or icon. A policy sheet is `config` with the `cm` icon, the nearest existing resource icon for a settings object. There is no NetworkPolicy icon in `ICON_IDS`; a later pass may add one.

## Layout

Grid tiles, x to the right, y towards the viewer. The scene spans 12 by 8 tiles, so it fits a phone.

- `web`: at (0.8, 2), size 2 by 2. `api`: at (5, 2), size 2 by 2. `db`: at (9.2, 2), size 2 by 2. Tags on the front face of each.
- `a-wa`: from (2.8, 2.7) to (5, 2.7). `a-aw`: from (5, 3.3) to (2.8, 3.3). `a-ad`: from (7, 2.7) to (9.2, 2.7). `a-da`: from (9.2, 3.3) to (7, 3.3).
- `a-wd`: from (1.8, 2) to (10.2, 2), lifted 1.4 tiles at the middle (an arc over the back of `api`). `a-dw`: from (10.2, 2) to (1.8, 2), lifted 0.7 tiles. The two arcs do not touch.
- `ring-web`: at (0.4, 1.6), size 2.8 by 2.8. `ring-api`: at (4.6, 1.6), size 2.8 by 2.8. `ring-db`: at (8.8, 1.6), size 2.8 by 2.8. `ring-api-out`: at (4.3, 1.3), size 3.4 by 3.4, around `ring-api`.
- `sheet-db`: at (9.3, 2.4), size 0.9 by 0.8, on top of `db`. `sheet-monitor`: at (10.3, 2.4), same size, on `db`. `sheet-web-api`: at (5.3, 2.4), size 0.9 by 0.8, on `api`.
- `sheet-deny`: at (0.5, 4.7), size 11 by 0.6, on the floor under the three rings.
- `dns`: at (4.8, 5.7), size 2.4 by 1.2. `lookup`: from (6, 4.0) down to (6, 5.7), crossing `sheet-deny`. `sheet-dns`: at (7.6, 5.8), size 1.2 by 0.8.
- `monitor`: at (9.2, 5.7), size 1.6 by 1.6. `a-am`: from (10, 5.7) up to (10, 4.0).
- `plugin`: at (3.8, 7.2), size 4.4 by 0.9, under everything. Sticker above it.
- `req-api`, `req-web`: size 0.6 by 0.4, resting on the front of `api` at (5.7, 3.8) and of `web` at (1.5, 3.8). `req-api` travels along `a-ad` to `db` and back; `req-web` travels along `a-wd`'s start towards `ring-db` and stops at its left edge, (8.8, 3.4).

## Steps

"hidden" means not drawn. "grey" means dimmed to 40% and carrying no `allowed` sticker. The count is the green arrows among the six.

| step | `web`, `api`, `db` | six arrows | rings | sheets | `monitor`, `a-am` | `dns`, `lookup`, `sheet-dns` | `plugin` | count |
|---|---|---|---|---|---|---|---|---|
| `open` | drawn, ready, with tags | all six green; `allowed` on `a-ad` | hidden | hidden | hidden | hidden | hidden | 6 |
| `select` | as `open` | `a-wd` grey with `blocked`; five green | `ring-db` | `sheet-db` | hidden | hidden | hidden | 5 |
| `test` | as `open` | as `select` | `ring-db` | `sheet-db` | hidden | hidden | hidden | 5 (requests run, then rest hidden) |
| `additive` | as `open` | as `select` | `ring-db` | `sheet-db`, `sheet-monitor` | drawn; `a-am` green | hidden | hidden | 5 |
| `default-deny` | as `open` | only `a-ad` and `a-wa` green; four grey | `ring-web`, `ring-api`, `ring-db` | `sheet-db`, `sheet-deny`, `sheet-web-api` | hidden (removed) | hidden | hidden | 2 |
| `egress` | as `open` | only `a-wa` green; five grey, `a-ad` too (api's egress allows only port 53) | the three, plus `ring-api-out` | as `default-deny`, plus `sheet-dns` | hidden | `dns` drawn; `lookup` green (it is cut, then restored); `sheet-dns` | hidden | 1 |
| `enforced-by` | as `open` | as `egress` | the four | as `egress` | hidden | as `egress` | lit | 1 |
| `recap` | as `open` | as `egress` | the four | as `egress` | hidden | as `egress` | lit | 1 |

Count used for `select`: six arrows minus `a-wd`, the only one that enters `db` without being allowed, so 5. Count used for `default-deny`: every arrow enters an isolated Pod, and only `a-ad` (allowed by `sheet-db`) and `a-wa` (allowed by `sheet-web-api`) are allowed, so 2. In `egress` the policy that isolates `api` for egress allows only port 53 to the DNS Pods, so `a-ad` turns grey and only `a-wa` stays green: the count is 1.

## Motion

Beat times use the engine's values: enter 940, show 560, hide 420, move 820, pulse 560, ready 520, terminate 560, remove 560, stamp 400, shake 480, hop 420, dim 420, plus 120 between beats that run in order. The longest step, `select` -> `test`, takes about 5740 ms, well under 8000. Grey is a `dim`, and a returning green is an `undim`.

### `open` -> `select`

1. `enter` `sheet-db`: the policy sheet lands on `db` (940 ms).
2. `show` `ring-db`: the ring closes around `db` (560 ms), after beat 1 and a 120 ms gap.
3. `dim` `a-wd`: the arrow from web to db turns grey (420 ms), after beat 2 and a 120 ms gap. `show` the `blocked` sticker on it starts together with this beat. Total about 2160 ms.

### `select` -> `test`

1. `show` `req-api`: a request chip appears on `api` (560 ms).
2. `move` `req-api`: it travels along `a-ad` to `db` (820 ms), after beat 1 and a 120 ms gap.
3. `hop` `req-api`: it bounces on `db`, the answer being sent (420 ms), after beat 2 and a 120 ms gap.
4. `move` `req-api`: it travels back to `api` (820 ms), after beat 3 and a 120 ms gap.
5. `hide` `req-api`: the chip fades (420 ms), after beat 4 and a 120 ms gap. `show` `req-web` starts together with it: a second chip appears on `web` (560 ms).
6. `move` `req-web`: it travels towards `db` and stops at the left edge of `ring-db` (820 ms), after beats 5 and a 120 ms gap.
7. `shake` `req-web`: it shakes against the ring (480 ms), after beat 6 and a 120 ms gap.
8. `hide` `req-web`: the chip fades (420 ms), after beat 7 and a 120 ms gap. Total about 5740 ms.

### `test` -> `additive`

1. `enter` `monitor`: the fourth Pod drops in, in front of `db` (940 ms).
2. `enter` `sheet-monitor`: the second sheet lands beside the first on `db` (940 ms), after beat 1 and a 120 ms gap.
3. `show` `a-am`: a green arrow from `monitor` into `db` (560 ms), after beat 2 and a 120 ms gap. Total about 2680 ms.

### `additive` -> `default-deny`

1. `remove` `monitor`, `remove` `sheet-monitor` and `hide` `a-am`: the monitor, its sheet and its arrow leave (560 ms). The three run together. It is the only story step that removes what the previous step added: policies add, and the base lesson continues without the example.
2. `enter` `sheet-deny`: the long default-deny sheet lands under the row (940 ms), after beat 1 and a 120 ms gap.
3. `show` `ring-web`, `ring-api`: rings appear around the other two Pods (560 ms), after beat 2 and a 120 ms gap. `dim` `a-wa`, `a-aw`, `a-da`, `a-dw` starts together with it (420 ms). Only `a-ad` stays green.
4. `enter` `sheet-web-api`: the sheet that lets web reach api lands on `api` (940 ms), after beat 3 and a 120 ms gap.
5. `undim` `a-wa`: the arrow from web to api turns green (420 ms), after beat 4 and a 120 ms gap. Total about 3900 ms.

### `default-deny` -> `egress`

1. `enter` `dns`: the cluster DNS block drops in front of `api` (940 ms).
2. `show` `lookup`: the lookup arrow from `api` to `dns`, green (560 ms), after beat 1 and a 120 ms gap.
3. `show` `ring-api-out`: the outbound ring closes around `api` (560 ms), after beat 2 and a 120 ms gap. `dim` `a-ad` starts together with it (420 ms): the outbound ring cuts api's way to db.
4. `dim` `lookup`: the lookup arrow is cut (420 ms), after beat 3 and a 120 ms gap.
5. `enter` `sheet-dns`: the small allow sheet lands beside `dns`, with `port53` (940 ms), after beat 4 and a 120 ms gap.
6. `undim` `lookup`: the lookup arrow is restored (420 ms), after beat 5 and a 120 ms gap. Total about 4440 ms.

### `egress` -> `enforced-by`

1. `show` `plugin`: the plugin block appears under the Pods and lights up (560 ms).
2. `pulse` `ring-web`, `ring-api`, `ring-db` and `ring-api-out`: the four rings pulse together (560 ms), after beat 1 and a 120 ms gap. Total about 1240 ms.

### `enforced-by` -> `recap`

1. `pulse` `a-wa`: the one green arrow pulses (560 ms).

## Counts and labels

Counts on the stage: `allowed` ("Connections allowed", limit 6). It reads 6 in `open`, 5 in `select`, `test` and `additive`, 2 in `default-deny`, and 1 from `egress` on. `a-am` and `lookup` are not counted. Only the six arrows between `web`, `api` and `db` count.

Scene labels: `web` "web", `api` "api", `db` "db", `tagWeb` "app=web", `tagApi` "app=api", `tagDb` "app=db", `policyDb` "db-from-api", `policyDeny` "default-deny", `policyWebApi` "api-from-web", `monitor` "monitor", `dns` "cluster DNS", `port53` "port 53", `plugin` "network plugin", `allowed` "allowed", `blocked` "blocked".

## Must not show

- A "deny" rule on any sheet: a policy sheet lists only what it allows. `sheet-deny` has no rules written on it.
- Arrows between namespaces drawn as blocked by the namespace itself.
- Service objects: traffic is drawn Pod to Pod.
- HTTP paths in a policy.

## Reduced motion and small screens

- With reduced motion each step shows its final state at once. Every step still shows which arrows are green (solid, full strength, with `allowed` on `a-ad`, then on `a-wa` from `egress` on) and which are grey (dimmed, with `blocked` on `a-wd`), and the count: 6 in `open`, 5 in `select`, `test` and `additive`, 2 in `default-deny`, 1 from `egress` on. In `test` the requests are not drawn at rest; the sceneAlt and the caption list say which one got through and which stopped at the ring.
- With numbered markers in place of stickers, markers go on `web`, `api`, `db`, `sheet-db`, `sheet-deny`, `ring-api-out`, `dns` and `plugin`. The caption list names each Pod's label, each sheet, the rings and the `monitor`, and gives each of the six arrows as allowed or blocked, so nothing depends on colour or on sticker text.
