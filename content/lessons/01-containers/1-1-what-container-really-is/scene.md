# Scene brief: 1.1 What a container really is

One shell process stays in the middle of the stage for the whole lesson and never changes kind. Four lamps under it show which namespaces are still the host's and which are private. Each step removes one thing it shared with the node; a band, a config card and finally a Pod box are added around it. No Docker, no second kernel.

## Actors

| id | what it is | box kind | icon | sticker (label key) |
|---|---|---|---|---|
| `node` | the Linux node | `node` (a wide low plate) | `node` | Node (`node`) |
| `proc` | the shell process; it carries a small tag, "PID 1" from `pid`, "PID 1: sleep" from `in-a-pod` | NEW `app` | none | sh (`shell`); tag keys `pid1` and `pid1Sleep` |
| `lamp-pid` | lamp under `proc` | NEW element `lamp` | none | pid (`nsPid`); state caption `host` or `private` (`host`, `private`) |
| `lamp-mnt` | lamp under `proc` | NEW element `lamp` | none | mnt (`nsMnt`); state caption as above |
| `lamp-uts` | lamp under `proc` | NEW element `lamp` | none | uts (`nsUts`); state caption as above |
| `lamp-net` | lamp under `proc` | NEW element `lamp` | none | net (`nsNet`); state caption as above |
| `host-procs` | the node's other processes: a cluster of three small tiles, with a thin ring when dimmed | `ghost` | none | other processes (`hostProcs`) |
| `host-net` | the node's network | `network` | none | node network (`hostNet`) |
| `lo` | a small tile beside `proc` | `network` | none | lo (`lo`) |
| `host-files` | the node's file tree | `config` | none | node files (`hostFiles`) |
| `rootfs` | a stack of three tiles under `proc` | `storage` | none | rootfs (`rootfs`) |
| `cgroup` | a solid band around `proc` and its lamps; it carries a limit mark | NEW `boundary` | none | cgroup (`cgroup`); limit mark text 100M (`limit`) |
| `config` | a card with three lines (`cfgNs`, `cfgCgroup`, `cfgRoot`: namespaces, cgroup, root) | `config` | none | config.json (`config`) |
| `outline` | a dashed outline around `proc`, the lamps, `rootfs` and `cgroup` | `ghost` | none | container (`container`) |
| `pod` | a Pod box around `outline` | `pod` | `pod` | Pod peek (`pod`) |
| links | `proc` to `host-net` and `proc` to `host-files` (`mount` style, solid: a thing in use); three links from `config`, one to the lamps, one to `cgroup`, one to `rootfs` (`selector` style, dashed: it points at what it describes) | existing link styles | none | none |

NEW kind `app`: the same plain-process kind chapter 00 asks for. No existing kind means "a plain process outside Kubernetes". `container` and `pod` would both be wrong: a container-kind cube would be the thing this lesson says is only a process with limits, and `pod` is the Kubernetes object that arrives at `in-a-pod`.

NEW kind `boundary`: the same kind lesson 0.3 asks for, a line drawn around something to limit it, drawn solid. `ghost` is a dashed empty slot and reads as "nothing here"; `set` is a slab that holds Pods.

NEW element `lamp`: a small two-state marker with a caption. It is not a new box kind or icon. The vocabulary's status ring and light belong to Pods and carry Pod states, so reusing them would say "this is a Pod". A lamp is unlit with the caption "host", or lit with the caption "private"; the state is also told by the caption, not by the light alone.

No new icon is needed: `node` and `pod` exist.

## Layout

Floor about 12 by 8 tiles, small enough for a phone. Units are grid tiles, x to the right, y towards the viewer. Heights are for the artist to tune.

