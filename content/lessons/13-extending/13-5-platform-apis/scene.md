# Scene brief: 13.5 Platform APIs

## Actors

| id | What it is | Box kind | Icon | Sticker |
|---|---|---|---|---|
| `dev` | A figure for the developer, on the left; always drawn | `person` (NEW) | none | `developer` ("developer") |
| `card` | The developer's `Database` request: a small card, three field lines once the chips have folded into it | `config` | none | `database` ("Database orders"); one line each for `engine`, `size`, `backups` |
| `chip-1`..`chip-12` | Twelve small chips for the decisions a database needs: instance class, subnet, firewall, disk, credentials, backups, monitoring and five more the scene builder picks from the same made-up company | `config` (small) | none | none; the caption list names the first seven above |
| `ticket-1`..`ticket-3` | Three ticket slips, thin flat plates that travel between the developer and the chips | `config` (flat) | none | `tickets` ("tickets") on the group |
| `api` | The API server, in the middle at the top, with a drawer on its front face that the card sits in | `control-plane` (already asked for) | `api` (already asked for) | `apiServer` ("API server") |
| `drawer` | The drawer on the front of `api` | `drawer` (NEW, asked for in 13.1) | none | none |
| `boundary` | The cluster's edge: a flat outline plate that encloses `api`, `card` and what hangs from it | `boundary` (already asked for) | none | `crit` carries `critical` ("critical") at step `cost` |
| `ctrl` | The controller, below the card | `controller` | none | `controller` ("controller") |
| `secret` | The credentials Secret, inside the boundary | `config` | `secret` | `secret` ("Secret") |
| `netpol` | The NetworkPolicy, inside the boundary | `network` | none | `networkPolicy` ("NetworkPolicy") |
| `clouddb` | The database instance, outside the boundary | `cloud` (NEW, asked for in 11.4) | none | `cloudDatabase` ("cloud database") |
| `backups` | The backups of the cloud database, outside the boundary | `storage` | none | `backups` ("backups") |
| `doc-api`, `doc-made` | Two document cards, left and right of the engine | `config` | none | `theApi` ("the API"), `madeOf` ("what it is made of") |
| `engine` | The generic engine that reads the two documents | `controller` | none | `compositionEngine` ("composition engine") |
| `cluster-card` | A card for a whole cluster, inside the boundary | `config` | none | `cluster` ("Cluster") |
| `cluster-icon` | A small cluster hanging from `cluster-card`, outside the boundary; drawn as two small stacked plates | `node` | `node` | none |
| `badge-rbac`, `badge-policy`, `badge-schema`, `badge-status`, `badge-audit`, `badge-gitops` | Six badges around the card | none (stickers) | none | `rbac`, `policy`, `schema`, `status`, `audit`, `gitops` |
| `weight-engine`, `weight-size`, `weight-backups` | A small weight hanging from each of the three fields | `weight` (NEW) | none | none |
| `crit` | A stamp on `boundary` | none (sticker) | none | `critical` ("critical") |
| `stage` | A group, not a block: everything except `dev`, `api`, `card`; dimmed as one at step `why-k8s` | none | none | none |

Links, all style `owner` unless noted: `card` to `secret`, `netpol`, `clouddb` and `backups` (the mobile, from step
`controller`); `card` to `cluster-icon` through `cluster-card` (from step `clusters`); style `selector` from `doc-api`
and `doc-made` to `engine` (step `compose`).

NEW kind `person`: a figure for a human role. Nothing existing represents a user of the cluster; `pod` and `node` are
machines and workloads.

NEW kind `drawer`: a slot on the front face of `api` that holds the card, asked for in 13.1.

NEW kind `cloud`: a block outside the cluster for infrastructure the cluster does not run, asked for in 11.4. `node` is
a machine inside the cluster.

NEW kind `weight`: a small hanging weight. Nothing existing marks a commitment that has to be carried; a sticker would
read as a name, not as load.

