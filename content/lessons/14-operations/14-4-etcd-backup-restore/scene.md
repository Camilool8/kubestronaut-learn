# Scene brief: 14.4 etcd backup and restore

## Actors

| id | What it is | Box kind | Icon | Sticker |
|---|---|---|---|---|
| `vault` | The vault: the cluster's etcd, holding the cards `web`, `db` and later `cache` | `storage` | none (no icon names etcd) | `etcd` |
| `vault-new` | The vault built by the restore, beside the old one | `storage` | none | `restored` |
| `card-web`, `card-db`, `card-cache` | Object cards in `vault` | `config` | none (`cm` would say ConfigMap) | `web`, `db`, `cache` |
| `card-web-r`, `card-db-r` | The same two cards, rebuilt in `vault-new` | `config` | none | `web`, `db` |
| `cache-ghost` | A faded dashed outline where `cache` would be in `vault-new` | `ghost` | none | `lostAfterSnapshot` ("created after the snapshot") |
| `box` | A sealed copy of the vault with a time on it, holding two small card marks; two states, sealed and ajar | `snapshot-box` (NEW) | none | title `snapshot`, sub `time0200` ("02:00") |
| `clock` | The 09:00 time marker on `card-cache` | sticker only | none | `time0900` |
| `api` | The API server, at the back | `control-plane` (NEW) | `api` (NEW) | `apiServer` |
| `node` | A node plate with two Pods on it | `node` | `node` | `node` |
| `node-pods` | Two Pods on `node`, both ready | `pod` | `pod` | none |
| `etcdpod` | The etcd Pod | `pod` | `pod` | `etcdPod` |
| `table` | A small table of four cells, two by two: hash, revision, total keys, size | `mini-table` (NEW) | none | cells `hash`, `revision`, `totalKeys`, `size` |
| `ring` | Three small blocks in a ring, each with one small card mark | `storage` | none | one sticker `threeMembers` over the ring, and `deleteEverywhere` at the delete |
| `link-node-api`, `link-api-vault` | Arrows from the node to the API server, and from the API server to the vault (the node never points at the vault directly) | `selector` link (dashed) | none | none |
| `link-pod-old`, `link-pod-new` | The etcd Pod's arrow to its data directory: first to `vault`, later to `vault-new`; sticker `dataDir` | `mount` link (solid) | none | `dataDir` |

The `cards` of the blueprint are three cards in `vault` plus two rebuilt cards in `vault-new`: a restored card is a new
object, not the old one carried over.

NEW kind `snapshot-box`: a sealed copy of a store, with a time on it. `storage` is the closest, but it holds data that
lives on and changes; the box must read as frozen and closed. If the engine prefers, reuse `storage` with a seal
sticker and a seam line, and keep the two states.

NEW kind `control-plane`: already asked for in lesson 12.3. The API server needs a role of its own; no existing kind
reads as "the component every request goes through".

NEW kind `mini-table`: already asked for. A flat card with a two by two grid of labelled cells; no existing kind shows
a table.

NEW icon `api`: already asked for in lesson 12.3: the upstream community icon for the API server. No existing icon
stands for it.

The links reuse `selector` (dashed) and `mount` (solid). No existing link style has an arrowhead, so direction is read
from where the link starts and ends.

## Layout

Grid tiles, x to the right, y towards the viewer. The whole scene spans 12 by 8 tiles, so it fits a phone. Positions
are absolute.

- `vault`: at (0.4, 0.6), size 3.8 by 2.4.
  - `card-web`: at (0.8, 1.3), size 0.9 by 0.9. `card-db`: at (1.9, 1.3). `card-cache`: at (3.0, 1.3), hidden until step `after`. `clock` sticker on `card-cache`.
- `vault-new`: at (0.4, 4.8), size 3.8 by 2.4, hidden until step `restore`.
  - `card-web-r`: at (0.8, 5.5), `card-db-r`: at (1.9, 5.5), each 0.9 by 0.9. `cache-ghost`: at (3.0, 5.5), 0.9 by 0.9.
