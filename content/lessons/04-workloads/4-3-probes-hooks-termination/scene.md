# Scene brief: 4.3 Probes, hooks and termination

One Pod stands between two things that stay on stage: the kubelet on its left, which asks questions, and a Service on
its right, which sends requests. Three lamps on the Pod show the last answer to each question. The lesson breaks the
Pod in two ways and the reader sees two consequences: traffic is withdrawn, or the container is restarted. Then the
Pod is deleted.

## Actors

| id | What it is | Box kind | Icon | Sticker |
|---|---|---|---|---|
| `kubelet` | The kubelet, a small block on the left. It stays on stage at every step | `controller`, small | none | `kubelet` |
| `pod` | The large open Pod of lesson 4.1, on stage from the first step | `pod` | `pod` | Title `pod` ("Pod web") |
| `c-nginx` | The `nginx` container, a cube inside the Pod | `container` | none | none (the Pod's sticker and the step text name it) |
| `lamp-started`, `lamp-ready`, `lamp-alive` | Three lamps on the Pod's front face, left to right: started, ready, alive. Dark when the last answer is no or none, lit when it is yes | `lamp` (NEW) | none | `lampStarted`, `lampReady`, `lampAlive` |
| `svc` | The Service on the right | `network` | `svc` | Title `svc` ("Service web") |
| `svc-link` | Selector link from `svc` to `pod`, shown or hidden | `selector` link (dashed) | none | none |
| `probe` | A small pulse that travels from `kubelet` to `pod` | none (a marker, NEW) | none | none |
| `term` | A chip that travels from `kubelet` to `pod` | none (a marker, NEW) | none | `term` |
| `prestop-mark` | A small hourglass on the Pod's top face | none (a marker, NEW) | none | `preStop` |
| `ring` | A countdown ring around the Pod's base | none (a marker, NEW) | none | `grace` |

NEW kind `lamp`: already asked for in earlier lessons, reuse the name. Pod status already has one light, which shows
one state. Here three lights on the same Pod each show the last answer to one probe, so none of the existing markers
fits.

NEW marker, `probe`: a small pulse that travels between two actors. No existing action draws something that crosses
the gap between two blocks and arrives.

NEW marker, `term`: a labelled chip that travels like `probe`. It must read as a message, not as a probe, so it carries
its own text (`TERM`).

NEW marker, `prestop-mark`: a small hourglass lying on a Pod's top face. No existing mark says "something is running
before this Pod leaves".

NEW marker, `ring`: a countdown ring around a block's base. The Pod's status ring is a state, not a time running out.

No new box kind and no new icon are needed except the `lamp` above.

## Layout

Grid tiles, x to the right, y towards the viewer. The whole scene spans about 13 by 7 tiles, so it fits a phone.

- `kubelet`: at (0.5, 2.5), size 2 by 2, small. Its sticker label above it.
- `pod`: at (4, 1.5), size 5 by 4, open. Positions below are relative to its corner and travel with it.
- `c-nginx`: at (1.9, 1.4) inside the Pod, 1.2 by 1.2 tiles.
- Lamps, on the Pod's front face along its lower edge, each about 0.5 tile across: `lamp-started` at (1.2, 3.8),
  `lamp-ready` at (2.2, 3.8), `lamp-alive` at (3.2, 3.8). Each has a short leader and a sticker below.
- `prestop-mark`: on the top face at (3.8, 0.4), 0.6 tile across.
- `ring`: around the Pod's base, padded half a tile past its footprint.
- `svc`: at (10, 2.5), size 2.5 by 2, network block, its icon on the top face.
- `svc-link`: a dashed link from the top of `svc` to the top of `pod`, running along y = 3.
- `probe` and `term`: start at the front edge of `kubelet` (2.5, 3.5) and end at the left edge of `pod` (4, 3.5). They
  travel along y = 3.5, below the Pod's icon.

## Steps

"hidden" means not drawn. "dark" and "lit" are the lamp states. Counts: in service / restarts.

| step | `kubelet` | `pod` | `c-nginx` | lamps (started, ready, alive) | `svc-link` | `prestop-mark`, `term`, `ring` | counts |
|---|---|---|---|---|---|---|---|
| `blind` | on stage | open Pod, ready look | present, green | dark, dark, dark | hidden | hidden | 0 / 0 |
| `startup` | on stage | as before | present, green | lit, dark, dark | hidden | hidden | 0 / 0 |
| `ready` | on stage | as before | present, green | lit, lit, lit | shown | hidden | 1 / 0 |
| `not-ready` | on stage | as before | present, green | lit, dark, lit | hidden | hidden | 0 / 0 |
| `liveness` | on stage | as before | the replaced cube, green | lit, lit, lit | shown | hidden | 1 / 1 |
| `leaving` | on stage | terminating: faded, struck through | present, faded with the Pod | as in `liveness`, faded with the Pod | hidden | `prestop-mark` shown; `term` shown at the Pod after its move; no ring | 0 / 1 |
| `grace` | on stage | removed | removed | removed with the Pod | hidden | `prestop-mark` and `term` gone with the Pod; `ring` gone with the Pod | 0 / 1 |
| `recap` | on stage | removed | removed | removed | hidden | hidden | 0 / 1 |

The alive lamp turns on together with the ready lamp at `ready`: the liveness probe starts once the startup probe has
succeeded. It goes dark at `liveness`.

## Motion

Beat times use the engine's values: enter 940, show 560, hide 420, move 820, pulse 560, ready 520, terminate 560,
remove 560, stamp 400, shake 480, hop 420, dim 420, plus 120 between beats that run in order. No step comes near
8000 ms.

### `blind` -> `startup`

1. `show` `probe`: the pulse appears at the kubelet (560 ms).
2. `move` `probe`: it travels from `kubelet` to `pod` (820 ms), after beat 1 and a 120 ms gap.
3. `hop` `probe`: the pulse hops once on the way, the question being asked (420 ms). It overlaps beat 2 and starts with
   it.
4. `show` `lamp-started`: the started lamp turns on, the answer (560 ms), after beat 2 and a 120 ms gap.
5. `hide` `probe`: the pulse leaves (420 ms). It overlaps beat 4 and starts with it. Total about 2060 ms.

### `startup` -> `ready`

1. `show` `probe`: the pulse appears at the kubelet (560 ms).
2. `move` `probe`: it travels from `kubelet` to `pod` (820 ms), after beat 1 and a 120 ms gap.
3. `hop` `probe`: the pulse hops once on the way (420 ms). It overlaps beat 2 and starts with it.
4. `show` `lamp-ready`: the ready lamp turns on (560 ms), after beat 2 and a 120 ms gap.
5. `show` `lamp-alive`: the alive lamp turns on (560 ms). It overlaps beat 4 and starts with it.
6. `show` `svc-link`: the link from the Service to the Pod appears, and requests flow (560 ms). It overlaps beat 4 and
   starts with it.
7. `hide` `probe`: the pulse leaves (420 ms). It overlaps beat 4 and starts with it. Total about 2060 ms.

### `ready` -> `not-ready`

1. `shake` `c-nginx`: the cube shakes lightly, something is wrong inside (480 ms).
2. `hide` `lamp-ready`: the ready lamp goes dark (420 ms), after beat 1 and a 120 ms gap.
3. `hide` `svc-link`: the link is withdrawn (420 ms). It overlaps beat 2 and starts with it. The Pod itself stays lit.
   Total about 1020 ms.

### `not-ready` -> `liveness`

1. `hide` `lamp-alive`: the alive lamp goes dark (420 ms).
2. `shake` `c-nginx`: the cube shakes, the container is being restarted (480 ms), after beat 1 and a 120 ms gap.
3. `dim` `c-nginx`: the old cube fades (420 ms), after beat 2 and a 120 ms gap.
4. `ready` `c-nginx`: the replacement cube turns green and pops (520 ms), after beat 3 and a 120 ms gap.
5. `show` `lamp-ready`, `lamp-alive`: the two dark lamps turn on together (560 ms), after beat 4 and a 120 ms gap. The
   `lamp-started` lamp was lit already.
6. `show` `svc-link`: the link returns (560 ms). It overlaps beat 5 and starts with it. Total about 2620 ms.

### `liveness` -> `leaving`

1. `terminate` `pod`: the Pod fades and is struck through, but stays on stage (560 ms).
2. `hide` `svc-link`: the link is withdrawn (420 ms). It overlaps beat 1 and starts with it.
3. `show` `prestop-mark`: the hourglass appears on the Pod (560 ms), after beat 1 and a 120 ms gap.
4. `show` `term`: the `TERM` chip appears at the kubelet (560 ms), after beat 3 and a 120 ms gap. The chip leaves only
   after the hourglass, because the hook must finish first.
5. `hop` `term`: the chip hops from `kubelet` to `pod` and lands on it (420 ms), after beat 4 and a 120 ms gap. Total
   about 2300 ms.

### `leaving` -> `grace`

1. `show` `ring`: the countdown ring appears around the Pod, full (560 ms).
2. `remove` `c-nginx`: the cube lifts and fades out, before the ring is empty (560 ms), after beat 1 and a 120 ms gap.
3. `remove` `pod`: the Pod lifts and fades out, taking the lamps, the hourglass, the chip and the ring with it
   (560 ms), after beat 2 and a 120 ms gap. Total about 1960 ms.

### `grace` -> `recap`

No beats. The stage stays as at `grace`; the Recap step only restates the four consequences.

## Counts and labels

Counts on the stage (two):

- `inService`, "Receiving traffic", limit 1.
- `restarts`, "Container restarts", no limit.

Scene label keys (texts in `en.yaml`, kept short): `kubelet`, `pod`, `svc`, `lampStarted`, `lampReady`, `lampAlive`,
`term`, `grace`, `preStop`.

## Must not show

- A readiness failure restarting the container.
- A liveness failure removing the Pod.
- The Service sending traffic to a Pod whose ready lamp is dark.
- A Deployment.

## Reduced motion and small screens

Each step's still state has to show the three lamp states and whether the Service link exists, without any animation.
The counts line carries in service and restarts.

- `blind`: lamps dark, dark, dark; no Service link; in service 0, restarts 0.
- `startup`: lamps lit, dark, dark; no Service link; in service 0, restarts 0.
- `ready`: lamps lit, lit, lit; Service link present; in service 1, restarts 0.
- `not-ready`: lamps lit, dark, lit; no Service link; in service 0, restarts 0.
- `liveness`: lamps lit, lit, lit; Service link present; in service 1, restarts 1.
- `leaving`: the Pod faded and struck through, lamps as in `liveness` and faded; no Service link; hourglass and `TERM`
  chip on the Pod; in service 0, restarts 1.
- `grace`: no Pod, so no lamps and no Service link; in service 0, restarts 1.
- `recap`: the same as `grace`.

Where numbered markers replace stickers, the caption list repeats each sticker: the kubelet, the Pod, the Service, the
three lamps by name, and the `TERM`, `preStop` and `grace period` marks where they are drawn.