`boundary` and `control-plane` with icon `api` are the elements already asked for in earlier lessons. The blueprint
gives the cluster-icon kind as "node group", which is not a box kind in `docs/visual-vocabulary.md`: it is drawn as
`node` here. The blueprint's drawer sticker `databases` has no label key in the list, so the drawer carries no sticker
of its own and `apiServer` names the block. The `critical` sticker sits on the cluster's `boundary`, which stands for
the management cluster.

## Layout

Grid tiles, x to the right, y towards the viewer. The whole scene spans about 12 by 7.4 tiles, so it fits a phone.

- `dev`: at (0.2, 3.0), size 1.4 by 1.4.
- `card`: size 2.2 by 1.1. At step `tickets` it rests beside the developer at (1.8, 3.0); from step `api` it rests in
  the drawer at (3.3, 2.1).
- `chip-1`..`chip-12`: size 0.7 by 0.7, a grid of 4 columns by 3 rows, 0.9 apart, from (9.0, 2.8) to (11.7, 4.4). Step
  `tickets` only.
- `ticket-1`..`ticket-3`: size 0.9 by 0.5, travelling along y = 5.8 between x = 2.0 and x = 8.6. Step `tickets` only.
- `api`: at (2.9, 0.3), size 3.0 by 1.4. `drawer`: on its front face, at (3.3, 1.4), size 2.2 by 0.4.
- `boundary`: at (0.2, 0), size 8.2 by 7.4, a flat outline plate that encloses `api`, `card`, `ctrl`, `secret`,
  `netpol` and `cluster-card`. From step `controller`.
- `ctrl`: at (3.4, 3.9), size 1.8 by 1.0. Step `controller` only. `engine` takes the same spot at step `compose`.
- `doc-api`: at (1.4, 3.9), size 1.5 by 1.0. `doc-made`: at (5.7, 3.9), size 1.5 by 1.0. From step `compose`.
- `secret`: at (0.9, 5.8), size 1.4 by 1.0. `netpol`: at (2.9, 5.8), size 1.5 by 1.0.
- `clouddb`: at (9.0, 3.0), size 2.4 by 1.6. `backups`: at (9.4, 4.8), size 1.8 by 0.9. Both outside the boundary.
- `cluster-card`: at (6.4, 5.2), size 2.0 by 1.0. `cluster-icon`: at (9.4, 6.3), size 1.4 by 1.0, outside the boundary.
- `badge-*`: each 1.2 by 0.5. Left of the card at x = 1.7, y = 2.1, 2.7, 3.3 (RBAC, policy, schema); right at x = 5.7,
  y = 2.1, 2.7, 3.3 (status, audit, GitOps).
- `weight-*`: each 0.4 by 0.5, hanging from the front edge of the card under its three field lines, at y = 3.3.
- `crit`: on the front edge of `boundary`, at (0.4, 7.0).
- Links: the four owner lines from `card` to `secret`, `netpol`, `clouddb` and `backups`; the owner line from
  `cluster-card` to `cluster-icon`; two selector lines from `doc-api` and `doc-made` to `engine`.

## Steps

"hidden" means not drawn. `dev` is drawn at every step.

| step | `card` | `chip-*`, `ticket-*` | `api`, `drawer` | `boundary` | `ctrl` | `secret`, `netpol`, `clouddb`, `backups`, owner lines | `doc-*`, `engine` | `cluster-card`, `cluster-icon` | `badge-*` | `weight-*`, `crit` | counts |
|---|---|---|---|---|---|---|---|---|---|---|---|
| `tickets` | beside `dev`, small, no field lines | twelve chips; three slips between | hidden | hidden | hidden | hidden | hidden | hidden | hidden | hidden | to specify 12, tickets 3 |
| `api` | in the drawer, with its three field lines | hidden | drawn | hidden | hidden | hidden | hidden | hidden | hidden | hidden | to specify 3, tickets 0 |
| `controller` | in the drawer | hidden | drawn | drawn, no sticker | drawn | all four drawn, with four owner lines | hidden | hidden | hidden | hidden | to specify 3, tickets 0 |
| `compose` | in the drawer | hidden | drawn | drawn | hidden | as `controller` | both documents and the engine, two selector lines | hidden | hidden | hidden | to specify 3, tickets 0 |
| `clusters` | in the drawer | hidden | drawn | drawn | hidden | as `controller` | as `compose` | both drawn, one owner line | hidden | hidden | to specify 3, tickets 0 |
| `why-k8s` | in the drawer, full opacity | hidden | drawn, full opacity | drawn, dimmed | hidden | dimmed | dimmed | dimmed | six drawn | hidden | to specify 3, tickets 0 |
| `cost` | in the drawer | hidden | drawn | drawn, `crit` stamped | hidden | as `controller` | as `compose` | as `clusters` | hidden | three weights; `crit` drawn | to specify 3, tickets 0 |
| `recap` | in the drawer | hidden | drawn | drawn | hidden | as `controller` | as `compose` | as `clusters` | hidden | hidden | to specify 3, tickets 0 |