- `api`: at (5.2, 0.4), size 2.8 by 1.2.
- `node`: at (8.8, 0.4), size 3 by 2.2. `node-pods`: two Pods at (9.2, 1.1) and (10.6, 1.1).
- `etcdpod`: at (4.9, 3.6), size 1 by 1, between the two vaults, hidden until step `restore`.
- `box`: rests at (5.2, 5.6), size 1.4 by 1.4, in the open floor at the lower middle. Hidden until step `save`. When it appears it starts on top of `vault` at (1.6, 1.0), so its `move` is 3.6 tiles right and 4.6 tiles toward the viewer.
- `table`: at (6.9, 4.9), size 2.6 by 1.6, hidden except in step `verify`.
- `ring`: three blocks, each 1.4 by 1.0, at (7.4, 4.2), (10.2, 4.2) and (8.8, 6.0), each with a small card mark 0.4 by 0.4 on top. Hidden until step `ha`. The ring shares the floor with the table, but never at the same time.
- Links: `link-node-api` from the node's left edge to the API server's right edge; `link-api-vault` from the API server's left edge to the vault's right edge, across the top; `link-pod-old` from `etcdpod` up-left to `vault`; `link-pod-new` from `etcdpod` down-left to `vault-new`.
- Stickers: `vault` and `vault-new` above their blocks; `box` to the right of the box; `etcdPod` to the right of the Pod; the others with short leaders.

## Steps

"hidden" means not drawn. `link-pod-old` and `link-pod-new` are drawn only with `etcdpod`.

| step | `vault` and its cards | `api`, `node`, links to the vault | `box` | `table` | `etcdpod` and its link | `vault-new` group | `ring` | counts |
|---|---|---|---|---|---|---|---|---|
| `only-copy` | drawn with `card-web` and `card-db` | drawn; node to API server to vault | hidden | hidden | hidden | hidden | hidden | objects 2, lost 0 |
| `save` | drawn with two cards | drawn | drawn at rest, sealed, with its two card marks and `snapshot` / `02:00` | hidden | hidden | hidden | hidden | objects 2, lost 0 |
| `verify` | drawn with two cards | drawn | drawn at rest, ajar | drawn, four cells | hidden | hidden | hidden | objects 2, lost 0 |
| `after` | drawn with three cards; `card-cache` carries `clock` (09:00) | drawn | drawn at rest, sealed, still two card marks | hidden | hidden | hidden | hidden | objects 3, lost 0 |
| `restore` | vault drawn empty and dimmed; no cards | drawn | drawn at rest, sealed, two card marks | hidden | drawn, `link-pod-new` to `vault-new`, `link-pod-old` hidden | drawn with `card-web-r` and `card-db-r`; `cache-ghost` hidden | hidden | objects 2, lost 1 |
| `what-returns` | empty and dimmed | drawn | drawn, sealed, two card marks | hidden | drawn, `link-pod-new` | drawn with the two cards and `cache-ghost` (faded outline with its sticker) | hidden | objects 2, lost 1 |
| `ha` | empty and dimmed | drawn | drawn | hidden | drawn, `link-pod-new` | as `what-returns` | drawn, three blocks, each with one card mark, then the marks gone | objects 2, lost 1 |
| `recap` | empty and dimmed | drawn | drawn | hidden | drawn, `link-pod-new` | as `what-returns` | drawn, card marks gone | objects 2, lost 1 |

## Motion

Beats run in order, each 120 ms after the previous one ends, except where a beat is said to overlap: it then starts
with the beat before it.

### `only-copy` -> `save`

1. `pulse` `vault`: the thing about to be copied.
2. `show` `box` on top of `vault`, sealed, with its two card marks and its `02:00` sticker. Overlaps beat 1.
3. `move` `box` along an arc of 1 tile to its resting place at (5.2, 5.6): the copy is carried off.

Plan: 560 + 120 + 820 = 1500 ms.

