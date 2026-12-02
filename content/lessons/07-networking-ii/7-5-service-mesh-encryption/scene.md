# Scene brief: 7.5 Service mesh and Pod-to-Pod encryption

## Actors

| id | What it is | Box kind | Icon | Sticker |
|---|---|---|---|---|
| `node-1`, `node-2` | The two machines, side by side. Each is a plate that holds Pods | `node` | `node` | `node1` ("Node 1"), `node2` ("Node 2") |
| `api` | The calling Pod, on `node-1` (open form) | `pod` | `pod` | `api` ("Pod api") |
| `db` | The called Pod, on `node-2` (open form) | `pod-alt` | `pod` | `db` ("Pod db") |
| `tube` | The connection from `api` to `db`, drawn in three segments: `seg-a` inside `node-1`, `seg-b` between the nodes, `seg-c` inside `node-2`. Each segment is clear (contents visible) or opaque (contents hidden, with a hatch-free solid wall) | NEW link style (see below) | none | `clear` ("readable") on a clear segment, `encrypted` ("encrypted") on an opaque one |
| `eye` | An eye on `seg-b`, watching the wire | NEW `lamp` (drawn as an eye) | none | `eye` ("anyone on the path") |
| `badge-a`, `badge-b` | Identity marks, one for each end of the connection | NEW `token` | none | `badge` ("identity") on one of them |
| `proxy-a`, `proxy-b` | The helper at each end. Small blocks that sit beside a Pod, inside it, or on a node plate | `network` (small) | none | `proxy` ("proxy") beside the Pods, `sidecar` ("sidecar proxy") inside them, `nodeProxy` ("node proxy") on the plates |
| `cp` | The control plane above the nodes | `controller` | NEW `control-plane` | `controlPlane` ("mesh control plane") |
| `extra-1a`, `extra-1b`, `extra-1c`, `extra-2a`, `extra-2b`, `extra-2c` | Three small Pods on each node, only at steps `ambient` to `recap` | `pod` (on `node-1`), `pod-alt` (on `node-2`) | `pod` | none |
| `feat-lock`, `feat-retry`, `feat-split`, `feat-gauge` | Four small feature icons on each proxy, step `more` only. Each proxy carries its own set | NEW icons | NEW `lock`, `retry`, `split`, `gauge` | `features` ("more features"), one sticker on `proxy-a` |

New elements:

- NEW `tube` link style: owner, selector and mount mean ownership, matching and mounting. None means "a connection whose contents are visible or hidden". It needs two looks, clear and opaque, and the clear look must show contents (small dots inside the tube).
- NEW `lamp` for `eye`: already on the list asked for in earlier lessons. It is drawn here as an eye, because the point is that someone can look at the wire.
- NEW `token` for `badge-a` and `badge-b`: already on the list. A small round mark with a tick, the same idea as the identity marks of earlier lessons.
- NEW `control-plane` for `cp`: already on the list. The `controller` kind gives the colour, the icon names it.
- NEW icons `lock`, `retry`, `split`, `gauge`: no existing icon is a lock, a retry arrow, a split or a gauge. Each is a plain mark in a small square, not a Kubernetes resource.

Proxies carry no product logo.

## Layout

Grid tiles, x to the right, y towards the viewer. The scene spans 12 by 7 tiles, so it fits a phone.

- `cp`: at (4.5, 0), size 3 by 1. Sticker above.
- `node-1`: at (0, 1.6), size 5.4 by 5.4. `node-2`: at (6.6, 1.6), size 5.4 by 5.4. Stickers on the front edge.
- `api`: at (1.4, 2.4), size 2 by 2, on `node-1`. `db`: at (8.6, 2.4), size 2 by 2, on `node-2`. Pod stickers below.
- `tube`: a bar 0.4 wide at y 3.2 to 3.6, the whole run from `api` (x 3.4) to `db` (x 8.6). `seg-a` from x 3.4 to 5.4, `seg-b` from 5.4 to 6.6, `seg-c` from 6.6 to 8.6.
- `eye`: at (5.6, 2.5), size 0.8 by 0.6, above `seg-b`.
- Step `mtls`: `badge-a` at (3.0, 2.6) on the right end of `api`; `badge-b` at (8.6, 2.6) on the left end of `db`. Each 0.6 by 0.6.
- Step `mesh`: `proxy-a` at (3.6, 2.7), `proxy-b` at (7.2, 2.7), each 1.2 by 1.4, with the tube passing through them. `badge-a` and `badge-b` move to rest on top of the proxies, at (3.9, 2.4) and (7.5, 2.4).
- Step `sidecar`: `proxy-a` on the top face of `api`, at (2.7, 3.1), size 0.7 by 0.7, to the right of the Pod icon; `proxy-b` on `db`, at (9.5, 3.1), same size. Badges on top of each, at (2.75, 2.6) and (9.55, 2.6).
- Steps `ambient` to `recap`: `proxy-a` on the front strip of `node-1`, at (0.6, 5.9), size 4.2 by 0.8; `proxy-b` on `node-2`, at (7.2, 5.9), same size. Extra Pods 0.9 by 0.9 at y 4.7: `extra-1a`, `extra-1b`, `extra-1c` at x 0.6, 1.8, 3.0; `extra-2a`, `extra-2b`, `extra-2c` at x 7.2, 8.4, 9.6. The tube stays where it is.
- Step `more`: the four icons of each proxy sit in a row along the top of that proxy, each 0.5 by 0.5, from x 0.9 (`proxy-a`) and x 7.5 (`proxy-b`), 0.2 apart.

No other links. There is no link from `cp` to the proxies: the badges are what it hands over.

## Steps

"hidden" means not drawn. `seg-a`, `seg-b`, `seg-c` state: clear or opaque.

