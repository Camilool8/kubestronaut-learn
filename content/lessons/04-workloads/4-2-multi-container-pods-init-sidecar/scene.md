# Scene brief: 4.2 Multi-container Pods: init, sidecar, ephemeral

## Actors

| id | What it is | Box kind | Icon | Sticker |
|---|---|---|---|---|
| `pod` | The large open Pod of lesson 4.1 (the builder option for a Pod that holds containers), about 9 by 5 tiles, on stage from the first step | `pod` | `pod`, at the back right corner of its top face | List sticker, title `pod` ("Pod web"), with a status line: `statusInit` ("Init:1/2") at step `init`, `statusRunning` at `app`, `ephemeral` and `recap`, no line elsewhere |
| `slot-before`, `slot-alongside`, `slot-app` | Three floor marks in a row inside the Pod, one per slot | `ghost` (dashed outline, no faces) | none | `slotBefore`, `slotAlongside`, `slotApp` |
| `c-fetch` | The init container `fetch`, a cube; finished look (grey, check mark) once it has run | `container` | none | `fetch` |
| `c-logger` | The sidecar `logger`, a cube | `container` | none | `logger` |
| `c-nginx` | The app container `nginx`, a cube | `container` | none | `nginx` |
| `c-debug` | The ephemeral container `debugger`, a cube drawn with a dashed outline | `container`, dashed outline | none | `debugger` |
| `vol-pages` | The `emptyDir` volume `pages`, a low slab inside the Pod | `storage` | `vol` (NEW, as in 4.1) | `pages` |
| `vol-logs` | The `emptyDir` volume `logs`, a low slab inside the Pod | `storage` | `vol` (NEW, as in 4.1) | `logs` |
| `file-mark` | A small file mark lying on `vol-pages` | none (a marker) | none | none |
| `m-logger-logs` | Mount link from `vol-logs` to `c-logger` | `mount` link (solid) | none | none |
| `m-nginx-pages` | Mount link from `vol-pages` to `c-nginx` | `mount` link (solid) | none | none |
| `m-nginx-logs` | Mount link from `vol-logs` to `c-nginx` | `mount` link (solid) | none | none |

NEW icon `vol`: already asked for in lesson 4.1, reuse the same one. The existing storage icons `pv`, `pvc` and `sc` are
objects that outlive a Pod; an `emptyDir` is declared inside the Pod.

NEW marker, finished container: a grey (muted) cube with a check mark. The `succeeded` state exists only for Pods, and a
container needs a way to show that it ran to completion and left.

NEW variant, dashed container: `ghost` has no faces and `container` has a solid outline. The debugger needs a cube with
faces and a dashed outline, so it reads as a visitor and not as part of the manifest.

NEW marker, `file-mark`: a small page mark on a volume. No existing mark says that a volume now holds data written by a
container.

No new box kind is needed.

## Layout

Grid tiles, x to the right, y towards the viewer. The whole scene spans about 12 by 8 tiles, so it fits a phone.

- `pod`: at (1.5, 1.5), size 9 by 5, open. Positions below are relative to its corner and travel with it. Its icon is at
  the back right corner of its top face; the status light and ring, if drawn, lie on its front face.
- Slots, a row along the back, each 2 by 2 tiles:
  - `slot-before`: at (0.5, 0.5).
  - `slot-alongside`: at (3, 0.5).
  - `slot-app`: at (5.5, 0.5).
- Cubes, each 1.2 by 1.2 tiles, centred in their slot:
  - `c-fetch`: at (0.9, 0.9).
  - `c-logger`: at (3.4, 0.9).
  - `c-nginx`: at (5.9, 0.9).
  - `c-debug`: at (7.6, 0.9), to the right of `c-nginx`, inside the Pod.
- Volumes, low slabs in front of the slots, each 3 by 1 tiles:
  - `vol-pages`: at (0.5, 3.4), under `slot-before`.
  - `vol-logs`: at (4.5, 3.4), under `slot-alongside` and `slot-app`.
  - `file-mark`: on the top of `vol-pages`, at its centre.
