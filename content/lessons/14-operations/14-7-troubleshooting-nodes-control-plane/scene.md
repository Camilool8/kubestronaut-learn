# Scene brief: 14.7 Troubleshooting nodes and the control plane

## Actors

| id | What it is | Box kind | Icon | Sticker |
|---|---|---|---|---|
| `layer-machine` | The bottom layer of the tower: the machine and its kernel | `layer` (NEW) | none | `machine` ("machine and kernel") |
| `layer-runtime` | The second layer, on `layer-machine`: the container runtime | `layer` (NEW) | none | `runtime` ("container runtime") |
| `layer-kubelet` | The third layer, on `layer-runtime`: the kubelet | `layer` (NEW) | none | `kubelet` ("kubelet") |
| `layer-cp` | The top layer, on `layer-kubelet`: the control plane Pods | `layer` (NEW) | none | `controlPlanePods` ("control plane Pods") |
| `kubectl` | The client, above the tower | `app` (NEW) | none | `kubectl` ("kubectl") |
| `nodelist` | A node list of three rows; one row reads NotReady | `mini-table` (NEW) | none | `notReady` ("NotReady") on the bad row; `ready` ("Ready") on the other two |
| `lamps` | The node's Ready condition lamp, with a caption that changes with its state | `lamp` (NEW) | none | `ready` ("Ready") caption, then `unknown` ("Unknown") |
| `heartbeat` | A line from `layer-kubelet` to `api`, drawn like a `mount` link (solid, 2px, round ends) | link | none | `heartbeat` ("heartbeat") |
| `api` | The API server, standing on the top face of `layer-cp` | `control-plane` (NEW) | `api` (NEW) | `apiServer` ("API server") |
| `kubectl-line` | A link from `kubectl` to `api`, drawn like a `mount` link. It is not in the blueprint's list; motion `control-plane` needs a line to cut | link | none | none |
| `term` | A terminal slip, left of the tower. Its rows are plain bars with no readable text; its tags change by step | `config` | none | step `kubelet`: `systemctl` ("systemctl") on the status row and `journalctl` ("journalctl") on the log rows; step `runtime`: `containerd` ("containerd") on its header; step `control-plane`: `restarting` ("restarting") on one row |
| `probe` | A short probe line from `term` to a layer, with a sticker. No block | sticker with leader, no block | none | `crictl` ("crictl") |
| `manifest` | A file slip, right of the tower, with one row marked by a thick ink bar | `config` | none | `manifest` ("kube-apiserver.yaml") |
| `sym-1` to `sym-4`, `cau-1` to `cau-4` | Eight tags: one symptom tag and one cause tag per layer | sticker, no block | none | `symptom` ("symptom"), `cause` ("cause") |

NEW kind `layer` (asked for in 12.8): reuse that kind. Here it is stacked: four slabs, one on top of the other, each resting on the one below. Its red state is a red face plus a diagonal strike across its top face, the same strike a failed Pod uses, so colour is never the only signal.

NEW kind `app` (already asked for): the kubectl client is a program that sends requests, not a Kubernetes object. No existing kind says that.

NEW kind `mini-table` (already asked for): a small table of three narrow rows; no existing kind holds rows of text.

NEW element `lamp` (already asked for): a small two-state marker with a caption. Lit with caption `ready`, grey with caption `unknown`; the state is also told by the caption, never by the light alone.

NEW kind `control-plane` (already asked for) with NEW icon `api` (already asked for): no existing kind or icon stands for the API server.

## Layout

Grid tiles, x to the right, y towards the viewer, z up. The scene spans 12 by 8 tiles, so it fits a phone.

- Tower at (4.2, 2.8): four slabs, each 5 by 3 and 0.5 tall, stacked with a 0.35 gap so each stays visible. `layer-machine` at z 0, `layer-runtime` at z 0.85, `layer-kubelet` at z 1.7, `layer-cp` at z 2.55. Stickers sit on the left edge of each slab.
- `kubectl` at (0.5, 0.4), size 1.6 by 1, at the back left, above the tower on screen.
- `nodelist` at (2.5, 0.3), size 2.6 by 1.2, right of `kubectl`.
- `lamps` at (9.8, 0.6), size 1.6 by 0.8, at the back right.
- `api` at (6.3, 3.8) on the top face of `layer-cp`, size 2 by 0.9.
- `kubectl-line` runs from `kubectl` to `api`. `heartbeat` runs from the right edge of `layer-kubelet` up the right side of the tower, at x 9.6, to `api`.
- `term` at (0.4, 3.2), size 3.2 by 2.6, left of the tower, flat.
- `probe`: a short line at y 4.4 from the right edge of `term` (x 3.6) to the left edge of `layer-runtime` (x 4.2); its sticker sits above it.
- `manifest` at (9.9, 3.6), size 2 by 1.8, right of the tower, flat. Its marked row is the third of five.
- Step `symptoms`: `sym-1` to `sym-4` in a column at x 10.2, y 2.2 to 6.2, one beside each layer, higher on screen than the cause tags. `cau-1` to `cau-4` on the left edge of each slab, below its sticker, each with a short leader to the matching symptom tag.

