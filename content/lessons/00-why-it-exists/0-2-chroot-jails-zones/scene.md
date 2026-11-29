# Scene brief: 0.2 chroot, jails and zones

The three apps of lesson 0.1 stay on stage for the whole lesson, now on one server with one operating system. Walls are
added one at a time and the reader counts the tiles that are shared (one set, in the middle) against the tiles that
are private (three sets, one under each app). No Kubernetes object, icon or virtual machine appears.

## Actors

| id | what it is | box kind | icon | sticker (label key) |
|---|---|---|---|---|
| `server` | the physical server | `node` (a wide low plate) | none: the `node` icon is the Kubernetes Node icon and this is not a Kubernetes node | Server (`server`) |
| `os` | the one operating system: a band along the server's front edge | band, as the Node band | none | one operating system (`os`) |
| `app-a`, `app-b`, `app-c` | application processes | NEW `app` (the kind lesson 0.1 asks for) | none | App A (`appA`), App B (`appB`), App C (`appC`) |
| `files-shared` | the one file tree all three apps share | `config` | none | files (`files`) |
| `procs-shared` | the one process list all three apps share | `ghost`-outlined plain tile | none | processes (`processes`) |
| `net-shared` | the one network address all three apps share | `network` | none | network address (`network`) |
| `files-a`, `files-b`, `files-c` | a private file tree, one per app | `config`, smaller | none | files (`files`) |
| `procs-a`, `procs-b`, `procs-c` | a private process list, one per app | `ghost`-outlined plain tile, smaller | none | processes (`processes`) |
| `net-a`, `net-b`, `net-c` | a private network address, one per app | `network`, smaller | none | network address (`network`) |
| `wall-a`, `wall-b`, `wall-c` | an outline around one app and its three private tiles | NEW `boundary` | none | jail (`jail`) at `jail`; zone (`zone`) from `zones` |
| `meter-a`, `meter-b`, `meter-c` | a small resource-limit mark on each zone | small flat bar on the wall, no kind of its own | none | limit (`limit`) |

NEW kind `app`: no existing kind means "a plain process outside Kubernetes". `container` and `pod` would be wrong, because this lesson comes before containers and Pods. It is the same kind lesson 0.1 asks for.

NEW kind `boundary`: no existing kind draws an isolation wall inside one operating system. Every kind in `BOX_KINDS` is an object with a role in Kubernetes or a solid block; a boundary is an outline around other actors, not a block, and `ghost` already means "an empty slot".

No new icon is needed.

## Layout

Floor about 12 by 8 tiles. Units are grid tiles, x to the right, y towards the viewer. Heights are for the artist to tune. Three columns, centred at x 2, 6 and 10 (call the centre of a column `cx`).

- `server`: plate at x 0, y 0, size 12 by 8, height about 0.4.
- `os`: band along the front edge, x 0 to 12, y 7.0 to 7.6, low, with its sticker.
- Apps: 1.2 by 1.2 each at y 1.0. `app-a` x 1.4, `app-b` x 5.4, `app-c` x 9.4 (x is `cx` minus 0.6).
- Private tiles, each 0.8 by 0.8, on the row y 3.0 under each app: files at x `cx` minus 1.3, processes at `cx` minus 0.4, network at `cx` plus 0.5. They exist only from the step that introduces them.
- Shared tiles, each 1.2 by 1.2, on the row y 4.6, in the middle of the plate: `files-shared` x 3.7, `procs-shared` x 5.4, `net-shared` x 7.1.
- Walls: an outline 3.4 wide and 3.4 deep at x `cx` minus 1.7, y 0.6, enclosing the app and its private row. They stop above the shared row.
- Meters: 0.9 wide, 0.3 deep, flat, inside each wall at x `cx` plus 0.7, y 1.3, beside the app.
- Links, all `mount` style (solid, 2px): at `one-os`, nine links, from each shared tile to each of the three apps. At `chroot` and `chroot-limits`, each private files tile links to its own app, and each of the six remaining shared links (processes, network) still runs to all three apps. From `jail`, each app links to its own three private tiles and no shared link remains.

## Steps

"absent" means not on stage.

| step | server and os | apps | shared tiles | private tiles | links | walls | meters |
|---|---|---|---|---|---|---|---|
| `one-os` | on stage, band on its front edge | three apps, full colour | files, processes and network, all on stage | absent | nine: every app to every shared tile | absent | absent |
| `chroot` | as above | as above | files absent; processes and network on stage | `files-a`, `files-b`, `files-c`, one under each app | each app to its own files tile; each app to processes and network (six) | absent | absent |
| `chroot-limits` | as above | `app-b` shaking at the start, then at rest | processes and network on stage, each pulsed once | three files tiles | as `chroot` | absent | absent |
| `jail` | as above | as above | absent | files, processes and network under each app, nine in all | each app to its own three tiles | on stage, one around each app and its tiles, sticker "jail" | absent |
| `zones` | band pulsed once | as above | absent | nine, as above | as `jail` | on stage, sticker "zone" in place of "jail" | on stage, one per wall |
| `recap` | as `zones` | as above | absent | as above | as `jail` | as `zones`, each pulsed once | on stage |

## Motion

All durations use the engine values: enter 940, show 560, hide 420, move 820, pulse 560, stamp 400, shake 480, plus 120 between sequential beats. Every step stays under 8000 ms.

### `one-os` -> `chroot`

