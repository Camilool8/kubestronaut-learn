# Scene brief: 13.2 Custom resources and CRDs

## Actors

| id | What it is | Box kind | Icon | Sticker |
|---|---|---|---|---|
| `api` | The API server, drawn as a long shelf along the back | `control-plane` (NEW) | `api` (NEW) | `apiServer` ("API server") |
| `drawers` | Three labelled drawers on the shelf, one per built-in kind: `pods`, `deployments`, `services` | `drawer` (NEW) | none | `pods`, `deployments`, `services` |
| `drawer-bk` | A fourth drawer, label `backups`, with a cut-out shape in its front | `drawer` (NEW) | none | `backups` ("backups") |
| `crd` | The CRD as a card | `config` | none | `crd` ("CRD backups.shop.example.com") |
| `kubectl` | The client that asks for a drawer by name | `app` (NEW) | none | `kubectl` ("kubectl"); `notFound` ("no such drawer") from the first step |
| `card-nightly` | The object `nightly` as a card | `config` | none | `nightly` ("Backup nightly") |
| `card-bad` | A card that does not fit the cut-out | `ghost` | none | `keepZero` ("keep: 0"); `refused` ("refused") while it bounces |
| `etcd` | Storage behind the shelf | `storage` | none | `etcd` ("etcd") |
| `list` | kubectl's list of resources, one row: backups, bk, shop.example.com/v1, namespaced, Backup | `mini-table` (NEW) | none | `shortName` ("bk") on the short-name cell |
| `tags` | Three small tags on the backups drawer (`columns`, `status`, `versions`) and a warning tag on its handle | stickers | none | `columns`, `status`, `versions`, `deleteWarning` ("deleting the CRD deletes nightly") |
| `quiet` | A caption on the empty stage after the object is stored | sticker | none | `nothingHappens` ("nothing happens") |

NEW kind `control-plane`: asked for earlier (the API server in the middle, as in `docs/visual-vocabulary.md`). No existing kind is a component of the control plane.

NEW kind `app`: asked for earlier. A client or program that is not a Kubernetes object; no existing kind fits.

NEW kind `mini-table`: asked for earlier. One row of cells, for kubectl's list.

NEW kind `drawer`: a labelled compartment of the API server that holds the objects of one kind. No existing kind fits, because `storage` means data beyond a Pod's life and `config` is an object, not a holder. A mini-table row could stand in for a plain drawer, but not for one with a cut-out shape in its front, so the scene builder decides.

NEW icon `api`: asked for earlier, for the API server.

## Layout

Grid tiles, x to the right, y towards the viewer. The scene spans 12 by 8 tiles.

- `api`: at (1, 0), size 10 by 3.2, a long shelf along the back. It holds the drawers in a row.
  - `drawers`: three drawers at (1.3, 0.4), (3.6, 0.4) and (5.9, 0.4), each size 2 by 2.4.
  - `drawer-bk`: at (8.2, 0.4), size 2.4 by 2.4. Its front carries the cut-out shape. Hidden until step `crd`.
- `crd`: card at (8.2, 4), size 2.4 by 1. Starts outside the shelf; at step `crd` it slides into `api` and rests inside the shelf block at (8.2, 3.3), then hides when the drawer has appeared.
- `kubectl`: at (0.5, 5.6), size 2.4 by 1.6, front left.
- `list`: at (3.4, 5.6), size 6 by 1.2, front centre. Hidden until step `discover`.
- `card-bad`: at (8.2, 4.6), size 1.6 by 1, in front of `drawer-bk`. It exists only during the move into `schema`.
- `card-nightly`: at (8.4, 4.6), size 1.6 by 1, in front of `drawer-bk`. At step `object` it drops through the cut-out into the drawer, and then rests inside it.
- `etcd`: at (10.2, 5.2), size 1.6 by 2, front right.
- `tags`: on `drawer-bk`: three tags along its top edge, one warning tag on its handle. Hidden until step `details`.
- No links. The step text names the drawer; the sticker `notFound` has a leader to `kubectl`.
- Stickers: `apiServer` above `api`; drawer labels on each drawer front; `crd`, `nightly` and `keepZero` above their cards; `kubectl` and `etcd` at the front.

## Steps

"visible" means drawn at rest.

