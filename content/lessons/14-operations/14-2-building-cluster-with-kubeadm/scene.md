# Scene brief: 14.2 Building a cluster with kubeadm

## Actors

| id | What it is | Box kind | Icon | Sticker |
|---|---|---|---|---|
| `m1` | The first machine, a wide low plate on the left, with five small green lamps on its front edge and a Ready light at its right corner | `node` | `node` | `machine1` ("machine 1"); the Ready light carries `notReady` or `ready` |
| `m2` | The second machine, same drawing | `node` | `node` | `machine2` ("machine 2"); `notReady` or `ready` on its light |
| `m3` | The third machine, same drawing | `node` | `node` | `machine3` ("machine 3"); `notReady` or `ready` on its light |
| `lamps` | The five lamps on the front edge of each machine, all green from the start | `lamp` (NEW) | none | none |
| `clipboard` | A clipboard that sweeps the five lamps of `m1` | `config` | none | `preflight` ("preflight") |
| `pki` | A folder on `m1` | `config` | none | `pki` ("pki") |
| `kcfgs` | A stack of kubeconfig files on `m1` | `config` | none | `kubeconfigs` ("kubeconfigs") |
| `manifests` | Four small file chips in a row on `m1` | `config` | none | `manifests` ("manifests") |
| `kubelet-1` | The kubelet on `m1`, small, with a dashed line to the manifests | `controller` | none | `kubelet` ("kubelet") |
| `etcd` | etcd, a block on `m1` | `storage` | none | `etcd` ("etcd") |
| `apiserver` | The API server, a block on `m1` | `control-plane` (NEW) | none | `apiServer` ("API server") |
| `cm` | The controller manager, a block on `m1` | `controller` | none | `controllerManager` ("controller manager") |
| `sched` | The scheduler, a block on `m1` | `controller` | none | `scheduler` ("scheduler") |
| `admin` | The admin.conf card | `config` | none | `adminConf` ("admin.conf") |
| `kubectl` | The kubectl block, in front of `m1` | `app` (NEW) | none | `kubectl` ("kubectl") |
| `nodes` | The node list kubectl shows: one row per machine, each row `notReady` or `ready` | `mini-table` (NEW) | none | `notReady`, `ready` per row |
| `coredns` | Two Pods on `m1` | `pod` x2 | `pod` | `coreDns` ("CoreDNS"); `pending` while hanging |
| `cniblock` | The network plugin block on `m1` | `network` | none | `networkPlugin` ("network plugin") |
| `joincard` | The join card | `config` | none | `joinCard` ("join: address, token, CA hash"); small tags `caHash` and `token24h` |
| `fence` | A fence round `m1` | `boundary` (NEW) | none | `controlPlaneTaint` ("control plane taint") |
| `kcm` | The kubeadm-config card | `config` | `cm` | `kubeadmConfig` ("kubeadm-config") |

Link: `selector` (dashed) from `kubelet-1` to `manifests`, for "the kubelet watches this directory".

NEW kind `lamp`, `control-plane`, `app`, `boundary` and `mini-table`: all asked for in earlier lessons, reused here as they were described there.

No other new kind or icon is needed. Choices for the scene builder to confirm: the Ready light on each machine is a `lamp`, a larger one than the five lamps of `lamps`; `etcd` uses `storage` because it holds the cluster's data; `coredns` uses the `pod` kind, with the status ring and light of a Pod.

## Layout

Grid tiles, x to the right, y towards the viewer. The scene spans 12 by 8 tiles.

- `m1`: at (0, 1), size 5.2 by 5.
  - `lamps`: along the front edge, five lamps from (0.4, 5.6), 0.4 apart.
  - `pki`: at (0.4, 1.4), size 1.2 by 0.8.
  - `kcfgs`: at (1.8, 1.4), size 1.2 by 0.8.
  - `kubelet-1`: at (3.6, 1.4), size 1.2 by 0.8.
  - `manifests`: four chips at (0.4, 2.5), each 1 by 0.5, 1.2 apart.
  - `etcd`, `apiserver`, `cm`, `sched`: at (0.4, 3.3), (1.6, 3.3), (2.8, 3.3), (4.0, 3.3), each 1.1 by 1.1.
  - `admin`: at (0.4, 4.8), size 1.2 by 0.8. Hidden until step `admin`.
  - `coredns`: two Pods at (1.8, 4.8) and (2.8, 4.8), each 0.8 by 0.8.
  - `cniblock`: at (3.8, 4.8), size 1.2 by 0.8.