## Motion

Beat times use the engine's values: enter 940, show 560, hide 420, move 820, pulse 560, ready 520, terminate 560,
remove 560, stamp 400, shake 480, hop 420, dim 420, plus 120 between beats that run in order. No step comes near
8000 ms. At step `tickets` the three slips travel slowly as a held state: they are drawn mid-journey, not animated by a
beat.

### `tickets` -> `api`

1. `remove` `ticket-1`, `ticket-2` and `ticket-3`: the slips lift and fade (560 ms).
2. `enter` `api`: the API server drops in at the top with its drawer (940 ms). Beats 1 and 2 overlap and start together.
3. `move` `chip-1`..`chip-12`: the chips travel to the card (820 ms), after beats 1 and 2 and a 120 ms gap.
4. `hide` `chip-1`..`chip-12`: the chips fade as they arrive (420 ms). It starts 400 ms into beat 3.
5. `show` the three field lines of `card`: the card now lists engine, size and backups (560 ms), after beats 3 and 4
   and a 120 ms gap.
6. `move` `card`: the card travels from beside the developer into the drawer (820 ms), after beat 5 and a 120 ms gap.
7. `pulse` `api`: the API server pulses once as it takes the card (560 ms), after beat 6 and a 120 ms gap. The counts
   change from 12 to 3 and from 3 to 0 and are tinted in place. Total about 4180 ms.

### `api` -> `controller`

1. `show` `boundary`: the cluster's edge is drawn (560 ms).
2. `enter` `ctrl`: the controller drops in below the card (940 ms), after beat 1 and a 120 ms gap.
3. `enter` `secret` and `netpol`: the two in-cluster pieces drop in below the controller (940 ms), after beat 2 and a
   120 ms gap. They start together.
4. `enter` `clouddb` and `backups`: the two outside pieces drop in beyond the boundary (940 ms), after beat 3 and a
   120 ms gap. They start together.
5. `show` the four owner lines from `card` (560 ms), after beat 4 and a 120 ms gap. They start together.
6. `pulse` `ctrl`: the controller pulses once, and the owner lines with it (560 ms), after beat 5 and a 120 ms gap.
   Total about 5100 ms.

### `controller` -> `compose`

1. `hide` `ctrl`: the controller block fades (420 ms).
2. `show` `doc-api` and `doc-made`: the two documents appear left and right of the empty spot (560 ms), after beat 1
   and a 120 ms gap. They start together.
3. `enter` `engine`: the engine drops in between them (940 ms), after beat 2 and a 120 ms gap.
4. `show` the two selector lines from the documents to `engine` (560 ms), after beat 3 and a 120 ms gap.
5. `pulse` `engine`: the engine pulses once (560 ms), after beat 4 and a 120 ms gap. Total about 3520 ms.

### `compose` -> `clusters`

1. `show` `cluster-card`: the Cluster card appears inside the boundary (560 ms).
2. `enter` `cluster-icon`: the small cluster drops in outside the boundary (940 ms), after beat 1 and a 120 ms gap.
3. `show` the owner line from `cluster-card` to `cluster-icon` (560 ms), after beat 2 and a 120 ms gap.
4. `pulse` `cluster-icon`: the icon pulses once (560 ms), after beat 3 and a 120 ms gap. Total about 2980 ms.