## Steps

"hidden" means not drawn. "red" is the red face plus the strike.

| step | tower layers | `kubectl`, `nodelist` | `lamps`, `heartbeat` | `api`, `kubectl-line` | `term`, `probe` | `manifest` | symptom and cause tags | counts |
|---|---|---|---|---|---|---|---|---|
| `first-look` | all four plain | `kubectl` drawn; `nodelist` shows three rows, one NotReady | hidden | hidden | hidden | hidden | hidden | layer 0, working 1 |
| `conditions` | all four plain | drawn, `nodelist` as before | `lamps` grey, caption Unknown; `heartbeat` cut (two stubs with a gap, dimmed) | `api` drawn; `kubectl-line` whole | hidden | hidden | hidden | layer 1, working 1 |
| `kubelet` | `layer-kubelet` red; the other three plain | drawn, `nodelist` dimmed | `lamps` and `heartbeat` stay as they were, dimmed | `api` and whole `kubectl-line` stay | `term` shows `systemctl` row and `journalctl` log rows; `probe` hidden | hidden | hidden | layer 2, working 1 |
| `runtime` | `layer-kubelet` stays red; `layer-runtime` outlined where `probe` touches it, not red | drawn, `nodelist` dimmed | stay dimmed | stay | `term` lists containers, tag `containerd`; `probe` drawn with `crictl` | hidden | hidden | layer 3, working 1 |
| `control-plane` | `layer-cp` red; the other three plain | `kubectl` drawn, dimmed; `nodelist` hidden | hidden | `api` drawn; `kubectl-line` cut (two stubs with a gap, dimmed) | `term` lists control plane containers, one with the `restarting` tag; `probe` hidden | drawn, one row marked | hidden | layer 4, working 0 |
| `symptoms` | all four plain, each with a cause tag | drawn, `nodelist` hidden | hidden | `api` drawn; `kubectl-line` whole again | hidden | hidden | four `symptom` tags in a column, four `cause` tags on the layers, leaders between them | layer 4, working 1 |
| `recap` | as `symptoms` | as `symptoms` | hidden | as `symptoms` | hidden | hidden | as `symptoms` | layer 4, working 1 |

## Motion

Beat times use the engine's values: enter 940, show 560, hide 420, move 820, pulse 560, ready 520, terminate 560, remove 560, stamp 400, shake 480, hop 420, dim 420, plus 120 between beats that run in order. No step comes near 8000 ms.

### Opening of `first-look`

Nothing plays: the tower, `kubectl` and `nodelist` are in place.

### `first-look` -> `conditions`

1. `show` `lamps`: the Ready lamp fades in, lit, caption Ready (560 ms).
2. `show` `api`: the API server fades in on the top layer (560 ms). Beats 1 and 2 overlap and start together.
3. `show` `kubectl-line`: the whole line from kubectl to the API server fades in (560 ms). It starts with beat 2.
4. `show` `heartbeat`: the heartbeat line from the kubelet layer to the API server fades in (560 ms), after beats 1 to 3 and a 120 ms gap.
5. `pulse` `heartbeat`: it pulses once, alive (560 ms), after beat 4 and a 120 ms gap.
6. `dim` `heartbeat`: it breaks into two stubs and dims (420 ms), after beat 5 and a 120 ms gap.
7. `dim` `lamps`: the lamp goes grey and its caption turns to Unknown (420 ms). Beats 6 and 7 overlap and start together. Total about 2.9 s.

### `conditions` -> `kubelet`

1. `dim` `nodelist`: the node list recedes (420 ms).
2. `dim` `lamps` and `heartbeat`: already grey and cut, they recede further (420 ms). Beats 1 and 2 overlap and start together.
3. `pulse` `layer-kubelet`: the kubelet layer pulses once and turns red (560 ms), after beats 1 and 2 and a 120 ms gap.
4. `show` `term`: the terminal slip fades in with the status row and the log rows (560 ms), after beat 3 and a 120 ms gap. Total about 1.7 s.

### `kubelet` -> `runtime`

