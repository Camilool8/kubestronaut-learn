# Scene brief: 13.3 Controllers and operators

## Actors

| id | What it is | Box kind | Icon | Sticker |
|---|---|---|---|---|
| `api` | The API server, on the left, holding the drawers | `control-plane` (NEW) | `api` (NEW) | `apiServer` ("API server") |
| `drawer-certs` | The drawer of lesson 13.2 for Certificates, in `api` | `drawer` (NEW) | none | `certificates` ("certificates") |
| `drawer-issuers` | A second drawer in `api`, for Issuers | `drawer` (NEW) | none | `issuers` ("issuers") |
| `slot` | An empty slot the shape of a controller, between the drawers and the world | `ghost` | none | none |
| `ctrl` | The cert-manager controller Pod, in the middle, with an eye (a line of sight) toward the drawers | `controller` | `deploy` | `certManager` ("cert-manager") |
| `loop` | A ring round `ctrl` with three marks for its loop | `loop-ring` (NEW) | none | `observe`, `compare`, `act` |
| `crds` | A stack of CRD cards that goes into `api` | `config` | none | none |
| `card-cert` | The Certificate `web`, a card in `drawer-certs`, with a lamp on its front face | `config` | none | `certificateWeb` ("Certificate web"); lamp `ready` ("READY") |
| `card-issuer` | The Issuer `selfsigned`, a card in `drawer-issuers` | `config` | none | `issuer` ("Issuer selfsigned") |
| `world` | The right half of the stage, an empty region where the controller's results appear | `ghost` | none | none |
| `secret` | The Secret `web-tls` | `config` | `secret` | `webTls` ("web-tls"); briefly `deleted`, `restored`, `renewed` |
| `clock` | A clock that ticks beside `secret` | sticker only | none | `renew` ("renew") |
| `checklist` | A four-row table inside the `act` step of `ctrl` | `mini-table` (NEW) | none | rows `issue`, `store`, `renew`, `repair` |
| `keys` | A key ring beside `ctrl`, standing for its RBAC | sticker only | none | `clusterRole` ("ClusterRole") |
| `log` | A log slip beside `ctrl` | `config` | none | `logs` ("logs") |