### `save` -> `verify`

1. `show` `table`, four cells, beside the box.
2. `hop` `box`: the lid lifts a crack, and the box stays ajar. Overlaps beat 1.

Plan: 560 ms.

### `verify` -> `after`

1. `hide` `table`; the box closes again (sealed).
2. `enter` `card-cache` into `vault`, with its `09:00` sticker. Starts after beat 1.
3. `pulse` `vault`, starting with beat 2: the vault changed; `box` does not move.

Plan: 420 + 120 + 940 = 1480 ms.

### `after` -> `restore`

1. `enter` `etcdpod`, with `link-pod-old` to `vault`.
2. `remove` `card-web`, `card-db`, `card-cache` together: the vault's contents are gone. The three overlap each other.
3. `dim` `vault`, overlapping beat 2: the emptied vault.
4. `enter` `vault-new`, empty, beside the old vault.
5. `move` `box` to `vault-new` at (1.6, 5.2): the file is brought back.
6. `show` `card-web-r` and `card-db-r` in `vault-new`, together: the box is unpacked.
7. `move` `box` back to its resting place at (5.2, 5.6).
8. `hide` `link-pod-old` and `show` `link-pod-new`, together: the etcd Pod's arrow swings to the new vault. Overlaps beat 7.

Plan: 940 + 120 + 560 + 120 + 940 + 120 + 820 + 120 + 560 + 120 + 820 = about 5240 ms.

### `restore` -> `what-returns`

1. `show` `cache-ghost`: the faded outline where `cache` would be, with its sticker.
2. `pulse` `vault-new`: the result of the restore. Starts after beat 1.

Plan: 560 + 120 + 560 = 1240 ms. The count `lost` already reads 1 at `restore`; nothing changes in it here.

### `what-returns` -> `ha`

1. `show` the three blocks of `ring`, together.
2. `show` the three card marks, together.
3. `pulse` the three blocks, together: the members move in step.
4. `remove` the three card marks, together: a delete applied to all three at once, with the `deleteEverywhere` sticker.

Plan: 560 + 120 + 560 + 120 + 560 + 120 + 560 = 2600 ms. The ring and its marks are an illustration; they are not counted in `objects`.

### `ha` -> `recap`

1. `pulse` `vault-new`: the restored cluster.
2. `pulse` `box`, overlapping beat 1: the copy it came from.

Plan: 560 ms.

## Counts and labels

- `objects`: objects the cluster knows, limit 3.
- `lost`: changes lost by the restore, limit 1.
- Scene labels: `etcd`, `restored`, `web`, `db`, `cache`, `snapshot`, `time0200`, `time0900`, `apiServer`, `node`, `etcdPod`, `dataDir`, `hash`, `revision`, `totalKeys`, `size`, `lostAfterSnapshot`, `threeMembers`, `deleteEverywhere`.

## Must not show

- The restore writing into the running vault: the restore builds `vault-new` beside it.
- `cache` returning after the restore: `cache-ghost` stays a faded outline.
- The API server holding object cards of its own: all cards live in a vault.
- A direct arrow from a node to a vault: the node points at the API server only.
- The ring's card marks as part of the `objects` count.

## Reduced motion and small screens

Each step still shows which cards are in which vault and what the box holds.

- `only-copy`: `vault` with `web` and `db`; no box yet.
- `save`: `vault` with `web` and `db`, and the `02:00` box holding two cards.
- `verify`: the same, with the ajar box and the four-cell table.
- `after`: `vault` with three cards and the `02:00` box still holding two.
- `restore`: the old vault empty, `vault-new` with `web` and `db`, the box with two cards, the etcd Pod pointing at the new vault.
- `what-returns`: as `restore`, plus the faded `cache` outline with its sticker.
- `ha`: the ring of three blocks, with the restored vault and the box unchanged.
- `recap`: the same as `what-returns`.

With numbered markers in place of stickers, the caption list carries each sticker's text, including `02:00` and `09:00`.
