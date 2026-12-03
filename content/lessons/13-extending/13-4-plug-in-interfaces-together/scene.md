# Scene brief: 13.4 The plug-in interfaces, together

## Actors

| id | What it is | Box kind | Icon | Sticker |
|---|---|---|---|---|
| `sched` | The scheduler, at the back left | `controller` | none | `scheduler` ("kube-scheduler") |
| `kubelet` | The kubelet, in the middle of the node | `controller` | none | `kubelet` ("kubelet") |
| `node` | The machine, a wide plate under the kubelet, runtime, driver and Pod | `node` | `node` | `node` ("Node") |
| `pod` | The Pod `web`; waits off the node, then is bound to it | `pod` | `pod` | `web` ("web") |
| `sock-sched` | Socket under the scheduler | `socket` (NEW) | none | `schedulerPlugins` ("scheduler plugins") |
| `sock-cri` | Socket on the front of the kubelet | `socket` (NEW) | none | `cri` ("CRI") |
| `sock-cni` | Socket on the right of the runtime | `socket` (NEW) | none | `cni` ("CNI") |
| `sock-csi` | Socket on the left of the kubelet | `socket` (NEW) | none | `csi` ("CSI") |
| `sock-dev` | Socket on the right of the kubelet | `socket` (NEW) | none | `devicePlugins` ("device plugins") |
| `chips` | A strip of three small plugin tiles that sit in `sock-sched`; no text | `chip` (NEW) | none | none |
| `runtime` | The container runtime, in front of the kubelet | `controller` | none | `runtime` ("container runtime") |
| `netplugin` | The network plugin, right of the runtime | `network` | none | `networkPlugin` ("network plugin") |
| `ip` | An IP address on the Pod, made up (for example 10.1.0.11); appears at step `cni` | sticker on `pod` | none | no label key (see below) |
| `driver` | The CSI driver, front left | `storage` | none | `csiDriver` ("CSI driver") |
| `volume` | The volume the driver makes available to the Pod | `storage` | `vol` (NEW) | none |
| `device` | The device card beside the kubelet | `device` (NEW) | none | `device` ("device") |
| `control-plane` | The control plane block above the node, hidden until step `devices` | `control-plane` (NEW) | none | none |
| `cloud` | A small extra socket on `control-plane` | `socket` (NEW) | none | `cloud` ("cloud") |
| `call-cri` | A call line from `kubelet` to `runtime`, through `sock-cri` | link `call` (NEW) | none | none |
| `call-cni` | A call line from `runtime` to `netplugin`, through `sock-cni`; never from `kubelet` | link `call` (NEW) | none | none |
| `call-csi` | A call line from `kubelet` to `driver`, through `sock-csi` | link `call` (NEW) | none | none |
| `call-dev` | A registration line from `device` to `kubelet`, through `sock-dev` (the device plugin registers with the kubelet) | link `call` (NEW) | none | none |
| `symptoms` | A symptom tag on `sock-sched` at step `debugging`: `noNode`. No tag on the other sockets | sticker | none | `noNode` |
| `who` | A caption sticker over the call lines at step `debugging` | sticker | none | `whoCalls` ("who calls whom") |

NEW kind `socket`: already asked for. An empty or filled plug point; no existing kind is an interface.

NEW kind `device`: asked for in 9.7. A hardware card; no existing kind is hardware.

NEW kind `control-plane`: already asked for. A block for the control plane; `node` means a machine that holds Pods.

