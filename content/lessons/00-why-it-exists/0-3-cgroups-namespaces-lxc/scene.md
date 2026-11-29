# Scene brief: 0.3 Google's "containers" become cgroups; namespaces; LXC

One ordinary process stays in the middle of the stage for the whole lesson. A band (how much) and a set of rings (what it sees) are added around it, one step at a time. No Kubernetes object, no command, no Docker.

## Actors

| id | what it is | box kind | icon | sticker (label key) |
|---|---|---|---|---|
| `kernel` | the Linux kernel of one machine | `node` (a wide low plate) | none: the `node` icon is the Kubernetes Node icon and this is not a Kubernetes node | Linux kernel (`kernel`) |
| `proc` | the one process | NEW `app` | none | process (`process`) |
| `res-cpu` | resource tile: CPU and memory | `storage` | none | CPU and memory (`cpuMem`) |
| `res-procs` | resource tile: the process list | `ghost`, outlined | none | process list (`procList`) |
| `res-net` | resource tile: the network | `network` | none | network (`network`) |
| `cgroup` | a band around `proc`, drawn solid | NEW `boundary` | none | cgroup (`cgroup`) |
| `limit` | a limit mark on `res-cpu` | mark on `res-cpu`, not a box | none | limit (`limit`), text "limit" |
| `ns` | a set of thin rings around `proc`, one per namespace type, drawn as one actor with a count | NEW `boundary`, drawn thin | none | namespaces (`namespaces`) |
| `lxc` | the userspace tool, outside the plate | `controller` | none | LXC (`lxc`) |
| `outline` | a dashed outline around `proc`, `ns` and `cgroup` | `ghost` | none | container (`container`) |
| links | `proc` to each of the three tiles; `lxc` to `cgroup`; `lxc` to `ns` | existing link styles | none | none |

NEW kind `app`: the same new kind lessons 0.1 and 0.2 ask for. No existing kind means "a plain process outside Kubernetes". `container` and `pod` would both be wrong here: this lesson is about what a container is made of, and a container-kind cube would be the thing it says does not exist.

NEW kind `boundary`: the same new kind lesson 0.2 asks for. No existing kind means "a line drawn around something to limit it". `ghost` is a dashed empty slot and reads as "nothing here", and `set` is a slab that holds Pods. The cgroup band is drawn solid and the namespace rings thin, so the two read as different things.

No new icon is needed.

Links: `proc` to the three tiles uses the `mount` style (solid, a thing in use). `lxc` to `cgroup` and to `ns` uses the `owner` style (dotted, from the one that acts to what it drives); the links pulse while LXC acts, as in 4.4.

## Layout

Floor about 12 by 8 tiles. Units are grid tiles, x to the right, y towards the viewer. Heights are for the artist to tune.

- `kernel`: plate at x 0, y 1.6, size 9.3 by 5.8, height about 0.4.
- `proc`: 1.0 by 1.0 at x 4.5, y 4.2, standing on the plate (centre x 5.0, y 4.7). It does not move.
- `res-cpu`: wide tile 2.6 by 0.8 at x 0.3, y 2.2. Does not move.
- `res-procs`: wide tile 2.1 by 0.8 at x 6.9, y 2.2 until `namespaces`; from `namespaces` on, a private copy drawn at about 70% scale at x 3.35, y 3.3 (inside the rings).
- `res-net`: wide tile 2.4 by 0.8 at x 3.4, y 6.2 until `namespaces`; from `namespaces` on, a private copy at about 70% scale at x 3.35, y 5.6 (inside the rings).
- `cgroup`: band 2.0 by 1.8 around `proc`, at x 4.0, y 3.8, low, solid.
- `ns`: thin rings, 3.6 by 3.0 at x 3.2, y 3.2 (centre x 5.0, y 4.7), eight stacked hairline rings, one per namespace type, close together. The rings do not cover `res-cpu`, and the private tile copies sit inside them clear of the cgroup band.
- `limit`: a small mark on the top face of `res-cpu`, at its right end.
- `lxc`: block 1.8 by 1.4 at x 10.2, y 4.0, outside the plate, with its sticker.
- `outline`: dashed rounded outline 4.0 by 3.4 at x 3.0, y 3.0, just outside the rings. It must not hide a sticker.
- Links: `proc` to `res-cpu`, `res-procs` and `res-net` from step one (from `namespaces` on, the last two end at the private copies). `lxc` to `cgroup` and `lxc` to `ns` from `lxc`, crossing the plate's right edge.

The artist adjusts exact positions so that the rings, band and private tiles stay clear of one another.

