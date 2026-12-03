# Scene brief: 14.5 Certificates and cluster PKI

## Actors

The control plane of lesson 2.1 is redrawn. Every line between two components carries a padlock. Under the control plane
three trees grow, one per certificate authority, and a key pair stands beside them.

| id | What it is | Box kind | Icon | Sticker |
|---|---|---|---|---|
| `apiserver` | The API server, in the middle of the upper half | `control-plane` (NEW) | `api` (NEW) | `apiServer` ("API server") |
| `etcd` | The store, to the right of the API server | `storage` | none | `etcd` ("etcd") |
| `cm` | The controller manager | `controller` | none | `controllerManager` ("Controller manager") |
| `sched` | The scheduler | `controller` | none | `scheduler` ("Scheduler") |
| `kubelet` | The kubelet, on a node plate | `controller`, standing on a `node` plate | none | `kubelet` ("kubelet") |
| `admin` | An administrator's client | `app` (NEW) | none | `kubectl` ("kubectl") |
| `ext` | An extension API server, in the upper right | `controller` | none | `extensionServer` ("Extension API server") |
| `padlocks` | One small padlock on each line between two components, five or more in all, one per line | stickers | none | no text; a padlock mark on each line |
| `tree-1` | The family tree of the general CA: a root block and four leaf cards below it | `tree` (NEW) | none | root `kubernetesCa` ("kubernetes-ca") |
| `tree-1` leaves | Four cards: apiserver (`serving`), controller-manager (`client`), scheduler (`client`), admin (`client`) | `config` | none | the leaf's name, and `serving` or `client` as a tag |
| `tree-2` | The family tree of etcd's CA: a root and three leaf cards | `tree` (NEW) | none | root `etcdCa` ("etcd-ca") |
| `tree-2` leaves | Three cards: server (`serving`), peer (`peer`), apiserver-etcd-client (`client`) | `config` | none | the leaf's name, and its tag |
| `tree-3` | The small family tree of the front proxy's CA: a root and one leaf card | `tree` (NEW) | none | root `frontProxyCa` ("front-proxy-ca") |
| `tree-3` leaf | One card, the front proxy's certificate | `config` | none | tag `client` |
| `sa` | The key pair, drawn as two small cards side by side, a private and a public half | `config` | none | `saKeys` ("sa.key / sa.pub") |
| `dates` | A date tag on each card: `oneYear` on each leaf, `tenYears` on each root; later `expired` or `renewed` | stickers | none | `oneYear`, `tenYears`, `expired`, `renewed` |
| `loop` | A small loop arrow on the `kubelet` component | sticker | none | `selfRenewing` ("renews itself") |
| `calendar` | A strip of twelve month cells with a band that moves across it | `mini-table` (NEW) | none | none |

NEW kind `control-plane`: asked for earlier. The vocabulary reserves a look for control plane components but defines
no kind; no existing kind reads as "the component every request goes through".

NEW kind `app`: asked for earlier. The administrator's client is a program that sends requests; no existing kind is a
caller.

NEW kind `tree`: asked for earlier. A root block with leaf cards that hang under it and are joined to it; `config`
draws single settings, and no existing kind draws a root with branches.

NEW kind `mini-table`: asked for earlier. Here it is a strip of twelve narrow cells with a band that moves across; no
existing kind lists cells in a row.

NEW icon `api`: asked for earlier. The upstream community icon for the API server; no existing icon stands for it.

No new link style: the lines between components use the existing `mount` style (solid, round ends), and the branches
of a tree use the same one.

## Layout

Grid tiles, x to the right, y towards the viewer. The whole scene spans 12 by 8 tiles, so it fits a phone. Positions
are absolute.

- `cm`: at (0.4, 0.2), size 2.4 by 1.2. `sched`: at (3.2, 0.2), size 2.4 by 1.2. `ext`: at (6.4, 0.2), size 2.8 by 1.2.
- `calendar`: at (9.6, 0.2), size 2.2 by 1.2. Hidden until step `dates`.
- `kubelet`: at (0.4, 2.2), size 2.4 by 1.2, on a `node` plate at (0.2, 2.0), size 2.8 by 1.6.
- `apiserver`: at (4.4, 2.2), size 3.2 by 1.4.
- `etcd`: at (8.6, 2.2), size 1.6 by 1.2. `admin`: at (10.2, 2.2), size 1.6 by 1.2.
- `tree-1`: root at (1.2, 4.4), size 2.4 by 0.8. Four leaf cards in a row below it at y = 6.2, each 1.0 by 1.2, from x =
  0.2 in steps of 1.1; the whole tree spans (0.2, 4.4) to (4.6, 7.4). Hidden until step `cluster-ca`.