NEW kind `chip`: a small tile that plugs into a socket (the scheduler's plugins). No existing kind is a part that sits in a socket. It carries no text, because the label keys have none for it.

NEW icon `vol`: already asked for. The volume on the Pod.

NEW link style `call`: a solid line with an arrowhead, from the caller to what it calls. `owner` means owns, `selector` means matches, `mount` means a volume held by a Pod; none means "calls through an interface".

The IP sticker `ip` has no key in `scene.labelKeys`, and the text is a made-up number. The scene builder may add a label key or draw it as a second line on the `web` sticker. This brief does not decide.

## Layout

Grid tiles, x to the right, y towards the viewer. The scene spans 12 by 8 tiles. Sockets are 1.2 by 0.6 unless noted.

- `control-plane`: at (6.5, 0), size 5.5 by 1.4, at the back right. Hidden until step `devices`.
  - `cloud`: at (8.5, 0.4), size 1.2 by 0.6, on `control-plane`.
- `sched`: at (0.5, 0.2), size 3 by 1.2, at the back left.
- `sock-sched`: at (1.4, 1.5), size 1.2 by 0.6, under `sched`. `chips`: three tiles at (1.2, 1.55), (1.7, 1.55), (2.2, 1.55), each 0.4 by 0.4, in the socket, hidden until step `scheduler`.
- `pod`: waits at (4.6, 0.3), size 1.2 by 1.2, above the node. From step `scheduler` it rests on the node at (1.6, 4.7). `ip` sits on its front face.
- `node`: at (0, 2.8), size 12 by 5.2, a flat plate.
- `kubelet`: at (4.2, 3.2), size 3 by 1.2, in the middle of the plate.
  - `sock-csi`: at (2.9, 3.5), left of `kubelet`.
  - `sock-dev`: at (7.3, 3.5), right of `kubelet`.
  - `sock-cri`: at (5.1, 4.5), on the front of `kubelet`.
- `runtime`: at (4.2, 5.4), size 2.6 by 1.2, in front of `sock-cri`. Hidden until step `cri`.
- `sock-cni`: at (6.9, 5.7), on the right of `runtime`.
- `netplugin`: at (8.6, 5.4), size 3 by 1.2. Hidden until step `cni`.
- `driver`: at (0.4, 6.6), size 3 by 1.2, front left. Hidden until step `csi`.
- `volume`: appears at (0.4, 6.0), size 1 by 1, then rests at (0.4, 4.9), left of `pod`. Linked to `pod` with a `mount` link. Hidden until step `csi`.
- `device`: at (8.7, 3.2), size 2.2 by 1.2, right of `sock-dev`. Hidden until step `devices`.
- Call lines: `call-cri` from `kubelet` to `runtime`; `call-cni` from `runtime` to `netplugin`; `call-csi` from `kubelet` to `driver`; `call-dev` from `device` to `kubelet`. Each appears with its target block.
- Stickers: socket stickers above the socket; `symptoms` below `sock-sched`; `who` at (3.5, 2.6) between `sched` and `kubelet`.

## Steps

"lit" means the socket is drawn filled with its light on. "empty" means a dashed outline with no fill. Hidden actors are not drawn.

| step | `sched`, `kubelet`, `node` | `pod` | `sock-sched`, `chips` | `sock-cri`, `runtime`, `call-cri` | `sock-cni`, `netplugin`, `ip`, `call-cni` | `sock-csi`, `driver`, `volume`, `call-csi` | `sock-dev`, `device`, `call-dev` | `control-plane`, `cloud` | `symptoms`, `who` | counts |
|---|---|---|---|---|---|---|---|---|---|---|
| `seams` | visible | `pending`, waiting above the node | `sock-sched` empty; no chips | `sock-cri` empty; runtime hidden | `sock-cni` empty; others hidden | `sock-csi` empty; others hidden | `sock-dev` empty; others hidden | hidden | hidden | interfaces used 0, core changes 0 |
| `scheduler` | visible | `starting`, bound to the node | lit, three chips | empty; hidden | empty; hidden | empty; hidden | empty; hidden | hidden | hidden | 1, 0 |
| `cri` | visible | `starting` on the node | lit, chips | `sock-cri` lit; `runtime` visible; `call-cri` visible | empty; hidden | empty; hidden | empty; hidden | hidden | hidden | 2, 0 |
| `cni` | visible | `starting`, with `ip` | lit, chips | lit; visible | `sock-cni` lit; `netplugin` visible; `ip` on the Pod; `call-cni` visible | empty; hidden | empty; hidden | hidden | hidden | 3, 0 |
| `csi` | visible | `starting`, with `ip` | lit, chips | lit; visible | lit; visible | `sock-csi` lit; `driver` visible; `volume` made available with its mount link; `call-csi` visible | empty; hidden | hidden | hidden | 4, 0 |
| `devices` | visible | `starting`, with `ip` | lit, chips | lit; visible | lit; visible | lit; visible | `sock-dev` lit; `device` visible; `call-dev` visible | visible, with `cloud` as an empty small socket | hidden | 5, 0 |
| `debugging` | visible | `starting` | lit, chips | lit; visible | lit; visible | lit; visible | lit; visible | visible | `symptoms` on `sock-sched` only; `who` visible | 5, 0 |
| `recap` | visible | `starting` | lit, chips | lit; visible | lit; visible | lit; visible | lit; visible | visible | hidden | 5, 0 |

At step `recap` `symptoms` and `who` are hidden, so the final picture is the five lit sockets and the cloud socket.

## Motion

Beat times use the engine's values: enter 940, show 560, hide 420, move 820, pulse 560, ready 520, terminate 560,
remove 560, stamp 400, shake 480, hop 420, dim 420, plus 120 between beats that run in order. The longest step is
about 3960 ms, well under 8000 ms.

Step `seams` is the first step: every actor is shown at rest with no beats.

### `seams` -> `scheduler`

1. `pulse` `sched`: the scheduler pulses as it reaches into its socket (560 ms).
2. `ready` `sock-sched`: the socket's light comes on (520 ms). Beats 1 and 2 overlap and start together.
3. `show` `chips`: the three plugin tiles appear in the socket (560 ms), after beats 1 and 2 and a 120 ms gap.
4. `move` `pod`: the Pod travels from above the node onto it, which is the bind (820 ms), after beat 3 and a 120 ms
   gap. Total about 2180 ms.

### `scheduler` -> `cri`

1. `ready` `sock-cri`: the kubelet's CRI socket lights up (520 ms).
2. `show` `runtime`: the runtime block appears (560 ms), after beat 1 and a 120 ms gap.
3. `show` `call-cri`: the call line from `kubelet` to `runtime` appears (560 ms), after beat 2 and a 120 ms gap.
   Total about 1880 ms.

### `cri` -> `cni`

1. `pulse` `runtime`: the runtime pulses, because it is the caller (560 ms).
2. `ready` `sock-cni`: the second socket lights up on the runtime (520 ms). Beats 1 and 2 overlap and start together.
3. `show` `netplugin`: the network plugin block appears (560 ms), after beats 1 and 2 and a 120 ms gap.
4. `show` `call-cni`: the line from `runtime` to `netplugin` appears (560 ms). Beats 3 and 4 overlap and start
   together.
5. `stamp` `ip`: the IP address lands on the Pod (400 ms), after beats 3 and 4 and a 120 ms gap. Total about 1760 ms.

### `cni` -> `csi`

1. `ready` `sock-csi`: the kubelet's CSI socket lights up (520 ms).
2. `show` `driver`: the driver block appears (560 ms), after beat 1 and a 120 ms gap.
3. `show` `call-csi`: the call line appears (560 ms). Beats 2 and 3 overlap and start together.
4. `show` `volume`: the volume appears above the driver (560 ms), after beats 2 and 3 and a 120 ms gap.
5. `move` `volume`: the volume travels to the Pod and its mount link shows (820 ms), after beat 4 and a 120 ms gap.
   Total about 2820 ms.

### `csi` -> `devices`

1. `ready` `sock-dev`: the last socket lights up (520 ms).
2. `show` `device`: the device card appears (560 ms), after beat 1 and a 120 ms gap.
3. `show` `call-dev`: the call line appears (560 ms). Beats 2 and 3 overlap and start together.
4. `show` `control-plane`: the control plane block appears above (560 ms), after beats 2 and 3 and a 120 ms gap.
5. `show` `cloud`: the small `cloud` socket appears on it (560 ms). Beats 4 and 5 overlap and start together. Total
   about 1760 ms.

### `devices` -> `debugging`

1. `show` `symptoms`: the one symptom tag appears, with `who` (560 ms).
2. `pulse` `sock-sched`: the scheduler socket pulses (560 ms), after beat 1 and a 120 ms gap.
3. `pulse` `sock-cri`: the CRI socket pulses (560 ms), after beat 2 and a 120 ms gap.
4. `pulse` `sock-cni`: the CNI socket pulses (560 ms), after beat 3 and a 120 ms gap.
5. `pulse` `sock-csi`: the CSI socket pulses (560 ms), after beat 4 and a 120 ms gap.
6. `pulse` `sock-dev`: the device socket pulses (560 ms), after beat 5 and a 120 ms gap. The pulses go in the order
   the Pod's start called them. Total about 3960 ms.

### `debugging` -> `recap`

The blueprint gives no motion for this move; this brief adds two beats so the move is not empty.

1. `hide` `symptoms`: the tags and `who` fade out (420 ms).
2. `pulse` `cloud`: the extra socket pulses once (560 ms), after beat 1 and a 120 ms gap. Total about 1100 ms.

## Counts and labels

Counts on the stage (two):

- `sockets`, "Sockets lit in this example", short "interfaces used", limit 5.
- `core`, "Lines of Kubernetes changed to swap a runtime", short "core changes", limit 0.

Scene label keys (texts in `en.yaml`): `scheduler`, `kubelet`, `node`, `web`, `schedulerPlugins`, `cri`, `cni`, `csi`,
`devicePlugins`, `runtime`, `networkPlugin`, `csiDriver`, `device`, `cloud`, `noNode`, `whoCalls`.

## Must not show

- The kubelet calling the CNI plugin directly. `call-cni` runs from `runtime` to `netplugin`.
- A plugin drawn inside a core component. Plugins and drivers stand outside `sched` and `kubelet`, joined through a
  socket.
- The scheduler calling the runtime.
- The `cloud` socket counted among the five.

## Reduced motion and small screens

Each still state shows the five sockets and which are lit.

- `seams`: five empty sockets; the Pod waits above the node; interfaces used 0.
- `scheduler`: `sock-sched` lit with chips; the Pod on the node; 1.
- `cri`: two sockets lit, with the container runtime block; 2.
- `cni`: three lit, with the network plugin and the Pod's IP; 3.
- `csi`: four lit, with the driver and the volume on the Pod; 4.
- `devices`: all five lit, with the device card and the `cloud` socket on the control plane; 5.
- `debugging`: as `devices`, with a symptom tag on the scheduler socket.
- `recap`: the five lit sockets and the `cloud` socket, no tags.

Where numbered markers replace stickers, the caption list repeats each sticker: the scheduler, the kubelet, the node,
the Pod, the five sockets, the runtime, the network plugin, the driver, the device, the cloud socket and, at step
`debugging`, the symptom tag.
