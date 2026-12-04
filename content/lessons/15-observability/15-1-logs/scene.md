# Scene brief: 15.1 Logs

## Actors

| id | What it is | Box kind | Icon | Sticker |
|---|---|---|---|---|
| `node` | The node plate; the cluster's side of the picture | `node` | `node` | `node` |
| `pod-web` | Pod web, the first of three web Pods; holds `c-web` | `pod` | `pod` | `web` |
| `pod-web-b`, `pod-web-c` | The other two web Pods, drawn like `pod-web`, without containers | `pod` | `pod` | none |
| `c-web` | The container inside `pod-web`; it prints the line | `container` | none | none |
| `pipe` | The pipe the line travels in, built segment by segment. Segments: `s-in` (container to the joint, then on to kubectl), `s-branch` (from `c-tail` to the lane) and `s-out` (agent to store). Beads of text ride in it | `pipe` (NEW) | none | `stdout` on `s-in` |
| `file` | The log file on the node, a joint of the pipe. Drawn as one slab, later two (the second beginning after the restart) | `storage` | none | `logFile`; `restarted` on the second slab |
| `kubectl` | The reader of the pipe, outside the cluster edge | `app` (NEW) | none | `kubectl` |
| `previous` | A small tag beside the kubectl link | sticker only | none | `previous` |
| `flags` | A row of chips under `kubectl` | sticker chips | none | `flags` (one chip row) |
| `pod-orders` | Pod orders, open so its containers show | `pod` | `pod` | `orders` |
| `c-api` | The `api` container: writes into the folder | `container` | none | `api` |
| `c-tail` | The `log-tail` sidecar: reads the folder, prints to its stdout | `container` | none | `logTail` |
| `folder` | The shared directory, mounted by both containers | `storage` | `vol` (NEW) | `emptyDir`, second line `sharedFolder` |
| `file-o` | The node's log file for `c-tail`'s stream; a joint on `s-branch` | `storage` | none | `logFile` |
| `agent` | The node's logging agent | `controller` | `ds` | `loggingAgent` |
| `store` | The log store, outside the cluster edge | `storage` | none | `logStore` |
| `edge` | The line between the cluster and the outside | `boundary` (NEW, already asked for) | none | `clusterEdge` |
| `bead` | A bead of text riding the pipe (`order placed` once Pod `orders` is shown) (a runtime flow, not an actor that the engine moves) | sticker only | none | `orderPlaced` |

NEW kind `pipe`: a line that carries beads of text from a source to readers, extended segment by segment, with a joint
where a file sits. No existing kind or link style does this: `owner`, `selector` and `mount` are links that connect
objects, not a channel something travels in. If the engine prefers, reuse lesson 12.9's conveyor.

NEW kind `app`: already asked for in earlier lessons: the program that reads the pipe (kubectl). No existing kind is
software that runs outside the cluster.

NEW kind `boundary`: already asked for in earlier lessons: the cluster edge. Nothing existing marks inside against
outside.

NEW icon `vol`: already asked for in earlier lessons: the community volume icon for `folder`. No existing icon
(`pvc`, `pv`, `sc`) says "a Pod's own volume".

Links: `mount` (solid) from `folder` to `c-api` and from `folder` to `c-tail`; `selector` (dashed) from `kubectl` to
`c-tail` at `sidecar-read`; `selector` (dashed) from `agent` to `file` and to `file-o`.

## Layout

Grid tiles, x to the right, y towards the viewer. The scene spans 12 by 8 tiles, so it fits a phone. Positions are
absolute.

- `node`: at (0.3, 2.3), size 8.0 by 5.4.
- `edge`: a vertical line at x 8.5, from y 0.3 to 7.7. `clusterEdge` sticker at its top.
- `pod-web`: at (0.6, 2.8), size 1.4 by 1.6. `c-web`: at (0.8, 3.2), size 1 by 1. `pod-web-b`: at (2.2, 2.8). `pod-web-c`: at (3.8, 2.8), same size.
- `pipe`, the lane: runs along y 4.9. `s-in` starts at the bottom of `c-web` (1.3, 4.4), goes down to y 4.9, east to x 8.0, up to y 1.1, then east to `kubectl`. Pods b and c feed the lane from their bottoms at x 2.9 and 4.5.
- `file`: at (5.4, 4.5), size 1.6 by 0.8, straddling the lane. The second slab sits in front of it, at (5.6, 4.9), 1.6 by 0.5.
- `kubectl`: at (8.8, 0.5), size 3.0 by 1.2. `previous` tag: under its left end at (8.8, 1.7). `flags` chips: a row at (8.8, 1.9), 3.0 by 0.5.
- `pod-orders`: at (0.6, 5.7), size 4.6 by 1.8. `c-api`: at (0.9, 6.2), size 1 by 1. `folder`: at (2.2, 6.3), size 1.2 by 0.8. `c-tail`: at (3.9, 6.2), size 1 by 1.
- `s-branch`: from the right of `c-tail` (4.9, 6.7) east along y 6.7 to x 8.0, then up to the lane at (8.0, 4.9). `file-o`: at (5.6, 6.35), size 1.4 by 0.7, a joint on it.
- `agent`: at (5.6, 5.4), size 1.6 by 0.8, between `file` above and `file-o` below.
- `store`: at (8.8, 4.9), size 3.0 by 1.8, outside the edge. `s-out`: from the right of `agent` (7.2, 5.8) east to the left of `store` (8.8, 5.8). It crosses the up-turn of `s-branch` at x 8.0: draw the crossing with a small gap in `s-branch`.
- Only one node is drawn. The text says "on every node"; the sticker `loggingAgent` and the text carry that.
- Stickers: `node` at the plate's left; `web` and `orders` above their Pods; `stdout` above `s-in`; the others as in Actors.