- `node`: plate at x 0, y 0.4, size 11.6 by 7.2, height about 0.4.
- `proc`: 1.2 by 1.2 at x 5.0, y 3.0 (centre x 5.6, y 3.6), standing on the plate. It never moves. Its tag sits on its top face.
- Lamps: four 0.5 by 0.5 markers in a row at y 4.5, at x 4.25, 4.95, 5.65 and 6.35, with the captions below.
- `host-procs`: three 0.8 by 0.8 tiles at x 0.8 y 1.0, x 1.7 y 1.0 and x 1.25 y 1.9. The thin ring, when drawn, surrounds the three, about 2.2 by 2.2 at x 0.6, y 0.8.
- `host-files`: 2.6 by 0.8 tile at x 0.4, y 3.2.
- `host-net`: 2.4 by 0.8 tile at x 8.9, y 3.2.
- Links: `proc` to `host-files` runs left along y 3.6; `proc` to `host-net` runs right along y 3.6.
- `lo`: 0.9 by 0.6 tile at x 6.5, y 2.6, beside `proc` and above the cut link.
- `rootfs`: three tiles 1.8 by 0.8 stacked, at x 4.7, y 5.5, under `proc` and the lamps.
- `cgroup`: solid band 3.8 by 2.7 at x 3.9, y 2.5 (to x 7.7, y 5.2), low. It encloses `proc`, the four lamps and `lo`, and not `rootfs`. The limit mark sits on its front edge.
- `config`: card 2.4 by 1.8 at x 8.9, y 0.8, three lines inside. Its three links run to the lamp row, to the `cgroup` band and to `rootfs`, clear of `host-net`.
- `outline`: dashed rounded outline 4.6 by 4.4 at x 3.5, y 2.2 (to x 8.1, y 6.6). It must not hide a sticker.
- `pod`: box 5.2 by 5.0 at x 3.2, y 1.9 (to x 8.4, y 6.9), around `outline`.

The artist adjusts exact positions so that the band, the outline and the Pod box stay clear of one another and of the node tiles.

## Steps

"absent" means not on stage. Lamp state is the caption: `host` (unlit) or `private` (lit).

| step | node | proc | lamps pid, mnt | lamps uts, net | host-procs | host-net and its link | lo | host-files and its link | rootfs | cgroup and limit | config | outline | pod |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| `shared` | on stage | centre of the plate, no tag | unlit, `host` | unlit, `host` | normal, three tiles | tile and link | absent | tile and link | absent | absent | absent | absent | absent |
| `pid` | as above | tag "PID 1" | lit, `private` | unlit, `host` | dimmed behind a thin ring | as above | absent | as above | absent | absent | absent | absent | absent |
| `uts-net` | as above | as above | lit, `private` | lit, `private` | as above | tile stays, link cut | beside `proc` | as above | absent | absent | absent | absent | absent |
| `rootfs` | as above | as above | as above | as above | as above | as above | as above | tile stays, link cut | stack of three tiles under `proc` | absent | absent | absent | absent |
| `limit` | as above | as above | as above | as above | as above | as above | as above | as above | as above | band around `proc` and the lamps, limit mark 100M | absent | absent | absent |
| `runtime` | as above | as above | as above | as above | as above | as above | as above | as above | as above | as above | card with three lines, each linked to its part | dashed outline stamped "container" | absent |
| `in-a-pod` | as above | tag "PID 1: sleep" | as above | as above | as above | as above | as above | as above | as above | as above | gone | as above | Pod box around the outline |
| `recap` | as above | as above | as above, pulsed once | as above, pulsed once | as above | as above | as above | as above | as above | as above, pulsed once | absent | as above, pulsed once | as above |

## Motion

All durations use the engine values: enter 940, show 560, hide 420, move 820, pulse 560, ready 520, stamp 400, dim 420, plus 120 between sequential beats. Every step stays under 8000 ms. Beats run in order unless a beat says it overlaps.

### `shared` -> `pid`

1. `ready` `lamp-pid` and `lamp-mnt`: the two lamps light and their caption changes from "host" to "private", 520 ms each. Both start at 0 and overlap each other. Ends at 520 ms.
2. `dim` `host-procs`: the node's other processes fade and a thin ring is drawn round them, 420 ms. Starts at 640 ms, after beat 1.
3. `stamp` the "PID 1" tag on `proc`: the process becomes the first of its namespace, 400 ms. Starts at 1180 ms, after beat 2. Ends at 1580 ms.

### `pid` -> `uts-net`

1. `ready` `lamp-uts` and `lamp-net`: the two lamps light and read "private", 520 ms each. Both start at 0 and overlap each other. Ends at 520 ms.
2. `hide` the link from `proc` to `host-net`: the process has its own network now, 420 ms. Starts at 640 ms, after beat 1.
3. `enter` `lo`: the small tile lands beside `proc`, 940 ms. Starts at 1180 ms, after beat 2. Ends at 2120 ms.

### `uts-net` -> `rootfs`