- `clipboard`: at (2.2, 0), size 1.2 by 0.8, resting at the back edge of `m1`.
- `fence`: round `m1`, at (-0.2, 0.8), size 5.6 by 5.4.
- `kubectl`: at (1.0, 6.5), size 1.4 by 0.9, in front of `m1`.
- `m2`: at (6.2, 1), size 2.6 by 2.6, with its five lamps on the front edge.
- `m3`: at (9.4, 1), size 2.6 by 2.6, with its five lamps on the front edge.
- `kcm`: at (6.4, 4.2), size 2.4 by 0.9.
- `nodes`: at (6.4, 5.6), size 5.4 by 1.8, three rows.
- `joincard`: starts at (4.2, 6.5), size 1.4 by 0.8, and travels to the front of `m2`, then of `m3`.
- Stickers: machine names above each plate; component names above their blocks; `controlPlaneTaint` on the fence's front edge.

## Steps

"visible" means drawn at rest.

| step | `m1`, `m2`, `m3`, `lamps`, `clipboard` | `pki`, `kcfgs`, `manifests`, `kubelet-1` | `etcd`, `apiserver`, `cm`, `sched` | `admin`, `kubectl`, `nodes` | `coredns`, `cniblock` | `joincard` | `fence`, `kcm` | counts |
|---|---|---|---|---|---|---|---|---|
| `preflight` | all three visible, five green lamps each; the clipboard sweeps the lamps of `m1` and all pass; Ready lights hollow | hidden | hidden | hidden | hidden | hidden | hidden | Ready 0, init stages 1 |
| `pki-manifests` | as before; clipboard at rest | all visible; dashed line from `kubelet-1` to `manifests` | visible, four blocks on `m1` | hidden | hidden | hidden | hidden | Ready 0, init stages 3 |
| `admin` | as before | visible | visible | `admin` rests on `kubectl`; `kubectl` visible; `nodes` shows one row, `m1`, `notReady` | hidden | hidden | hidden | Ready 0, init stages 4 |
| `cni` | `m1` Ready light green, `ready` | visible | visible | `nodes` row for `m1` is `ready` | `coredns` visible, green; `cniblock` visible on `m1` | hidden | hidden | Ready 1, init stages 5 |
| `join` | `m2` and `m3` Ready lights green | visible | visible | `nodes` shows three rows, all `ready` | visible | visible at `m3`, tags `caHash` and `token24h` | hidden | Ready 3, init stages 5 |
| `look` | as `join` | visible | visible | visible | visible | visible | `fence` round `m1` with `controlPlaneTaint`; `kcm` visible | Ready 3, init stages 5 |
| `recap` | as `look` | visible | visible | visible | visible | visible | visible | Ready 3, init stages 5 |

## Motion

Beat times use the engine's values: enter 940, show 560, hide 420, move 820, pulse 560, ready 520, terminate 560,
remove 560, stamp 400, shake 480, hop 420, dim 420, plus 120 between beats that run in order. No step comes near
8000 ms.

Step `preflight` is the first step: every actor of that step is shown at rest, and the clipboard's sweep is part of the drawing, with no beats.

### `preflight` -> `pki-manifests`

1. `enter` `pki`: the pki folder drops onto `m1` (940 ms).
2. `enter` `kcfgs`: the kubeconfig files drop beside it (940 ms), after beat 1 and a 120 ms gap.
3. `enter` `manifests`: the four manifest chips drop onto `m1` together, and the dashed line from `kubelet-1` is drawn (940 ms), after beat 2 and a 120 ms gap.
4. `pulse` `kubelet-1`: the kubelet reads the manifests (560 ms), after beat 3 and a 120 ms gap.
5. `enter` `etcd`, `apiserver`, `cm`, `sched`: the four components rise, together (940 ms), after beat 4 and a 120 ms gap. The four start together. Total about 4800 ms.

### `pki-manifests` -> `admin`