1. `hide` `files-shared`: the one shared file tree goes away, 420 ms. Starts at 0.
2. `enter` `files-a`: App A's own files, 940 ms. Starts at 0 and overlaps beat 1. Ends at 940 ms.
3. `enter` `files-b`: App B's own files, 940 ms. Starts at 1060 ms, after beat 2. Ends at 2000 ms.
4. `enter` `files-c`: App C's own files, 940 ms. Starts at 2120 ms, after beat 3. Ends at 3060 ms.

The shared links to `files-shared` leave with it (fade out with beat 1), and each private files tile fades in its link to its own app with its `enter`.

### `chroot` -> `chroot-limits`

1. `shake` `app-b`: it still reaches what is shared, 480 ms. Starts at 0.
2. `pulse` `procs-shared`: still shared, 560 ms. Starts at 600 ms, after beat 1.
3. `pulse` `net-shared`: still shared, 560 ms. Starts at 600 ms and overlaps beat 2. Ends at 1160 ms.

### `chroot-limits` -> `jail`

1. `hide` `procs-shared`: 420 ms. Starts at 0.
2. `hide` `net-shared`: 420 ms. Starts at 0 and overlaps beat 1. Ends at 420 ms.
3. `enter` `procs-a`, 940 ms. Starts at 540 ms, after beats 1 and 2.
4. `enter` `procs-b`, 940 ms. Starts at 840 ms. Overlaps beat 3.
5. `enter` `procs-c`, 940 ms. Starts at 1140 ms. Overlaps beats 3 and 4.
6. `enter` `net-a`, 940 ms. Starts at 1440 ms. Overlaps beats 4 and 5.
7. `enter` `net-b`, 940 ms. Starts at 1740 ms. Overlaps beats 5 and 6.
8. `enter` `net-c`, 940 ms. Starts at 2040 ms. Overlaps beats 6 and 7. Ends at 2980 ms.
9. `show` `wall-a`, 560 ms. Starts at 3100 ms, after beat 8.
10. `show` `wall-b`, 560 ms. Starts at 3100 ms and overlaps beat 9.
11. `show` `wall-c`, 560 ms. Starts at 3100 ms and overlaps beats 9 and 10. Ends at 3660 ms.
12. `stamp` `wall-a`: the sticker "jail", 400 ms. Starts at 3780 ms, after beat 11.
13. `stamp` `wall-b`: the sticker "jail", 400 ms. Starts at 3780 ms and overlaps beat 12.
14. `stamp` `wall-c`: the sticker "jail", 400 ms. Starts at 3780 ms and overlaps beats 12 and 13. Ends at 4180 ms.

The shared links to `procs-shared` and `net-shared` leave with beats 1 and 2, and each app's links to its own tiles appear with the tiles.

### `jail` -> `zones`

1. `stamp` `wall-a`: the sticker changes from "jail" to "zone", 400 ms. Starts at 0.
2. `stamp` `wall-b`: the same, 400 ms. Starts at 0 and overlaps beat 1.
3. `stamp` `wall-c`: the same, 400 ms. Starts at 0 and overlaps beats 1 and 2. Ends at 400 ms.
4. `show` `meter-a`, 560 ms. Starts at 520 ms, after beat 3.
5. `show` `meter-b`, 560 ms. Starts at 520 ms and overlaps beat 4.
6. `show` `meter-c`, 560 ms. Starts at 520 ms and overlaps beats 4 and 5. Ends at 1080 ms.
7. `pulse` `os`: every zone runs on the one operating system, 560 ms. Starts at 1200 ms, after beat 6. Ends at 1760 ms.

### `zones` -> `recap`

1. `pulse` `wall-a`, 560 ms. Starts at 0.
2. `pulse` `wall-b`, 560 ms. Starts at 680 ms, after beat 1.
3. `pulse` `wall-c`, 560 ms. Starts at 1360 ms, after beat 2. Ends at 1920 ms.

## Counts and labels

Three counts on the stage, in this order. None has a floor. The operating systems count has a limit of 1.

- apps (`apps`): 3 at every step.
- operating systems (`os`, limit 1): 1 at every step.
- private views (`views`, files, processes, network address): 0, 1, 1, 3, 3, 3.

Scene labels: `server` = Server, `os` = one operating system, `appA` = App A, `appB` = App B, `appC` = App C, `files` = files, `processes` = processes, `network` = network address, `jail` = jail, `zone` = zone, `limit` = limit.

## Must not show

- A second operating system or kernel, or a guest operating system under any app.
- Virtual machines, containers, Pods, or any Kubernetes icon or object.
- Linux namespaces or cgroups, by name or by a drawn equivalent.
- Exact resource numbers on the meters. A meter is a bar with no scale and no figure.

## Reduced motion and small screens

Each step's state alone must read. A reader with no animation, or with numbered markers in place of stickers, counts the tiles that are shared (one set, in the middle) and the tiles that are private (three, one under each app):

- `one-os`: one plate and one band, three apps, three shared tiles in the middle, no private tile.
- `chroot`: three private files tiles, one under each app; processes and network still shared in the middle.
- `chroot-limits`: the same picture; the processes and network tiles are the ones still in the middle.
- `jail`: no shared tile; nine private tiles, three under each app, and a wall around each app and its tiles.
- `zones`: as `jail`, each wall marked zone, a meter on each wall.
- `recap`: as `zones`.

The counts line carries apps, operating systems and private views at every step, so the numbers do not depend on the stickers or on the motion.