## Steps

"absent" means not on stage.

| step | kernel | proc | res-cpu | res-procs | res-net | cgroup | limit | ns | lxc | outline |
|---|---|---|---|---|---|---|---|---|---|---|
| `plain-process` | on stage | on the plate, centre | full size, no mark | full size, outer position | full size, outer position | absent | absent | absent | absent | absent |
| `cgroups` | as above | as above, inside the band | as above, with the limit mark | as above | as above | closed around `proc` | on `res-cpu` | absent | absent | absent |
| `namespaces` | as above | inside band and rings | as above | small private copy inside the rings | small private copy inside the rings | as above | as above | thin rings around `proc` | absent | absent |
| `lxc` | as above | as above | as above | as above | as above | as above, pulsed | as above | as above, pulsed | outside the plate, two links | absent |
| `recipe` | as above | as above | as above | as above | as above | as above | as above | as above | as above | dashed outline around `proc`, `ns` and `cgroup`, stamped "container" |
| `recap` | as above | as above | as above | as above | as above | as above, pulsed once | as above | as above, pulsed once | as above | as above, pulsed once |

## Motion

All durations use the engine values: enter 940, show 560, hide 420, move 820, pulse 560, stamp 400, plus 120 between sequential beats. Every step stays under 8000 ms.

### `plain-process` -> `cgroups`

1. `enter` `cgroup`: the band closes around the process, 940 ms. Starts at 0.
2. `show` `limit`: the limit mark appears on the CPU and memory tile, 560 ms. Starts at 1060 ms, after beat 1.
3. `pulse` `res-cpu`: points at what is now limited, 560 ms. Starts at 1740 ms, after beat 2. Ends at 2300 ms.

### `cgroups` -> `namespaces`

1. `enter` `ns`: the thin rings appear around the process, 940 ms. Starts at 0.
2. `move` `res-procs`: to its private position inside the rings, shrinking to its private copy, 820 ms. Starts at 1060 ms, after beat 1.
3. `move` `res-net`: the same, 820 ms. Starts at 1060 ms and overlaps beat 2. Ends at 1880 ms.

### `namespaces` -> `lxc`

1. `enter` `lxc`: the tool block appears outside the plate, 940 ms. Starts at 0.
2. `show` the link from `lxc` to `cgroup` and the link from `lxc` to `ns`: LXC drives both, 560 ms. Both start at 1060 ms, after beat 1, and overlap each other.
3. `pulse` `cgroup` and `ns`: LXC acts on both, 560 ms each. Both start at 1740 ms, after beat 2, and overlap each other. Ends at 2300 ms.

### `lxc` -> `recipe`

1. `show` `outline`: the dashed outline is drawn around the process, the rings and the band, 560 ms. Starts at 0.
2. `stamp` `outline`: the word "container" lands on the outline, 400 ms. Starts at 680 ms, after beat 1.

### `recipe` -> `recap`

1. `pulse` `cgroup`: the band, 560 ms. Starts at 0.
2. `pulse` `ns`: the rings, 560 ms. Starts at 680 ms, after beat 1.
3. `pulse` `outline`: the name drawn around both, 560 ms. Starts at 1360 ms, after beat 2. Ends at 1920 ms.

## Counts and labels

One count on the stage:

- kernel features (`features`): 0, 1, 2, 2, 2, 2. No limit or floor.

The third fact, namespace types (`nstypes`), has no `short` and appears only in the facts card: 0, 0, 8, 8, 8, 8.

Scene labels: `kernel` = Linux kernel, `process` = process, `cpuMem` = CPU and memory, `procList` = process list, `network` = network, `cgroup` = cgroup, `limit` = limit, `namespaces` = namespaces, `lxc` = LXC, `container` = container.

## Must not show

- A solid box called container that looks like a kernel object. The outline is dashed and drawn around parts that are already there.
- A guest operating system or a virtual machine.
- Docker or Kubernetes icons.
- Exact CPU or memory numbers: the limit mark carries only the word "limit".
- Any command.

## Reduced motion and small screens

Each still picture must show what surrounds the process:

- `plain-process`: nothing around the process; three tiles linked to it.
- `cgroups`: a solid band around the process, a limit mark on the CPU and memory tile.
- `namespaces`: the band and thin rings around the process, with the process list and network tiles as private copies inside the rings.
- `lxc`: the band and rings, with LXC outside the plate and its two links.
- `recipe`: the band, the rings and a dashed outline labelled container around them.
- `recap`: as `recipe`.

The counts line carries kernel features (0, 1, 2), so the number does not depend on the stickers or on the motion.