- `tree-2`: root at (5.4, 4.4), size 2.0 by 0.8. Three leaf cards in a row at y = 6.2, each 1.0 by 1.2, from x = 4.9 in
  steps of 1.1. Hidden until step `etcd-ca`.
- `tree-3`: root at (8.6, 4.4), size 1.8 by 0.8. One leaf card at (8.9, 6.0), size 1.2 by 1.0. Hidden until step
  `front-proxy`.
- `sa`: at (10.3, 6.0), size 1.6 by 1.4, to the right of `tree-3`. Hidden until step `front-proxy`.
- Links: solid lines `apiserver` to `etcd`, `kubelet`, `cm`, `sched`, `ext` and `admin`, and `kubelet` back to
  `apiserver` is the same line. The lines carry one padlock each at their middle. Branches join each tree's root to its
  leaves.
- The tag of a card sits on its top edge. Date tags sit on the front face of each card. Stickers: components above
  their blocks, tree roots above their roots, `sa` below its block.

## Steps

"hidden" means not drawn. Leaf states: "plain" has no date tag, "dated" shows its date tag, "amber" is a dated leaf in
the expired state, "green" is a dated leaf in the renewed state.

| step | components and lines | `padlocks` | `tree-1` | `tree-2` | `tree-3` | `sa` | `calendar` | counts |
|---|---|---|---|---|---|---|---|---|
| `why` | all six components with stickers, lines drawn | on every line | hidden | hidden | hidden | hidden | hidden | CAs 0, expire 0 |
| `cluster-ca` | as `why` | on every line | drawn, root and four plain leaves | hidden | hidden | hidden | hidden | CAs 1, expire 4 |
| `etcd-ca` | as `why` | on every line | drawn, plain | drawn, root and three plain leaves | hidden | hidden | hidden | CAs 2, expire 7 |
| `front-proxy` | as `why` | on every line | drawn, plain | drawn, plain | drawn, root and one plain leaf | drawn | hidden | CAs 3, expire 8 |
| `dates` | as `why` | on every line | leaves amber with `expired`; root dated `tenYears` | leaves amber; root `tenYears` | leaf amber; root `tenYears` | drawn | drawn, band at month 12 | CAs 3, expire 8 |
| `renew` | as `why` | on every line | leaves green with `renewed` and new dates; the `kubelet` component shows `loop` and `selfRenewing` | leaves green | leaf green | drawn | band back at month 1 | CAs 3, expire 0 |
| `recap` | as `why` | on every line | as `renew` | as `renew` | as `renew` | drawn | drawn | CAs 3, expire 0 |

The step `dates` first shows each leaf with `oneYear` and each root with `tenYears` (the moment before the calendar
moves), then the calendar advances and the leaves turn amber; its resting state is the amber one above.

## Motion

Beat times use the engine's values: enter 940, show 560, hide 420, move 820, pulse 560, ready 520, terminate 560,
remove 560, stamp 400, shake 480, hop 420, dim 420, plus 120 between beats that run in order. No step comes near 8000 ms.

### Opening of `why`

1. `enter` `apiserver`: the API server drops in (940 ms).
2. `enter` `etcd`, `cm`, `sched`, `kubelet`, `admin` and `ext`: the other components drop in (940 ms), after beat 1 and
   a 120 ms gap. They start together.
3. `show` `padlocks`: a padlock fades onto each line (560 ms), after beat 2 and a 120 ms gap. Total about 2.7 s.

### `why` -> `cluster-ca`

1. `enter` `tree-1`: the root drops in below the API server, with its sticker (940 ms).
2. `show` `tree-1` leaves: the four leaf cards fade in below it, with their tags (560 ms), after beat 1 and a 120 ms
   gap. They start together.
3. `pulse` `apiserver`: the lines around the API server pulse (560 ms) to show where the tree grew from. It starts with
   beat 2. Total about 1.7 s.