- Links, all `mount`:
  - `m-logger-logs`: from the top of `vol-logs` to the base of `c-logger`.
  - `m-nginx-pages`: from the top of `vol-pages` to the base of `c-nginx`, passing in front of the slots.
  - `m-nginx-logs`: from the top of `vol-logs` to the base of `c-nginx`.
- Stickers: `pod` leader to the Pod's top, label to the upper left. Cube and volume stickers have short leaders. Slot
  labels sit on the floor marks.

## Steps

"hidden" means not drawn. "Slots" are the three floor marks.

| step | `pod` and sticker | slots | `c-fetch` | `vol-pages` and `file-mark` | `c-logger` | `vol-logs` | `c-nginx` | mount links | `c-debug` | counts |
|---|---|---|---|---|---|---|---|---|---|---|
| `one-envelope` | open Pod, sticker title only | three empty, labelled | hidden | slab drawn, no file mark | hidden | slab drawn | hidden | none | hidden | running 0, finished 0 |
| `init` | as before, plus `statusInit` | `slot-before` filled | in `slot-before`, finished look (grey, check mark) | slab with file mark | hidden | drawn | hidden | none | hidden | running 0, finished 1 |
| `init-fails` | no status line | `slot-app` dimmed | in `slot-before`, finished look (it has just run again and succeeded) | slab with file mark | hidden | drawn | hidden | none | hidden | running 0, finished 0 |
| `sidecar` | no status line | `slot-before` and `slot-alongside` filled, `slot-app` empty and undimmed | finished look | slab with file mark | in `slot-alongside`, green (running) | drawn | hidden | `m-logger-logs` | hidden | running 1, finished 1 |
| `app` | `statusRunning` | all three filled | finished look | slab with file mark | green | drawn | in `slot-app`, green | `m-logger-logs`, `m-nginx-pages`, `m-nginx-logs` | hidden | running 2, finished 1 |
| `shutdown` | Pod terminating: faded, struck through, no status line | all three hidden with the Pod | faded with the Pod | faded with the Pod | removed | faded with the Pod | removed | none | hidden | running 0, finished 1 |
| `ephemeral` | Pod back, ready, `statusRunning` | all three filled | finished look | slab with file mark | green | drawn | green | all three | in its place beside `c-nginx`, dashed outline, green | running 3, finished 1 |
| `recap` | as `ephemeral` | as `ephemeral` | as `ephemeral` | as `ephemeral` | as `ephemeral` | as `ephemeral` | as `ephemeral` | all three | as `ephemeral` | running 3, finished 1 |

## Motion

Beat times use the engine's values: enter 940, show 560, hide 420, move 820, pulse 560, ready 520, terminate 560,
remove 560, stamp 400, shake 480, hop 420, dim 420, plus 120 between beats that run in order. No step comes near
8000 ms.

### `one-envelope` -> `init`

1. `enter` `c-fetch`: the `fetch` cube drops into `slot-before` (940 ms).
2. `show` `pod`: the `statusInit` line ("Init:1/2") appears on the Pod's sticker (560 ms). It overlaps beat 1 and starts with it.
3. `pulse` `c-fetch`: the cube pulses once, working (560 ms), after beat 1 and a 120 ms gap.
4. `show` `file-mark`: the file mark appears on `vol-pages` (560 ms). It overlaps beat 3 and starts with it.
5. `dim` `c-fetch`: the cube goes to its finished look, grey with a check mark (420 ms), after beats 3 and 4 and a
   120 ms gap. Total about 2160 ms.

### `init` -> `init-fails`

1. `undim` `c-fetch`: the cube returns to its running look (420 ms).
2. `dim` `slot-app`: the app slot dims (420 ms). It overlaps beat 1 and starts with it.
3. `hide` `pod`: the `statusInit` line leaves the sticker (420 ms). It overlaps beat 1 and starts with it.
4. `shake` `c-fetch`: the first failed attempt (480 ms), after beat 1 and a 120 ms gap.
5. `shake` `c-fetch`: the second attempt (480 ms), after beat 4 and a 120 ms gap.
6. `dim` `c-fetch`: the cube returns to its finished look, the attempt succeeded (420 ms), after beat 5 and a 120 ms
   gap. Total about 2160 ms.