### `clusters` -> `why-k8s`

1. `dim` `stage`: everything except the developer, the API server and the card fades to 0.4 (420 ms).
2. `show` `badge-rbac` (560 ms), after beat 1 and a 120 ms gap.
3. `show` `badge-policy`, starting 200 ms after beat 2 starts.
4. `show` `badge-schema`, starting 200 ms after beat 3 starts.
5. `show` `badge-status`, starting 200 ms after beat 4 starts.
6. `show` `badge-audit`, starting 200 ms after beat 5 starts.
7. `show` `badge-gitops`, starting 200 ms after beat 6 starts. Beats 2 to 7 overlap in a staggered run.
8. `pulse` `card`: the card pulses once inside its ring of badges (560 ms), after beat 7 and a 120 ms gap. Total about
   2780 ms.

### `why-k8s` -> `cost`

1. `hide` the six `badge-*`: the badges fade (420 ms).
2. `undim` `stage`: the rest of the scene returns to full (420 ms). Beats 1 and 2 overlap and start together.
3. `show` `weight-engine`, `weight-size` and `weight-backups`: a small weight hangs from each field (560 ms), after
   beats 1 and 2 and a 120 ms gap. They start together.
4. `stamp` `crit`: the `critical` sticker lands on the boundary (400 ms), after beat 3 and a 120 ms gap.
5. `pulse` `boundary`: the boundary pulses once (560 ms), after beat 4 and a 120 ms gap. Total about 2260 ms.

### `cost` -> `recap`

1. `hide` the three `weight-*` and `crit`: the weights and the sticker fade (420 ms). They start together.
2. `pulse` `card`: the card pulses once over what hangs below it (560 ms), after beat 1 and a 120 ms gap. Total about
   1100 ms.

## Counts and labels

Counts on the stage (two, three at most):

- `know`, "Things the developer must specify" (short "to specify"), limit 12.
- `tickets`, "Tickets filed with other teams" (short "tickets"), limit 3.

Scene label keys (texts in `en.yaml`, kept short): `developer`, `tickets`, `database`, `engine`, `size`, `backups`,
`apiServer`, `controller`, `secret`, `networkPolicy`, `cloudDatabase`, `theApi`, `madeOf`, `compositionEngine`,
`cluster`, `rbac`, `policy`, `schema`, `status`, `audit`, `gitops`, `critical`, `toSpecify`.

## Must not show

- The developer touching the cloud resources. The only line from the developer's side ends at the card; everything
  below hangs from the card, not from `dev`.
- A real vendor's logo or product screen: the cloud database, the engine and the documents are plain blocks.
- The cloud database drawn inside the cluster boundary. `clouddb` and `backups` stand beyond its edge at every step.

## Reduced motion and small screens

Each step's still state shows the developer's card, the number of things to specify and what hangs below the card.

- `tickets`: the developer and the card on the left; twelve chips on the right and three ticket slips between; to
  specify 12, tickets 3.
- `api`: the developer, the card with its three fields in the API server's drawer, no chips, no slips; to specify 3,
  tickets 0.
- `controller`: as `api`, plus the boundary and the controller; a Secret and a NetworkPolicy inside the boundary, a
  cloud database and backups outside, all hanging from the card by owner lines.
- `compose`: as `controller`, with the controller replaced by the two documents and the composition engine.
- `clusters`: as `compose`, plus the Cluster card and its small cluster icon outside the boundary.
- `why-k8s`: the developer, the API server and the card, with six badges around the card; the rest faded.
- `cost`: the full scene again, with a weight on each of the three fields and the `critical` sticker on the boundary.
- `recap`: the full scene without the weights and the sticker: the card and everything that hangs below it.

Where numbered markers replace stickers, the caption list repeats each sticker, including "Database orders", the names
of the chips, "composition engine" and the six badges.