1. `show` `probe`: the crictl probe fades in at the terminal (560 ms).
2. `move` `probe`: it travels from the terminal to the runtime layer (820 ms), after beat 1 and a 120 ms gap.
3. `pulse` `layer-runtime`: the runtime layer is outlined and pulses once, not red (560 ms), after beat 2 and a 120 ms gap.
4. `hide` `term`: the status and log rows fade out (420 ms). It starts with beat 3.
5. `show` `term`: the terminal slip fades back in with the list of containers and the `containerd` tag (560 ms), after beats 3 and 4 and a 120 ms gap. Total about 2.9 s.

### `runtime` -> `control-plane`

1. `hide` `probe`: the probe fades out (420 ms).
2. `hide` `term`: the container list fades out (420 ms). Beats 1 and 2 overlap and start together.
3. `hide` `lamps`, `heartbeat` and `nodelist`: the first fault's marks fade out (420 ms). It starts with beat 1.
4. `pulse` `layer-cp`: the top layer pulses once and turns red, while `layer-kubelet` returns to plain (560 ms), after beats 1 to 3 and a 120 ms gap.
5. `shake` `kubectl-line`: the line shakes (480 ms), after beat 4 and a 120 ms gap.
6. `dim` `kubectl-line`: it breaks into two stubs and dims (420 ms), after beat 5 and a 120 ms gap.
7. `show` `term`: the terminal slip fades in with the control plane containers, one tagged `restarting` (560 ms), after beat 6 and a 120 ms gap.
8. `show` `manifest`: the manifest slip fades in with one row marked (560 ms). It starts with beat 7. Total about 3.0 s.

### `control-plane` -> `symptoms`

1. `hide` `term` and `manifest`: both slips fade out (420 ms).
2. `undim` `kubectl-line`: the line is whole again and `layer-cp` returns to plain (420 ms). It starts with beat 1.
3. `show` `cau-1` to `cau-4`: the four cause tags fade in on the layers (560 ms), after beats 1 and 2 and a 120 ms gap. The four start together.
4. `show` `sym-1` to `sym-4`: the four symptom tags fade in at the top, with their leaders (560 ms), after beat 3 and a 120 ms gap. Total about 1.7 s.

### `symptoms` -> `recap`

1. `pulse` `layer-cp`: the top layer pulses once (560 ms).
2. `pulse` `layer-kubelet`: then the kubelet layer (560 ms), after beat 1 and a 120 ms gap.
3. `pulse` `layer-runtime`: then the runtime layer (560 ms), after beat 2 and a 120 ms gap.
4. `pulse` `layer-machine`: then the machine layer (560 ms), after beat 3 and a 120 ms gap. The pulses go down the tower, as the method does. Total about 2.4 s.

## Counts and labels

Counts on the stage (two):

- `layer`, "Layers checked from the top", short "layers down", limit 4.
- `working`, "kubectl still answers", short "kubectl works", limit 1. It is 0 only at step `control-plane`.

Scene label keys (texts in `en.yaml`): `machine`, `runtime`, `kubelet`, `controlPlanePods`, `kubectl`, `ready`, `notReady`, `unknown`, `heartbeat`, `systemctl`, `journalctl`, `crictl`, `containerd`, `manifest`, `restarting`, `symptom`, `cause`, `apiServer`.

## Must not show

- `kubectl logs` used on the kubelet.
- A control plane fault deleting running Pods.
- The fault repaired by restarting everything.
- Readable command output or log text inside the terminal slip or the manifest: only plain bars and the stickers listed.
- A time, an uptime or a percentage anywhere in the scene.

## Reduced motion and small screens

Each still state shows the four layers, which one is red and which tool is in use.

- `first-look`: four plain layers; `kubectl` with a node list, one row NotReady; the tool is kubectl.
- `conditions`: four plain layers; the Ready lamp grey with caption Unknown; the heartbeat line cut; the tool is kubectl describe.
- `kubelet`: the kubelet layer red; the terminal slip with the status row and log rows, tagged `systemctl` and `journalctl`.
- `runtime`: the kubelet layer red; the runtime layer outlined with the crictl probe on it; the terminal lists containers.
- `control-plane`: the top layer red; kubectl's line cut; the terminal lists control plane containers, one tagged `restarting`; the manifest with one row marked.
- `symptoms` and `recap`: no layer red; every layer carries a cause tag and a symptom tag at the top; kubectl's line whole; no tool in use.

Where numbered markers replace stickers, the caption list repeats each one: the four layers, `kubectl`, the node list, the lamp, the heartbeat, the API server, the terminal and its tags, the probe, the manifest, and the symptom and cause tags.
