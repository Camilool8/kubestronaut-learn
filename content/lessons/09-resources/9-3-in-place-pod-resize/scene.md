# Scene brief: 9.3 In-place Pod resize

The Pod of lesson 9.1 stays on one node for the whole lesson. One thing is added to it: a restart counter on the container. Two columns of numbers stand next to the Pod, `asked` (spec) and `running with` (status). A resize changes the left column first, and the right column follows or does not. Three resizes are tried: CPU up, memory up, and a CPU request no node could hold. The reader counts restarts.

## Actors

| id | what it is | box kind | icon | sticker |
|---|---|---|---|---|
| `node` | the machine the Pod stands on | `node` | `node` | `Node` |
| `pod-api` | the Pod `api` | `pod` | `pod` | `Pod` / `api` |
| `c-api` | the container inside the Pod | `container` | none | the `counter` sticker |
| `counter` | restart counter, a sticker on `c-api` | sticker | none | `restarts N` |
| `cols` | NEW mini-table (already asked for): columns `asked` and `running with`, rows `cpu` and `memory` | mini-table | none | column and row names; the cells hold the numbers |
| `gauge-cpu` | NEW gauge (9.1): the node's CPU, with a ceiling marker that moves | gauge | none | `cpu` |
| `kubelet` | the node agent that grants and applies a resize | `controller` | none | `kubelet`, on the node |
| `badge-qos` | three small stickers, shown at `limits` | sticker | none | `Guaranteed`, `Burstable`, `BestEffort`; `locked` on the active one |

New elements:

- `mini-table`: asked for in an earlier lesson, reused here with two columns and two rows. No box kind shows two numbers side by side for one object.
- `gauge` (NEW, also needed by 9.1): no existing kind draws a bounded number whose ceiling moves. The ceiling marker is what moves at `resize-cpu`.
- No new box kind and no new icon. `c-api` uses the `container` kind with no icon, as a container does elsewhere.

## Layout

Grid tiles, x to the right, y towards the front. The scene spans about 12 by 8 tiles.

- `node`: at (0, 0), 12 x 6, the plate everything stands on. `kubelet` sits on its front edge at (0.8, 5), 2 x 0.8, with its sticker.
- `pod-api`: at (1, 1.5), 3 x 3. `c-api` stands inside it at (1.75, 2.25), 1.5 x 1.5. `counter` is the sticker on `c-api`.
- `cols`: at (5, 1.5), 3.5 x 2.5, flat on the node, to the right of the Pod. Columns left to right: `asked`, `running with`. Rows: `cpu`, `memory`.
- `gauge-cpu`: at (9.5, 1), 1.5 x 4, at the right of the node, a vertical bar of 1000m with the ceiling marker.
- `badge-qos`: three stickers in a row at (1, 6.5), 6 x 1, in front of the node, under the Pod.
- Links: none. Nothing is owned or selected in this lesson.

## Steps

| step | node, pod-api, c-api | counter | cols `asked` | cols `running with` | gauge-cpu | kubelet | condition sticker | badge-qos |
|---|---|---|---|---|---|---|---|---|
| `before` | Pod on the node, container ready | `restarts 0` | cpu 250m, memory 64Mi | cpu 250m, memory 64Mi | ceiling at 250m | visible | none | hidden |
| `resize-cpu` | same | `restarts 0` | cpu 500m, memory 64Mi | cpu 500m, memory 64Mi (follows a beat later) | ceiling at 500m | pulsed once | none | hidden |
| `no-restart` | same, container does not blink | `restarts 0`, pulsed | cpu 500m, memory 64Mi | cpu 500m, memory 64Mi | ceiling at 500m | visible | none | hidden |
| `resize-memory` | same Pod outline; container blinks once | `restarts 1` | cpu 500m, memory 128Mi | cpu 500m, memory 128Mi | ceiling at 500m | pulsed once | none | hidden |
| `cannot` | same | `restarts 1` | cpu 500m, memory 128Mi (the ask is refused; the cell shakes and keeps its value) | cpu 500m, memory 128Mi (unchanged) | ceiling at 500m | visible | none | hidden |
| `limits` | same | `restarts 1` | cpu 500m, memory 128Mi | cpu 500m, memory 128Mi | ceiling at 500m | visible | hidden | three badges, lock on `Guaranteed` |
| `recap` | same | `restarts 1` | cpu 500m, memory 128Mi | cpu 500m, memory 128Mi | ceiling at 500m | visible | none | hidden |