1. `enter` `kubectl`: the kubectl block drops in front of `m1` (940 ms).
2. `enter` `admin`: the admin.conf card drops onto `m1` (940 ms). Beats 1 and 2 overlap and start together.
3. `move` `admin`: the card travels to `kubectl` (820 ms), after beats 1 and 2 and a 120 ms gap.
4. `show` `nodes`: the node list appears with one row, `m1`, `notReady` (560 ms), after beat 3 and a 120 ms gap. Total about 2600 ms.

### `admin` -> `cni`

1. `enter` `coredns`: the two CoreDNS Pods drop onto `m1`, shown `pending` (940 ms).
2. `enter` `cniblock`: the network plugin block lands on `m1` (940 ms), after beat 1 and a 120 ms gap.
3. `ready` `m1`: the node's Ready light turns green and pops, and its row in `nodes` changes to `ready` (520 ms), after beat 2 and a 120 ms gap.
4. `ready` `coredns`: the two Pods' lights turn green and pop (520 ms), after beat 3 and a 120 ms gap. Total about 3300 ms.

### `cni` -> `join`

1. `show` `joincard`: the join card appears in front of `m1` (560 ms).
2. `move` `joincard`: the card travels to `m2` (820 ms), after beat 1 and a 120 ms gap.
3. `pulse` `m2` and `pulse` `apiserver`: the handshake between the new node and the API server (560 ms), after beat 2 and a 120 ms gap. The two pulses start together.
4. `ready` `m2`: the Ready light of `m2` turns green, and `nodes` gains its row, `ready` (520 ms), after beat 3 and a 120 ms gap.
5. `move` `joincard`: the card travels on to `m3` (820 ms), after beat 4 and a 120 ms gap.
6. `pulse` `m3` and `pulse` `apiserver`: the second handshake (560 ms), after beat 5 and a 120 ms gap. The two pulses start together.
7. `ready` `m3`: the Ready light of `m3` turns green, and `nodes` gains its third row, `ready` (520 ms), after beat 6 and a 120 ms gap. Total about 5100 ms.

### `join` -> `look`

1. `show` `fence`: the fence appears round `m1` (560 ms).
2. `show` `kcm`: the kubeadm-config card appears (560 ms). Beats 1 and 2 overlap and start together. Total 560 ms.

### `look` -> `recap`

The blueprint gives no motion for this move; this brief adds one beat so the move is not empty.

1. `pulse` `m1`: the control plane machine pulses once (560 ms). Total 560 ms.

## Counts and labels

Counts on the stage (two):

- `ready`, "Nodes Ready", short "Ready", limit 3.
- `phases`, "Init stages shown", short "init stages", limit 5.

Scene label keys (texts in `en.yaml`): `machine1`, `machine2`, `machine3`, `preflight`, `pki`, `kubeconfigs`,
`manifests`, `kubelet`, `etcd`, `apiServer`, `controllerManager`, `scheduler`, `adminConf`, `kubectl`, `notReady`,
`ready`, `coreDns`, `pending`, `networkPlugin`, `joinCard`, `token24h`, `caHash`, `controlPlaneTaint`,
`kubeadmConfig`.

## Must not show

- kubeadm running containers itself: the four components rise from the kubelet reading the manifests.
- A node Ready before the network plugin lands.
- The token still valid for ever: the join card carries its 24-hour tag.

## Reduced motion and small screens

Each still state shows the three machines with their state and which control plane parts exist.

- `preflight`: three machines, five green lamps each, all passed; no control plane parts.
- `pki-manifests`: as `preflight`, with the pki folder, the kubeconfigs, the manifests and the four components on `m1`.
- `admin`: as before, with the admin.conf card at kubectl; the node list has one row, `m1`, NotReady.
- `cni`: the two CoreDNS Pods and the network plugin block on `m1`; `m1` Ready; Ready 1.
- `join`: all three machines Ready; the join card with its 24-hour tag; Ready 3.
- `look`: as `join`, with the fence round `m1` and the kubeadm-config card.
- `recap`: the same picture as `look`.

Where numbered markers replace stickers, the caption list repeats each sticker: the machines, the clipboard, the
pki folder, the kubeconfigs, the manifests, the kubelet, the four components, admin.conf, kubectl, the node list rows,
CoreDNS, the network plugin, the join card with its tags, the fence and kubeadm-config.