### `init-fails` -> `sidecar`

1. `enter` `c-logger`: the `logger` cube drops into `slot-alongside` (940 ms).
2. `undim` `slot-app`: the app slot returns to full opacity (420 ms). It overlaps beat 1 and starts with it.
3. `ready` `c-logger`: the cube turns green and pops (520 ms), after beat 1 and a 120 ms gap.
4. `show` `m-logger-logs`: the mount link from `vol-logs` appears (560 ms). It overlaps beat 3 and starts with it.
   Total about 1620 ms.

### `sidecar` -> `app`

1. `enter` `c-nginx`: the `nginx` cube drops into `slot-app` (940 ms).
2. `ready` `c-nginx`: the cube turns green and pops (520 ms), after beat 1 and a 120 ms gap.
3. `show` `pod`: the `statusRunning` line appears on the sticker (560 ms). It overlaps beat 2 and starts with it.
4. `show` `m-nginx-pages`: the mount link from `vol-pages` appears (560 ms). It overlaps beat 2 and starts with it.
5. `show` `m-nginx-logs`: the mount link from `vol-logs` appears (560 ms). It overlaps beat 2 and starts with it.
   Total about 1620 ms.

### `app` -> `shutdown`

1. `terminate` `c-nginx`: the app cube fades (560 ms).
2. `remove` `c-nginx`: it lifts and fades out, and its two mount links go with it (560 ms), after beat 1 and a
   120 ms gap.
3. `terminate` `c-logger`: only now does the sidecar cube fade (560 ms), after beat 2 and a 120 ms gap.
4. `remove` `c-logger`: it lifts and fades out with its mount link (560 ms), after beat 3 and a 120 ms gap.
5. `terminate` `pod`: the Pod, with its volumes and the finished `fetch`, fades and is struck through (560 ms), after
   beat 4 and a 120 ms gap. Total about 3280 ms.

### `shutdown` -> `ephemeral`

1. `show` `pod`: the Pod and everything it held at step `app` appear again in one beat: `fetch` finished, `logger` and
   `nginx` green, the three mount links, the `statusRunning` line. The Pod is ready, not terminating (560 ms).
2. `enter` `c-debug`: the dashed `debugger` cube drops in beside `c-nginx` (940 ms), after beat 1 and a 120 ms gap.
   Total about 1620 ms.

### `ephemeral` -> `recap`

1. `pulse` `pod`: the whole Pod pulses once (560 ms). Nothing else moves. Total about 560 ms.

## Counts and labels

Counts on the stage (two):

- `running`, "Containers running", limit 3.
- `done`, "Init containers finished", limit 1.

Scene label keys (texts in `en.yaml`, kept short): `pod`, `slotBefore`, `slotAlongside`, `slotApp`, `fetch`, `logger`,
`nginx`, `debugger`, `pages`, `logs`, `statusInit`, `statusRunning`.

## Must not show

- The init container running at the same time as the app.
- The sidecar listed under "containers".
- The debugger being restarted or removed.
- A Service.

## Reduced motion and small screens

Each step's still state has to say which slot holds which cube and its state (running, finished, dashed), without any
animation. The counts line carries running and finished.

- `one-envelope`: Pod open, three empty labelled slots, two volumes, no cube; running 0, finished 0.
- `init`: `fetch` in `before`, finished look, file mark on `pages`; status `Init:1/2`; running 0, finished 1.
- `init-fails`: the same picture as `init` without the status line, with `app` dimmed; the text and the counts line carry the failing.
- `sidecar`: `fetch` finished in `before`, `logger` green in `alongside` with its link to `logs`; running 1, finished 1.
- `app`: all three slots filled, `nginx` green in `app` with two links; status `Running`; running 2, finished 1.
- `shutdown`: no cube, the Pod faded and struck through; running 0, finished 1.
- `ephemeral`: as `app`, plus a dashed `debugger` beside `nginx`; running 3, finished 1.
- `recap`: the same as `ephemeral`.

Where numbered markers replace stickers, the caption list repeats each sticker: the Pod and its status, the three slot
names, the container names, the volume names, and "dashed" for the debugger.