At `cannot` the request is for 64 whole CPUs and is refused, so `asked` never shows 64: the cell keeps `500m`.

## Motion

Beats run in order, 120 ms apart, unless a beat is said to overlap the one before it. A cell "changes" by setting its new value in the scene's render at the start of the beat; the beat's `pulse` draws the eye to it.

### `before` -> `resize-cpu`

1. `pulse` `cols`, the `asked` cpu cell: it changes from 250m to 500m. The wish changes first.
2. `pulse` `kubelet`: the node agent picks up the change.
3. `pulse` `cols`, the `running with` cpu cell: it changes from 250m to 500m. The status follows.
4. `move` `gauge-cpu`, the ceiling marker: it rises from 250m to 500m. Overlaps beat 3.

Longest path about 2200 ms.

### `resize-cpu` -> `no-restart`

1. `pulse` `counter`: it reads `restarts 0` and stays 0. `c-api` does not blink.

### `no-restart` -> `resize-memory`

1. `pulse` `cols`, the `asked` memory cell: it changes from 64Mi to 128Mi.
2. `pulse` `kubelet`: the node agent picks up the change.
3. `terminate` `c-api`: the container fades while it restarts. `pod-api` does not move or fade.
4. `ready` `c-api`: the container's light pops as it runs again.
5. `pulse` `counter`: it changes from `restarts 0` to `restarts 1`. Overlaps beat 4.
6. `pulse` `cols`, the `running with` memory cell: it changes from 64Mi to 128Mi.

Longest path about 3300 ms.

### `resize-memory` -> `cannot`

1. `shake` `cols`, the `asked` cpu cell: the ask for 64 CPUs is refused and the cell keeps 500m. Neither column changes.

Longest path about 600 ms.

### `cannot` -> `limits`

1. `show` `badge-qos`: the three QoS badges appear.
2. `stamp` the lock (`locked`) on the `Guaranteed` badge: the active class cannot change.

Longest path about 1700 ms.

### `limits` -> `recap`

1. `hide` `badge-qos`: the badges leave.

Longest path about 300 ms.

## Counts and labels

Counts on the stage (two):

- `cpu`, CPU the container runs with, in millicores, limit 1000m. It follows the `running with` column, so it is 250 at `before`, then 500.
- `restarts`, container restarts, limit 1.

Scene labels: `node`, `pod`, `api`, `asked`, `runningWith`, `cpu`, `memory`, `restarts` (with `{n}`), `kubelet`, `infeasible`, `deferred`, `guaranteed`, `burstable`, `bestEffort`, `locked`. `infeasible` and `deferred` are kept for stickers that say `Infeasible` and `Deferred`; no step draws them.

## Must not show

- The Pod being deleted or recreated.
- The Pod moving to another node.
- The `running with` column changing before the `asked` column.

## Reduced motion and small screens

Every step still shows both columns, the restart counter and any condition sticker.

- `before`: both columns equal, counter 0.
- `resize-cpu`: both columns at cpu 500m, counter 0.
- `no-restart`: the same, counter 0.
- `resize-memory`: both columns at memory 128Mi, counter 1.
- `cannot`: `asked` cpu 500m, `running with` cpu 500m, counter 1, no sticker; the caption says the ask was refused.
- `limits`: the three QoS badges with the lock on `Guaranteed`, both columns and counter still visible.
- `recap`: both columns at cpu 500m and memory 128Mi, counter 1.

With numbered markers in place of stickers, the counter and the three badges each get a marker and a caption line.