| step | `api`, `drawers` | `drawer-bk` | `crd` | `kubectl` | `list` | `card-bad` | `card-nightly` | `etcd` | `tags` | counts |
|---|---|---|---|---|---|---|---|---|---|---|
| `fixed-nouns` | visible | hidden | hidden | visible; `notFound` sticker, no drawer answers | hidden | hidden | hidden | visible, empty | hidden | new kinds 0, effects 0 |
| `crd` | visible | visible, with its cut-out | visible, slid into `api` | visible | hidden | hidden | hidden | visible, empty | hidden | new kinds 1, effects 0 |
| `discover` | visible | visible | hidden | visible | visible, one row | hidden | hidden | visible, empty | hidden | new kinds 1, effects 0 |
| `schema` | visible | visible, cut-out emphasised | hidden | visible | visible | hidden (it bounced and left) | hidden | visible, empty | hidden | new kinds 1, effects 0 |
| `object` | visible | visible | hidden | visible | visible | hidden | visible, inside the drawer | visible, holds the object | hidden | new kinds 1, effects 0 |
| `nothing` | visible | visible, holds `nightly` | hidden | visible | visible | hidden | visible, inside the drawer | visible | hidden | new kinds 1, effects 0; caption `nothingHappens` |
| `details` | visible | visible, holds `nightly` | hidden | visible | visible | hidden | visible | visible | visible | new kinds 1, effects 0 |
| `recap` | visible | visible, holds `nightly` | hidden | visible | visible | hidden | visible | visible | hidden | new kinds 1, effects 0 |

## Motion

Beat times use the engine's values: enter 940, show 560, hide 420, move 820, pulse 560, ready 520, terminate 560,
remove 560, stamp 400, shake 480, hop 420, dim 420, plus 120 between beats that run in order. No step comes near
8000 ms.

Step `fixed-nouns` is the first step: every actor is shown at rest with no beats.

### `fixed-nouns` -> `crd`

1. `enter` `crd`: the CRD card comes down and slides into `api` (940 ms).
2. `enter` `drawer-bk`: the `backups` drawer appears on the shelf with its cut-out (940 ms). Beat 2 starts after beat 1
   and a 120 ms gap. Total about 2000 ms.

### `crd` -> `discover`

1. `hide` `crd`: the CRD card, now spent, fades out (420 ms).
2. `show` `list`: kubectl's list appears with its one row (560 ms). Beat 2 overlaps beat 1 and starts with it. Total
   about 560 ms.

### `discover` -> `schema`

1. `show` `drawer-bk`: the cut-out is drawn bold on the drawer's front (560 ms).
2. `enter` `card-bad`: a card marked `keep: 0` comes down in front of the drawer (940 ms), after beat 1 and a 120 ms
   gap.
3. `shake` `card-bad`: the card bounces off the cut-out and the `refused` sticker shows (480 ms), after beat 2 and a
   120 ms gap.
4. `remove` `card-bad`: the card lifts and fades out; it is never stored (560 ms), after beat 3 and a 120 ms gap. Total
   about 3000 ms.

### `schema` -> `object`

1. `enter` `card-nightly`: the card `nightly` comes down in front of the drawer (940 ms).
2. `move` `card-nightly`: the card drops through the cut-out into the drawer (820 ms), after beat 1 and a 120 ms gap.
3. `pulse` `etcd`: `etcd` pulses as the card lands (560 ms), after beat 2 and a 120 ms gap. Total about 3500 ms.

### `object` -> `nothing`

The long pause: the lesson stays on the drawer and waits on purpose.

1. `pulse` `drawer-bk`: only the drawer pulses, once (560 ms). Nothing else on the stage moves; then the stage holds
   still for the rest of the step, and the `nothingHappens` caption shows with it. Total about 560 ms plus the hold.

### `nothing` -> `details`

1. `show` `tags`: the `columns`, `status` and `versions` tags appear on the drawer, and the warning tag on its handle
   (560 ms). All four appear together. Total 560 ms.

### `details` -> `recap`

The blueprint gives no motion for this move; this brief adds one beat so the move is not empty.

1. `hide` `tags`: the tags fade out, leaving the drawer with `nightly` in it (420 ms). Total 420 ms.

## Counts and labels

Counts, two of the three allowed:

- `kinds`, "new kinds": limit 1. Shows 0 until the CRD is applied, then 1.
- `effects`, "effects": limit 0. Things that happened in the cluster because of `nightly`. It stays 0 for the whole lesson.

Scene labels: `apiServer`, `pods`, `deployments`, `services`, `backups`, `crd`, `kubectl`, `notFound`, `nightly`,
`keepZero`, `refused`, `etcd`, `nothingHappens`, `columns`, `status`, `versions`, `deleteWarning`, `shortName`.

## Must not show

- A Pod, Job or controller appearing because of `nightly`.
- The API server restarting.
- The bad card stored.

## Reduced motion and small screens

Each step still shows the shelf, with or without the `backups` drawer, and whether `nightly` is stored.

- `fixed-nouns`: the shelf with three drawers, kubectl, and no `backups` drawer.
- `crd`: the shelf with a fourth drawer, `backups`; no object yet.
- `discover`: the shelf with the `backups` drawer and the list row; no object yet.
- `schema`: the same shelf, with the cut-out drawn bold; no object stored.
- `object`: `nightly` is inside the `backups` drawer, and `etcd` holds it.
- `nothing`: `nightly` is stored, the stage has nothing else on it, and the caption reads `nothingHappens`.
- `details`: the stored drawer with its three tags and the warning tag.
- `recap`: the shelf with the `backups` drawer and `nightly` stored.

Under numbered markers, the caption list repeats the stickers in the order of the table above.