### `cluster-ca` -> `etcd-ca`

1. `enter` `tree-2`: the second root drops in below etcd, with its sticker (940 ms).
2. `show` `tree-2` leaves: the three leaf cards fade in (560 ms), after beat 1 and a 120 ms gap.
3. `pulse` `etcd`: the line around etcd pulses (560 ms). It starts with beat 2. Total about 1.7 s.

### `etcd-ca` -> `front-proxy`

1. `enter` `tree-3`: the third root drops in, with its sticker (940 ms).
2. `show` `tree-3` leaf: its one card fades in (560 ms), after beat 1 and a 120 ms gap.
3. `enter` `sa`: the key pair drops in beside the trees (940 ms), after beat 2 and a 120 ms gap. Total about 2.8 s.

### `front-proxy` -> `dates`

1. `show` `dates`: the `oneYear` tag fades onto every leaf and the `tenYears` tag onto every root (560 ms).
2. `show` `calendar`: the strip of twelve months fades in (560 ms). It starts with beat 1.
3. `move` `calendar`: the band travels across the strip to month 12 (820 ms), after beats 1 and 2 and a 120 ms gap.
4. `pulse` `tree-1` leaves, `tree-2` leaves and `tree-3` leaf: the leaves turn amber together and show `expired`
   (560 ms), after beat 3 and a 120 ms gap. They start together. Total about 2.7 s.

### `dates` -> `renew`

1. `pulse` `tree-1` leaves, `tree-2` leaves and `tree-3` leaf: the leaves turn green, the tag becomes `renewed` and
   the dates move a year on (560 ms). They start together.
2. `move` `calendar`: the band goes back to month 1 (820 ms), after beat 1 and a 120 ms gap.
3. `show` `loop`: the loop arrow and `selfRenewing` appear on the `kubelet` component (560 ms), after beat 2 and a 120 ms gap.
4. `pulse` `kubelet`: the loop arrow pulses to show it renews by itself (560 ms), after beat 3 and a
   120 ms gap. Total about 3.4 s.

### `renew` -> `recap`

1. `pulse` `tree-1`, `tree-2`, `tree-3` and `sa`: the roots pulse (560 ms) to show the whole picture. They start
   together. Total about 0.6 s.

## Counts and labels

Two counts on the stage:

- Certificate authorities (`cas`, short "CAs"), limit 3: 0, 1, 2, 3, 3, 3, 3. A tree's root counts from the step that
  draws it.
- Certificates that expire within a year (`expiring`, short "expire in a year"), limit 8: 0, 4, 7, 8, 8, 0, 0. It
  counts the leaf cards drawn, and falls to 0 once every one is renewed.

Scene labels, all from `en.yaml`: `apiServer`, `etcd`, `controllerManager`, `scheduler`, `kubelet`, `kubectl` and
`extensionServer` on their components; `kubernetesCa`, `etcdCa` and `frontProxyCa` on the roots; `serving`, `client`
and `peer` as tags on the leaves; `saKeys` on the key pair; `oneYear`, `tenYears`, `expired` and `renewed` as date
tags; `selfRenewing` on the loop arrow.

## Must not show

- One CA signing both the API server's and etcd's certificates: the roots stay in three separate trees, and no branch
  crosses from one tree to another.
- The kubelet in the renew-by-hand set: only its own loop arrow touches it, and in `renew` no hand or command mark
  sits on it. The kubelet has no leaf card in any tree.
- Private keys leaving the node: no key card, bead or arrow goes outside the trees and `sa`.
- Any uptime figure, SLA or time promise.

## Reduced motion and small screens

Each step still shows the three trees with their leaves and the state of the dates. Where numbered markers replace
stickers, the caption list repeats them.

- `why`: the six components, the lines and a padlock on each; no tree yet.
- `cluster-ca`: the first tree, `kubernetes-ca` with four leaves.
- `etcd-ca`: the first and second trees; `etcd-ca` with three leaves.
- `front-proxy`: all three trees and the `sa` key pair; `front-proxy-ca` with one leaf.
- `dates`: every leaf amber with `expired`, every root dated `tenYears`, the calendar at month 12.
- `renew`: every leaf green with `renewed`, the kubelet with its loop arrow, the calendar at month 1.
- `recap`: as `renew`.
