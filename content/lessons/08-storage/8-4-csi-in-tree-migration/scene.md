# Scene brief: 8.4 CSI and the in-tree migration

## Actors

| id | What it is | Box kind | Icon | Sticker |
|---|---|---|---|---|
| `frame` | The outline of Kubernetes itself, drawn as a large frame that the other blocks stand in or outside of. At rest it is open at the front so the blocks inside can be seen | `boundary` (NEW) | none | `kubernetes` ("Kubernetes") |
| `kubelet` | The kubelet block, inside the frame | `controller` | none | `kubelet` ("kubelet") |
| `kcm` | The controller manager block, inside the frame | `controller` | none | `kcm` ("controller manager") |
| `drv-1`, `drv-2`, `drv-3` | Three small storage-driver blocks. At first inside the frame, bolted to `kubelet` (`drv-1`, `drv-2`) and `kcm` (`drv-3`); from step `migration` outside it, as Pods (each gets a Pod's ready light and ring on landing). No vendor name or logo | `storage` | none | `driver` ("driver") |
| `plug` | A plug shape on the frame's edge, facing outward. It stays on stage from step `csi` to the end | `socket` (NEW) | none | `csi` ("CSI") |
| `redirect-1`, `redirect-2`, `redirect-3` | Three thin arrows inside the frame, from the places where `drv-1..3` stood to `plug`. Only from step `migration` | link style `selector` | none | one sticker for the group on `redirect-2`: `redirect` ("redirect") |
| `ctrl-pod` | A Pod outside the frame. Closed at step `two-parts` (one block, sticker only), open at `sidecars` (shows its containers) | `pod` | `pod` | `controllerPlugin` ("controller") |
| `c-driver`, `provisioner`, `attacher`, `resizer` | The four containers inside `ctrl-pod`, from step `sidecars` | `container` | none | `driver`, `provisioner`, `attacher`, `resizer` |
| `node-1`, `node-2` | Two node plates outside the frame | `node` | `node` | none |
| `np-1`, `np-2` | The node-plugin block on each node plate, from step `two-parts` | `container` | none | `nodePlugin` ("node plugin") on `np-1` only; at `sidecars` each is labelled `driver` |
| `reg-1`, `reg-2` | A small registrar container beside each node plugin, from step `sidecars` | `container` | none | `registrar` ("registrar") on `reg-1` only |
| `sock-1`, `sock-2` | A socket mark on each node plate, between the frame's `kubelet` and the node plugin, with a thin link from `kubelet` to each | `socket` (NEW) | none | `socket` ("socket") on `sock-1` only |
| `storage` | The storage system, at the far edge of the scene. Nothing in it names a product | `storage` | none | `storageSystem` ("storage system") |
| `claim` | A claim, bottom left | `config` | `pvc` | `claim` ("claim") |
| `pv` | The volume made for the claim | `storage` | `pv` | `pv` ("volume") |
| `pod` | A Pod on `node-1` that uses the claim | `pod` | `pod` | `pod` ("Pod") |
| `mount-link` | Link from `pv` to `pod` | link style `mount` | none | none |
| `tray` | A flat plate inside the frame holding three built-in volume tiles: `emptyDir`, `configMap`, `secret`. Only at step `what-stays` and `recap` | `config` | tiles: `vol` (NEW), `cm`, `secret` | `builtIn` ("built-in types") |
| `ghost-flex` | A ghost block outside the frame, crossed out | `ghost` | none | `flexVolume` ("FlexVolume") |

New elements, each marked NEW above:

- NEW `boundary`: already asked for in earlier lessons. Nothing in the vocabulary draws the edge of Kubernetes.
- NEW `socket`: already asked for in earlier lessons. A plug or socket shape on an edge; no box kind is a connector. It is used twice here: the large `plug` on the frame and the small marks `sock-1`, `sock-2`.
- NEW icon `vol`: already asked for in earlier lessons. The `emptyDir` tile in `tray` needs it; `cm` and `secret` exist, and `pv` would wrongly say the tile is a PersistentVolume.
- No new link style: the redirect arrows reuse `selector` (a dashed line from one object to what it points at). The socket links and `mount-link` reuse `selector` and `mount`.

## Layout

Grid tiles, x to the right, y towards the viewer. The scene spans about 12 by 8.4 tiles, which fits a phone. Positions are a starting point.

- `frame`: from (0, 0), size 6 by 4.2. Inside it:
  - `kubelet` at (0.5, 0.5), size 2.2 by 1.2. `kcm` at (3.3, 0.5), size 2.2 by 1.2.
  - `drv-1` at (0.6, 2.2), `drv-2` at (1.9, 2.2), `drv-3` at (3.9, 2.2), each 1.0 by 0.8, so `drv-1` and `drv-2` touch `kubelet` and `drv-3` touches `kcm` at their back edges.
  - `redirect-1..3` run from (1.1, 2.6), (2.4, 2.6) and (4.4, 2.6) to `plug`, along y 2.6.
  - `tray` at (0.6, 3.1), size 4.8 by 0.9, below the redirect arrows. Its three tiles are 1.2 by 0.7 each.
- `plug`: at (6.0, 1.8), size 0.6 by 1.0, on the frame's right edge.
- `ctrl-pod`: at (7.2, 0.2). Closed: size 1.8 by 1.2. Open: size 4.6 by 1.9, with `c-driver` at (7.4, 0.7), `provisioner` at (8.6, 0.7), `attacher` at (9.8, 0.7), `resizer` at (11.0, 0.7), each 1.0 by 0.8 (the last ends at 12.0).
- `drv-1..3` after the move: at (7.2, 2.5), (8.8, 2.5) and (10.4, 2.5), each 1.2 by 1.0, in a row behind `plug`.
- `node-1` at (6.2, 4.3), size 2.8 by 2.4. `node-2` at (9.2, 4.3), size 2.8 by 2.4. On `node-1`: `pod` at (6.5, 4.7), size 1.0 by 1.0; `np-1` at (7.6, 5.0), size 1.1 by 0.9; `reg-1` at (7.6, 6.0), size 0.8 by 0.6; `sock-1` at (6.4, 5.9), size 0.5 by 0.5. On `node-2`: `np-2` at (10.6, 5.0), `reg-2` at (10.6, 6.0), `sock-2` at (9.4, 5.9), same sizes. A thin link runs from `kubelet` down to each socket mark, along the gap between the frame and the nodes.
- `claim` at (0.4, 4.8), size 1.4 by 1.0. `pv` at (2.2, 4.8), size 1.4 by 1.0. `storage` at (0.4, 6.8), size 3.6 by 1.4. `mount-link` runs from `pv` to `pod` along y 5.3.
- `ghost-flex` at (4.2, 4.6), size 1.6 by 1.0, with a cross over it.

## Steps

"Hidden" means not drawn. "Always" means drawn at every step, in its resting state.

| step | `frame`, `kubelet`, `kcm` | `drv-1..3` | `plug`, `redirect-*` | `ctrl-pod` and containers | `node-*`, `np-*`, `reg-*`, `sock-*` | `storage`, `claim`, `pv`, `pod`, `mount-link` | `tray`, `ghost-flex` | count |
|---|---|---|---|---|---|---|---|---|
| `in-tree` | always | inside the frame, bolted to `kubelet` and `kcm` | hidden | hidden | hidden | hidden | hidden | built in 3 |
| `csi` | always | inside, as before | `plug` on the frame's edge; no arrows | hidden | hidden | hidden | hidden | 3 |
| `two-parts` | always | inside | `plug` | `ctrl-pod` closed, sticker `controllerPlugin` | both nodes; `np-1`, `np-2` with `nodePlugin`; `sock-1`, `sock-2` with links from `kubelet` | hidden | hidden | 3 |
| `sidecars` | always | inside | `plug` | `ctrl-pod` open; `c-driver`, `provisioner`, `attacher`, `resizer` | as before; `np-*` labelled `driver`; `reg-1`, `reg-2` beside them | hidden | hidden | 3 |
| `one-volume` | always | inside | `plug` | open | as before | all drawn; `claim` and `pv` linked by the request path; `mount-link` from `pv` to `pod` | hidden | 3 |
| `migration` | always | outside the frame in a row behind `plug`, each with a ready light | `plug`; `redirect-1..3` inside the frame, sticker `redirect` | open | as before | as before | hidden | built in 0 |
| `what-stays` | always | outside | `plug`, `redirect-*` | open | as before | as before | `tray` lit inside the frame; `ghost-flex` outside, crossed out | 0 |
| `recap` | always | outside | `plug`, `redirect-*` | open | as before | as before | as at `what-stays` | 0 |

## Motion

Beat times use the engine's values: enter 940, show 560, hide 420, move 820, pulse 560, ready 520, terminate 560, remove 560, stamp 400, shake 480, hop 420, dim 420, plus 120 between beats that run in order. No step comes near 8000 ms. Beats that overlap are named; the rest run in order.

### `in-tree` -> `csi`

1. `show` `plug`: the plug shape fades in on the frame's edge with its `CSI` sticker (560 ms). Nothing else moves; the drivers stay inside.

### `csi` -> `two-parts`

1. `enter` `ctrl-pod`: the closed controller Pod drops in outside the frame (940 ms).
2. `enter` `node-1`, `node-2`: the two node plates drop in (940 ms, together). They start 300 ms after beat 1 starts, so beats 1 and 2 overlap.
3. `enter` `np-1`, `np-2`: a node-plugin block drops onto each plate (940 ms, together), after beat 2 ends and a 120 ms gap.
4. `show` `sock-1`, `sock-2`: the socket marks and their links from `kubelet` appear (560 ms, together), after beat 3 and a 120 ms gap. Total about 3000 ms.

### `two-parts` -> `sidecars`

1. `pulse` `ctrl-pod`: the Pod pulses once as it opens to its larger footprint (560 ms).
2. `show` `c-driver`: the driver container appears inside (560 ms), after beat 1 and a 120 ms gap. `show` `reg-1`, `reg-2` starts with it, so those beats overlap, and `np-*` changes its sticker to `driver` at the same time.
3. `show` `provisioner` (560 ms), after beat 2 and a 120 ms gap.
4. `show` `attacher` (560 ms), after beat 3 and a 120 ms gap.
5. `show` `resizer` (560 ms), after beat 4 and a 120 ms gap. Total about 3300 ms.

### `sidecars` -> `one-volume`

The blueprint gives the hops and the mount link. It does not say when `storage`, `claim`, `pv` and `pod` appear, so beats 1 and 2 bring them in.

1. `enter` `storage`, `claim`, `pv`: the three drop in together (940 ms).
2. `enter` `pod`: the Pod drops onto `node-1` (940 ms). It starts 300 ms after beat 1 starts, so beats 1 and 2 overlap.
3. `hop` `claim`: the request leaves the claim (420 ms), after beat 2 ends and a 120 ms gap.
4. `hop` `provisioner`: the request reaches the provisioner (420 ms), after beat 3 and a 120 ms gap.
5. `hop` `storage`: it reaches the storage system (420 ms), after beat 4 and a 120 ms gap.
6. `hop` `pv`: it ends at the volume (420 ms), after beat 5 and a 120 ms gap.
7. `hop` `attacher`: a second request starts at the attacher (420 ms), after beat 6 and a 120 ms gap.
8. `hop` `c-driver`: the attacher calls the controller driver (420 ms), after beat 7 and a 120 ms gap.
9. `hop` `kubelet`: a third request starts at the kubelet (420 ms), after beat 8 and a 120 ms gap.
10. `hop` `np-1`: the kubelet calls the node plugin on `node-1` (420 ms), after beat 9 and a 120 ms gap.
11. `show` `mount-link`: the mount link from the volume to the Pod appears (560 ms), after beat 10 and a 120 ms gap. Total about 6700 ms.

### `one-volume` -> `migration`

1. `move` `drv-1`, `drv-2`, `drv-3`: the three blocks are lifted out of the frame, carried over its edge and set down in a row behind `plug` (820 ms, together, with an arc so they clear the frame's rim). This is one move.
2. `ready` `drv-1`, `drv-2`, `drv-3`: each block gets its Pod light and ring on landing (520 ms, together), after beat 1 and a 120 ms gap.
3. `show` `redirect-1`, `redirect-2`, `redirect-3`: the three thin arrows appear where the blocks stood (560 ms, together). It starts with beat 2, so beats 2 and 3 overlap. The count changes from 3 to 0 in the same beat. Total about 1500 ms.

### `migration` -> `what-stays`

1. `show` `tray`: the tray with its three tiles appears inside the frame, lit (560 ms).
2. `show` `ghost-flex`: the ghost block appears outside the frame (560 ms), after beat 1 and a 120 ms gap.
3. `stamp` `ghost-flex`: a cross is stamped over it (400 ms), after beat 2 and a 120 ms gap. Total about 1800 ms.

### `what-stays` -> `recap`

No beats. The scene at `recap` is the scene at `what-stays`.

## Counts and labels

One count on the stage, from the fact `inTree`: **built in**, "Vendor drivers built into Kubernetes". Limit 3, floor 0. It is 3 from step `in-tree` to `one-volume` and 0 from `migration`. The count tints when it changes at `migration`.

Scene labels (keys in `lesson.yaml`, text in `en.yaml`): `kubernetes` "Kubernetes", `kubelet` "kubelet", `kcm` "controller manager", `driver` "driver", `csi` "CSI", `controllerPlugin` "controller", `nodePlugin` "node plugin", `provisioner` "provisioner", `attacher` "attacher", `resizer` "resizer", `registrar` "registrar", `socket` "socket", `storageSystem` "storage system", `claim` "claim", `pv` "volume", `pod` "Pod", `redirect` "redirect", `builtIn` "built-in types", `flexVolume` "FlexVolume".

## Must not show

- A vendor logo or product name on the driver blocks, on `storage` or on any tile.
- The kubelet calling the storage system directly. The kubelet's only link outside the frame goes to the node plugin sockets.
- `emptyDir` drawn as a CSI volume. In `tray` it is a built-in tile inside the frame, with no link to the plug or to any driver.
- A driver block that is drawn both inside and outside the frame at the same step.

## Reduced motion and small screens

Under reduced motion each action is a 150 ms fade and the end state of each step is what counts. Numbered markers replace stickers on a narrow stage, with the caption list repeating them. Each still must show whether the three driver blocks are inside or outside the frame, and the count.

- `in-tree`: three driver blocks inside the frame, bolted to the kubelet and the controller manager. Count 3.
- `csi`: the same, with the CSI plug on the frame's edge. Count 3.
- `two-parts`: drivers still inside. A controller block and two node plugins stand outside, with socket marks. Count 3.
- `sidecars`: drivers still inside. The controller Pod is open, with four containers, and each node plugin has a registrar. Count 3.
- `one-volume`: drivers still inside. A claim, a volume, a Pod and the storage system are drawn, and the mount link joins the volume to the Pod. Count 3.
- `migration`: the three driver blocks are outside the frame behind the plug, and three redirect arrows remain inside. Count 0.
- `what-stays`: drivers outside. The built-in tray is lit inside the frame and the FlexVolume ghost is crossed out. Count 0.
- `recap`: the same as `what-stays`. Count 0.