## Steps

"hidden" means not drawn. Counts are survives / copies.

| step | `pod-web`, `c-web` | `pod-web-b`, `pod-web-c` | `pipe`, `file` | `kubectl`, `previous`, `flags` | `pod-orders`, `c-api`, `folder`, `c-tail` | `file-o`, `agent`, `store` | counts |
|---|---|---|---|---|---|---|---|
| `stdout` | drawn, ready, `c-web` prints | hidden | `s-in` drawn as one straight segment from `c-web` to kubectl; no file; one bead travels | `kubectl` drawn; `previous`, `flags` hidden | hidden | hidden | 0 / 1 |
| `node-file` | drawn, `c-web` has restarted | hidden | `s-in` split at the joint; `file` drawn with a second slab, `restarted` | `kubectl` drawn; `previous` drawn; `flags` hidden | hidden | hidden | 1 / 1 |
| `flags` | drawn | drawn, ready | `s-in` carries beads from all three Pods; `file` drawn | `kubectl` drawn; `flags` drawn; `previous` hidden | hidden | hidden | 1 / 1 |
| `file-app` | dimmed | dimmed | `s-in` dimmed; `s-branch` drawn from `c-tail` to the lane; a bead runs `c-api` to `folder` to `c-tail` to the pipe | `kubectl` drawn; `flags` hidden | drawn, `c-api` and `c-tail` with their mount links to `folder` | hidden | 1 / 1 |
| `sidecar-read` | dimmed | dimmed | `s-branch` drawn | `kubectl` drawn; `selector` link to `c-tail`; `order placed` in its view | drawn | hidden | 1 / 1 |
| `lost` | dimmed | dimmed | `s-branch` hidden | `kubectl` drawn; link hidden | removed | `file-o` removed, with a `deleted` sticker where it was | 1 / 1 |
| `collect` | undimmed; `pod-web-b` removed at the end | `pod-web-b` removed; `pod-web-c` drawn | `s-in` drawn; `s-out` drawn | `kubectl` drawn | hidden | `agent` and `store` drawn; `agent` links to `file`; beads in `store` | 3 / 3 |
| `recap` | drawn | `pod-web-c` drawn | `s-in` and `s-out` drawn | `kubectl` drawn | hidden | `agent`, `store` drawn; the beads of the removed Pod stay in `store` | 3 / 3 |

## Motion

Beat times use the engine's values: enter 940, show 560, hide 420, move 820, pulse 560, ready 520, terminate 560,
remove 560, stamp 400, shake 480, hop 420, dim 420, plus 120 between beats that run in order. A bead's flow is a
runtime effect, not an engine action; allow about 900 ms. No step comes near 8000 ms.

### Opening of `stdout`

This is how `stdout` plays when it is first reached, since no step comes before it.

1. `enter` `node`: the node plate drops in, with `edge` (940 ms).
2. `enter` `pod-web`: the Pod and its container drop in on the plate (940 ms), after beat 1 and a 120 ms gap.
3. `enter` `kubectl`: the kubectl block drops in outside the edge (940 ms). It starts with beat 2 and overlaps it.
4. `show` `pipe`: the pipe is drawn from the container to kubectl (560 ms), after beats 2 and 3 and a 120 ms gap. A bead of text (a log line) then runs down it (about 900 ms). Total about 3.4 s.

### `stdout` -> `node-file`

1. `show` `file`: the file appears as a joint in the lane, and the pipe's one segment becomes two (560 ms).
2. `dim` `c-web`: the container goes dark, as it does when it restarts (420 ms), after beat 1 and a 120 ms gap.
3. `undim` `c-web`: the container is back (420 ms), after beat 2 and a 120 ms gap.
4. `pulse` `file`: the file is still there, unchanged (560 ms). It starts with beat 3 and overlaps it.
5. `show` `file`: the second slab begins in front of the first, with `restarted` (560 ms), after beats 3 and 4 and a 120 ms gap.
6. `show` `previous`: the `--previous` tag appears by kubectl (560 ms). It starts with beat 5 and overlaps it. Total about 2.9 s.

### `node-file` -> `flags`