1. `hide` the link from `proc` to `host-files`: the process no longer sees the node's files, 420 ms. Starts at 0.
2. `enter` `rootfs`: the stack of tiles lands under `proc`, 940 ms. Starts at 540 ms, after beat 1. Ends at 1480 ms.

### `rootfs` -> `limit`

1. `enter` `cgroup`: the band closes around `proc` and its lamps, 940 ms. Starts at 0.
2. `show` the limit mark on `cgroup`, labelled 100M: 560 ms. Starts at 1060 ms, after beat 1. Ends at 1620 ms.

### `limit` -> `runtime`

1. `enter` `config`: the card lands at the top right of the node, 940 ms. Starts at 0.
2. `show` the link from `config` to the lamp row (namespaces): 560 ms. Starts at 1060 ms, after beat 1.
3. `show` the link from `config` to `cgroup`: 560 ms. Starts at 1740 ms, after beat 2.
4. `show` the link from `config` to `rootfs`: 560 ms. Starts at 2420 ms, after beat 3. Ends at 2980 ms.
5. `show` `outline`: the dashed outline is drawn around `proc`, the lamps, `rootfs` and `cgroup`, 560 ms. Starts at 3100 ms, after beat 4.
6. `stamp` `outline`: the word "container" lands on it, 400 ms. Starts at 3780 ms, after beat 5. Ends at 4180 ms.

### `runtime` -> `in-a-pod`

1. `hide` `config` and its three links: the card is done, 420 ms. Starts at 0. The card and its links overlap each other and fade together.
2. `enter` `pod`: the Pod box lands around `outline`, 940 ms. Starts at 540 ms, after beat 1.
3. `stamp` the tag on `proc`: it changes from "PID 1" to "PID 1: sleep", 400 ms. Starts at 1600 ms, after beat 2. Ends at 2000 ms.

### `in-a-pod` -> `recap`

1. `pulse` `lamp-pid`, `lamp-mnt`, `lamp-uts` and `lamp-net`: the four lamps, 560 ms each. All start at 0 and overlap one another. Ends at 560 ms.
2. `pulse` `cgroup`: the band, 560 ms. Starts at 680 ms, after beat 1.
3. `pulse` `outline`: the name drawn around all of it, 560 ms. Starts at 1360 ms, after beat 2. Ends at 1920 ms.

## Counts and labels

Two counts on the stage:

- private namespaces (`private`): 0, 2, 4, 4, 4, 4, 4, 4. No limit or floor.
- limits (`limits`): 0, 0, 0, 0, 1, 1, 1, 1. Limit 1.

Scene labels: `node` = Node, `shell` = sh, `pid1` = PID 1, `pid1Sleep` = PID 1: sleep, `nsPid` = pid, `nsMnt` = mnt, `nsUts` = uts, `nsNet` = net, `host` = host, `private` = private, `hostProcs` = other processes, `hostNet` = node network, `lo` = lo, `hostFiles` = node files, `rootfs` = rootfs, `cgroup` = cgroup, `limit` = 100M, `config` = config.json, `cfgNs` = namespaces, `cfgCgroup` = cgroup, `cfgRoot` = root, `container` = container, `pod` = Pod peek.

## Must not show

- A virtual machine or a second kernel.
- Docker.
- The process becoming a different kind of box when it becomes a container: it stays the same process block.
- More than four lamps: the other namespace types exist but are not used here.
- The Pod before `in-a-pod`.

## Reduced motion and small screens

Each still picture must read by which lamps are lit, whether the links to the node network and the node files are cut, and whether the band and the dashed outline are there:

- `shared`: four unlit lamps reading host; both links to the node are drawn.
- `pid`: pid and mnt lamps lit and reading private; PID 1 tag; other processes faded behind a ring.
- `uts-net`: all four lamps lit; the link to the node network is cut; the lo tile is there.
- `rootfs`: as `uts-net`, plus the rootfs stack; the link to the node files is cut.
- `limit`: as `rootfs`, plus the cgroup band and the 100M mark.
- `runtime`: as `limit`, plus the config.json card with its three links and the dashed outline labelled container.
- `in-a-pod`: the outline inside a Pod box; the tag reads PID 1: sleep; the card is gone.
- `recap`: as `in-a-pod`.

The counts line carries private namespaces (0, 2, 4) and limits (0, 1), so the numbers do not depend on the stickers or on the motion.