| step | `seg-a` | `seg-b` | `seg-c` | `eye` | badges | proxies | `cp` | extra Pods | feature icons | counts |
|---|---|---|---|---|---|---|---|---|---|---|
| `plain` | clear | clear | clear | drawn | hidden | hidden | hidden | hidden | hidden | proxies 0, encrypted 0 |
| `mtls` | opaque | opaque | opaque | hidden | at the Pods' ends | hidden | hidden | hidden | hidden | proxies 0, encrypted 1 |
| `mesh` | opaque | opaque | opaque | hidden | on the proxies | beside the Pods (`proxy`) | drawn | hidden | hidden | proxies 2, encrypted 1 |
| `sidecar` | opaque | opaque | opaque | hidden | on the proxies | inside the Pods (`sidecar`) | drawn | hidden | hidden | proxies 2, encrypted 1 |
| `ambient` | opaque | opaque | opaque | hidden | on the proxies | on the node plates (`nodeProxy`) | drawn | drawn, three per node | hidden | proxies 2, encrypted 1 |
| `more` | opaque | opaque | opaque | hidden | on the proxies | on the node plates | drawn | drawn | drawn | proxies 2, encrypted 1 |
| `without` | clear | opaque | clear | hidden | hidden | hidden | hidden | drawn | hidden | proxies 0, encrypted 1 |
| `recap` | clear | opaque | clear | hidden | hidden | hidden | hidden | drawn | hidden | proxies 0, encrypted 1 |

`seg-b` carries the `encrypted` sticker whenever it is opaque; in `without` and `recap` it carries `wireOnly` ("encrypted between nodes only") instead. In `plain`, `seg-b` carries `clear`.

## Motion

Beat times use the engine's values: enter 940, show 560, hide 420, move 820, pulse 560, ready 520, terminate 560, remove 560, stamp 400, shake 480, hop 420, dim 420, plus 120 between beats that run in order. No step comes near 8000 ms.

### `plain` -> `mtls`

1. `stamp` `tube`: all three segments turn opaque (400 ms).
2. `hide` `eye`: nothing can be read now, so the eye goes (420 ms). Overlaps beat 1.
3. `show` `badge-a`, `badge-b`: a badge appears at each end (560 ms), after beat 1 and a 120 ms gap. The two badges overlap each other. Total about 1080 ms.

### `mtls` -> `mesh`

1. `enter` `proxy-a`, `proxy-b`, `cp`: the two proxies and the control plane arrive (940 ms). The three overlap.
2. `hop` `badge-a`, `badge-b`: each badge rises and lands on its proxy, so the control plane hands one to each (420 ms), after beat 1 and a 120 ms gap. The two overlap. The badges rest on the proxies in this step. Total about 1480 ms.

### `mesh` -> `sidecar`

1. `move` `proxy-a`, `proxy-b`: each proxy slides from beside its Pod onto the Pod's top face (820 ms). Each badge travels with its proxy in the same beat. The two overlap. Total 820 ms.

### `sidecar` -> `ambient`

1. `move` `proxy-a`, `proxy-b`: each proxy leaves its Pod and slides onto its node plate (820 ms). Each badge travels with its proxy. The two overlap.
2. `enter` the six extra Pods (940 ms), after beat 1 and a 120 ms gap. They overlap one another. Total about 1880 ms.

### `ambient` -> `more`

1. `pulse` `proxy-a`, `proxy-b`: the proxies swell once (560 ms). The two overlap.
2. `show` the feature icons on both proxies (560 ms), after beat 1 and a 120 ms gap. The icons overlap one another. Total about 1240 ms.

### `more` -> `without`

1. `hide` `proxy-a`, `proxy-b`, `cp`, both badges and the feature icons (420 ms). All overlap.
2. `stamp` `seg-a` and `seg-c`: they turn clear again (400 ms), after beat 1 and a 120 ms gap. `seg-b` stays opaque. The two overlap. Total about 940 ms.

### `without` -> `recap`

1. `pulse` `seg-b`: the opaque stretch between the nodes swells once (560 ms). Nothing else changes.

## Counts and labels

Counts on the stage:

- `proxies` ("Proxies for these two Pods"), limit 2.
- `encrypted` ("Connection encrypted"), limit 1.

Scene labels: `node1`, `node2`, `api`, `db`, `clear`, `encrypted`, `eye`, `badge`, `proxy`, `controlPlane`, `sidecar`, `nodeProxy`, `features`, `wireOnly`. Their text is in `en.yaml`.

## Must not show

- Product logos of any mesh or network plugin.
- The application code changing. The Pods look the same in every step.
- Ambient mode drawn with zero proxies. Steps `ambient` and `more` show one proxy on each node plate.
- Plugin-level encryption (`without`, `recap`) drawn with badges. It has no workload identity.
- A proxy drawn between `api` and `db` in `without` or `recap`.

## Reduced motion and small screens

Without animation each step still shows where the proxies are and which parts of the tube are opaque.

- `plain`: all three segments clear, with the eye on the wire.
- `mtls`: all three opaque, a badge at each end.
- `mesh`: a proxy beside each Pod and the control plane above; the tube opaque throughout.
- `sidecar`: a proxy on each Pod's top face; the tube opaque throughout.
- `ambient`: a proxy on each node plate, three more Pods per node; the tube opaque throughout.
- `more`: the same, with the feature icons on the proxies.
- `without`: no proxies; only the stretch between the nodes opaque.
- `recap`: the same picture as `without`.

With numbered markers in place of stickers, the caption list names the proxies (`proxy`, `sidecar`, `nodeProxy`) and the tube segments (`clear`, `encrypted`, `wireOnly`) so the reader can tell them apart. The proxy count in the counts line also tells the sidecar and ambient steps apart from `without`.