1. `hide` `previous`: the tag goes (420 ms).
2. `show` `pod-web-b`: the second web Pod appears (560 ms), after beat 1 and a 120 ms gap.
3. `show` `pod-web-c`: the third web Pod appears (560 ms). It starts with beat 2 and overlaps it.
4. `show` `flags`: the flag chips appear under kubectl (560 ms), after beats 2 and 3 and a 120 ms gap.
5. `pulse` `kubectl`: its view takes in the merged lines (560 ms), after beat 4 and a 120 ms gap. Three beads, one from each Pod, flow down the pipe and merge (about 900 ms); the flow runs with this beat. Total about 3.0 s.

### `flags` -> `file-app`

1. `hide` `flags`: the chips go (420 ms).
2. `dim` `pod-web`: the web Pods and their pipe go to 0.4 (420 ms). `dim` `pod-web-b` and `dim` `pod-web-c` start with it and overlap it.
3. `enter` `pod-orders`: the Pod orders drops in below, with `c-api` and `folder` in it (940 ms), after beats 1 and 2 and a 120 ms gap.
4. `pulse` `c-api`: the container writes a bead into the folder, not into the pipe (560 ms), after beat 3 and a 120 ms gap.
5. `enter` `c-tail`: the sidecar drops in next to the folder (940 ms), after beat 4 and a 120 ms gap.
6. `show` `pipe`: `s-branch` is drawn from the sidecar to the lane, with `file-o` as its joint (560 ms). It starts with beat 5 and overlaps it.
7. `pulse` `c-tail`: the sidecar reads the bead from the folder and pushes it into the pipe (560 ms), after beats 5 and 6 and a 120 ms gap. The bead's flow runs with this beat. Total about 5.2 s.

### `file-app` -> `sidecar-read`

1. `show` `kubectl`: a dashed `selector` link grows from kubectl to `c-tail` (560 ms).
2. `pulse` `kubectl`: `order placed` appears in kubectl's view (560 ms), after beat 1 and a 120 ms gap. Total about 1.3 s.

### `sidecar-read` -> `lost`

1. `terminate` `pod-orders`: the Pod is deleted and fades (560 ms).
2. `remove` `pod-orders`: the Pod, its containers and the folder lift and go (560 ms), after beat 1 and a 120 ms gap.
3. `remove` `file-o`: the sidecar's log file on the node vanishes with the Pod, with the `deleted` sticker where it was (560 ms). It starts with beat 2 and overlaps it.
4. `hide` `kubectl`: the link to `c-tail` goes (420 ms), after beats 2 and 3 and a 120 ms gap. Total about 2.3 s.

### `lost` -> `collect`

1. `undim` `pod-web`: the web Pods and their pipe come back to full strength (420 ms). `undim` `pod-web-b` and `undim` `pod-web-c` start with it and overlap it.
2. `enter` `agent`: the logging agent drops onto the node plate (940 ms), after beat 1 and a 120 ms gap.
3. `enter` `store`: the log store drops in outside the edge (940 ms). It starts with beat 2 and overlaps it.
4. `show` `pipe`: `s-out` is drawn from the agent to the store, across the edge (560 ms), after beats 2 and 3 and a 120 ms gap. Beads of the files' lines flow out to the store (about 900 ms); the flow runs with this beat.
5. `terminate` `pod-web-b`: a Pod is deleted (560 ms), after beat 4 and a 120 ms gap.
6. `remove` `pod-web-b`: the Pod goes, and its lines stay in the store (560 ms), after beat 5 and a 120 ms gap. Total about 5.2 s.

### `collect` -> `recap`

1. `pulse` `pipe`: the whole pipe pulses once, from the container to the store (560 ms). Nothing else changes.

## Counts and labels

Two counts on the stage, both with a limit of 3:

- `survives`, "Things the line survives": limit 3.
- `hops`, shown as `copies`, "Places the line has been copied to": limit 3.

Scene labels: `node`, `web`, `orders`, `api`, `logTail`, `stdout`, `logFile`, `kubectl`, `previous`, `flags`,
`emptyDir`, `sharedFolder`, `loggingAgent`, `logStore`, `deleted`, `restarted`, `orderPlaced`, `clusterEdge`.

## Must not show

- `kubectl` reading from `store`: kubectl's link always ends at the pipe or at `c-tail`, never at the store.
- The application's file read by kubectl without a sidecar: no link from kubectl to `c-api` or to `folder`.
- Logs surviving the deletion of a Pod before step `collect`: at `lost`, the file leaves with the Pod, and no copy of
  its lines is drawn anywhere.

## Reduced motion and small screens

Each step still shows the pipe's segments, where the line currently exists and what was just deleted.

- `stdout`: one segment from the container to kubectl, a log line at the container and at kubectl.
- `node-file`: two segments with the file between them; two slabs and `restarted` show the restart did not remove it.
- `flags`: three Pods feed the pipe, and the chips sit on kubectl.
- `file-app`: the line exists only in the folder and in the sidecar; the pipe from the web Pods is dimmed.
- `sidecar-read`: the line is in the sidecar's pipe and in kubectl's view.
- `lost`: Pod `orders` and its file are gone, and the `deleted` sticker marks the place; no other copy exists.
- `collect`: the line exists in the files and in the store; the removed Pod's lines remain in the store.
- `recap`: the full pipe, with the store holding the lines of a removed Pod.