Links: `owner` from `card-cert` to `secret` (the link vocabulary's dotted line; cert-manager sets no ownerReference on the Secret, so any text near it says the Secret was made for the Certificate, never owned by it); `selector` from `ctrl` to the two drawers, drawn as its line of sight.

NEW kind `control-plane`: asked for earlier. The API server is a role no existing kind fills.

NEW kind `drawer`: asked for in 13.2. A place where objects of one kind are stored; `storage` means data beyond a Pod's life.

NEW kind `loop-ring`: asked for earlier. A ring round the controller with three marks (observe, compare, act); no existing kind draws a loop.

NEW kind `lamp`: asked for earlier. The READY lamp on `card-cert`; no Pod status light fits a card.

NEW kind `mini-table`: asked for earlier. Four rows side by side for the checklist.

NEW icon `api`: asked for earlier, for the API server's top face.

No other new kind or icon is needed. Two choices for the scene builder to confirm: `ctrl` uses the `deploy` icon because step `installed` says the controller runs as a Deployment, though the story calls it a Pod; `world` and `slot` use `ghost` because they are outlines, not objects.

## Layout

Grid tiles, x to the right, y towards the viewer. The scene spans 12 by 8 tiles.

- `api`: at (0, 1), size 4 by 5.2, a tall block on the left.
  - `drawer-certs`: at (0.4, 1.6), size 3.2 by 1.8.
    - `card-cert`: at (0.8, 1.9), size 2.4 by 1, with the lamp on its front face. Hidden until step `declare`.
  - `drawer-issuers`: at (0.4, 3.8), size 3.2 by 1.8. Hidden until step `installed`.
    - `card-issuer`: at (0.8, 4.1), size 2.4 by 1. Hidden until step `declare`.
- `crds`: at (0.8, 0), size 2.4 by 0.9, resting on the back edge of `api`. Hidden until step `installed`.
- `slot` and `ctrl`: at (5, 2.4), size 2.6 by 2.2. `slot` is the outline; `ctrl` stands in it.
  - `loop`: a ring round `ctrl`, with `observe`, `compare` and `act` around it.
  - `checklist`: at (5.3, 3.1), size 2, 1.2, inside the `act` mark. Hidden until step `knowledge`.
- `world`: at (8.4, 0.6), size 3.6 by 5.6, an outline.
  - `secret`: at (9.2, 2.8), size 2, 1.2.
  - `clock`: at (9.4, 1.2), a sticker above `secret`.
- `keys`: at (4.6, 5.2), a sticker at the front of `ctrl`.
- `log`: at (6.6, 5.2), size 1.2 by 0.8, at the front of `ctrl`.
- Links: the `selector` line runs from the left edge of `ctrl` to `drawer-certs` and `drawer-issuers`; the `owner` line runs from `card-cert` across `ctrl`'s front to `secret`.
- Stickers: `apiServer`, `certManager` and `webTls` above their blocks; `certificates` and `issuers` on the drawers' front edges; `ready` on the lamp.

## Steps

"visible" means drawn at rest.

| step | `api`, `drawer-certs` | `drawer-issuers`, `crds` | `slot`, `ctrl`, `loop` | `card-issuer`, `card-cert` | lamp | `secret` | `clock` | `checklist` | `keys`, `log` | counts |
|---|---|---|---|---|---|---|---|---|---|---|
| `missing` | visible, drawer empty | hidden | `slot` visible; `ctrl` and `loop` hidden | hidden | hidden | hidden | hidden | hidden | hidden | actions 0, manual steps 0 |
| `installed` | visible | visible; `crds` rests on the back of `api` | `slot` hidden; `ctrl` and `loop` visible; line of sight to both drawers | hidden | hidden | hidden | hidden | hidden | hidden | actions 0, manual steps 0 |
| `declare` | visible | visible | visible | visible in their drawers | green | hidden | hidden | hidden | hidden | actions 1, manual steps 1 |
| `result` | visible | visible | visible | visible | green | visible, `owner` line to `card-cert` | hidden | hidden | hidden | actions 1, manual steps 1 |
| `heals` | visible | visible | visible | visible | green | visible; restored, then updated in place (`renewed`) | visible | hidden | hidden | actions 2, manual steps 1 |
| `knowledge` | visible | visible | visible | visible | green | visible | visible | visible in `act` | hidden | actions 3, manual steps 1 |
| `caution` | visible | visible | visible | visible | green | visible | visible | visible | visible | actions 3, manual steps 1 |
| `recap` | visible | visible | visible | visible | green | visible | visible | visible | visible | actions 3, manual steps 1 |

## Motion

Beat times use the engine's values: enter 940, show 560, hide 420, move 820, pulse 560, ready 520, terminate 560,
remove 560, stamp 400, shake 480, hop 420, dim 420, plus 120 between beats that run in order. No step comes near
8000 ms.

Step `missing` is the first step: every actor is shown at rest with no beats.

### `missing` -> `installed`

1. `enter` `crds`: the stack of CRD cards drops into `api` (940 ms).
2. `show` `drawer-issuers`: the second drawer appears in `api` as the CRDs arrive (560 ms), after beat 1 and a 120 ms gap.
3. `enter` `ctrl`: the controller drops into the slot, and `loop` and the line of sight to the drawers appear with it (940 ms). Beat 3 starts together with beat 2. Total about 2000 ms.

### `installed` -> `declare`

1. `enter` `card-issuer`: the Issuer card drops into its drawer (940 ms).
2. `enter` `card-cert`: the Certificate card drops into its drawer, with its lamp not yet green (940 ms). Beats 1 and 2 overlap and start together.
3. `pulse` `ctrl`: the controller's eye catches the new card and the controller works (560 ms), after beats 1 and 2 and a 120 ms gap.
4. `ready` `card-cert`: the lamp turns green and pops (520 ms), after beat 3 and a 120 ms gap. Total about 2200 ms.

### `declare` -> `result`

1. `enter` `secret`: the Secret `web-tls` drops into the world, and the `owner` line to `card-cert` is drawn with it (940 ms). Total 940 ms.

### `result` -> `heals`

1. `remove` `secret`: the Secret lifts off and fades out, with the sticker `deleted` (560 ms).
2. `pulse` `ctrl`: the controller's eye notices the gap (560 ms), after beat 1 and a 120 ms gap.
3. `enter` `secret`: the Secret drops back in, with the sticker `restored` (940 ms), after beat 2 and a 120 ms gap.
4. `show` `clock`: the clock appears beside the Secret (560 ms), after beat 3 and a 120 ms gap.
5. `pulse` `secret`: the Secret flashes in place as the clock ticks and its certificate is renewed, with the sticker `renewed` (560 ms), after beat 4 and a 120 ms gap. Total about 3700 ms.

### `heals` -> `knowledge`

1. `show` `checklist`: the four rows `issue`, `store`, `renew`, `repair` appear inside the `act` step of `ctrl` (560 ms). Total 560 ms.

### `knowledge` -> `caution`

1. `show` `keys`: the key ring appears beside `ctrl` (560 ms).
2. `show` `log`: the log slip appears beside `ctrl` (560 ms). Beats 1 and 2 overlap and start together. Total 560 ms.

### `caution` -> `recap`

The blueprint gives no motion for this move; this brief adds one beat so the move is not empty.

1. `pulse` `ctrl`: the controller pulses once (560 ms). Total 560 ms.

## Counts and labels

Counts on the stage (two):

- `actions`, "Things the operator did by itself", short "actions", limit 3.
- `manual`, "Manual steps you took", short "manual steps", limit 1.

Scene label keys (texts in `en.yaml`): `apiServer`, `certificates`, `issuers`, `certManager`, `observe`, `compare`,
`act`, `certificateWeb`, `issuer`, `ready`, `webTls`, `deleted`, `restored`, `renewed`, `issue`, `store`, `renew`,
`repair`, `clusterRole`, `logs`.

## Must not show

- The API server creating the Secret.
- The Secret returning without the controller pulsing.
- The controller running outside the cluster.

## Reduced motion and small screens

Each still state shows the drawer with the Certificate, the controller, and whether the Secret exists.

- `missing`: the drawer, empty; the empty slot; no Secret.
- `installed`: the drawers; the controller in the slot; no Secret.
- `declare`: the Certificate in its drawer with a green lamp; the controller; no Secret yet.
- `result`: the Certificate in its drawer; the controller; the Secret exists, tied to the Certificate.
- `heals`: the Certificate in its drawer; the controller; the Secret exists (restored, then renewed); the clock.
- `knowledge`: as `heals`, with the checklist inside the controller.
- `caution`: as `knowledge`, with the key ring and the log slip.
- `recap`: the same picture as `caution`.

Where numbered markers replace stickers, the caption list repeats each sticker: the API server, the drawers, the
controller, its three loop marks, the Certificate and its lamp, the Issuer, the Secret, the clock, the checklist rows,
the key ring and the logs.
